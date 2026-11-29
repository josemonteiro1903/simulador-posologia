from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
import sympy as sp
import numpy as np
from scipy.optimize import minimize_scalar

app = FastAPI(title="PharmaKinetics API")

# Permite que o React acesse o backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Variáveis simbólicas do SymPy
t = sp.symbols("t", real=True, nonnegative=True)
F, D, Vd, ka, ke = sp.symbols(
    "F D Vd ka ke", positive=True
)

# Função de Bateman simbólica
C = (
    (F * D * ka) / (Vd * (ka - ke))
    * (sp.exp(-ke * t) - sp.exp(-ka * t))
)

# Derivada primeira e segunda
derivada = sp.diff(C, t)
segunda_derivada = sp.diff(C, t, 2)

# Fórmula simbólica do Tmax
tmax_formula = sp.log(ka / ke) / (ka - ke)

# Transforma as expressões simbólicas em funções numéricas
funcao_concentracao = sp.lambdify(
    (t, F, D, Vd, ka, ke), C, "numpy"
)

funcao_derivada = sp.lambdify(
    (t, F, D, Vd, ka, ke), derivada, "numpy"
)

funcao_segunda_derivada = sp.lambdify(
    (t, F, D, Vd, ka, ke), segunda_derivada, "numpy"
)


# Parâmetros recebidos do React
class Simulacao(BaseModel):
    dose: float = Field(gt=0)
    biodisponibilidade: float = Field(gt=0, le=1)
    volume_distribuicao: float = Field(gt=0)
    taxa_absorcao: float = Field(gt=0)
    taxa_eliminacao: float = Field(gt=0)

    intervalo: float = Field(gt=0)
    administracoes: int = Field(ge=1, le=100)
    duracao: float = Field(gt=0)

    concentracao_minima: float = Field(ge=0)
    concentracao_toxica: float = Field(gt=0)


@app.get("/")
def inicio():
    return {"mensagem": "API PharmaKinetics funcionando!"}


@app.post("/simulate")
def simular(dados: Simulacao):

    # Organiza os parâmetros
    F_val = dados.biodisponibilidade
    D_val = dados.dose
    Vd_val = dados.volume_distribuicao
    ka_val = dados.taxa_absorcao
    ke_val = dados.taxa_eliminacao

    intervalo = dados.intervalo
    administracoes = dados.administracoes
    duracao = dados.duracao

    if np.isclose(ka_val, ke_val):
        raise HTTPException(
            status_code=400,
            detail="As taxas de absorção e eliminação devem ser diferentes."
        )

    if duracao < (administracoes - 1) * intervalo:
        raise HTTPException(
            status_code=400,
            detail="A duração deve incluir todas as administrações."
        )

    if dados.concentracao_minima >= dados.concentracao_toxica:
        raise HTTPException(
            status_code=400,
            detail="A concentração eficaz deve ser menor que a concentração tóxica."
        )

    # Calcula o Tmax e Cmax de uma dose isolada
    tmax_isolado = float(
        tmax_formula.subs({
            ka: ka_val,
            ke: ke_val
        })
    )

    cmax_isolado = float(
        funcao_concentracao(
            tmax_isolado,
            F_val, D_val, Vd_val, ka_val, ke_val
        )
    )

    # Gera os instantes de tempo do gráfico
    tempos = np.linspace(0, duracao, 1000)

    # Concentração total considerando doses repetidas
    concentracao_total = np.zeros_like(tempos)

    # Derivada da concentração total
    derivada_total = np.zeros_like(tempos)

    for n in range(administracoes):

        # Tempo transcorrido desde cada dose
        idade = tempos - n * intervalo

        # Só considera a dose depois de sua administração
        mascara = idade >= 0

        concentracao_total[mascara] += funcao_concentracao(
            idade[mascara],
            F_val, D_val, Vd_val, ka_val, ke_val
        )

        derivada_total[mascara] += funcao_derivada(
            idade[mascara],
            F_val, D_val, Vd_val, ka_val, ke_val
        )

    # Localiza o maior pico na curva de doses repetidas
    indice_maximo = int(np.argmax(concentracao_total))

    tmax_repetido = float(tempos[indice_maximo])
    cmax_repetido = float(concentracao_total[indice_maximo])

    # Refina o pico numericamente, quando há pontos dos dois lados
    if 0 < indice_maximo < len(tempos) - 1:
        resultado = minimize_scalar(
            lambda x: -sum(
                float(funcao_concentracao(
                    x - n * intervalo,
                    F_val, D_val, Vd_val, ka_val, ke_val
                ))
                for n in range(administracoes)
                if x >= n * intervalo
            ),
            bounds=(
                tempos[indice_maximo - 1],
                tempos[indice_maximo + 1]
            ),
            method="bounded"
        )

        if resultado.success:
            tmax_repetido = float(resultado.x)
            cmax_repetido = -float(resultado.fun)

    # Classificação da concentração ao longo do período
    abaixo = concentracao_total < dados.concentracao_minima
    acima = concentracao_total > dados.concentracao_toxica

    if np.any(acima):
        classificacao = "Acima do limite tóxico"
    elif np.any(abaixo):
        classificacao = "Abaixo da concentração eficaz"
    else:
        classificacao = "Dentro da janela terapêutica"

    # Dados enviados ao gráfico do React
    grafico = [
        {
            "tempo": round(float(tempo), 3),
            "concentracao": round(float(concentracao), 6),
            "minima_eficaz": dados.concentracao_minima,
            "maxima_toxica": dados.concentracao_toxica
        }
        for tempo, concentracao in zip(
            tempos, concentracao_total
        )
    ]

    # Informações matemáticas
    segunda_no_tmax = float(
        funcao_segunda_derivada(
            tmax_isolado,
            F_val, D_val, Vd_val, ka_val, ke_val
        )
    )

    return {
        "tmax_isolado": round(tmax_isolado, 4),
        "cmax_isolado": round(cmax_isolado, 6),
        "tmax_repetido": round(tmax_repetido, 4),
        "cmax_repetido": round(cmax_repetido, 6),
        "segunda_derivada_tmax": round(segunda_no_tmax, 8),
        "concentracao_minima_observada": round(
            float(np.min(concentracao_total)), 6
        ),
        "concentracao_maxima_observada": round(
            float(np.max(concentracao_total)), 6
        ),
        "classificacao": classificacao,
        "grafico": grafico
    }
