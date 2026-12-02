import React, { useEffect, useState } from 'react';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import axiosInstance from '../../utils/axiosInstance';
import './Reviews.css';

const Stars = ({ value }) => (
  <span className="stars">
    {[1, 2, 3, 4, 5].map((n) => (
      <span key={n} className={n <= value ? 'star active' : 'star'}>★</span>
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

  return (
    <div className="page-wrapper">
      <Navbar />

      <section className="reviews-hero">
        <div className="container">
          <span className="section-tag">Patient Reviews</span>
          <h1 className="page-title">What Our Patients Say</h1>
          {data.total > 0 && (
            <div className="rating-summary">
              <span className="rating-number">{data.average}</span>
              <Stars value={Math.round(data.average)} />
              <span className="rating-count">{data.total} verified reviews</span>
            </div>
          )}
        </div>
      </section>

      <section className="reviews-section">
        <div className="container">
          {loading ? (
            <p className="reviews-empty">Loading reviews...</p>
          ) : data.reviews.length === 0 ? (
            <p className="reviews-empty">
              No reviews yet. Complete an appointment to be the first!
            </p>
          ) : (
            <div className="reviews-grid">
              {data.reviews.map((r) => (
                <div key={r._id} className="review-card">
                  <Stars value={r.rating} />
                  <p className="review-text">“{r.comment}”</p>
                  <div className="review-footer">
                    <div className="review-avatar">
                      {r.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <strong>{r.name}</strong>
                      <small>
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