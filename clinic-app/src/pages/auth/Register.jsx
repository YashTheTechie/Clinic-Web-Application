import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import axiosInstance from '../../utils/axiosInstance';
import { useAuth } from '../../context/AuthContext';
import './Auth.css';

const EyeIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

const EyeOffIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
    <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
    <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
    <line x1="2" y1="2" x2="22" y2="22" />
  </svg>
);

const CheckCircleIcon = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
    <polyline points="22 4 12 14.01 9 11.01" />
  </svg>
);

const onboardingSteps = [
  'Fill in your basic personal details',
  'Verify your email with a 6-digit OTP',
  'Book your first appointment instantly',
  'Track your health journey online',
];

const Register = () => {
  const [form, setForm] = useState({
    fullName: '', email: '', phone: '', age: '',
    gender: '', password: '', confirmPassword: '',
  });
  const [step, setStep] = useState('details'); // 'details' | 'otp'
  const [pendingEmail, setPendingEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [resendCooldown, setResendCooldown] = useState(0);

  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setTimeout(() => setResendCooldown((prev) => prev - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendCooldown]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match. Please try again.');
      return;
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    setLoading(true);
    try {
      const res = await axiosInstance.post('/auth/register', {
        fullName: form.fullName,
        email: form.email,
        phone: form.phone,
        age: form.age,
        gender: form.gender,
        password: form.password,
      });

      if (res.data.requiresOtp) {
        setPendingEmail(res.data.email || form.email);
        setOtp('');
        setStep('otp');
        setInfo(res.data.message || 'A 6-digit OTP has been sent to your email.');
        setResendCooldown(30);
      } else {
        login(res.data.token, res.data.patient);
        setSubmitted(true);
        setTimeout(() => navigate('/'), 2000);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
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
      const res = await axiosInstance.post('/auth/verify-register-otp', {
        email: pendingEmail,
        otp: trimmedOtp,
      });
      login(res.data.token, res.data.patient);
      setSubmitted(true);
      setTimeout(() => navigate('/'), 2000);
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
        purpose: 'register',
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
              <span className="auth-tag">Join HomeoEase</span>
              <h1 className="auth-left-title">Create Your Patient Account</h1>
              <p className="auth-left-desc">
                Register to book appointments, track your treatment
                and connect with Dr. Priyanka Singh easily.
              </p>
            </div>

            <div className="auth-benefit-list">
              {onboardingSteps.map((text, i) => (
                <div key={text} className="auth-benefit-item">
                  <div
                    className="auth-benefit-icon"
                    style={{
                      background: 'var(--primary)',
                      color: '#ffffff',
                      fontWeight: 700,
                      fontSize: '14px',
                      borderRadius: '50%',
                    }}
                  >
                    {i + 1}
                  </div>
                  <div className="auth-benefit-text">{text}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="auth-form-box fade-in-up" style={{ animationDelay: '0.08s' }}>
            {submitted ? (
              <div
                className="scale-in"
                style={{
                  background: 'var(--primary-light)',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-lg)',
                  padding: '38px 26px',
                  textAlign: 'center',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                }}
              >
                <div
                  style={{
                    width: '64px',
                    height: '64px',
                    borderRadius: '50%',
                    background: 'var(--success-bg)',
                    color: 'var(--primary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: '16px',
                  }}
                >
                  <CheckCircleIcon />
                </div>
                <div className="auth-form-title" style={{ color: 'var(--primary)', marginBottom: '8px' }}>
                  Account Verified &amp; Created!
                </div>
                <p className="auth-form-desc" style={{ marginBottom: 0 }}>
                  Welcome to HomeoEase! Redirecting you to the home page...
                </p>
              </div>
            ) : step === 'otp' ? (
              <>
                <h2 className="auth-form-title">Verify Your Email</h2>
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
                    {loading ? 'Verifying...' : 'Verify & Complete Registration'}
                  </button>

                  <div className="auth-resend-row">
                    <button
                      type="button"
                      className="auth-text-btn muted"
                      onClick={() => { setStep('details'); setError(''); setInfo(''); }}
                    >
                      ← Change details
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
                <h2 className="auth-form-title">Patient Registration</h2>
                <p className="auth-form-desc">Create your free account in just a few steps.</p>

                {error && (
                  <div className="auth-error-box">
                    <p className="auth-error-text">{error}</p>
                  </div>
                )}

                <form onSubmit={handleSubmit}>
                  <div className="auth-form-group">
                    <label className="auth-label">Full Name</label>
                    <input
                      className="auth-input"
                      type="text"
                      name="fullName"
                      placeholder="Your full name"
                      value={form.fullName}
                      onChange={handleChange}
                      required
                    />
                  </div>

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

                  <div className="auth-form-row">
                    <div className="auth-form-group">
                      <label className="auth-label">Phone Number</label>
                      <input
                        className="auth-input"
                        type="tel"
                        name="phone"
                        placeholder="+91 00000 00000"
                        value={form.phone}
                        onChange={handleChange}
                        required
                      />
                    </div>
                    <div className="auth-form-group">
                      <label className="auth-label">Age</label>
                      <input
                        className="auth-input"
                        type="number"
                        name="age"
                        placeholder="Your age"
                        value={form.age}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  </div>

                  <div className="auth-form-group">
                    <label className="auth-label">Gender</label>
                    <select
                      className="auth-input"
                      name="gender"
                      value={form.gender}
                      onChange={handleChange}
                      required
                    >
                      <option value="">Select gender</option>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                    </select>
                  </div>

                  <div className="auth-form-group">
                    <label className="auth-label">Password</label>
                    <div className="auth-password-box">
                      <input
                        className="auth-input with-icon"
                        type={showPass ? 'text' : 'password'}
                        name="password"
                        placeholder="Min 6 characters"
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
                        {showPass ? <EyeOffIcon /> : <EyeIcon />}
                      </button>
                    </div>
                  </div>

                  <div className="auth-form-group">
                    <label className="auth-label">Confirm Password</label>
                    <div className="auth-password-box">
                      <input
                        className="auth-input with-icon"
                        type={showConfirm ? 'text' : 'password'}
                        name="confirmPassword"
                        placeholder="Repeat your password"
                        value={form.confirmPassword}
                        onChange={handleChange}
                        required
                      />
                      <button
                        type="button"
                        className="auth-eye-btn"
                        onClick={() => setShowConfirm(!showConfirm)}
                        aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                      >
                        {showConfirm ? <EyeOffIcon /> : <EyeIcon />}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="auth-submit-btn"
                    disabled={loading}
                  >
                    {loading ? 'Sending OTP...' : 'Continue & Verify Email'}
                  </button>

                  <div className="auth-switch-row" style={{ marginTop: '18px' }}>
                    Already have an account?{' '}
                    <Link to="/login" className="auth-switch-link">
                      Login here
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

export default Register;