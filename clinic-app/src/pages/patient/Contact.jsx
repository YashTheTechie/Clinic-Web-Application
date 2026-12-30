import React, { useState } from 'react';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import axiosInstance from '../../utils/axiosInstance';
import './Contact.css';

const ContactIcon = ({ name, size = 22 }) => {
  const props = { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' };
  switch (name) {
    case 'location':
      return <svg {...props}><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" /><circle cx="12" cy="10" r="3" /></svg>;
    case 'phone':
      return <svg {...props}><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" /></svg>;
    case 'mail':
      return <svg {...props}><rect x="2" y="4" width="20" height="16" rx="2" /><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" /></svg>;
    case 'success':
      return <svg width={32} height={32} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg>;
    default:
      return null;
  }
};

const timings = [
  { day: 'Monday - Saturday', time: '10:00 AM - 2:00 PM' },
  { day: 'Monday - Saturday', time: '6:30 PM - 9:00 PM' },
  { day: 'Sunday', time: 'Closed' },
];

const Contact = () => {
  const [form, setForm] = useState({ name: '', phone: '', email: '', subject: '', message: '' });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await axiosInstance.post('/contacts/submit', form);
      setSubmitted(true);
      setForm({ name: '', phone: '', email: '', subject: '', message: '' });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send message. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-wrapper">
      <Navbar />

      <section className="contact-hero">
        <div className="container fade-in-up">
          <span className="contact-tag">Get In Touch</span>
          <h1 className="contact-hero-title">Contact Us</h1>
          <p className="contact-hero-desc">
            Have a question or want to book an appointment? We are here to help.
            Reach out to us and we will get back to you shortly.
          </p>
        </div>
      </section>

      <section className="contact-main-section">
        <div className="container">
          <div className="contact-main-grid">
            <div className="contact-info-stack fade-in-up">
              <div className="contact-info-card">
                <div className="contact-info-icon-box"><ContactIcon name="location" /></div>
                <div>
                  <div className="contact-info-title">Clinic Address</div>
                  <div className="contact-info-value">
                    HomeoEase Clinic, Chembur Camp,
                    Mumbai - 400074, Maharashtra
                  </div>
                </div>
              </div>

              <div className="contact-info-card">
                <div className="contact-info-icon-box"><ContactIcon name="phone" /></div>
                <div>
                  <div className="contact-info-title">Phone Number</div>
                  <a href="tel:+919876543210" className="contact-info-link">+91 98765 43210</a>
                </div>
              </div>

              <div className="contact-info-card">
                <div className="contact-info-icon-box"><ContactIcon name="mail" /></div>
                <div>
                  <div className="contact-info-title">Email Address</div>
                  <a href="mailto:info@homeoease.com" className="contact-info-link">info@homeoease.com</a>
                </div>
              </div>

              <div className="contact-timing-card">
                <div className="contact-timing-title">Clinic Timings</div>
                {timings.map((t, i) => (
                  <div key={i} className="contact-timing-row">
                    <span className="contact-timing-day">{t.day}</span>
                    <span className={`contact-timing-time ${t.time === 'Closed' ? 'closed' : ''}`}>
                      {t.time}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="contact-form-box fade-in-up" style={{ animationDelay: '0.1s' }}>
              {submitted ? (
                <div className="contact-success-box">
                  <div className="contact-success-icon">
                    <ContactIcon name="success" />
                  </div>
                  <div className="contact-success-title">Message Sent Successfully!</div>
                  <div className="contact-success-desc">
                    Thank you for reaching out! We have received your message
                    and will get back to you within 24 hours.
                  </div>
                  <button
                    type="button"
                    className="contact-success-btn"
                    onClick={() => setSubmitted(false)}
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <>
                  <h2 className="contact-form-title">Send Us a Message</h2>
                  <p className="contact-form-desc">Fill the form below and we will respond within 24 hours.</p>

                  {error && (
                    <div className="contact-error-box">
                      <p className="contact-error-text">{error}</p>
                    </div>
                  )}

                  <form onSubmit={handleSubmit}>
                    <div className="contact-form-row">
                      <div className="contact-form-group">
                        <label className="contact-label">Full Name</label>
                        <input
                          className="contact-input"
                          type="text"
                          name="name"
                          placeholder="Your full name"
                          value={form.name}
                          onChange={handleChange}
                          required
                        />
                      </div>
                      <div className="contact-form-group">
                        <label className="contact-label">Phone Number</label>
                        <input
                          className="contact-input"
                          type="tel"
                          name="phone"
                          placeholder="+91 00000 00000"
                          value={form.phone}
                          onChange={handleChange}
                          required
                        />
                      </div>
                    </div>

                    <div className="contact-form-group">
                      <label className="contact-label">Email Address</label>
                      <input
                        className="contact-input"
                        type="email"
                        name="email"
                        placeholder="your@email.com"
                        value={form.email}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <div className="contact-form-group">
                      <label className="contact-label">Subject</label>
                      <input
                        className="contact-input"
                        type="text"
                        name="subject"
                        placeholder="What is this about?"
                        value={form.subject}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <div className="contact-form-group">
                      <label className="contact-label">Message</label>
                      <textarea
                        className="contact-textarea"
                        name="message"
                        placeholder="Describe your health concern or query..."
                        value={form.message}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <button
                      type="submit"
                      className="contact-submit-btn"
                      disabled={loading}
                    >
                      {loading ? 'Sending...' : 'Send Message'}
                    </button>
                  </form>
                </>
              )}
            </div>
          </div>

          <div className="contact-map-box">
            <iframe
              title="HomeoEase Clinic Location"
              className="contact-map-iframe"
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3771.4!2d72.8996!3d19.0596!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMTnCsDAzJzM0LjYiTiA3MsKwNTMnNTguNiJF!5e0!3m2!1sen!2sin!4v1234567890"
              allowFullScreen=""
              loading="lazy"
            />
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Contact;