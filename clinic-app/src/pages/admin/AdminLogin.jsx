import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axiosInstance from '../../utils/axiosInstance';
import { useTheme } from '../../context/ThemeContext';
import './AdminLogin.css';

const LoginIcon = ({ name, size = 18 }) => {
  const props = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
  };

  switch (name) {
    case 'stats':
      return (
        <svg {...props}>
          <line x1="18" y1="20" x2="18" y2="10" />
          <line x1="12" y1="20" x2="12" y2="4" />
          <line x1="6" y1="20" x2="6" y2="14" />
        </svg>
      );
    case 'calendar':
      return (
        <svg {...props}>
          <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
          <line x1="16" y1="2" x2="16" y2="6" />
          <line x1="8" y1="2" x2="8" y2="6" />
          <line x1="3" y1="10" x2="21" y2="10" />
        </svg>
      );
    case 'rx':
      return (
        <svg {...props}>
          <path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z" />
          <path d="m8.5 8.5 7 7" />
        </svg>
      );
    case 'history':
      return (
        <svg {...props}>
          <rect x="8" y="2" width="8" height="4" rx="1" />
          <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
          <path d="M12 11h4" />
          <path d="M12 16h4" />
          <path d="M8 11h.01" />
          <path d="M8 16h.01" />
        </svg>
      );
    case 'eye':
      return (
        <svg {...props}>
          <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
          <circle cx="12" cy="12" r="3" />
        </svg>
      );
    case 'eyeOff':
      return (
        <svg {...props}>
          <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
          <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
          <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
          <line x1="2" y1="2" x2="22" y2="22" />
        </svg>
      );
    case 'sun':
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
        </svg>
      );
    case 'moon':
      return (
        <svg {...props}>
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
        </svg>
      );
    default:
      return null;
  }
};

const features = [
  { icon: 'stats', text: 'View clinic statistics and patient count' },
  { icon: 'calendar', text: 'Manage and attend appointments' },
  { icon: 'rx', text: 'Add prescriptions for patients' },
  { icon: 'history', text: 'View complete appointment history' },
];

const AdminLogin = () => {
  const [form, setForm] = useState({ username: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { isDark, toggleTheme } = useTheme();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await axiosInstance.post('/admin/login', {
        username: form.username.trim(),
        password: form.password,
      });

      if (res.data?.token) {
        localStorage.setItem('adminToken', res.data.token);
        navigate('/admin');
      } else {
        throw new Error('Authentication token missing from response.');
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Invalid credentials. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="al-wrapper">
      <button
        type="button"
        className="al-theme-btn"
        onClick={toggleTheme}
        aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        title={isDark ? 'Light mode' : 'Dark mode'}
      >
        <LoginIcon name={isDark ? 'sun' : 'moon'} size={18} />
      </button>

      {/* Left Panel */}
      <div className="al-left-panel">
        <div className="al-left-inner fade-in-up">
          <div className="al-logo-badge">H</div>
          <div className="al-clinic-name">HomeoEase Clinic</div>
          <div className="al-clinic-sub">Chembur Camp, Mumbai</div>
          <div className="al-panel-title">Doctor Admin Panel</div>
          <div className="al-panel-desc">
            Manage your clinic, appointments and patient records all from one simple dashboard.
          </div>
          <div className="al-feature-list">
            {features.map((f) => (
              <div key={f.text} className="al-feature-item">
                <div className="al-feature-icon">
                  <LoginIcon name={f.icon} size={18} />
                </div>
                <div className="al-feature-text">{f.text}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Panel Form Layout */}
      <div className="al-right-panel">
        <div className="al-form-box fade-in-up" style={{ animationDelay: '0.08s' }}>
          <span className="al-badge">Admin Access Only</span>
          <h2 className="al-form-title">Doctor Login</h2>
          <p className="al-form-desc">Enter your credentials to access the admin panel.</p>

          {error && (
            <div className="al-error-box">
              <p className="al-error-text">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="al-form-group">
              <label className="al-label">Username</label>
              <input
                className="al-input"
                type="text"
                name="username"
                placeholder="Enter admin username"
                value={form.username}
                onChange={handleChange}
                required
              />
            </div>

            <div className="al-form-group">
              <label className="al-label">Password</label>
              <div className="al-password-box">
                <input
                  className="al-input with-icon"
                  type={showPass ? 'text' : 'password'}
                  name="password"
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={handleChange}
                  required
                />
                <button
                  type="button"
                  className="al-eye-btn"
                  onClick={() => setShowPass(!showPass)}
                  aria-label={showPass ? 'Hide password' : 'Show password'}
                >
                  <LoginIcon name={showPass ? 'eyeOff' : 'eye'} size={18} />
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="al-submit-btn"
              disabled={loading}
            >
              {loading ? 'Logging in...' : 'Login to Dashboard'}
            </button>
          </form>

          <Link to="/" className="al-back-link">
            ← Back to Patient Website
          </Link>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;