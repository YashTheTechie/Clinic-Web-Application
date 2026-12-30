import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import axiosInstance from '../../utils/axiosInstance';
import { useAuth } from '../../context/AuthContext';
import './Auth.css';

const AuthIcon = ({ name, size = 18 }) => {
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
    case 'calendar':
      return <svg {...props}><rect width="18" height="18" x="3" y="4" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg>;
    case 'pill':
      return <svg {...props}><path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z" /><path d="m8.5 8.5 7 7" /></svg>;
    case 'star':
      return <svg {...props}><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" /></svg>;
    case 'clipboard':
      return <svg {...props}><rect width="8" height="4" x="8" y="2" rx="1" /><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" /><path d="M12 11h4M12 16h4M8 11h.01M8 16h.01" /></svg>;
    case 'eye':
      return <svg {...props}><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" /><circle cx="12" cy="12" r="3" /></svg>;
    case 'eyeOff':
      return <svg {...props}><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" /><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" /><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" /><line x1="2" y1="2" x2="22" y2="22" /></svg>;
    default:
      return null;
  }
};

const benefits = [
  { icon: 'calendar', text: 'Book and manage your appointments easily' },
  { icon: 'pill', text: 'View your prescriptions and treatment plans' },
  { icon: 'star', text: 'Share your experience and write reviews' },
  { icon: 'clipboard', text: 'Track your health progress over time' },
];

const Login = () => {
  const [form, setForm] = useState({ email: '', password: '' });
  const [step, setStep] = useState('credentials'); // 'credentials' | 'otp'
  const [otpPurpose, setOtpPurpose] = useState('login'); // 'login' | 'register'
  const [pendingEmail, setPendingEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [resendCooldown, setResendCooldown] = useState(0);

  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  const { login } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setTimeout(() => setResendCooldown((prev) => prev - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendCooldown]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');
    setLoading(true);
    try {
      const res = await axiosInstance.post('/auth/login', form);
      if (res.data.requiresOtp) {
        setPendingEmail(res.data.email || form.email);
        setOtpPurpose('login');
        setOtp('');
        setStep('otp');
        setInfo(res.data.message || 'OTP sent to your email for 2-factor verification.');
        setResendCooldown(30);
      } else {
        login(res.data.token, res.data.patient);
        navigate('/');
      }
    } catch (err) {
      if (err.response?.status === 403 && err.response?.data?.requiresVerification) {
        setPendingEmail(err.response.data.email || form.email);
        setOtpPurpose('register');
        setOtp('');
        setStep('otp');
        setInfo(err.response.data.message || 'Please verify your email using the OTP we just sent.');
        setResendCooldown(30);
      } else {
        setError(err.response?.data?.message || 'Login failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');

    const trimmedOtp = otp.trim();
    if (trimmedOtp.length !== 6) {
      setError('Please enter the 6-digit OTP sent to your email.');
      return;
    }

    setLoading(true);
    try {
      const endpoint =
        otpPurpose === 'register' ? '/auth/verify-register-otp' : '/auth/verify-login-otp';
      const res = await axiosInstance.post(endpoint, {
        email: pendingEmail,
        otp: trimmedOtp,
      });
      login(res.data.token, res.data.patient);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid or expired OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (resendCooldown > 0 || resending) return;
    setError('');
    setInfo('');
    setResending(true);
    try {
      const res = await axiosInstance.post('/auth/resend-otp', {
        email: pendingEmail,
        purpose: otpPurpose,
      });
      setInfo(res.data.message || 'A new OTP has been sent to your email.');
      setResendCooldown(30);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to resend OTP. Please try again.');
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="auth-page-wrapper">
      <Navbar />

      <section className="auth-main-section">
        <div className="auth-grid">
          <div className="auth-left fade-in-up">
            <div>
              <span className="auth-tag">Patient Portal</span>
              <h1 className="auth-left-title">Welcome Back to HomeoEase</h1>
              <p className="auth-left-desc">
                Login to manage your appointments, view prescriptions
                and track your health journey with Dr. Priyanka Singh.
              </p>
            </div>
            <div className="auth-benefit-list">
              {benefits.map((b) => (
                <div key={b.text} className="auth-benefit-item">
                  <div className="auth-benefit-icon">
                    <AuthIcon name={b.icon} size={18} />
                  </div>
                  <div className="auth-benefit-text">{b.text}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="auth-form-box fade-in-up" style={{ animationDelay: '0.08s' }}>
            {step === 'otp' ? (
              <>
                <h2 className="auth-form-title">
                  {otpPurpose === 'register' ? 'Verify Your Email' : '2-Factor Verification'}
                </h2>
                <p className="auth-form-desc">
                  Enter the 6-digit OTP sent to <strong>{pendingEmail}</strong>.
                </p>

                {error && (
                  <div className="auth-error-box">
                    <p className="auth-error-text">{error}</p>
                  </div>
                )}

                {info && (
                  <div className="auth-info-box">
                    <p className="auth-info-text">{info}</p>
                  </div>
                )}

                <form onSubmit={handleVerifyOtp}>
                  <div className="auth-form-group">
                    <label className="auth-label">6-Digit OTP</label>
                    <input
                      className="auth-otp-input"
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      placeholder="••••••"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                      autoFocus
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    className="auth-submit-btn"
                    disabled={loading}
                  >
                    {loading
                      ? 'Verifying...'
                      : otpPurpose === 'register'
                      ? 'Verify & Sign In'
                      : 'Verify OTP & Login'}
                  </button>

                  <div className="auth-resend-row">
                    <button
                      type="button"
                      className="auth-text-btn muted"
                      onClick={() => { setStep('credentials'); setError(''); setInfo(''); }}
                    >
                      ← Back to login
                    </button>
                    <button
                      type="button"
                      className="auth-text-btn"
                      onClick={handleResendOtp}
                      disabled={resendCooldown > 0 || resending}
                    >
                      {resending
                        ? 'Sending...'
                        : resendCooldown > 0
                        ? `Resend OTP in ${resendCooldown}s`
                        : 'Resend OTP'}
                    </button>
                  </div>
                </form>
              </>
            ) : (
              <>
                <h2 className="auth-form-title">Patient Login</h2>
                <p className="auth-form-desc">Enter your credentials to access your account.</p>

                {error && (
                  <div className="auth-error-box">
                    <p className="auth-error-text">{error}</p>
                  </div>
                )}

                <form onSubmit={handleSubmit}>
                  <div className="auth-form-group">
                    <label className="auth-label">Email Address</label>
                    <input
                      className="auth-input"
                      type="email"
                      name="email"
                      placeholder="your@email.com"
                      value={form.email}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="auth-form-group">
                    <label className="auth-label">Password</label>
                    <div className="auth-password-box">
                      <input
                        className="auth-input with-icon"
                        type={showPass ? 'text' : 'password'}
                        name="password"
                        placeholder="Enter your password"
                        value={form.password}
                        onChange={handleChange}
                        required
                      />
                      <button
                        type="button"
                        className="auth-eye-btn"
                        onClick={() => setShowPass(!showPass)}
                        aria-label={showPass ? 'Hide password' : 'Show password'}
                      >
                        <AuthIcon name={showPass ? 'eyeOff' : 'eye'} size={18} />
                      </button>
                    </div>
                    <Link to="/forgot-password" className="auth-forgot-link">
                      Forgot password?
                    </Link>
                  </div>

                  <button
                    type="submit"
                    className="auth-submit-btn"
                    disabled={loading}
                  >
                    {loading ? 'Sending OTP...' : 'Login'}
                  </button>

                  <div className="auth-divider">
                    <div className="auth-divider-line" />
                    <span className="auth-divider-text">or</span>
                    <div className="auth-divider-line" />
                  </div>

                  <div className="auth-switch-row">
                    Don&apos;t have an account?{' '}
                    <Link to="/register" className="auth-switch-link">
                      Register here
                    </Link>
                  </div>
                </form>
              </>
            )}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Login;