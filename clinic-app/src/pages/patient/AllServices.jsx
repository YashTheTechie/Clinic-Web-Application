import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import './AllServices.css';

const img = (keywords, lock) =>
  `https://loremflickr.com/600/400/${keywords}?lock=${lock}`;

const allServices = [
  { image: img('doctor,health', 1), title: 'Chronic Diseases', desc: 'Long-term relief from diabetes, hypertension, arthritis and thyroid disorders.', conditions: ['Diabetes', 'Hypertension', 'Arthritis', 'Thyroid'] },
  { image: img('skincare,face', 2), title: 'Skin Disorders', desc: 'Natural and permanent treatment for all skin conditions without steroids.', conditions: ['Eczema', 'Psoriasis', 'Acne', 'Urticaria'] },
  { image: img('child,smile', 3), title: 'Child Health', desc: 'Safe and gentle homeopathic care for infants, toddlers and children.', conditions: ['Recurring Fever', 'Bedwetting', 'Tonsillitis', 'ADHD'] },
  { image: img('woman,wellness', 4), title: 'Womens Health', desc: 'Complete care for all stages of a womans life from puberty to menopause.', conditions: ['PCOS', 'Menstrual Disorders', 'Infertility', 'Menopause'] },
  { image: img('meditation,calm', 5), title: 'Mental Wellness', desc: 'Holistic treatment for mental and emotional health using classical homeopathy.', conditions: ['Anxiety', 'Depression', 'Insomnia', 'Stress'] },
  { image: img('fruits,healthy', 6), title: 'Immunity Boost', desc: 'Strengthen your natural defense system and prevent recurrent infections.', conditions: ['Low Immunity', 'Frequent Cold', 'Allergies', 'Fatigue'] },
  { image: img('knee,physiotherapy', 7), title: 'Joint and Bone', desc: 'Effective treatment for all joint and bone disorders without side effects.', conditions: ['Osteoporosis', 'Gout', 'Back Pain', 'Sciatica'] },
  { image: img('breathing,yoga', 8), title: 'Respiratory Health', desc: 'Natural treatment for all respiratory conditions including asthma.', conditions: ['Asthma', 'Bronchitis', 'Sinusitis', 'Allergic Rhinitis'] },
  { image: img('vegetables,salad', 9), title: 'Digestive Health', desc: 'Complete digestive care from acidity to irritable bowel syndrome.', conditions: ['IBS', 'Acidity', 'Constipation', 'Piles'] },
  { image: img('eye,vision', 10), title: 'Eye Disorders', desc: 'Homeopathic treatment for various eye conditions and vision problems.', conditions: ['Conjunctivitis', 'Dry Eyes', 'Stye', 'Weak Eyesight'] },
  { image: img('dentist,teeth', 11), title: 'Dental and Oral', desc: 'Natural remedies for dental pain, gum disease and oral health problems.', conditions: ['Toothache', 'Gum Disease', 'Mouth Ulcers', 'Bad Breath'] },
  { image: img('medicine,herbs', 12), title: 'Acute Diseases', desc: 'Quick and effective homeopathic treatment for sudden health conditions.', conditions: ['Fever', 'Cold and Flu', 'Headache', 'Food Poisoning'] },
];

const FALLBACK = 'https://placehold.co/600x400/e8f5ef/1a6b4a?text=Service';

const SearchIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
);

const CloseIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);

const ArrowIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="5" y1="12" x2="19" y2="12" />
    <polyline points="12 5 19 12 12 19" />
  </svg>
);

const AllServices = () => {
  const [search, setSearch] = useState('');

  const query = search.trim().toLowerCase();
  const filtered = allServices.filter(
    (s) =>
      s.title.toLowerCase().includes(query) ||
      s.conditions.some((c) => c.toLowerCase().includes(query))
  );

  return (
    <div className="page-wrapper">
      <Navbar />

      <section className="services-hero">
        <div className="container fade-in-up">
          <span className="section-tag">What We Treat</span>
          <h1 className="page-title">Our Complete Services</h1>
          <p className="page-desc">
            We provide homeopathic treatment for over 200 conditions.
            Find your condition below and book an appointment today.
          </p>

          <div className="search-wrapper">
            <span className="search-icon">
              <SearchIcon />
            </span>
            <input
              type="text"
              placeholder="Search condition or service..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="search-input"
              aria-label="Search condition or service"
            />
            {search && (
              <button
                type="button"
                className="search-clear-icon"
                onClick={() => setSearch('')}
                aria-label="Clear search"
              >
                <CloseIcon />
              </button>
            )}
          </div>

          {query && (
            <p className="search-count">
              Showing {filtered.length} {filtered.length === 1 ? 'service' : 'services'} for &ldquo;{search.trim()}&rdquo;
            </p>
          )}
        </div>
      </section>

      <section className="all-services-section">
        <div className="container">
          {filtered.length === 0 ? (
            <div className="no-results fade-in-up">
              <div className="no-results-icon">
                <SearchIcon />
              </div>
              <p className="no-results-title">No services found</p>
              <p className="no-results-sub">
                Try another keyword or clear your search to view all treatments.
              </p>
              <button type="button" onClick={() => setSearch('')} className="clear-btn">
                Clear Search
              </button>
            </div>
          ) : (
            <div className="services-grid-full">
              {filtered.map((service, index) => (
                <div
                  key={service.title}
                  className="service-card-full fade-in-up"
                  style={{ animationDelay: `${Math.min(index, 6) * 0.05}s` }}
                >
                  <div className="service-image">
                    <img
                      src={service.image}
                      alt={service.title}
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = FALLBACK;
                      }}
                    />
                  </div>
                  <div className="service-body">
                    <h3 className="service-title">{service.title}</h3>
                    <p className="service-desc">{service.desc}</p>
                    <div className="conditions-list">
                      {service.conditions.map((condition) => (
                        <span key={condition} className="condition-tag">
                          {condition}
                        </span>
                      ))}
                    </div>
                    <Link to="/book-appointment" className="service-btn">
                      <span>Book Consultation</span>
                      <ArrowIcon />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="cta-section">
        <div className="container cta-container">
          <h2 className="cta-title">Did Not Find Your Condition?</h2>
          <p className="cta-desc">Contact us directly and our doctor will guide you personally.</p>
          <div className="cta-buttons">
            <Link to="/book-appointment" className="btn-accent">Book Appointment</Link>
            <Link to="/contact" className="btn-white">Contact Us</Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default AllServices;