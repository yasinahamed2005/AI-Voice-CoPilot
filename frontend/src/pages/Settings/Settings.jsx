import { useState, useEffect, useRef } from 'react';
import { FiUser, FiMoon, FiBell, FiSave } from 'react-icons/fi';
import Toast from '../../components/Toast/Toast';
import { notificationSettings } from '../../utils/mockData';
import './Settings.css';

function Settings() {
  const [profile, setProfile] = useState({
    name: '',
    email: '',
    phone: '+1 (555) 123-4567',
    role: 'Inside Sales Representative',
    department: 'Enterprise Sales',
    avatar: 'SR',
  });
  const [notifications, setNotifications] = useState(notificationSettings);
  const [theme, setTheme] = useState('light');
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const photoInputRef = useRef(null);

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') || 'light';
    setTheme(savedTheme);

    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      try {
        const parsed = JSON.parse(savedUser);
        const avatar = parsed.avatar || (parsed.name ? parsed.name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2) : 'SR');
        setProfile({
          name: parsed.name || 'Sales Representative',
          email: parsed.email || 'user@company.com',
          phone: parsed.phone || '+1 (555) 123-4567',
          role: parsed.role || 'Inside Sales Representative',
          department: parsed.department || 'Enterprise Sales',
          avatar,
        });
      } catch (e) {
        console.error('Error loading profile:', e);
      }
    }
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('theme', theme);
  }, [theme]);

  const handleSave = () => {
    localStorage.setItem('user', JSON.stringify(profile));
    setToastMessage('Profile and settings updated successfully!');
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  const toggleNotification = (key) => {
    setNotifications((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handlePhotoClick = () => {
    photoInputRef.current?.click();
  };

  const handlePhotoChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    setToastMessage(`Selected ${file.name}. Avatar upload is ready for backend storage.`);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
    event.target.value = '';
  };

  return (
    <div className="settings-page">
      <div className="page-header">
        <h1 className="page-title">Settings</h1>
        <p className="page-subtitle">Manage your account preferences and MongoDB profile</p>
      </div>

      <div className="settings-grid">
        <div className="card-custom">
          <div className="settings-section-header">
            <FiUser className="settings-section-icon" />
            <h2 className="card-custom-title">Profile</h2>
          </div>

          <div className="settings-profile-header">
            <div className="avatar avatar-lg">{profile.avatar}</div>
            <button type="button" className="btn-outline-custom" style={{ fontSize: '0.8125rem', padding: '6px 14px' }} onClick={handlePhotoClick}>
              Change Photo
            </button>
            <input ref={photoInputRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handlePhotoChange} />
          </div>

          <div className="settings-form">
            <div className="settings-field">
              <label className="form-label-custom">Full Name</label>
              <input
                type="text"
                className="form-control-custom"
                value={profile.name}
                onChange={(e) => setProfile({ ...profile, name: e.target.value })}
              />
            </div>
            <div className="settings-field">
              <label className="form-label-custom">Email</label>
              <input
                type="email"
                className="form-control-custom"
                value={profile.email}
                onChange={(e) => setProfile({ ...profile, email: e.target.value })}
              />
            </div>
            <div className="settings-field">
              <label className="form-label-custom">Phone</label>
              <input
                type="tel"
                className="form-control-custom"
                value={profile.phone}
                onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
              />
            </div>
            <div className="settings-field">
              <label className="form-label-custom">Department</label>
              <input
                type="text"
                className="form-control-custom"
                value={profile.department}
                onChange={(e) => setProfile({ ...profile, department: e.target.value })}
              />
            </div>
          </div>
        </div>

        <div className="card-custom">
          <div className="settings-section-header">
            <FiMoon className="settings-section-icon" />
            <h2 className="card-custom-title">Theme</h2>
          </div>

          <div className="theme-options">
            {['light', 'dark', 'system'].map((option) => (
              <button
                key={option}
                type="button"
                className={`theme-option ${theme === option ? 'theme-option-active' : ''}`}
                onClick={() => setTheme(option)}
              >
                <div className={`theme-preview theme-preview-${option}`} />
                <span className="theme-label">{option.charAt(0).toUpperCase() + option.slice(1)}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="card-custom settings-notifications">
          <div className="settings-section-header">
            <FiBell className="settings-section-icon" />
            <h2 className="card-custom-title">Notifications</h2>
          </div>

          <div className="notification-list">
            {Object.entries(notifications).map(([key, value]) => (
              <div key={key} className="notification-item">
                <div>
                  <span className="notification-label">
                    {key.replace(/([A-Z])/g, ' $1').replace(/^./, (s) => s.toUpperCase())}
                  </span>
                </div>
                <label className="toggle-switch">
                  <input
                    type="checkbox"
                    checked={value}
                    onChange={() => toggleNotification(key)}
                  />
                  <span className="toggle-slider" />
                </label>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="settings-save">
        <button type="button" className="btn-primary-custom" onClick={handleSave}>
          <FiSave /> Save Changes
        </button>
      </div>

      {showToast && (
        <div className="settings-toast">
          <Toast message={toastMessage || "Settings saved successfully!"} type="success" />
        </div>
      )}
    </div>
  );
}

export default Settings;
