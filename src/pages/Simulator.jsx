import { useMemo, useState } from 'react';
import {
  Calculator, Activity, RotateCcw, Info, TrendingUp,
  Clock, ShieldCheck, AlertTriangle, Loader2
} from 'lucide-react';

import ConcentrationChart from '../components/ConcentrationChart';
import { calculatePharmacokinetics } from '../services/api';
import { toBackendPayload, fromBackendResponse } from '../utils/adapters';


const initialValues = {
  dose: 250,
  bioavailability: 0.85,
  volume: 30,
  absorption: 1.2,
  elimination: 0.15,
  interval: 12,
  effective: 1,
  toxic: 10,
  administrations: 5,
  duration: 48
};



function Simulator() {
  const [values, setValues] = useState(initialValues);
  const [results, setResults] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const updateValue = (field, value) => {
    setValues(previous => ({
      ...previous,
      [field]: value
    }));
  };

  const validationError = useMemo(() => {
    const p = values;

    if (
      p.dose <= 0 || p.volume <= 0 || p.absorption <= 0 ||
      p.elimination <= 0 || p.interval <= 0 ||
      p.administrations < 1 || p.administrations > 100 ||
      p.duration <= 0 || p.bioavailability <= 0 || p.bioavailability > 1
    ) {
      return 'Verifique os parâmetros: valores positivos e biodisponibilidade entre 0 e 1.';
    }

    if (Math.abs(p.absorption - p.elimination) < 1e-9) {
      return 'As taxas de absorção e eliminação devem ser diferentes.';
    }

    if (p.effective < 0 || p.toxic <= p.effective) {
      return 'O limite tóxico deve ser maior que o limite eficaz.';
    }

    if (p.duration < (p.administrations - 1) * p.interval) {
      return 'A duração deve incluir todas as administrações.';
    }

    return '';
  }, [values]);

    const handleCalculate = async () => {
    if (validationError) {
      setError(validationError);
      setResults(null);
      return;
    }

    setError('');
    setLoading(true);

    try {
      const payload = toBackendPayload(values);
      const response = await calculatePharmacokinetics(payload);
      const adapted = fromBackendResponse(response, values);

      setResults({
        ...adapted,
        createdAt: new Date().toLocaleString('pt-BR'),
        parameters: { ...values }
      });
    } catch (err) {
      // FastAPI devolve { detail: "..." } em HTTPException
      const detail =
        err?.response?.data?.detail ||
        err?.message ||
        'Erro ao simular no servidor.';
      setError(detail);
      setResults(null);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setValues(initialValues);
    setResults(null);
    setError('');
  };

  const inWindow = results &&
    results.intervalMin >= values.effective &&
    results.intervalMax <= values.toxic;

  return (
    <div className="page-content">
      <div className="welcome-section">
        <div>
          <span className="eyebrow">ANÁLISE MATEMÁTICA</span>
          <h1>Simulador farmacocinético</h1>
          <p>
            Configure os parâmetros e analise a concentração
            plasmática ao longo do tempo.
          </p>
        </div>
      </div>

      <div className="simulator-layout">
        <section className="content-card parameter-panel">
          <div className="section-heading">
            <div>
              <h2>Parâmetros do fármaco</h2>
              <p>Informe os valores utilizados no modelo.</p>
            </div>
            <Activity className="muted-icon" />
          </div>

          <div className="form-section">
            <h3>Dados farmacocinéticos</h3>

            <div className="form-grid">
              <InputField
                label="Dose"
                unit="mg"
                value={values.dose}
                onChange={v => updateValue('dose', v)}
              />

              <InputField
                label="Biodisponibilidade (F)"
                unit="0 a 1"
                value={values.bioavailability}
                step="0.01"
                onChange={v => updateValue('bioavailability', v)}
              />

              <InputField
                label="Volume de distribuição (Vd)"
                unit="L"
                value={values.volume}
                onChange={v => updateValue('volume', v)}
              />

              <InputField
                label="Taxa de absorção (ka)"
                unit="h⁻¹"
                value={values.absorption}
                step="0.01"
                onChange={v => updateValue('absorption', v)}
              />

              <InputField
                label="Taxa de eliminação (ke)"
                unit="h⁻¹"
                value={values.elimination}
                step="0.01"
                onChange={v => updateValue('elimination', v)}
              />
            </div>
          </div>

          <div className="form-section">
            <h3>Administração repetida</h3>

            <div className="form-grid">
              <InputField
                label="Intervalo entre doses"
                unit="horas"
                value={values.interval}
                onChange={v => updateValue('interval', v)}
              />

              <InputField
                label="Número de administrações"
                unit="doses"
                value={values.administrations}
                onChange={v => updateValue('administrations', Math.floor(v))}
              />

              <InputField
                label="Tempo de simulação"
                unit="horas"
                value={values.duration}
                onChange={v => updateValue('duration', v)}
              />
            </div>
          </div>

          <div className="form-section">
            <h3>Janela terapêutica</h3>

            <div className="form-grid">
              <InputField
                label="Concentração mínima eficaz"
                unit="mg/L"
                value={values.effective}
                step="0.1"
                onChange={v => updateValue('effective', v)}
              />

              <InputField
                label="Concentração máxima tóxica"
                unit="mg/L"
                value={values.toxic}
                step="0.1"
                onChange={v => updateValue('toxic', v)}
              />
            </div>
          </div>

          {error && (
            <div className="error-message">
              <AlertTriangle size={18} />
              {error}
            </div>
          )}

          <div className="form-actions">
            <button className="secondary-button" onClick={handleReset}>
              <RotateCcw size={17} />
              Restaurar
            </button>

            <button
              className="primary-button"
              onClick={handleCalculate}
              disabled={!!validationError}
            >
              <Calculator size={18} />
              Calcular simulação
            </button>
          </div>

          <div className="disclaimer">
            <Info size={17} />
            <span>
              Modelo educacional. Os resultados não devem ser
              utilizados para decisões de tratamento.
            </span>
          </div>
        </section>

        <div className="results-column">
          <section className="content-card">
            <div className="section-heading">
              <div>
                <h2>Resultados matemáticos</h2>
                <p>Resultados da última simulação</p>
              </div>
              <TrendingUp className="muted-icon" />
            </div>

            {results ? (
              <>
                <div className="result-grid">
                  <ResultItem
                    label="Tmax"
                    value={`${results.tMax.toFixed(3)} h`}
                    description="Tempo do pico de uma dose"
                  />

                  <ResultItem
                    label="Cmax"
                    value={`${results.cMax.toFixed(4)} mg/L`}
                    description="Pico de uma dose"
                  />

                  <ResultItem
                    label="Pico total"
                    value={`${results.peak.concentration.toFixed(4)}`}
                    description={`${results.peak.time.toFixed(2)} h`}
                  />

                  <ResultItem
                    label="Mínimo no último intervalo"
                    value={`${results.intervalMin.toFixed(4)}`}
                    description="Concentração mínima"
                  />
                </div>

                <div className={`window-status ${inWindow ? 'safe' : 'warning'}`}>
                  {inWindow
                    ? <ShieldCheck size={20} />
                    : <AlertTriangle size={20} />
                  }

                  <div>
                    <strong>
                      {inWindow
                        ? 'Dentro da janela configurada'
                        : 'Fora da janela configurada'}
                    </strong>
                    <p>
                      {inWindow
                        ? 'Os extremos estimados do último intervalo estão entre os limites informados.'
                        : 'Pelo menos um extremo do último intervalo ultrapassa os limites informados.'}
                    </p>
                  </div>
                </div>
              </>
            ) : (
              <div className="empty-results">
                <Calculator size={35} />
                <h3>Aguardando simulação</h3>
                <p>
                  Preencha os parâmetros e clique em calcular
                  para visualizar os resultados.
                </p>
              </div>
            )}
          </section>

          <section className="content-card">
            <div className="section-heading">
              <div>
                <h2>Curva de concentração</h2>
                <p>Concentração plasmática × tempo</p>
              </div>
              <Clock className="muted-icon" />
            </div>

            {results ? (
              <>
                <ConcentrationChart
                  data={results.data}
                  effectiveLimit={values.effective}
                  toxicLimit={values.toxic}
                  tMax={results.tMax}
                />

                <div className="chart-legend">
                  <span><i className="legend-blue" /> Concentração</span>
                  <span><i className="legend-green" /> Limite eficaz</span>
                  <span><i className="legend-red" /> Limite tóxico</span>
                </div>
              </>
            ) : (
              <div className="empty-chart">
                <Activity size={35} />
                <p>O gráfico aparecerá após a simulação.</p>
              </div>
            )}
          </section>

          {results && (
            <section className="content-card">
              <div className="section-heading">
                <div>
                  <h2>Análise da derivada</h2>
                  <p>Classificação do ponto crítico</p>
                </div>
              </div>

              <div className="math-explanation">
                <p><strong>Primeira derivada:</strong></p>
                <code>C'(Tmax) = 0</code>

                <p><strong>Segunda derivada:</strong></p>
                <code>
                  C''(Tmax) = {results.secondDerivative.toFixed(6)}
                </code>

                <p>
                  Como a segunda derivada é negativa,
                  o ponto crítico corresponde a um máximo local.
                </p>

                <p>
                  <strong>Tempo do máximo:</strong>{' '}
                  {results.tMax.toFixed(4)} horas.
                </p>
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}

function InputField({ label, unit, value, onChange, step = 'any' }) {
  return (
    <label className="input-field">
      <span>{label}</span>

      <div className="input-wrapper">
        <input
          type="number"
          min="0"
          step={step}
          value={value}
          onChange={e => onChange(Number(e.target.value))}
        />
        <small>{unit}</small>
      </div>
    </label>
  );
}

function ResultItem({ label, value, description }) {
  return (
    <div className="result-item">
      <span>{label}</span>
      <strong>{value}</strong>
      <small>{description}</small>
    </div>
  );
}

export default Simulator;