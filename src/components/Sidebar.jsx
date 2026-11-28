
import { NavLink } from 'react-router-dom';
import {
  Activity,
  LayoutDashboard,
  Calculator,
  Pill,
  History,
  FlaskConical,
  ChevronRight
} from 'lucide-react';

const menuItems = [
  { label: 'Dashboard', path: '/', icon: LayoutDashboard },
  { label: 'Simulador', path: '/simulator', icon: Calculator },
  { label: 'Medicamentos', path: '/medications', icon: Pill },
  { label: 'Histórico', path: '/history', icon: History },
];

function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-icon">
          <Activity size={25} />
        </div>
        <div>
          <h2>PharmaKinetics</h2>
          <span>Pharmacokinetic Lab</span>
        </div>
      </div>

      <div className="sidebar-section">
        <span className="sidebar-label">MENU PRINCIPAL</span>

        <nav>
          {menuItems.map(({ label, path, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              end={path === '/'}
              className={({ isActive }) =>
                `nav-item ${isActive ? 'active' : ''}`
              }
            >
              <Icon size={19} />
              <span>{label}</span>
              <ChevronRight className="nav-arrow" size={15} />
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="sidebar-bottom">
        <div className="sidebar-lab">
          <FlaskConical size={22} />
          <div>
            <strong>Ambiente de pesquisa</strong>
            <span>Modelo experimental</span>
          </div>
        </div>
        <span className="sidebar-version">PharmaKinetics v1.0</span>
      </div>
    </aside>
  );
}

export default Sidebar;
