import React from 'react';
import { Link } from 'react-router-dom';
import './Footer.css';

const MapPinIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
    <circle cx="12" cy="10" r="3" />
  </svg>
);

const PhoneIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
  </svg>
);

const MailIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="4" width="20" height="16" rx="2" />
    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
  </svg>
);

const ClockIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" />
    <polyline points="12 6 12 12 16 14" />
  </svg>
);

const Footer = () => {
  const quickLinks = [
    { name: 'Home', path: '/' },
    { name: 'All Services', path: '/services' },
    { name: 'Book Appointment', path: '/book-appointment' },
    { name: 'Patient Reviews', path: '/reviews' },
    { name: 'About Us', path: '/about' },
  ];

  const services = [
    'Chronic Diseases',
    'Skin Disorders',
    'Child Health',
    'Womens Health',
    'Mental Wellness',
    'Allergies and Immunity',
  ];

  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-grid">
          <div className="footer-brand">
            <Link to="/" className="footer-logo">
              <div className="logo-circle">H</div>
              <div className="logo-text">
                <span className="logo-main">HomeoEase</span>
                <span className="logo-sub">Clinic</span>
              </div>
            </Link>
            <p className="footer-desc">
              Healing naturally with the power of homeopathy.
              Trusted by thousands of patients for gentle,
              effective, and holistic care.
            </p>
          </div>

          <div className="footer-col">
            <h3 className="footer-heading">Quick Links</h3>
            <ul className="footer-list">
              {quickLinks.map((link) => (
                <li key={link.path}>
                  <Link to={link.path} className="footer-link">
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="footer-col">
            <h3 className="footer-heading">Our Services</h3>
            <ul className="footer-list">
              {services.map((service) => (
                <li key={service}>
                  <span className="footer-text">{service}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="footer-col">
            <h3 className="footer-heading">Contact Us</h3>
            <ul className="footer-contact-list">
              <li>
                <span className="contact-icon"><MapPinIcon /></span>
                <div className="contact-info">
                  <span className="contact-label">Address</span>
                  <span className="contact-value">
                    123, Healing Street, Near City Hospital,
                    Mumbai, Maharashtra - 400001
                  </span>
                </div>
              </li>
              <li>
                <span className="contact-icon"><PhoneIcon /></span>
                <div className="contact-info">
                  <span className="contact-label">Phone</span>
                  <a href="tel:+919876543210" className="contact-value contact-link">
                    +91 98765 43210
                  </a>
                </div>
              </li>
              <li>
                <span className="contact-icon"><MailIcon /></span>
                <div className="contact-info">
                  <span className="contact-label">Email</span>
                  <a href="mailto:info@homeoease.com" className="contact-value contact-link">
                    info@homeoease.com
                  </a>
                </div>
              </li>
              <li>
                <span className="contact-icon"><ClockIcon /></span>
                <div className="contact-info">
                  <span className="contact-label">Hours</span>
                  <span className="contact-value">Mon - Sat: 9:00 AM to 7:00 PM</span>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="footer-bottom-container">
          <p>&copy; {new Date().getFullYear()} HomeoEase Clinic. All rights reserved.</p>
          <p>Designed with care for better health</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;