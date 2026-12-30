import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import axiosInstance from '../../utils/axiosInstance';
import './MyAppointments.css';

const Icon = ({ name, size = 15 }) => {
  const props = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    style: { flexShrink: 0 },
  };
  switch (name) {
    case 'calendar':
      return <svg {...props}><rect width="18" height="18" x="3" y="4" rx="2" /><line x1="16" x2="16" y1="2" y2="6" /><line x1="8" x2="8" y1="2" y2="6" /><line x1="3" x2="21" y1="10" y2="10" /></svg>;
    case 'clock':
      return <svg {...props}><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>;
    case 'user':
      return <svg {...props}><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>;
    case 'phone':
      return <svg {...props}><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" /></svg>;
    case 'card':
      return <svg {...props}><rect width="20" height="14" x="2" y="5" rx="2" /><line x1="2" x2="22" y1="10" y2="10" /></svg>;
    case 'check':
      return <svg {...props}><polyline points="20 6 9 17 4 12" /></svg>;
    case 'lock':
      return <svg {...props}><rect width="18" height="11" x="3" y="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>;
    default:
      return null;
  }
};

const slots = [
  '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM',
  '12:00 PM', '12:30 PM', '1:00 PM', '1:30 PM',
  '6:30 PM', '7:00 PM', '7:30 PM', '8:00 PM', '8:30 PM',
];

const MyAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('All');

  // Cancel modal
  const [showCancel, setShowCancel] = useState(false);
  const [cancelId, setCancelId] = useState(null);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelError, setCancelError] = useState('');
  const [cancelling, setCancelling] = useState(false);

  // Update modal
  const [showUpdate, setShowUpdate] = useState(false);
  const [updateAppt, setUpdateAppt] = useState(null);
  const [newDate, setNewDate] = useState('');
  const [newSlot, setNewSlot] = useState('');
  const [slotFullMsg, setSlotFullMsg] = useState('');
  const [updating, setUpdating] = useState(false);

  // Review modal
  const [reviewedIds, setReviewedIds] = useState([]);
  const [showReview, setShowReview] = useState(false);
  const [reviewApptId, setReviewApptId] = useState(null);
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [reviewError, setReviewError] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    fetchAppointments();
    fetchReviewedIds();
  }, []);

  const fetchAppointments = async () => {
    try {
      const res = await axiosInstance.get('/appointments/my');
      setAppointments(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error('Fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchReviewedIds = async () => {
    try {
      const res = await axiosInstance.get('/reviews/mine');
      setReviewedIds(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error('Reviewed fetch error:', err);
    }
  };

  const todayStr = new Date().toISOString().split('T')[0];

  const filtered = appointments.filter((a) => {
    const apptDate = a.date?.split('T')[0] || '';
    const status = a.status?.toLowerCase();
    if (tab === 'Upcoming') return apptDate >= todayStr && status === 'pending';
    if (tab === 'Attended') return status === 'attended' || status === 'completed';
    if (tab === 'Cancelled') return status === 'cancelled';
    return true;
  });

  // Cancel
  const openCancel = (id) => {
    setCancelId(id);
    setCancelReason('');
    setCancelError('');
    setShowCancel(true);
  };

  const handleCancel = async () => {
    if (!cancelReason.trim()) {
      setCancelError('Please provide a reason for cancellation.');
      return;
    }
    setCancelError('');
    setCancelling(true);
    try {
      await axiosInstance.patch(`/appointments/${cancelId}/cancel`, { reason: cancelReason });
      setShowCancel(false);
      fetchAppointments();
    } catch (err) {
      setCancelError(err.response?.data?.message || 'Cancellation failed.');
    } finally {
      setCancelling(false);
    }
  };

  // Update
  const openUpdate = (appt) => {
    setUpdateAppt(appt);
    setNewDate(appt.date?.split('T')[0] || '');
    setNewSlot(appt.slot);
    setSlotFullMsg('');
    setShowUpdate(true);
  };

  const handleUpdate = async () => {
    if (!newDate || !newSlot) {
      setSlotFullMsg('Please select both a date and a time slot.');
      return;
    }
    setSlotFullMsg('');
    setUpdating(true);
    try {
      await axiosInstance.patch(`/appointments/${updateAppt._id}/reschedule`, {
        date: newDate,
        slot: newSlot,
      });
      setShowUpdate(false);
      fetchAppointments();
    } catch (err) {
      setSlotFullMsg(err.response?.data?.message || 'Update failed.');
    } finally {
      setUpdating(false);
    }
  };

  // Review
  const openReview = (id) => {
    setReviewApptId(id);
    setRating(0);
    setHoverRating(0);
    setComment('');
    setReviewError('');
    setShowReview(true);
  };

  const handleSubmitReview = async () => {
    if (!rating) { setReviewError('Please select a star rating.'); return; }
    if (!comment.trim()) { setReviewError('Please write your feedback.'); return; }
    setReviewError('');
    setSubmittingReview(true);
    try {
      await axiosInstance.post('/reviews', {
        appointmentId: reviewApptId,
        rating,
        comment,
      });
      setReviewedIds((prev) => [...prev, reviewApptId]);
      setShowReview(false);
    } catch (err) {
      setReviewError(err.response?.data?.message || 'Could not submit review.');
    } finally {
      setSubmittingReview(false);
    }
  };

  const getTodayDate = () => new Date().toISOString().split('T')[0];

  return (
    <div className="page-wrapper">
      <Navbar />

      {/* Cancel Modal */}
      {showCancel && (
        <div className="ma-overlay" onClick={() => setShowCancel(false)}>
          <div className="ma-modal" onClick={(e) => e.stopPropagation()}>
            <div className="ma-modal-title">Cancel Appointment</div>
            <div className="ma-modal-desc">
              Please tell us why you are cancelling this appointment.
              This will help us improve our services.
            </div>
            {cancelError && <div className="ma-modal-error">{cancelError}</div>}
            <label className="ma-label">Reason for Cancellation</label>
            <textarea
              className="ma-modal-textarea"
              placeholder="e.g. Schedule conflict, feeling better, want to reschedule..."
              value={cancelReason}
              onChange={(e) => { setCancelReason(e.target.value); setCancelError(''); }}
            />
            <div className="ma-modal-btns">
              <button type="button" className="ma-modal-cancel" onClick={() => setShowCancel(false)}>
                Keep Appointment
              </button>
              <button
                type="button"
                className="ma-modal-confirm danger"
                onClick={handleCancel}
                disabled={cancelling}
              >
                {cancelling ? 'Cancelling...' : 'Yes, Cancel'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Update Modal */}
      {showUpdate && (
        <div className="ma-overlay" onClick={() => setShowUpdate(false)}>
          <div className="ma-modal" onClick={(e) => e.stopPropagation()}>
            <div className="ma-modal-title">Reschedule Appointment</div>
            <div className="ma-modal-desc">
              Select a new date and time slot for your appointment.
              Maximum 5 appointments are allowed per slot.
            </div>
            {slotFullMsg && <div className="ma-modal-error">{slotFullMsg}</div>}
            <label className="ma-label">New Date</label>
            <input
              className="ma-modal-input"
              type="date"
              min={getTodayDate()}
              value={newDate}
              onChange={(e) => { setNewDate(e.target.value); setSlotFullMsg(''); }}
            />
            <label className="ma-label">New Time Slot</label>
            <select
              className="ma-modal-select"
              value={newSlot}
              onChange={(e) => { setNewSlot(e.target.value); setSlotFullMsg(''); }}
            >
              <option value="">Select a slot</option>
              {slots.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            <div className="ma-modal-btns">
              <button type="button" className="ma-modal-cancel" onClick={() => setShowUpdate(false)}>
                Cancel
              </button>
              <button
                type="button"
                className="ma-modal-confirm"
                onClick={handleUpdate}
                disabled={updating}
              >
                {updating ? 'Updating...' : 'Confirm Reschedule'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Review Modal */}
      {showReview && (
        <div className="ma-overlay" onClick={() => setShowReview(false)}>
          <div className="ma-modal" onClick={(e) => e.stopPropagation()}>
            <div className="ma-modal-title">How was your visit?</div>
            <div className="ma-anon-note">
              <Icon name="lock" size={14} />
              <span>Your review is posted anonymously. Your name is never shown.</span>
            </div>

            <label className="ma-label">Your Rating</label>
            <div className="ma-star-row">
              {[1, 2, 3, 4, 5].map((n) => (
                <span
                  key={n}
                  className={`ma-star ${n <= (hoverRating || rating) ? 'active' : ''}`}
                  onClick={() => setRating(n)}
                  onMouseEnter={() => setHoverRating(n)}
                  onMouseLeave={() => setHoverRating(0)}
                >
                  ★
                </span>
              ))}
            </div>

            <label className="ma-label">Your Feedback</label>
            <textarea
              className="ma-modal-textarea"
              maxLength={500}
              placeholder="Share your experience with the treatment..."
              value={comment}
              onChange={(e) => { setComment(e.target.value); setReviewError(''); }}
            />

            {reviewError && <div className="ma-modal-error">{reviewError}</div>}

            <div className="ma-modal-btns">
              <button type="button" className="ma-modal-cancel" onClick={() => setShowReview(false)}>
                Cancel
              </button>
              <button
                type="button"
                className="ma-modal-confirm"
                onClick={handleSubmitReview}
                disabled={submittingReview}
              >
                {submittingReview ? 'Submitting...' : 'Submit Review'}
              </button>
            </div>
          </div>
        </div>
      )}

      <section className="ma-hero">
        <div className="ma-container fade-in-up">
          <span className="ma-tag">My Health Journey</span>
          <h1 className="ma-hero-title">My Appointments</h1>
          <p className="ma-hero-desc">
            Track all your appointments, bills, and prescriptions from Dr. Priyanka Singh.
          </p>
        </div>
      </section>

      <section className="ma-section">
        <div className="ma-container">
          <div className="ma-top-row">
            <div className="ma-tab-row">
              {['All', 'Upcoming', 'Attended', 'Cancelled'].map((t) => (
                <button
                  key={t}
                  type="button"
                  className={`ma-tab ${tab === t ? 'active' : ''}`}
                  onClick={() => setTab(t)}
                >
                  {t}
                </button>
              ))}
            </div>
            <Link to="/book-appointment" className="ma-book-btn">
              + Book New Appointment
            </Link>
          </div>

          {loading ? (
            <div className="ma-grid">
              {[1, 2, 3].map((n) => (
                <div key={n} className="ma-skeleton-card">
                  <div className="ma-skel-line short" />
                  <div className="ma-skel-line medium" />
                  <div className="ma-skel-line full" />
                  <div className="ma-skel-line medium" />
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="ma-empty-state fade-in-up">
              <div className="ma-empty-icon-wrap">
                <Icon name="calendar" size={28} />
              </div>
              <div className="ma-empty-title">No appointments found</div>
              <div className="ma-empty-desc">
                {tab === 'All'
                  ? 'You have not booked any appointments yet.'
                  : `No ${tab.toLowerCase()} appointments found.`}
              </div>
              <Link to="/book-appointment" className="ma-book-btn">
                Book Your First Appointment
              </Link>
            </div>
          ) : (
            <div className="ma-grid">
              {filtered.map((appt, index) => {
                const apptDate = appt.date?.split('T')[0] || '';
                const status = (appt.status || 'pending').toLowerCase();
                const isUpcoming = apptDate >= todayStr && status === 'pending';
                const isAttended = status === 'attended' || status === 'completed';
                const isReviewed = reviewedIds.includes(appt._id);

                const totalAmount = Number(appt.consultationFee || 0) + Number(appt.medicineFee || 0);
                const hasBill = totalAmount > 0;
                const isPaid = appt.paymentStatus === 'paid';
                const isFailed = appt.paymentStatus === 'failed';

                const payLabel = isPaid
                  ? 'Paid'
                  : isFailed
                  ? 'Failed'
                  : !hasBill
                  ? 'Awaiting Bill'
                  : appt.paymentMode === 'clinic'
                  ? 'Clinic Pending'
                  : 'Pending';

                const payClass = isPaid
                  ? 'paid'
                  : isFailed
                  ? 'failed'
                  : !hasBill
                  ? 'awaiting'
                  : 'pending';

                return (
                  <div
                    key={appt._id}
                    className="ma-card fade-in-up"
                    style={{ animationDelay: `${Math.min(index, 6) * 0.05}s` }}
                  >
                    <div className="ma-card-top">
                      <div className="ma-service-name">{appt.service}</div>
                      <div className="ma-badge-group">
                        <span className={`ma-badge ${status}`}>{appt.status || 'Pending'}</span>
                        {isAttended && (
                          <span className={`ma-pay-badge ${payClass}`}>
                            {isPaid && <Icon name="check" size={11} />}
                            {payLabel}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="ma-info-row">
                      <span className="ma-info-icon-wrap"><Icon name="calendar" /></span>
                      <span>
                        {appt.date
                          ? new Date(appt.date).toLocaleDateString('en-IN', {
                              day: 'numeric',
                              month: 'long',
                              year: 'numeric',
                            })
                          : 'N/A'}
                      </span>
                    </div>
                    <div className="ma-info-row">
                      <span className="ma-info-icon-wrap"><Icon name="clock" /></span>
                      <span>{appt.slot}</span>
                    </div>
                    <div className="ma-info-row">
                      <span className="ma-info-icon-wrap"><Icon name="user" /></span>
                      <span>{appt.name}</span>
                    </div>
                    <div className="ma-info-row">
                      <span className="ma-info-icon-wrap"><Icon name="phone" /></span>
                      <span>{appt.phone}</span>
                    </div>

                    {isAttended && hasBill && (
                      <div className={`ma-bill-strip ${isPaid ? 'paid' : ''}`}>
                        <span>{isPaid ? 'Total Paid' : 'Bill Amount'}</span>
                        <span>₹{totalAmount}</span>
                      </div>
                    )}

                    <div className="ma-divider" />

                    <div className="ma-btn-row">
                      <Link to={`/my-appointments/${appt._id}`} className="ma-view-btn">
                        View Details
                      </Link>
                      {isAttended && hasBill && !isPaid && (
                        <Link to={`/my-appointments/${appt._id}`} className="ma-pay-btn">
                          <Icon name="card" size={14} />
                          Pay ₹{totalAmount}
                        </Link>
                      )}
                      {isUpcoming && (
                        <>
                          <button type="button" className="ma-update-btn" onClick={() => openUpdate(appt)}>
                            Reschedule
                          </button>
                          <button type="button" className="ma-cancel-btn" onClick={() => openCancel(appt._id)}>
                            Cancel
                          </button>
                        </>
                      )}
                      {isAttended && (
                        isReviewed ? (
                          <span className="ma-reviewed-badge">
                            <Icon name="check" size={13} />
                            Review submitted
                          </span>
                        ) : (
                          <button type="button" className="ma-review-btn" onClick={() => openReview(appt._id)}>
                            ★ Write a Review
                          </button>
                        )
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default MyAppointments;