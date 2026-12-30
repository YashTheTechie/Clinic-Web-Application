import React, { useState } from 'react';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import axiosInstance from '../../utils/axiosInstance';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import './BookAppointment.css';

const PageIcon = ({ name }) => {
  const props = { width: 17, height: 17, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' };
  switch (name) {
    case 'location':
      return <svg {...props}><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" /><circle cx="12" cy="10" r="3" /></svg>;
    case 'doctor':
      return <svg {...props}><path d="M4.8 2.3A.3.3 0 1 0 5 2H4a2 2 0 0 0-2 2v5a6 6 0 0 0 6 6v0a6 6 0 0 0 6-6V4a2 2 0 0 0-2-2h-1a.2.2 0 1 0 .3.3" /><path d="M8 15v1a6 6 0 0 0 6 6v0a6 6 0 0 0 6-6v-4" /><circle cx="20" cy="10" r="2" /></svg>;
    case 'phone':
      return <svg {...props}><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" /></svg>;
    case 'success':
      return <svg width={32} height={32} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg>;
    default:
      return null;
  }
};

const services = [
  'Chronic Diseases', 'Skin Disorders', 'Child Health', 'Womens Health',
  'Mental Wellness', 'Immunity Boost', 'Joint and Bone', 'Respiratory Health',
  'Digestive Health', 'Eye Disorders', 'Dental and Oral', 'Acute Diseases', 'Other',
];

const slots = [
  '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM', '12:00 PM', '12:30 PM',
  '1:00 PM', '1:30 PM', '6:30 PM', '7:00 PM', '7:30 PM', '8:00 PM', '8:30 PM',
];

const timings = [
  { day: 'Mon - Sat Morning', time: '10:00 AM - 2:00 PM' },
  { day: 'Mon - Sat Evening', time: '6:30 PM - 9:00 PM' },
  { day: 'Sunday', time: 'Closed' },
];

const BookAppointment = () => {
  const [form, setForm] = useState({
    name: '', phone: '', email: '', age: '', gender: '',
    service: '', date: '', slot: '', issue: '', duration: '',
  });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { patient } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!patient) {
      navigate('/login');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const formattedPayload = {
        ...form,
        age: Number(form.age),
      };

      await axiosInstance.post('/appointments/book', formattedPayload);
      setSubmitted(true);
      setForm({ name: '', phone: '', email: '', age: '', gender: '', service: '', date: '', slot: '', issue: '', duration: '' });
    } catch (err) {
      setError(err.response?.data?.message || 'Booking failed. Please check server connections.');
    } finally {
      setLoading(false);
    }
  };

  const getTodayDate = () => new Date().toLocaleDateString('en-CA');

  return (
    <div className="page-wrapper">
      <Navbar />

      <section className="book-hero">
        <div className="container fade-in-up">
          <span className="book-tag">Schedule a Visit</span>
          <h1 className="book-hero-title">Book an Appointment</h1>
          <p className="book-hero-desc">
            Fill in your details below to book a consultation with Dr. Priyanka Singh at HomeoEase Clinic, Chembur Camp, Mumbai.
          </p>
        </div>
      </section>

      <section className="book-main-section">
        <div className="container">
          <div className="book-main-grid">
            {/* Left Info Column */}
            <div className="book-info-stack fade-in-up">
              <div className="book-info-card">
                <div className="book-info-title">Clinic Information</div>
                <div className="book-info-row">
                  <span className="book-info-icon-wrap"><PageIcon name="location" /></span>
                  <span className="book-info-text">HomeoEase Clinic, Chembur Camp, Mumbai - 400074</span>
                </div>
                <div className="book-info-row">
                  <span className="book-info-icon-wrap"><PageIcon name="doctor" /></span>
                  <span className="book-info-text">Dr. Priyanka Singh — BHMS, MD (Homeopathy)</span>
                </div>
                <div className="book-info-row">
                  <span className="book-info-icon-wrap"><PageIcon name="phone" /></span>
                  <span className="book-info-text">+91 98765 43210</span>
                </div>
              </div>

              <div className="book-timing-box">
                <div className="book-timing-title">Available Timings</div>
                {timings.map((t, i) => (
                  <div key={i} className="book-timing-row">
                    <span className="book-timing-day">{t.day}</span>
                    <span className={`book-timing-time ${t.time === 'Closed' ? 'closed' : ''}`}>
                      {t.time}
                    </span>
                  </div>
                ))}
              </div>

              <div className="book-note-card">
                <div className="book-note-title">Please Note</div>
                <ul className="book-note-list">
                  <li>First consultation takes 45–60 minutes.</li>
                  <li>Follow-up consultations take 20–30 minutes.</li>
                  <li>Please bring any previous reports or prescriptions.</li>
                  <li>Appointment confirmation will be sent via phone call.</li>
                </ul>
              </div>
            </div>

            {/* Right Form Column */}
            <div className="book-form-box fade-in-up" style={{ animationDelay: '0.1s' }}>
              {submitted ? (
                <div className="book-success-box">
                  <div className="book-success-icon">
                    <PageIcon name="success" />
                  </div>
                  <div className="book-success-title">Appointment Booked Successfully!</div>
                  <div className="book-success-desc">
                    Thank you! Your appointment request has been received. Dr. Priyanka Singh will confirm your appointment via phone call within 2 hours.
                  </div>
                  <button
                    type="button"
                    className="book-success-btn"
                    onClick={() => setSubmitted(false)}
                  >
                    Book Another Appointment
                  </button>
                </div>
              ) : (
                <>
                  <h2 className="book-form-title">Appointment Details</h2>
                  <p className="book-form-desc">All fields are required. We will confirm via call.</p>

                  {error && (
                    <div className="book-error-box">
                      <p className="book-error-text">{error}</p>
                    </div>
                  )}

                  <form onSubmit={handleSubmit}>
                    <div className="book-form-row">
                      <div className="book-form-group">
                        <label className="book-label">Full Name</label>
                        <input className="book-input" type="text" name="name" placeholder="Your full name" value={form.name} onChange={handleChange} required />
                      </div>
                      <div className="book-form-group">
                        <label className="book-label">Phone Number</label>
                        <input className="book-input" type="tel" name="phone" placeholder="+91 00000 00000" value={form.phone} onChange={handleChange} required />
                      </div>
                    </div>

                    <div className="book-form-group">
                      <label className="book-label">Email Address</label>
                      <input className="book-input" type="email" name="email" placeholder="your@email.com" value={form.email} onChange={handleChange} required />
                    </div>

                    <div className="book-form-row">
                      <div className="book-form-group">
                        <label className="book-label">Age</label>
                        <input className="book-input" type="number" name="age" placeholder="Your age" value={form.age} onChange={handleChange} required />
                      </div>
                      <div className="book-form-group">
                        <label className="book-label">Gender</label>
                        <select className="book-select" name="gender" value={form.gender} onChange={handleChange} required>
                          <option value="">Select gender</option>
                          <option value="male">Male</option>
                          <option value="female">Female</option>
                          <option value="other">Other</option>
                        </select>
                      </div>
                    </div>

                    <div className="book-form-group">
                      <label className="book-label">Service Required</label>
                      <select className="book-select" name="service" value={form.service} onChange={handleChange} required>
                        <option value="">Select a service</option>
                        {services.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </div>

                    <div className="book-form-row">
                      <div className="book-form-group">
                        <label className="book-label">Preferred Date</label>
                        <input className="book-input" type="date" name="date" min={getTodayDate()} value={form.date} onChange={handleChange} required />
                      </div>
                      <div className="book-form-group">
                        <label className="book-label">Preferred Time Slot</label>
                        <select className="book-select" name="slot" value={form.slot} onChange={handleChange} required>
                          <option value="">Select a slot</option>
                          {slots.map((s) => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="book-form-group">
                      <label className="book-label">Main Health Issue</label>
                      <textarea
                        className="book-textarea"
                        name="issue"
                        placeholder="Describe your symptoms and since when..."
                        value={form.issue}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <div className="book-form-group">
                      <label className="book-label">Duration of Problem</label>
                      <input className="book-input" type="text" name="duration" placeholder="e.g. 2 months, 1 year" value={form.duration} onChange={handleChange} required />
                    </div>

                    <button
                      type="submit"
                      className="book-submit-btn"
                      disabled={loading}
                    >
                      {loading ? 'Booking...' : 'Book Appointment'}
                    </button>
                  </form>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default BookAppointment;