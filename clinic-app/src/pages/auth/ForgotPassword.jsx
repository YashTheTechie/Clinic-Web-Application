import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import axiosInstance from '../../utils/axiosInstance';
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

const recoverySteps = [
  'Enter your registered email address',
  'Check your inbox for the 6-digit reset OTP',
  'Enter the OTP and choose a new password',
  'Log back in with your updated credentials',
];

const ForgotPassword = () => {
  const [step, setStep] = useState('email'); // 'email' | 'reset' | 'done'
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  const navigate = useNavigate();

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setTimeout(() => setResendCooldown((prev) => prev - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendCooldown]);

  const handleRequestOtp = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');
    setLoading(true);
    try {
      const res = await axiosInstance.post('/auth/forgot-password', { email });
      setStep('reset');
      setInfo(res.data.message || 'If that email is registered, a password reset OTP has been sent.');
      setResendCooldown(30);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send reset OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');

    const trimmedOtp = otp.trim();
    if (trimmedOtp.length !== 6) {
      setError('Please enter the 6-digit OTP sent to your email.');
      return;
    }
    if (newPassword.length < 6) {
      setError('New password must be at least 6 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match. Please try again.');
      return;
    }

    setLoading(true);
    try {
      await axiosInstance.post('/auth/reset-password', {
        email,
        otp: trimmedOtp,
        newPassword,
      });
      setStep('done');
      setTimeout(() => navigate('/login'), 2500);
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
        email,
        purpose: 'reset',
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
              <span className="auth-tag">Account Recovery</span>
              <h1 className="auth-left-title">Reset Your Password</h1>
              <p className="auth-left-desc">
                No worries—verify your registered email with a 6-digit OTP and set a new password in seconds.
              </p>
            </div>

            <div className="auth-benefit-list">
              {recoverySteps.map((text, i) => (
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
            {step === 'done' ? (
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
                  Password Reset Successful!
                </div>
                <p className="auth-form-desc" style={{ marginBottom: '20px' }}>
                  Your password has been updated. Redirecting you to the login page...
                </p>
                <Link to="/login" className="auth-switch-link">
                  Go to Login now
                </Link>
              </div>
            ) : step === 'reset' ? (
              <>
                <h2 className="auth-form-title">Enter OTP &amp; New Password</h2>
                <p className="auth-form-desc">
                  Enter the 6-digit OTP sent to <strong>{email}</strong>.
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

                <form onSubmit={handleResetPassword}>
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

                  <div className="auth-form-group">
                    <label className="auth-label">New Password</label>
                    <div className="auth-password-box">
                      <input
                        className="auth-input with-icon"
                        type={showPass ? 'text' : 'password'}
                        placeholder="Min 6 characters"
                        value={newPassword}
                        onChange={(e) => { setNewPassword(e.target.value); if (error) setError(''); }}
                        required
                      />
                      <button
                        type="button"
                        className="auth-eye-btn"
                        onClick={() => setShowPass(!showPass)}
                        aria-label={showPass ? 'Hide new password' : 'Show new password'}
                      >
                        {showPass ? <EyeOffIcon /> : <EyeIcon />}
                      </button>
                    </div>
                  </div>

                  <div className="auth-form-group">
                    <label className="auth-label">Confirm New Password</label>
                    <div className="auth-password-box">
                      <input
                        className="auth-input with-icon"
                        type={showConfirm ? 'text' : 'password'}
                        placeholder="Repeat your new password"
                        value={confirmPassword}
                        onChange={(e) => { setConfirmPassword(e.target.value); if (error) setError(''); }}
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
                    {loading ? 'Resetting Password...' : 'Reset Password'}
                  </button>

                  <div className="auth-resend-row">
                    <button
                      type="button"
                      className="auth-text-btn muted"
                      onClick={() => { setStep('email'); setError(''); setInfo(''); }}
                    >
                      ← Change email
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
                <h2 className="auth-form-title">Forgot Password</h2>
                <p className="auth-form-desc">Enter your registered email to receive a reset OTP.</p>

                {error && (
                  <div className="auth-error-box">
                    <p className="auth-error-text">{error}</p>
                  </div>
                )}

                <form onSubmit={handleRequestOtp}>
                  <div className="auth-form-group">
                    <label className="auth-label">Email Address</label>
                    <input
                      className="auth-input"
                      type="email"
                      placeholder="your@email.com"
                      value={email}
                      onChange={(e) => { setEmail(e.target.value); if (error) setError(''); }}
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    className="auth-submit-btn"
                    disabled={loading}
                  >
                    {loading ? 'Sending OTP...' : 'Send Reset OTP'}
                  </button>

                  <div className="auth-switch-row" style={{ marginTop: '18px' }}>
                    Remember your password?{' '}
                    <Link to="/login" className="auth-switch-link">
                      Back to Login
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

export default ForgotPassword;