import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import axiosInstance from '../../utils/axiosInstance';

const styles = {
  pageWrapper: { minHeight: '100vh', display: 'flex', flexDirection: 'column', fontFamily: 'Plus Jakarta Sans, sans-serif' },
  container: { maxWidth: '1200px', margin: '0 auto', padding: '0 24px', width: '100%' },
  hero: { background: '#f0faf5', padding: '60px 24px', textAlign: 'center' },
  tag: { fontSize: '13px', fontWeight: '600', color: '#1a6b4a', textTransform: 'uppercase', letterSpacing: '0.08em' },
  heroTitle: { fontSize: '38px', fontWeight: '800', color: '#1a1a1a', margin: '8px 0 12px' },
  heroDesc: { fontSize: '16px', color: '#666', maxWidth: '500px', margin: '0 auto' },
  section: { padding: '60px 0', background: 'white', flex: 1 },
  tabRow: { display: 'flex', gap: '8px', marginBottom: '28px', flexWrap: 'wrap' },
  tab: (active) => ({ padding: '8px 20px', borderRadius: '99px', fontSize: '14px', fontWeight: '600', border: '1.5px solid', cursor: 'pointer', borderColor: active ? '#1a6b4a' : '#e0e0e0', background: active ? '#1a6b4a' : 'white', color: active ? 'white' : '#666', fontFamily: 'inherit' }),
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' },
  card: { background: 'white', border: '1px solid #eee', borderRadius: '16px', padding: '24px', boxShadow: '0 2px 12px rgba(0,0,0,0.05)' },
  cardTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '10px', marginBottom: '16px' },
  serviceName: { fontSize: '17px', fontWeight: '700', color: '#1a1a1a' },
  badgeGroup: { display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '6px', flexShrink: 0 },
  badge: (status) => {
    const s = status?.toLowerCase();
    const map = {
      attended: { color: '#065f46', bg: '#d1fae5' },
      completed: { color: '#065f46', bg: '#d1fae5' },
      cancelled: { color: '#991b1b', bg: '#fee2e2' },
      pending: { color: '#92400e', bg: '#fef3c7' },
    };
    const c = map[s] || map.pending;
    return { display: 'inline-block', padding: '4px 12px', borderRadius: '99px', fontSize: '12px', fontWeight: '600', color: c.color, background: c.bg };
  },
  payBadge: (label) => {
    const map = {
      Paid: { color: '#065f46', bg: '#d1fae5' },
      Failed: { color: '#991b1b', bg: '#fee2e2' },
      'Awaiting Bill': { color: '#4b5563', bg: '#f3f4f6' },
      'Clinic Pending': { color: '#92400e', bg: '#fef3c7' },
      Pending: { color: '#92400e', bg: '#fef3c7' },
    };
    const c = map[label] || map.Pending;
    return { display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '3px 10px', borderRadius: '99px', fontSize: '11px', fontWeight: '700', color: c.color, background: c.bg };
  },
  infoRow: { display: 'flex', gap: '9px', alignItems: 'center', marginBottom: '8px', fontSize: '14px', color: '#666' },
  infoIconWrap: { color: '#1a6b4a', display: 'flex', alignItems: 'center', flexShrink: 0 },
  billStrip: (isPaid) => ({
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    background: isPaid ? '#f0faf5' : '#f9fafb',
    border: `1px solid ${isPaid ? '#bbf7d0' : '#eef2f0'}`,
    borderRadius: '10px',
    padding: '10px 14px',
    marginTop: '12px',
    fontSize: '13px',
    fontWeight: '600',
    color: isPaid ? '#065f46' : '#374151',
  }),
  divider: { height: '1px', background: '#f0f0f0', margin: '16px 0' },
  btnRow: { display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' },
  viewBtn: { display: 'inline-block', padding: '8px 16px', background: '#f0faf5', color: '#1a6b4a', border: '1px solid #d4eddf', borderRadius: '8px', fontSize: '13px', fontWeight: '600', textDecoration: 'none' },
  payBtn: { display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '8px 16px', background: '#1a6b4a', color: 'white', border: 'none', borderRadius: '8px', fontSize: '13px', fontWeight: '700', textDecoration: 'none' },
  updateBtn: { padding: '8px 16px', background: '#fff8e6', color: '#b07800', border: '1px solid #f4d58d', borderRadius: '8px', fontSize: '13px', fontWeight: '600', cursor: 'pointer', fontFamily: 'inherit' },
  cancelBtn: { padding: '8px 16px', background: '#fff0f0', color: '#cc0000', border: '1px solid #ffcccc', borderRadius: '8px', fontSize: '13px', fontWeight: '600', cursor: 'pointer', fontFamily: 'inherit' },
  reviewBtn: { padding: '8px 16px', background: '#1a6b4a', color: 'white', border: 'none', borderRadius: '8px', fontSize: '13px', fontWeight: '600', cursor: 'pointer', fontFamily: 'inherit' },
  reviewedBadge: { fontSize: '13px', fontWeight: '600', color: '#1a6b4a', display: 'inline-flex', alignItems: 'center', gap: '4px' },
  bookBtn: { display: 'inline-block', padding: '10px 24px', background: '#1a6b4a', color: 'white', borderRadius: '10px', fontSize: '14px', fontWeight: '600', textDecoration: 'none' },
  emptyState: { textAlign: 'center', padding: '60px 0', display: 'flex', flexDirection: 'column', alignItems: 'center' },
  emptyIconWrap: { width: '64px', height: '64px', borderRadius: '50%', background: '#f0faf5', color: '#1a6b4a', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px' },
  emptyTitle: { fontSize: '20px', fontWeight: '700', color: '#666', marginBottom: '8px' },
  emptyDesc: { fontSize: '15px', color: '#999', marginBottom: '24px' },
  loadingState: { textAlign: 'center', padding: '60px 0', color: '#999', fontSize: '16px' },
  topRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' },

  // Overlay
  overlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 },
  modal: { background: 'white', borderRadius: '20px', padding: '36px', maxWidth: '460px', width: '90%', boxShadow: '0 20px 60px rgba(0,0,0,0.2)' },
  modalTitle: { fontSize: '20px', fontWeight: '800', color: '#1a1a1a', marginBottom: '8px' },
  modalDesc: { fontSize: '14px', color: '#666', marginBottom: '20px', lineHeight: '1.6' },
  modalInput: { width: '100%', padding: '12px 16px', border: '1.5px solid #e0e0e0', borderRadius: '10px', fontSize: '14px', fontFamily: 'inherit', outline: 'none', boxSizing: 'border-box', marginBottom: '16px' },
  modalSelect: { width: '100%', padding: '12px 16px', border: '1.5px solid #e0e0e0', borderRadius: '10px', fontSize: '14px', fontFamily: 'inherit', outline: 'none', boxSizing: 'border-box', background: 'white', marginBottom: '16px' },
  modalTextarea: { width: '100%', padding: '12px 16px', border: '1.5px solid #e0e0e0', borderRadius: '10px', fontSize: '14px', fontFamily: 'inherit', outline: 'none', boxSizing: 'border-box', resize: 'vertical', minHeight: '100px', marginBottom: '16px' },
  modalBtns: { display: 'flex', gap: '10px', justifyContent: 'flex-end' },
  modalCancel: { padding: '10px 20px', background: '#f4f4f4', color: '#666', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: '600', cursor: 'pointer', fontFamily: 'inherit' },
  modalConfirm: (color) => ({ padding: '10px 20px', background: color, color: 'white', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: '700', cursor: 'pointer', fontFamily: 'inherit' }),
  slotFullMsg: { fontSize: '13px', color: '#cc0000', marginBottom: '12px', padding: '10px', background: '#fff0f0', borderRadius: '8px' },
  label: { display: 'block', fontSize: '13px', fontWeight: '600', color: '#444', marginBottom: '6px' },

  // Review modal
  anonNote: { display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#1a6b4a', background: '#f0faf5', padding: '10px 12px', borderRadius: '8px', marginBottom: '16px' },
  starRow: { display: 'flex', gap: '6px', marginBottom: '16px' },
  star: (active) => ({ fontSize: '36px', cursor: 'pointer', color: active ? '#f5a623' : '#d9d9d9', lineHeight: 1, userSelect: 'none' }),
  reviewError: { fontSize: '13px', color: '#cc0000', marginBottom: '12px' },
};

const Icon = ({ name, size = 15 }) => {
  const props = { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', style: { flexShrink: 0 } };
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
  const openCancel = (id) => { setCancelId(id); setCancelReason(''); setShowCancel(true); };

  const handleCancel = async () => {
    if (!cancelReason.trim()) { alert('Please provide a reason for cancellation.'); return; }
    setCancelling(true);
    try {
      await axiosInstance.patch(`/appointments/${cancelId}/cancel`, { reason: cancelReason });
      setShowCancel(false);
      fetchAppointments();
    } catch (err) {
      alert(err.response?.data?.message || 'Cancellation failed.');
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
    if (!newDate || !newSlot) { alert('Please select date and slot.'); return; }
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
      const msg = err.response?.data?.message || 'Update failed.';
      if (msg.includes('fully booked') || msg.includes('slot')) {
        setSlotFullMsg(msg);
      } else {
        alert(msg);
      }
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
    <div style={styles.pageWrapper}>
      <Navbar />

      {/* Cancel Modal */}
      {showCancel && (
        <div style={styles.overlay}>
          <div style={styles.modal}>
            <div style={styles.modalTitle}>Cancel Appointment</div>
            <div style={styles.modalDesc}>
              Please tell us why you are cancelling this appointment.
              This will help us improve our services.
            </div>
            <label style={styles.label}>Reason for Cancellation</label>
            <textarea
              style={styles.modalTextarea}
              placeholder="e.g. Schedule conflict, feeling better, want to reschedule..."
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
            />
            <div style={styles.modalBtns}>
              <button style={styles.modalCancel} onClick={() => setShowCancel(false)}>
                Keep Appointment
              </button>
              <button
                style={styles.modalConfirm('#cc0000')}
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
        <div style={styles.overlay}>
          <div style={styles.modal}>
            <div style={styles.modalTitle}>Reschedule Appointment</div>
            <div style={styles.modalDesc}>
              Select a new date and time slot for your appointment.
              Maximum 5 appointments are allowed per slot.
            </div>
            {slotFullMsg && (
              <div style={styles.slotFullMsg}>{slotFullMsg}</div>
            )}
            <label style={styles.label}>New Date</label>
            <input
              style={styles.modalInput}
              type="date"
              min={getTodayDate()}
              value={newDate}
              onChange={(e) => { setNewDate(e.target.value); setSlotFullMsg(''); }}
            />
            <label style={styles.label}>New Time Slot</label>
            <select
              style={styles.modalSelect}
              value={newSlot}
              onChange={(e) => { setNewSlot(e.target.value); setSlotFullMsg(''); }}
            >
              <option value="">Select a slot</option>
              {slots.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            <div style={styles.modalBtns}>
              <button style={styles.modalCancel} onClick={() => setShowUpdate(false)}>
                Cancel
              </button>
              <button
                style={styles.modalConfirm('#1a6b4a')}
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
        <div style={styles.overlay}>
          <div style={styles.modal}>
            <div style={styles.modalTitle}>How was your visit?</div>
            <div style={styles.anonNote}>
              <Icon name="lock" size={14} />
              <span>Your review is posted anonymously. Your name is never shown.</span>
            </div>

            <label style={styles.label}>Your Rating</label>
            <div style={styles.starRow}>
              {[1, 2, 3, 4, 5].map((n) => (
                <span
                  key={n}
                  style={styles.star(n <= (hoverRating || rating))}
                  onClick={() => setRating(n)}
                  onMouseEnter={() => setHoverRating(n)}
                  onMouseLeave={() => setHoverRating(0)}
                >
                  ★
                </span>
              ))}
            </div>

            <label style={styles.label}>Your Feedback</label>
            <textarea
              style={styles.modalTextarea}
              maxLength={500}
              placeholder="Share your experience with the treatment..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />

            {reviewError && <div style={styles.reviewError}>{reviewError}</div>}

            <div style={styles.modalBtns}>
              <button style={styles.modalCancel} onClick={() => setShowReview(false)}>
                Cancel
              </button>
              <button
                style={styles.modalConfirm('#1a6b4a')}
                onClick={handleSubmitReview}
                disabled={submittingReview}
              >
                {submittingReview ? 'Submitting...' : 'Submit Review'}
              </button>
            </div>
          </div>
        </div>
      )}

      <section style={styles.hero}>
        <span style={styles.tag}>My Health Journey</span>
        <h1 style={styles.heroTitle}>My Appointments</h1>
        <p style={styles.heroDesc}>
          Track all your appointments, bills, and prescriptions from Dr. Priyanka Singh.
        </p>
      </section>

      <section style={styles.section}>
        <div style={styles.container}>
          <div style={styles.topRow}>
            <div style={styles.tabRow}>
              {['All', 'Upcoming', 'Attended', 'Cancelled'].map((t) => (
                <button key={t} style={styles.tab(tab === t)} onClick={() => setTab(t)}>
                  {t}
                </button>
              ))}
            </div>
            <Link to="/book-appointment" style={styles.bookBtn}>
              + Book New Appointment
            </Link>
          </div>

          {loading ? (
            <div style={styles.loadingState}>Loading your appointments...</div>
          ) : filtered.length === 0 ? (
            <div style={styles.emptyState}>
              <div style={styles.emptyIconWrap}>
                <Icon name="calendar" size={28} />
              </div>
              <div style={styles.emptyTitle}>No appointments found</div>
              <div style={styles.emptyDesc}>
                {tab === 'All' ? 'You have not booked any appointments yet.' : `No ${tab.toLowerCase()} appointments found.`}
              </div>
              <Link to="/book-appointment" style={styles.bookBtn}>
                Book Your First Appointment
              </Link>
            </div>
          ) : (
            <div style={styles.grid}>
              {filtered.map((appt) => {
                const apptDate = appt.date?.split('T')[0] || '';
                const status = appt.status?.toLowerCase();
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

                return (
                  <div key={appt._id} style={styles.card}>
                    <div style={styles.cardTop}>
                      <div style={styles.serviceName}>{appt.service}</div>
                      <div style={styles.badgeGroup}>
                        <span style={styles.badge(appt.status)}>{appt.status || 'Pending'}</span>
                        {isAttended && (
                          <span style={styles.payBadge(payLabel)}>
                            {isPaid && <Icon name="check" size={11} />}
                            {payLabel}
                          </span>
                        )}
                      </div>
                    </div>

                    <div style={styles.infoRow}>
                      <span style={styles.infoIconWrap}><Icon name="calendar" /></span>
                      <span>{appt.date ? new Date(appt.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : 'N/A'}</span>
                    </div>
                    <div style={styles.infoRow}>
                      <span style={styles.infoIconWrap}><Icon name="clock" /></span>
                      <span>{appt.slot}</span>
                    </div>
                    <div style={styles.infoRow}>
                      <span style={styles.infoIconWrap}><Icon name="user" /></span>
                      <span>{appt.name}</span>
                    </div>
                    <div style={styles.infoRow}>
                      <span style={styles.infoIconWrap}><Icon name="phone" /></span>
                      <span>{appt.phone}</span>
                    </div>

                    {isAttended && hasBill && (
                      <div style={styles.billStrip(isPaid)}>
                        <span>{isPaid ? 'Total Paid' : 'Bill Amount'}</span>
                        <span>₹{totalAmount}</span>
                      </div>
                    )}

                    <div style={styles.divider} />

                    <div style={styles.btnRow}>
                      <Link to={`/my-appointments/${appt._id}`} style={styles.viewBtn}>
                        View Details
                      </Link>
                      {isAttended && hasBill && !isPaid && (
                        <Link to={`/my-appointments/${appt._id}`} style={styles.payBtn}>
                          <Icon name="card" size={14} />
                          Pay ₹{totalAmount}
                        </Link>
                      )}
                      {isUpcoming && (
                        <>
                          <button style={styles.updateBtn} onClick={() => openUpdate(appt)}>
                            Reschedule
                          </button>
                          <button style={styles.cancelBtn} onClick={() => openCancel(appt._id)}>
                            Cancel
                          </button>
                        </>
                      )}
                      {isAttended && (
                        isReviewed ? (
                          <span style={styles.reviewedBadge}>
                            <Icon name="check" size={13} />
                            Review submitted
                          </span>
                        ) : (
                          <button style={styles.reviewBtn} onClick={() => openReview(appt._id)}>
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