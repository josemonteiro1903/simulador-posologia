
import { useNavigate } from 'react-router-dom';
import {
  Pill,
  Activity,
  Calculator,
  ArrowUpRight,
  Clock,
  FlaskConical
} from 'lucide-react';

import StatCard from '../components/StatCard';

function Dashboard() {
  const navigate = useNavigate();

  const recentSimulations = [
    {
      name: 'Simulação experimental A',
      date: 'Exemplo de registro',
      dose: '250 mg',
      status: 'Concluída'
    },
    {
      name: 'Simulação experimental B',
      date: 'Exemplo de registro',
      dose: '100 mg',
      status: 'Concluída'
    }
  ];

  return (
    <div className="page-content">
      <div className="welcome-section">
        <div>
          <span className="eyebrow">CENTRO DE PESQUISA FARMACOCINÉTICA</span>
          <h1>Bem-vindo ao PharmaKinetics</h1>
          <p>
            Analise concentrações plasmáticas, explore derivadas
            e estude a janela terapêutica de medicamentos.
          </p>
        </div>

        <button
          className="primary-button"
          onClick={() => navigate('/simulator')}
        >
          <Calculator size={18} />
          Nova simulação
        </button>
      </div>

      <div className="stats-grid">
        <StatCard
          title="Medicamentos cadastrados"
          value="0"
          description="Registros na base de dados"
          icon={Pill}
          color="blue"
        />

        <StatCard
          title="Simulações realizadas"
          value="0"
          description="Experimentos registrados"
          icon={Activity}
          color="green"
        />

        <StatCard
          title="Modelo matemático"
          value="Bateman"
          description="Absorção e eliminação de primeira ordem"
          icon={FlaskConical}
          color="purple"
        />
      </div>

      <div className="dashboard-grid">
        <section className="content-card quick-start">
          <div className="section-heading">
            <div>
              <h2>Inicie uma simulação</h2>
              <p>Explore o comportamento farmacocinético de um fármaco.</p>
            </div>
            <Calculator size={23} className="muted-icon" />
          </div>

          <div className="quick-start-content">
            <div className="quick-icon">
              <Activity size={32} />
            </div>

            <div>
              <h3>Simulador de concentração plasmática</h3>
              <p>
                Informe os parâmetros farmacocinéticos e visualize
                a curva de concentração ao longo do tempo.
              </p>
            </div>
          </div>

          <button
            className="secondary-button"
            onClick={() => navigate('/simulator')}
          >
            Acessar simulador <ArrowUpRight size={17} />
          </button>
        </section>

        <section className="content-card">
          <div className="section-heading">
            <div>
              <h2>Últimas atividades</h2>
              <p>Registros de demonstração</p>
            </div>
            <Clock size={22} className="muted-icon" />
          </div>

          <div className="activity-list">
            {recentSimulations.map((item, index) => (
              <div className="activity-item" key={index}>
                <div className="activity-icon">
                  <Activity size={18} />
                </div>

                <div className="activity-info">
                  <strong>{item.name}</strong>
                  <span>{item.date} · {item.dose}</span>
                </div>

                <span className="activity-status">{item.status}</span>
              </div>
            ))}
          </div>

          <button
            className="text-button"
            onClick={() => navigate('/history')}
          >
            Ver histórico completo <ArrowUpRight size={16} />
          </button>
        </section>
      </div>

      <div className="info-banner">
        <FlaskConical size={22} />
        <div>
          <strong>Modelo matemático de Bateman</strong>
          <p>
            A concentração plasmática é estimada considerando
            absorção e eliminação de primeira ordem. Os resultados
            são experimentais e não constituem orientação clínica.
          </p>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
