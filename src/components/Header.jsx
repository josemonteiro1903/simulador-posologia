
import { Bell, Search } from 'lucide-react';
import { useLocation } from 'react-router-dom';

const pageTitles = {
  '/': 'Dashboard',
  '/simulator': 'Simulador farmacocinético',
  '/medications': 'Medicamentos',
  '/history': 'Histórico de simulações'
};

function Header() {
  const location = useLocation();
  const title = pageTitles[location.pathname] || 'PharmaKinetics';

  return (
    <header className="topbar">
      <div className="breadcrumb">
        <span>PharmaKinetics</span>
        <span>/</span>
        <strong>{title}</strong>
      </div>

      <div className="header-actions">
        <div className="system-status">
          <span className="status-dot"></span>
          Sistema operacional
        </div>

        <button className="icon-button" aria-label="Pesquisar">
          <Search size={19} />
        </button>

        <button className="icon-button" aria-label="Notificações">
          <Bell size={19} />
        </button>

        <div className="user-avatar">PK</div>
      </div>
    </header>
  );
}

export default Header;
