import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import axiosInstance from '../../utils/axiosInstance';
import './Reviews.css';

const StarIcon = ({ filled }) => (
  <svg
    width="17"
    height="17"
    viewBox="0 0 24 24"
    fill={filled ? 'currentColor' : 'none'}
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={`rp-star ${filled ? 'active' : ''}`}
  >
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
  </svg>
);

const MessageIcon = () => (
  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
  </svg>
);

const Stars = ({ value }) => (
  <span className="rp-stars" aria-label={`${value} out of 5 stars`}>
    {[1, 2, 3, 4, 5].map((n) => (
      <StarIcon key={n} filled={n <= value} />
    ))}
  </span>
);

const Reviews = () => {
  const [data, setData] = useState({ average: 0, total: 0, reviews: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axiosInstance
      .get('/reviews')
      .then((res) => setData(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const averageDisplay = Number(data.average || 0).toFixed(1);

  return (
    <div className="page-wrapper">
      <Navbar />

      <section className="rp-hero">
        <div className="container fade-in-up">
          <span className="section-tag">Patient Reviews</span>
          <h1 className="page-title">What Our Patients Say</h1>
          <p className="rp-hero-desc">
            Real stories from patients who completed their treatment at HomeoEase Clinic.
          </p>

          {data.total > 0 && (
            <div className="rp-rating-summary">
              <span className="rp-rating-number">{averageDisplay}</span>
              <div className="rp-rating-meta">
                <Stars value={Math.round(data.average)} />
                <span className="rp-rating-count">
                  Based on {data.total} verified {data.total === 1 ? 'review' : 'reviews'}
                </span>
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="rp-section">
        <div className="container">
          {loading ? (
            <div className="rp-grid">
              {[1, 2, 3].map((n) => (
                <div key={n} className="rp-skeleton-card">
                  <div className="rp-skel-line short" />
                  <div className="rp-skel-line" />
                  <div className="rp-skel-line" />
                  <div className="rp-skel-line medium" />
                  <div className="rp-skel-footer">
                    <div className="rp-skel-circle" />
                    <div className="rp-skel-line short" />
                  </div>
                </div>
              ))}
            </div>
          ) : data.reviews.length === 0 ? (
            <div className="rp-empty fade-in-up">
              <div className="rp-empty-icon">
                <MessageIcon />
              </div>
              <p className="rp-empty-title">No reviews yet</p>
              <p className="rp-empty-sub">
                Complete an appointment to be the first to share your experience.
              </p>
              <Link to="/book-appointment" className="btn-primary">
                Book Appointment
              </Link>
            </div>
          ) : (
            <div className="rp-grid">
              {data.reviews.map((r, index) => (
                <div
                  key={r._id}
                  className="rp-card fade-in-up"
                  style={{ animationDelay: `${Math.min(index, 6) * 0.05}s` }}
                >
                  <Stars value={r.rating} />
                  <p className="rp-text">&ldquo;{r.comment}&rdquo;</p>
                  <div className="rp-footer">
                    <div className="rp-avatar">
                      {(r.name || 'P').charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <strong className="rp-name">{r.name}</strong>
                      <small className="rp-meta">
                        {r.service ? `${r.service} · ` : ''}
                        {new Date(r.createdAt).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </small>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Reviews;