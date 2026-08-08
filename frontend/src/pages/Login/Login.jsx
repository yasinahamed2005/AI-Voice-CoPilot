import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiMic, FiMail, FiLock, FiUser, FiBriefcase } from 'react-icons/fi';
import Toast from '../../components/Toast/Toast';
import { api } from '../../services/api';
import './Login.css';

function Login() {
  const navigate = useNavigate();
  const [isSignUp, setIsSignUp] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('agent@company.com');
  const [password, setPassword] = useState('password123');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState('Inside Sales Representative');
  const [department, setDepartment] = useState('Enterprise Sales');
  
  const [loading, setLoading] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState('success');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setToastMessage('');

    try {
      if (isSignUp) {
        if (password !== confirmPassword) {
          throw new Error('Passwords do not match');
        }
        await api.signup({
          name,
          email,
          password,
          confirmPassword,
          role,
          department,
        });
        setToastType('success');
        setToastMessage('Account created successfully! Redirecting to workspace...');
      } else {
        await api.login(email, password);
        setToastType('success');
        setToastMessage('Welcome back! Redirecting to workspace...');
      }

      setTimeout(() => {
        navigate('/dashboard');
      }, 1000);
    } catch (error) {
      setToastType('error');
      setToastMessage(error.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-card">
      <div className="auth-logo">
        <div className="auth-logo-icon">
          <FiMic />
        </div>
      </div>

      <h1 className="auth-title">AI Voice Co-Pilot</h1>
      <p className="auth-subtitle">
        {isSignUp ? 'Create your sales representative account' : 'Sign in to your inside sales workspace'}
      </p>

      <div className="auth-tabs">
        <button
          type="button"
          className={`auth-tab ${!isSignUp ? 'active' : ''}`}
          onClick={() => { setIsSignUp(false); setToastMessage(''); }}
        >
          Sign In
        </button>
        <button
          type="button"
          className={`auth-tab ${isSignUp ? 'active' : ''}`}
          onClick={() => { setIsSignUp(true); setToastMessage(''); }}
        >
          Sign Up
        </button>
      </div>

      <form onSubmit={handleSubmit} className="login-form">
        {isSignUp && (
          <div className="login-field">
            <label className="form-label-custom" htmlFor="name">Full Name</label>
            <div className="login-input-wrapper">
              <FiUser className="login-input-icon" />
              <input
                id="name"
                type="text"
                className="form-control-custom login-input"
                placeholder="Alex Johnson"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required={isSignUp}
              />
            </div>
          </div>
        )}

        <div className="login-field">
          <label className="form-label-custom" htmlFor="email">Email Address</label>
          <div className="login-input-wrapper">
            <FiMail className="login-input-icon" />
            <input
              id="email"
              type="email"
              className="form-control-custom login-input"
              placeholder="you@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
        </div>

        <div className="login-field">
          <label className="form-label-custom" htmlFor="password">Password</label>
          <div className="login-input-wrapper">
            <FiLock className="login-input-icon" />
            <input
              id="password"
              type="password"
              className="form-control-custom login-input"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
        </div>

        {isSignUp && (
          <>
            <div className="login-field">
              <label className="form-label-custom" htmlFor="confirmPassword">Confirm Password</label>
              <div className="login-input-wrapper">
                <FiLock className="login-input-icon" />
                <input
                  id="confirmPassword"
                  type="password"
                  className="form-control-custom login-input"
                  placeholder="Re-enter password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required={isSignUp}
                />
              </div>
            </div>

            <div className="login-field">
              <label className="form-label-custom" htmlFor="role">Sales Role</label>
              <div className="login-input-wrapper">
                <FiBriefcase className="login-input-icon" />
                <select
                  id="role"
                  className="form-control-custom login-input"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                >
                  <option value="Inside Sales Representative">Inside Sales Representative</option>
                  <option value="Sales Manager">Sales Manager</option>
                  <option value="Account Executive">Account Executive</option>
                  <option value="Admin">Admin</option>
                </select>
              </div>
            </div>
          </>
        )}

        {!isSignUp && (
          <div className="login-options">
            <label className="login-remember">
              <input type="checkbox" defaultChecked />
              Remember me
            </label>
            <a href="#" onClick={(e) => { e.preventDefault(); setToastMessage('Please contact your administrator to reset password.'); setToastType('info'); }} className="login-forgot">
              Forgot password?
            </a>
          </div>
        )}

        <button type="submit" className="btn-primary-custom login-btn" disabled={loading}>
          {loading ? 'Processing...' : isSignUp ? 'Create Account' : 'Sign In'}
        </button>
      </form>

      {toastMessage && (
        <div className="login-toast">
          <Toast message={toastMessage} type={toastType} onClose={() => setToastMessage('')} />
        </div>
      )}
    </div>
  );
}

export default Login;
