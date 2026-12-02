import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const dropdownRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();
  const { patient, logout } = useAuth();

  const isActive = (path) => location.pathname === path;

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Services', path: '/services' },
    { name: 'Book Appointment', path: '/book-appointment' },
    { name: 'Reviews', path: '/reviews' },
    { name: 'About Us', path: '/about' },
    { name: 'Contact', path: '/contact' },
  ];

  // Close profile dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Close menus on route change
  useEffect(() => {
    setProfileOpen(false);
    setIsOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    logout();
    navigate('/');
    setIsOpen(false);
    setProfileOpen(false);
  };

  const firstName = patient?.fullName?.split(' ')[0] || 'Patient';
  const initial = firstName[0]?.toUpperCase() || 'P';

  return (
    <nav className="navbar">
      <div className="navbar-container">

        <Link to="/" className="navbar-logo">
          <div className="logo-circle">H</div>
          <div className="logo-text">
            <span className="logo-main">HomeoEase</span>
            <span className="logo-sub">Clinic</span>
          </div>
        </Link>

        {/* Desktop Links */}
        <div className="navbar-links">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className={`nav-link ${isActive(link.path) ? 'active' : ''}`}
            >
              {link.name}
            </Link>
          ))}
        </div>

        {/* Desktop Auth Section */}
        <div className="navbar-auth" style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
          {patient ? (
            <div ref={dropdownRef} style={{ position: 'relative' }}>
              <button
                onClick={() => setProfileOpen((prev) => !prev)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '6px 14px 6px 8px',
                  background: '#f0faf5',
                  border: '1px solid #d4eddf',
                  borderRadius: '99px',
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#1a6b4a',
                }}
              >
                <span
                  style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '50%',
                    background: '#1a6b4a',
                    color: 'white',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '13px',
                    fontWeight: '700',
                  }}
                >
                  {initial}
                </span>
                <span>{firstName}</span>
                <span style={{ fontSize: '11px', marginLeft: '2px' }}>▾</span>
              </button>

              {profileOpen && (
                <div
                  style={{
                    position: 'absolute',
                    right: 0,
                    top: 'calc(100% + 8px)',
                    width: '210px',
                    background: 'white',
                    borderRadius: '14px',
                    boxShadow: '0 10px 30px rgba(0, 0, 0, 0.12)',
                    border: '1px solid #eef2f0',
                    padding: '8px',
                    zIndex: 1000,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '4px',
                  }}
                >
                  <Link
                    to="/my-appointments"
                    onClick={() => setProfileOpen(false)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      padding: '10px 12px',
                      borderRadius: '8px',
                      fontSize: '14px',
                      fontWeight: '600',
                      color: isActive('/my-appointments') ? '#1a6b4a' : '#1a1a1a',
                      background: isActive('/my-appointments') ? '#f0faf5' : 'transparent',
                      textDecoration: 'none',
                    }}
                  >
                    <span>📅</span>
                    <span>My Appointments</span>
                  </Link>

                  <Link
                    to="/medivault"
                    onClick={() => setProfileOpen(false)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      padding: '10px 12px',
                      borderRadius: '8px',
                      fontSize: '14px',
                      fontWeight: '600',
                      color: isActive('/medivault') ? '#1a6b4a' : '#1a1a1a',
                      background: isActive('/medivault') ? '#f0faf5' : 'transparent',
                      textDecoration: 'none',
                    }}
                  >
                    <span>🗂️</span>
                    <span>MediVault</span>
                  </Link>

                  <div style={{ height: '1px', background: '#f0f0f0', margin: '4px 0' }} />

                  <button
                    onClick={handleLogout}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      width: '100%',
                      padding: '10px 12px',
                      borderRadius: '8px',
                      fontSize: '14px',
                      fontWeight: '600',
                      color: '#cc0000',
                      background: 'transparent',
                      border: 'none',
                      cursor: 'pointer',
                      fontFamily: 'inherit',
                      textAlign: 'left',
                    }}
                  >
                    <span>🚪</span>
                    <span>Logout</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link to="/login" className="btn-outline">Login</Link>
              <Link to="/register" className="btn-solid">Register</Link>
            </>
          )}
        </div>

        {/* Hamburger Menu Icon */}
        <button
          className="hamburger"
          onClick={() => setIsOpen(!isOpen)}
        >
          <span className={isOpen ? 'bar rotate-top' : 'bar'}></span>
          <span className={isOpen ? 'bar hide' : 'bar'}></span>
          <span className={isOpen ? 'bar rotate-bottom' : 'bar'}></span>
        </button>

      </div>

      {/* Mobile Menu */}
      <div className={`mobile-menu ${isOpen ? 'open' : ''}`}>
        {navLinks.map((link) => (
          <Link
            key={link.path}
            to={link.path}
            className={`mobile-link ${isActive(link.path) ? 'active' : ''}`}
            onClick={() => setIsOpen(false)}
          >
            {link.name}
          </Link>
        ))}

        {/* Mobile Auth Section */}
        <div className="mobile-auth" style={{ display: 'flex', flexDirection: 'column', gap: '10px', width: '100%', alignItems: 'center', marginTop: '15px' }}>
          {patient ? (
            <>
              <span style={{ fontSize: '14px', color: '#1a6b4a', fontWeight: '600', marginBottom: '5px' }}>
                Hi, {firstName}
              </span>
              <Link
                to="/my-appointments"
                onClick={() => setIsOpen(false)}
                style={{ fontSize: '14px', color: '#1a6b4a', fontWeight: '600', textDecoration: 'none' }}
              >
                My Appointments
              </Link>
              <Link
                to="/medivault"
                onClick={() => setIsOpen(false)}
                style={{ fontSize: '14px', color: '#1a6b4a', fontWeight: '600', textDecoration: 'none', marginBottom: '10px' }}
              >
                MediVault
              </Link>
              <button
                onClick={handleLogout}
                style={{ width: '100%', padding: '10px', background: '#fff0f0', border: '1px solid #ffcccc', borderRadius: '8px', fontSize: '14px', fontWeight: '600', color: '#cc0000', cursor: 'pointer' }}
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" onClick={() => setIsOpen(false)} className="btn-outline" style={{ width: '100%', textAlign: 'center' }}>Login</Link>
              <Link to="/register" onClick={() => setIsOpen(false)} className="btn-solid" style={{ width: '100%', textAlign: 'center' }}>Register</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;