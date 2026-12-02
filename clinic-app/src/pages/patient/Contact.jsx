import React, { useState } from 'react';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import axiosInstance from '../../utils/axiosInstance';

const styles = {
  pageWrapper: { minHeight: '100vh', display: 'flex', flexDirection: 'column', fontFamily: 'Plus Jakarta Sans, sans-serif' },
  container: { maxWidth: '1200px', margin: '0 auto', padding: '0 24px' },
  tag: { fontSize: '13px', fontWeight: '600', color: '#1a6b4a', textTransform: 'uppercase', letterSpacing: '0.08em' },
  hero: { background: '#f0faf5', padding: '70px 24px', textAlign: 'center' },
  heroTitle: { fontSize: '42px', fontWeight: '800', color: '#1a1a1a', margin: '8px 0 16px' },
  heroDesc: { fontSize: '17px', color: '#666', maxWidth: '560px', margin: '0 auto', lineHeight: '1.7' },
  mainSection: { padding: '80px 0', background: 'white', flex: 1 },
  mainGrid: { display: 'grid', gridTemplateColumns: '1fr 1.4fr', gap: '60px', alignItems: 'flex-start' },
  infoStack: { display: 'flex', flexDirection: 'column', gap: '20px' },
  infoCard: { background: '#f9fafb', borderRadius: '16px', padding: '24px', display: 'flex', gap: '16px', alignItems: 'flex-start' },
  infoIconBox: { width: '48px', height: '48px', background: '#d4eddf', color: '#1a6b4a', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  infoTitle: { fontSize: '14px', fontWeight: '700', color: '#1a1a1a', marginBottom: '4px' },
  infoValue: { fontSize: '14px', color: '#666', lineHeight: '1.6' },
  infoLink: { fontSize: '14px', color: '#1a6b4a', fontWeight: '500', textDecoration: 'none' },
  timingCard: { background: '#1a6b4a', borderRadius: '16px', padding: '24px' },
  timingTitle: { fontSize: '15px', fontWeight: '700', color: 'white', marginBottom: '16px' },
  timingRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid rgba(255,255,255,0.1)' },
  timingDay: { fontSize: '14px', color: '#a8d5bc', fontWeight: '500' },
  timingTime: { fontSize: '13px', color: 'white', fontWeight: '600', textAlign: 'right' },
  formBox: { background: 'white', borderRadius: '20px', padding: '40px', boxShadow: '0 4px 30px rgba(0,0,0,0.08)' },
  formTitle: { fontSize: '24px', fontWeight: '700', color: '#1a1a1a', marginBottom: '6px' },
  formDesc: { fontSize: '14px', color: '#999', marginBottom: '28px' },
  formGroup: { marginBottom: '20px' },
  formRow: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' },
  label: { display: 'block', fontSize: '13px', fontWeight: '600', color: '#444', marginBottom: '6px' },
  input: { width: '100%', padding: '12px 16px', border: '1.5px solid #e0e0e0', borderRadius: '10px', fontSize: '15px', outline: 'none', fontFamily: 'inherit', transition: 'border 0.2s', boxSizing: 'border-box' },
  textarea: { width: '100%', padding: '12px 16px', border: '1.5px solid #e0e0e0', borderRadius: '10px', fontSize: '15px', outline: 'none', fontFamily: 'inherit', resize: 'vertical', minHeight: '120px', boxSizing: 'border-box' },
  submitBtn: { width: '100%', padding: '14px', background: '#1a6b4a', color: 'white', border: 'none', borderRadius: '10px', fontSize: '16px', fontWeight: '700', cursor: 'pointer', fontFamily: 'inherit' },
  successBox: { background: '#f0faf5', borderRadius: '16px', padding: '40px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' },
  successIconWrap: {
    width: '64px',
    height: '64px',
    borderRadius: '50%',
    background: '#d1fae5',
    color: '#1a6b4a',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: '16px',
  },
  successTitle: { fontSize: '22px', fontWeight: '700', color: '#1a6b4a', marginBottom: '8px' },
  successDesc: { fontSize: '15px', color: '#666', lineHeight: '1.6', marginBottom: '24px' },
  successBtn: { padding: '12px 28px', background: '#1a6b4a', color: 'white', border: 'none', borderRadius: '10px', fontSize: '15px', fontWeight: '600', cursor: 'pointer', fontFamily: 'inherit' },
  errorBox: { background: '#fff0f0', border: '1px solid #ffcccc', borderRadius: '10px', padding: '12px 16px', marginBottom: '20px' },
  errorText: { fontSize: '14px', color: '#cc0000' },
  mapBox: { borderRadius: '20px', overflow: 'hidden', border: '1px solid #eee', marginTop: '60px' },
};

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
    <div style={styles.pageWrapper}>
      <Navbar />

      <section style={styles.hero}>
        <span style={styles.tag}>Get In Touch</span>
        <h1 style={styles.heroTitle}>Contact Us</h1>
        <p style={styles.heroDesc}>
          Have a question or want to book an appointment? We are here to help.
          Reach out to us and we will get back to you shortly.
        </p>
      </section>

      <section style={styles.mainSection}>
        <div style={styles.container}>
          <div style={styles.mainGrid}>

            <div style={styles.infoStack}>
              <div style={styles.infoCard}>
                <div style={styles.infoIconBox}><ContactIcon name="location" /></div>
                <div>
                  <div style={styles.infoTitle}>Clinic Address</div>
                  <div style={styles.infoValue}>
                    HomeoEase Clinic, Chembur Camp,
                    Mumbai - 400074, Maharashtra
                  </div>
                </div>
              </div>

              <div style={styles.infoCard}>
                <div style={styles.infoIconBox}><ContactIcon name="phone" /></div>
                <div>
                  <div style={styles.infoTitle}>Phone Number</div>
                  <a href="tel:+919876543210" style={styles.infoLink}>+91 98765 43210</a>
                </div>
              </div>

              <div style={styles.infoCard}>
                <div style={styles.infoIconBox}><ContactIcon name="mail" /></div>
                <div>
                  <div style={styles.infoTitle}>Email Address</div>
                  <a href="mailto:info@homeoease.com" style={styles.infoLink}>info@homeoease.com</a>
                </div>
              </div>

              <div style={styles.timingCard}>
                <div style={styles.timingTitle}>Clinic Timings</div>
                {[
                  { day: 'Monday - Saturday', time: '10:00 AM - 2:00 PM' },
                  { day: 'Monday - Saturday', time: '6:30 PM - 9:00 PM' },
                  { day: 'Sunday', time: 'Closed' },
                ].map((t, i) => (
                  <div key={i} style={styles.timingRow}>
                    <span style={styles.timingDay}>{t.day}</span>
                    <span style={{ ...styles.timingTime, color: t.time === 'Closed' ? '#ff8080' : 'white' }}>
                      {t.time}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div style={styles.formBox}>
              {submitted ? (
                <div style={styles.successBox}>
                  <div style={styles.successIconWrap}>
                    <ContactIcon name="success" />
                  </div>
                  <div style={styles.successTitle}>Message Sent Successfully!</div>
                  <div style={styles.successDesc}>
                    Thank you for reaching out! We have received your message
                    and will get back to you within 24 hours.
                  </div>
                  <button style={styles.successBtn} onClick={() => setSubmitted(false)}>
                    Send Another Message
                  </button>
                </div>
              ) : (
                <>
                  <h2 style={styles.formTitle}>Send Us a Message</h2>
                  <p style={styles.formDesc}>Fill the form below and we will respond within 24 hours.</p>

                  {error && (
                    <div style={styles.errorBox}>
                      <p style={styles.errorText}>{error}</p>
                    </div>
                  )}

                  <form onSubmit={handleSubmit}>
                    <div style={styles.formRow}>
                      <div style={styles.formGroup}>
                        <label style={styles.label}>Full Name</label>
                        <input style={styles.input} type="text" name="name" placeholder="Your full name" value={form.name} onChange={handleChange} required />
                      </div>
                      <div style={styles.formGroup}>
                        <label style={styles.label}>Phone Number</label>
                        <input style={styles.input} type="tel" name="phone" placeholder="+91 00000 00000" value={form.phone} onChange={handleChange} required />
                      </div>
                    </div>

                    <div style={styles.formGroup}>
                      <label style={styles.label}>Email Address</label>
                      <input style={styles.input} type="email" name="email" placeholder="your@email.com" value={form.email} onChange={handleChange} required />
                    </div>

                    <div style={styles.formGroup}>
                      <label style={styles.label}>Subject</label>
                      <input style={styles.input} type="text" name="subject" placeholder="What is this about?" value={form.subject} onChange={handleChange} required />
                    </div>

                    <div style={styles.formGroup}>
                      <label style={styles.label}>Message</label>
                      <textarea style={styles.textarea} name="message" placeholder="Describe your health concern or query..." value={form.message} onChange={handleChange} required />
                    </div>

                    <button type="submit" style={{ ...styles.submitBtn, opacity: loading ? 0.7 : 1 }} disabled={loading}>
                      {loading ? 'Sending...' : 'Send Message'}
                    </button>
                  </form>
                </>
              )}
            </div>

          </div>

          <div style={styles.mapBox}>
            <iframe
              title="HomeoEase Clinic Location"
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3771.4!2d72.8996!3d19.0596!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMTnCsDAzJzM0LjYiTiA3MsKwNTMnNTguNiJF!5e0!3m2!1sen!2sin!4v1234567890"
              width="100%"
              height="380"
              style={{ border: 0, display: 'block' }}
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