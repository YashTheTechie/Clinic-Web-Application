import React, { useState } from 'react';
import './ReviewForm.css';

const ReviewForm = ({ appointmentId, onClose, onSubmitted }) => {
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!rating) return setError('Please select a star rating');
    if (!comment.trim()) return setError('Please write your feedback');

    try {
      setLoading(true);
      setError('');
      const res = await fetch('http://localhost:5000/api/reviews', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({ appointmentId, rating, comment }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Something went wrong');
      onSubmitted(appointmentId);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="review-overlay" onClick={onClose}>
      <form
        className="review-modal"
        onClick={(e) => e.stopPropagation()}
        onSubmit={handleSubmit}
      >
        <h3>How was your visit?</h3>

        <div className="star-input">
          {[1, 2, 3, 4, 5].map((n) => (
            <span
              key={n}
              className={n <= (hover || rating) ? 'star active' : 'star'}
              onClick={() => setRating(n)}
              onMouseEnter={() => setHover(n)}
              onMouseLeave={() => setHover(0)}
            >
              ★
            </span>
          ))}
        </div>

        <textarea
          rows="4"
          maxLength="500"
          placeholder="Share your experience..."
          value={comment}
          onChange={(e) => setComment(e.target.value)}
        />

        {error && <p className="review-error">{error}</p>}

        <div className="review-actions">
          <button type="button" className="review-cancel" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="review-submit" disabled={loading}>
            {loading ? 'Submitting...' : 'Submit Review'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ReviewForm;