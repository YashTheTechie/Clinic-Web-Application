import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import './Home.css';

const HomeIcon = ({ name, size = 24 }) => {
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
    case 'chronic':
      return (
        <svg {...props}>
          <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
        </svg>
      );
    case 'skin':
      return (
        <svg {...props}>
          <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
          <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
        </svg>
      );
    case 'child':
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="10" />
          <path d="M8 14s1.5 2 4 2 4-2 4-2" />
          <line x1="9" y1="9" x2="9.01" y2="9" />
          <line x1="15" y1="9" x2="15.01" y2="9" />
        </svg>
      );
    case 'womens':
      return (
        <svg {...props}>
          <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
        </svg>
      );
    case 'mental':
      return (
        <svg {...props}>
          <path d="M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z" />
          <path d="M12 5a3 3 0 1 1 5.997.125 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18Z" />
          <path d="M15 13a4.5 4.5 0 0 1-3-4 4.5 4.5 0 0 1-3 4" />
        </svg>
      );
    case 'immunity':
      return (
        <svg {...props}>
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      );
    case 'award':
      return (
        <svg {...props}>
          <circle cx="12" cy="8" r="6" />
          <path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11" />
        </svg>
      );
    case 'check':
      return (
        <svg {...props}>
          <polyline points="20 6 9 17 4 12" />
        </svg>
      );
    case 'arrow':
      return (
        <svg {...props}>
          <line x1="5" y1="12" x2="19" y2="12" />
          <polyline points="12 5 19 12 12 19" />
        </svg>
      );
    default:
      return null;
  }
};

const services = [
  { icon: 'chronic', title: 'Chronic Diseases', desc: 'Long-term relief from diabetes, hypertension, arthritis and more.' },
  { icon: 'skin', title: 'Skin Disorders', desc: 'Natural treatment for eczema, psoriasis, acne and allergies.' },
  { icon: 'child', title: 'Child Health', desc: 'Safe and gentle homeopathic care for infants and children.' },
  { icon: 'womens', title: 'Womens Health', desc: 'Hormonal balance, PCOS, menstrual disorders and menopause care.' },
  { icon: 'mental', title: 'Mental Wellness', desc: 'Anxiety, depression, stress and sleep disorder treatment.' },
  { icon: 'immunity', title: 'Immunity Boost', desc: 'Strengthen your immune system naturally and effectively.' },
];

const reviews = [
  { name: 'Priya Sharma', rating: 5, comment: 'Dr. treated my chronic migraine that no allopathic doctor could cure. Truly amazing results!', location: 'Mumbai' },
  { name: 'Rahul Mehta', rating: 5, comment: 'My son recurring fever stopped completely after homeopathic treatment. Highly recommended!', location: 'Pune' },
  { name: 'Sunita Patel', rating: 5, comment: 'I had severe skin allergy for 3 years. After 2 months of treatment my skin is completely clear!', location: 'Thane' },
];

const stats = [
  { label: 'Happy Patients', end: 5000, suffix: '+' },
  { label: 'Years Experience', end: 15, suffix: '+' },
  { label: 'Diseases Treated', end: 200, suffix: '+' },
  { label: 'Success Rate', end: 95, suffix: '%' },
];

const StatCard = ({ label, end, suffix }) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let start = 0;
    const increment = end / (2000 / 16);
    const timer = setInterval(() => {
      start += increment;
      if (start >= end) {
        setCount(end);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, 16);
    return () => clearInterval(timer);
  }, [end]);

  return (
    <div className="stat-card">
      <div className="stat-number">{count.toLocaleString()}{suffix}</div>
      <div className="stat-label">{label}</div>
    </div>
  );
};

const Home = () => {
  return (
    <div className="page-wrapper">
      <Navbar />

      {/* Hero */}
      <section className="hero-section">
        <div className="container">
          <div className="hero-grid">
            <div className="hero-content fade-in-up">
              <span className="hero-badge">
                <span className="hero-badge-dot" />
                Natural Healing · Trusted Care
              </span>
              <h1 className="hero-title">
                Heal Naturally with <span className="text-primary">HomeoEase</span> Clinic
              </h1>
              <p className="hero-desc">
                Experience the power of classical homeopathy. We treat the root cause,
                not just the symptoms — bringing lasting relief through safe, gentle,
                and effective natural medicine.
              </p>
              <div className="hero-buttons">
                <Link to="/book-appointment" className="btn-primary btn-with-icon">
                  <span>Book Appointment</span>
                  <HomeIcon name="arrow" size={18} />
                </Link>
                <Link to="/services" className="btn-secondary">Our Services</Link>
              </div>
              <div className="hero-badges">
                <span className="trust-badge">
                  <span className="trust-icon"><HomeIcon name="check" size={14} /></span>
                  15+ Years Experience
                </span>
                <span className="trust-badge">
                  <span className="trust-icon"><HomeIcon name="check" size={14} /></span>
                  5,000+ Patients
                </span>
                <span className="trust-badge">
                  <span className="trust-icon"><HomeIcon name="check" size={14} /></span>
                  Natural &amp; Safe
                </span>
              </div>
            </div>

            <div className="hero-image-wrapper fade-in-up" style={{ animationDelay: '0.12s' }}>
              <div className="hero-image-box">
                <img
                  src="https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=600&q=80"
                  alt="Doctor"
                  className="hero-image"
                />
              </div>
              <div className="hero-floating-card">
                <div className="floating-icon">
                  <HomeIcon name="award" size={22} />
                </div>
                <div>
                  <div className="floating-title">95% Success Rate</div>
                  <div className="floating-sub">Trusted by patients</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="stats-section">
        <div className="container">
          <div className="stats-grid">
            {stats.map((stat) => (
              <StatCard key={stat.label} {...stat} />
            ))}
          </div>
        </div>
      </section>

      {/* Services */}
      <section className="services-section">
        <div className="container">
          <div className="section-header">
            <span className="section-tag">What We Treat</span>
            <h2 className="section-title">Our Specialised Services</h2>
            <p className="section-desc">
              We offer comprehensive homeopathic treatment for a wide range of acute and chronic conditions.
            </p>
          </div>
          <div className="services-grid">
            {services.map((service, index) => (
              <div
                key={service.title}
                className="service-card fade-in-up"
                style={{ animationDelay: `${index * 0.06}s` }}
              >
                <div className="service-icon">
                  <HomeIcon name={service.icon} size={24} />
                </div>
                <h3 className="service-title">{service.title}</h3>
                <p className="service-desc">{service.desc}</p>
              </div>
            ))}
          </div>
          <div className="section-cta">
            <Link to="/services" className="btn-secondary">View All Services</Link>
          </div>
        </div>
      </section>

      {/* Reviews */}
      <section className="reviews-section">
        <div className="container">
          <div className="section-header">
            <span className="section-tag">Patient Stories</span>
            <h2 className="section-title">What Our Patients Say</h2>
          </div>
          <div className="reviews-grid">
            {reviews.map((review, index) => (
              <div
                key={review.name}
                className="review-card fade-in-up"
                style={{ animationDelay: `${index * 0.08}s` }}
              >
                <div className="stars" aria-label={`${review.rating} out of 5 stars`}>
                  {'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}
                </div>
                <p className="review-comment">"{review.comment}"</p>
                <div className="reviewer">
                  <div className="reviewer-avatar">{review.name[0]}</div>
                  <div>
                    <div className="reviewer-name">{review.name}</div>
                    <div className="reviewer-location">{review.location}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="section-cta">
            <Link to="/reviews" className="btn-secondary">Read All Reviews</Link>
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="cta-section">
        <div className="container cta-container">
          <h2 className="cta-title">Ready to Start Your Healing Journey?</h2>
          <p className="cta-desc">
            Book your appointment today and take the first step towards natural, lasting health.
          </p>
          <Link to="/book-appointment" className="btn-accent btn-with-icon">
            <span>Book Appointment Now</span>
            <HomeIcon name="arrow" size={18} />
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Home;