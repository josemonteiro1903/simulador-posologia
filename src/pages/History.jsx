
import { useState } from 'react';
import { History as HistoryIcon, Search, Clock, Activity } from 'lucide-react';

function History() {
  const [search, setSearch] = useState('');

  const history = JSON.parse(
    localStorage.getItem('pharma-history') || '[]'
  );

  const filtered = history.filter(item =>
    item.name?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="page-content">
      <div className="welcome-section">
        <div>
          <span className="eyebrow">REGISTROS</span>
          <h1>Histórico de simulações</h1>
          <p>Consulte os experimentos realizados anteriormente.</p>
        </div>
      </div>

      <section className="content-card">
        <div className="section-heading">
          <div>
            <h2>Simulações registradas</h2>
            <p>{history.length} registro(s) armazenados neste navegador</p>
          </div>
          <HistoryIcon className="muted-icon" />
        </div>

        <div className="search-box">
          <Search size={18} />
          <input
            placeholder="Pesquisar simulação..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        {filtered.length === 0 ? (
          <div className="empty-results">
            <Clock size={35} />
            <h3>Nenhuma simulação registrada</h3>
            <p>
              Os resultados poderão ser armazenados aqui
              após a integração do histórico.
            </p>
          </div>
        ) : (
          <div className="activity-list">
            {filtered.map((item, index) => (
              <div className="activity-item" key={item.id || index}>
                <div className="activity-icon">
                  <Activity size={18} />
                </div>
                <div className="activity-info">
                  <strong>{item.name || 'Simulação farmacocinética'}</strong>
                  <span>{item.createdAt}</span>
                </div>
                <span className="activity-status">
                  Tmax: {Number(item.tMax).toFixed(2)} h
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default History;
