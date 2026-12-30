import React from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import './AboutUs.css';

const AboutIcon = ({ name, size = 24 }) => {
  const props = { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' };
  switch (name) {
    case 'leaf':
      return <svg {...props}><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" /><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" /></svg>;
    case 'target':
      return <svg {...props}><circle cx="12" cy="12" r="10" /><circle cx="12" cy="12" r="6" /><circle cx="12" cy="12" r="2" /></svg>;
    case 'heart':
      return <svg {...props}><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" /></svg>;
    case 'award':
      return <svg {...props}><circle cx="12" cy="8" r="6" /><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11" /></svg>;
    case 'microscope':
      return <svg {...props}><path d="M6 18h8" /><path d="M3 22h18" /><path d="M14 22a7 7 0 1 0 0-14h-1" /><path d="M9 14h2" /><path d="M9 12a2 2 0 0 1-2-2V6h6v4a2 2 0 0 1-2 2Z" /><path d="M12 6V3a1 1 0 0 0-1-1H9a1 1 0 0 0-1 1v3" /></svg>;
    case 'clipboard':
      return <svg {...props}><rect x="8" y="2" width="8" height="4" rx="1" /><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" /><path d="M12 11h4" /><path d="M12 16h4" /><path d="M8 11h.01" /><path d="M8 16h.01" /></svg>;
    case 'support':
      return <svg {...props}><path d="M22 12h-4l-3 9L9 3l-3 9H2" /></svg>;
    default:
      return null;
  }
};

const missions = [
  { icon: 'leaf', title: 'Natural Healing', desc: 'We believe in treating the whole person naturally without harmful chemicals or side effects.' },
  { icon: 'target', title: 'Root Cause Treatment', desc: 'We do not just suppress symptoms. We find and treat the root cause for permanent lasting relief.' },
  { icon: 'heart', title: 'Patient First', desc: 'Every patient gets personalized attention and treatment tailored to their unique health needs.' },
];

const whyUs = [
  { icon: 'award', title: '15+ Years of Experience', desc: 'Dr. Priyanka Singh has over 15 years of clinical experience treating thousands of patients successfully.' },
  { icon: 'microscope', title: 'Classical Homeopathy', desc: 'We follow the original principles of classical homeopathy for the most effective and lasting results.' },
  { icon: 'clipboard', title: 'Detailed Consultation', desc: 'Every patient gets a thorough consultation to understand their complete health history and symptoms.' },
  { icon: 'support', title: 'Follow Up Support', desc: 'We provide complete follow up support and monitor your progress throughout the entire treatment.' },
];

const doctorStats = [
  { num: '5000+', label: 'Patients Treated' },
  { num: '15+', label: 'Years Experience' },
  { num: '200+', label: 'Conditions Treated' },
  { num: '95%', label: 'Success Rate' },
];

const AboutUs = () => {
  return (
    <div className="page-wrapper">
      <Navbar />

      {/* Hero */}
      <section className="about-hero">
        <div className="container fade-in-up">
          <span className="about-tag">Our Story</span>
          <h1 className="about-hero-title">About HomeoEase Clinic</h1>
          <p className="about-hero-desc">
            For over 15 years we have been healing patients naturally through the
            power of classical homeopathy. Our mission is to treat the root cause
            and restore lasting health naturally.
          </p>
        </div>
      </section>

      {/* Doctor Profile */}
      <section className="doctor-section">
        <div className="container">
          <div className="doctor-grid">
            <div className="doctor-image-box fade-in-up">
              <img
                src="https://images.unsplash.com/photo-1594824476967-48c8b964273f?w=600&q=80"
                alt="Dr. Priyanka Singh"
                className="doctor-image"
              />
            </div>

            <div className="fade-in-up" style={{ animationDelay: '0.1s' }}>
              <span className="about-tag">Meet Our Doctor</span>
              <h2 className="doctor-name">Dr. Priyanka Singh</h2>
              <p className="doctor-deg">BHMS, MD (Homeopathy) — Mumbai University</p>
              <p className="doctor-desc">
                Dr. Priyanka Singh is a highly experienced classical homeopathic physician
                based in Chembur Camp, Mumbai. She completed her BHMS and MD in Homeopathy
                from Mumbai University with distinction.
              </p>
              <p className="doctor-desc">
                With over 15 years of dedicated practice, she has successfully treated
                thousands of patients suffering from chronic and acute conditions. Her
                compassionate approach and deep knowledge of classical homeopathy has
                made HomeoEase Clinic one of the most trusted clinics in Mumbai.
              </p>
              <p className="doctor-desc">
                She specializes in chronic diseases, skin disorders, womens health,
                child health and mental wellness. Every patient receives a thorough
                consultation and a personalized treatment plan.
              </p>
              <div className="doctor-stats">
                {doctorStats.map((s) => (
                  <div key={s.label} className="doctor-stat-card">
                    <div className="doctor-stat-num">{s.num}</div>
                    <div className="doctor-stat-label">{s.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mission */}
      <section className="mission-section">
        <div className="container">
          <div className="section-header">
            <span className="about-tag">Our Values</span>
            <h2 className="section-title">What We Stand For</h2>
            <p className="section-desc">
              Everything we do is guided by our core principles of natural healing and patient care.
            </p>
          </div>
          <div className="mission-grid">
            {missions.map((m, index) => (
              <div
                key={m.title}
                className="mission-card fade-in-up"
                style={{ animationDelay: `${index * 0.08}s` }}
              >
                <div className="mission-icon-wrap">
                  <AboutIcon name={m.icon} size={28} />
                </div>
                <h3 className="mission-title">{m.title}</h3>
                <p className="mission-desc">{m.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Us */}
      <section className="why-section">
        <div className="container">
          <div className="why-grid">
            <div>
              <span className="about-tag">Why Choose Us</span>
              <h2 className="why-heading">
                Why Patients Trust Dr. Priyanka Singh
              </h2>
              <div className="why-list">
                {whyUs.map((item) => (
                  <div key={item.title} className="why-item">
                    <div className="why-icon-box">
                      <AboutIcon name={item.icon} size={22} />
                    </div>
                    <div>
                      <div className="why-title">{item.title}</div>
                      <div className="why-desc">{item.desc}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="why-image-box">
              <img
                src="https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=600&q=80"
                alt="Clinic"
                className="why-image"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Clinic Timings */}
      <section className="about-timing-section">
        <div className="container">
          <div className="section-header">
            <span className="about-tag">Visit Us</span>
            <h2 className="section-title">Clinic Timings</h2>
            <p className="section-desc">
              We are located at Chembur Camp, Mumbai. Walk in or book an appointment online.
            </p>
          </div>
          <div className="about-timing-grid">
            <div className="about-timing-card">
              <div className="about-timing-day">Monday to Saturday</div>
              <div className="about-timing-time">Morning: 10:00 AM - 2:00 PM</div>
              <div className="about-timing-time">Evening: 6:30 PM - 9:00 PM</div>
            </div>
            <div className="about-timing-card">
              <div className="about-timing-day">Sunday</div>
              <div className="about-timing-closed">Closed</div>
              <div className="about-timing-note">
                For emergencies call us on our number
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="cta-section">
        <div className="container cta-container">
          <h2 className="cta-title">Ready to Begin Your Healing?</h2>
          <p className="cta-desc">
            Book a consultation with Dr. Priyanka Singh today.
          </p>
          <Link to="/book-appointment" className="btn-accent">
            Book Appointment
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default AboutUs;