import { useState, useEffect } from 'react';
import { FiBell, FiSearch } from 'react-icons/fi';
import './Navbar.css';

function Navbar({ title, subtitle }) {
  const [user, setUser] = useState({
    name: 'Sales Representative',
    role: 'Inside Sales Representative',
    avatar: 'SR',
  });

  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      try {
        const parsed = JSON.parse(savedUser);
        if (parsed.name) {
          const avatar = parsed.avatar || parsed.name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);
          setUser({
            name: parsed.name,
            role: parsed.role || 'Inside Sales Representative',
            avatar: avatar || 'SR',
          });
        }
      } catch (e) {
        console.error('Error parsing user from localStorage:', e);
      }
    }
  }, []);

  return (
    <header className="navbar-custom">
      <div className="navbar-left">
        {title && <h1 className="navbar-title">{title}</h1>}
        {subtitle && <p className="navbar-subtitle">{subtitle}</p>}
      </div>

      <div className="navbar-right">
        <div className="navbar-search">
          <FiSearch className="navbar-search-icon" />
          <input
            type="text"
            placeholder="Search workspace..."
            className="navbar-search-input"
          />
        </div>

        <button className="navbar-notification" aria-label="Notifications">
          <FiBell />
          <span className="navbar-notification-badge">3</span>
        </button>

        <div className="navbar-profile">
          <div className="avatar">{user.avatar}</div>
          <div className="navbar-profile-info">
            <span className="navbar-profile-name">{user.name}</span>
            <span className="navbar-profile-role">{user.role}</span>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
