import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axiosInstance from '../../utils/axiosInstance';

const styles = {
  pageWrapper: { minHeight: '100vh', display: 'flex', fontFamily: 'Plus Jakarta Sans, sans-serif', background: '#f0faf5' },
  leftPanel: { width: '45%', background: '#1a6b4a', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', padding: '60px 48px', color: 'white' },
  logoCircle: { width: '72px', height: '72px', background: 'rgba(255,255,255,0.15)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '32px', fontWeight: '800', color: 'white', marginBottom: '24px' },
  clinicName: { fontSize: '28px', fontWeight: '800', color: 'white', marginBottom: '4px' },
  clinicSub: { fontSize: '14px', color: '#a8d5bc', marginBottom: '48px' },
  panelTitle: { fontSize: '22px', fontWeight: '700', color: 'white', marginBottom: '12px', textAlign: 'center' },
  panelDesc: { fontSize: '15px', color: '#a8d5bc', lineHeight: '1.7', textAlign: 'center', marginBottom: '48px' },
  featureList: { display: 'flex', flexDirection: 'column', gap: '16px', width: '100%' },
  featureItem: { display: 'flex', gap: '12px', alignItems: 'center' },
  featureIcon: { width: '40px', height: '40px', background: 'rgba(255,255,255,0.12)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', flexShrink: 0 },
  featureText: { fontSize: '14px', color: '#d4eddf' },
  rightPanel: { flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '60px 48px' },
  formBox: { background: 'white', borderRadius: '20px', padding: '48px', boxShadow: '0 4px 30px rgba(0,0,0,0.08)', width: '100%', maxWidth: '420px' },
  formTitle: { fontSize: '26px', fontWeight: '800', color: '#1a1a1a', marginBottom: '6px' },
  formDesc: { fontSize: '14px', color: '#999', marginBottom: '32px' },
  formGroup: { marginBottom: '20px' },
  label: { display: 'block', fontSize: '13px', fontWeight: '600', color: '#444', marginBottom: '6px' },
  input: { width: '100%', padding: '13px 16px', border: '1.5px solid #e0e0e0', borderRadius: '10px', fontSize: '15px', outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box', transition: 'border 0.2s' },
  passwordBox: { position: 'relative' },
  eyeBtn: { position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#888', padding: 0 },
  submitBtn: { width: '100%', padding: '14px', background: '#1a6b4a', color: 'white', border: 'none', borderRadius: '10px', fontSize: '16px', fontWeight: '700', cursor: 'pointer', fontFamily: 'inherit', marginTop: '8px' },
  errorBox: { background: '#fff0f0', border: '1px solid #ffcccc', borderRadius: '10px', padding: '12px 16px', marginBottom: '20px' },
  errorText: { fontSize: '14px', color: '#cc0000' },
  backLink: { display: 'block', textAlign: 'center', marginTop: '20px', fontSize: '14px', color: '#1a6b4a', fontWeight: '600', textDecoration: 'none' },
  badge: { display: 'inline-block', background: '#fff8e6', color: '#b07800', fontSize: '12px', fontWeight: '600', padding: '4px 12px', borderRadius: '99px', marginBottom: '24px', border: '1px solid #f4d58d' },
};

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
    default:
      return null;
  }
};

const AdminLogin = () => {
  const [form, setForm] = useState({ username: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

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
    <div style={styles.pageWrapper}>
      {/* Left Panel */}
      <div style={styles.leftPanel}>
        <div style={styles.logoCircle}>H</div>
        <div style={styles.clinicName}>HomeoEase Clinic</div>
        <div style={styles.clinicSub}>Chembur Camp, Mumbai</div>
        <div style={styles.panelTitle}>Doctor Admin Panel</div>
        <div style={styles.panelDesc}>
          Manage your clinic, appointments and patient records all from one simple dashboard.
        </div>
        <div style={styles.featureList}>
          {[
            { icon: 'stats', text: 'View clinic statistics and patient count' },
            { icon: 'calendar', text: 'Manage and attend appointments' },
            { icon: 'rx', text: 'Add prescriptions for patients' },
            { icon: 'history', text: 'View complete appointment history' },
          ].map((f) => (
            <div key={f.text} style={styles.featureItem}>
              <div style={styles.featureIcon}>
                <LoginIcon name={f.icon} size={18} />
              </div>
              <div style={styles.featureText}>{f.text}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Right Panel Form Layout */}
      <div style={styles.rightPanel}>
        <div style={styles.formBox}>
          <span style={styles.badge}>Admin Access Only</span>
          <h2 style={styles.formTitle}>Doctor Login</h2>
          <p style={styles.formDesc}>Enter your credentials to access the admin panel.</p>

          {error && (
            <div style={styles.errorBox}>
              <p style={styles.errorText}>{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div style={styles.formGroup}>
              <label style={styles.label}>Username</label>
              <input
                style={styles.input}
                type="text"
                name="username"
                placeholder="Enter admin username"
                value={form.username}
                onChange={handleChange}
                required
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Password</label>
              <div style={styles.passwordBox}>
                <input
                  style={styles.input}
                  type={showPass ? 'text' : 'password'}
                  name="password"
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={handleChange}
                  required
                />
                <button
                  type="button"
                  style={styles.eyeBtn}
                  onClick={() => setShowPass(!showPass)}
                  aria-label={showPass ? 'Hide password' : 'Show password'}
                >
                  <LoginIcon name={showPass ? 'eyeOff' : 'eye'} size={18} />
                </button>
              </div>
            </div>

            <button
              type="submit"
              style={{ ...styles.submitBtn, opacity: loading ? 0.7 : 1 }}
              disabled={loading}
            >
              {loading ? 'Logging in...' : 'Login to Dashboard'}
            </button>
          </form>

          <Link to="/" style={styles.backLink}>
            ← Back to Patient Website
          </Link>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;