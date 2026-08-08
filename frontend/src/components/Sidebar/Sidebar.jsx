import { NavLink, useNavigate } from 'react-router-dom';
import {
  FiGrid,
  FiUsers,
  FiPhone,
  FiBarChart2,
  FiSettings,
  FiLogOut,
  FiMic,
} from 'react-icons/fi';
import './Sidebar.css';

const navItems = [
  { path: '/dashboard', label: 'Dashboard', icon: FiGrid },
  { path: '/customers', label: 'Customers', icon: FiUsers },
  { path: '/calls', label: 'Calls', icon: FiPhone },
  { path: '/analytics', label: 'Analytics', icon: FiBarChart2 },
  { path: '/settings', label: 'Settings', icon: FiSettings },
];

function Sidebar() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login', { replace: true });
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="sidebar-brand-icon">
          <FiMic />
        </div>
        <div className="sidebar-brand-text">
          <span className="sidebar-brand-title">Voice Co-Pilot</span>
          <span className="sidebar-brand-subtitle">Inside Sales AI</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        {navItems.map(({ path, label, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            className={({ isActive }) =>
              `sidebar-link ${isActive ? 'sidebar-link-active' : ''}`
            }
          >
            <Icon className="sidebar-link-icon" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <button type="button" className="sidebar-link sidebar-logout" onClick={handleLogout}>
          <FiLogOut className="sidebar-link-icon" />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
