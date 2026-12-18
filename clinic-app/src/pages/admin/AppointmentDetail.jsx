import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import PrescriptionFiles from '../../components/PrescriptionFiles';

const styles = {
  wrapper: { fontFamily: 'Plus Jakarta Sans, sans-serif' },
  backBtn: { display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '14px', color: '#1a6b4a', fontWeight: '600', textDecoration: 'none', marginBottom: '24px', background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'inherit', padding: 0 },
  grid: { display: 'grid', gridTemplateColumns: '1fr 1.4fr', gap: '24px', alignItems: 'flex-start' },
  card: { background: 'white', borderRadius: '16px', padding: '28px', boxShadow: '0 2px 12px rgba(0,0,0,0.05)', marginBottom: '20px' },
  cardTitle: { fontSize: '16px', fontWeight: '700', color: '#1a1a1a', marginBottom: '20px', paddingBottom: '12px', borderBottom: '1px solid #f0f0f0' },
  cardHeaderRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '20px', paddingBottom: '12px', borderBottom: '1px solid #f0f0f0' },
  patientHeader: { display: 'flex', gap: '16px', alignItems: 'center', marginBottom: '20px' },
  avatar: { width: '60px', height: '60px', background: '#d4eddf', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#1a6b4a', fontWeight: '800', fontSize: '24px', flexShrink: 0 },
  patientName: { fontSize: '20px', fontWeight: '800', color: '#1a1a1a' },
  patientSub: { fontSize: '13px', color: '#999', marginTop: '2px' },
  infoGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' },
  infoItem: { background: '#f9fafb', borderRadius: '10px', padding: '12px 14px' },
  infoLabel: { fontSize: '11px', color: '#999', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '4px' },
  infoValue: { fontSize: '14px', color: '#1a1a1a', fontWeight: '600' },
  issueBox: { background: '#f9fafb', borderRadius: '12px', padding: '16px', lineHeight: '1.7', fontSize: '14px', color: '#444' },
  badge: (color, bg) => ({ display: 'inline-block', padding: '5px 14px', borderRadius: '99px', fontSize: '13px', fontWeight: '600', color, background: bg }),

  // Billing & Payment styles
  label: { display: 'block', fontSize: '12px', fontWeight: '600', color: '#555', marginBottom: '6px' },
  input: { width: '100%', padding: '10px 12px', border: '1.5px solid #e0e0e0', borderRadius: '10px', fontSize: '14px', fontFamily: 'inherit', outline: 'none', boxSizing: 'border-box' },
  billRow: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' },
  totalBar: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f9fafb', border: '1px solid #eef2f0', borderRadius: '10px', padding: '12px 14px', marginTop: '12px', marginBottom: '14px' },
  totalLabel: { fontSize: '13px', fontWeight: '600', color: '#555' },
  totalValue: { fontSize: '18px', fontWeight: '800', color: '#1a1a1a' },
  billBtnGroup: { display: 'flex', gap: '10px', flexWrap: 'wrap' },
  saveFeeBtn: { flex: 1, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '6px', padding: '11px 16px', background: '#1a6b4a', color: 'white', border: 'none', borderRadius: '10px', fontSize: '13px', fontWeight: '700', cursor: 'pointer', fontFamily: 'inherit' },
  markPaidBtn: { flex: 1, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '6px', padding: '11px 16px', background: '#10b981', color: 'white', border: 'none', borderRadius: '10px', fontSize: '13px', fontWeight: '700', cursor: 'pointer', fontFamily: 'inherit' },
  refreshBtn: { display: 'inline-flex', alignItems: 'center', gap: '5px', padding: '5px 10px', background: '#f3f4f6', color: '#4b5563', border: '1px solid #e5e7eb', borderRadius: '8px', fontSize: '12px', fontWeight: '600', cursor: 'pointer', fontFamily: 'inherit' },
  paidBox: { background: '#d1fae5', border: '1px solid #6ee7b7', borderRadius: '12px', padding: '16px' },
  paidHeader: { display: 'flex', alignItems: 'center', gap: '8px', color: '#065f46', fontWeight: '800', fontSize: '15px', marginBottom: '12px' },
  paidGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' },
  paidItemLabel: { fontSize: '11px', color: '#047857', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.04em' },
  paidItemValue: { fontSize: '13px', color: '#064e3b', fontWeight: '700', marginTop: '2px', wordBreak: 'break-all' },
  noticeBox: { background: '#f9fafb', borderRadius: '10px', padding: '14px', fontSize: '13px', color: '#6b7280', lineHeight: '1.5' },
  modeBanner: (isClinic) => ({ display: 'flex', alignItems: 'center', gap: '8px', background: isClinic ? '#fff8e6' : '#fef2f2', border: `1px solid ${isClinic ? '#f4d58d' : '#fecaca'}`, color: isClinic ? '#92400e' : '#991b1b', borderRadius: '10px', padding: '10px 12px', fontSize: '12px', fontWeight: '600', marginBottom: '14px' }),
  billMsg: (isError) => ({ fontSize: '13px', color: isError ? '#991b1b' : '#065f46', fontWeight: '600', marginTop: '10px' }),

  // MediVault records section
  vaultItem: { border: '1px solid #eef2f0', borderRadius: '12px', padding: '14px', marginBottom: '12px', background: '#fcfdfd' },
  vaultCategory: { display: 'inline-block', padding: '3px 10px', borderRadius: '99px', fontSize: '11px', fontWeight: '600', background: '#e0f2fe', color: '#075985', marginBottom: '6px' },
  vaultTitle: { fontSize: '14px', fontWeight: '700', color: '#1a1a1a', marginBottom: '2px' },
  vaultMeta: { fontSize: '12px', color: '#888', marginBottom: '8px' },
  emptyVault: { fontSize: '13px', color: '#999', textAlign: 'center', padding: '16px 0' },

  // Right-aligned sent chat bubbles for Doctor
  chatThread: { display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '20px', maxHeight: '380px', overflowY: 'auto', padding: '12px', background: '#f9fafb', borderRadius: '12px' },
  rightBubble: {
    alignSelf: 'flex-end',
    maxWidth: '82%',
    background: '#1a6b4a',
    color: 'white',
    borderRadius: '16px 16px 4px 16px',
    padding: '14px 16px',
    lineHeight: '1.6',
    fontSize: '14px',
  },
  msgTime: { fontSize: '11px', color: 'rgba(255,255,255,0.75)', marginTop: '6px', textAlign: 'right' },

  textarea: { width: '100%', padding: '14px 16px', border: '1.5px solid #e0e0e0', borderRadius: '10px', fontSize: '14px', fontFamily: 'inherit', resize: 'vertical', minHeight: '100px', outline: 'none', boxSizing: 'border-box', lineHeight: '1.6' },
  saveBtn: { padding: '12px 24px', background: '#1a6b4a', color: 'white', border: 'none', borderRadius: '10px', fontSize: '14px', fontWeight: '700', cursor: 'pointer', fontFamily: 'inherit', marginTop: '12px' },
  attendBtn: { width: '100%', padding: '14px', background: '#10b981', color: 'white', border: 'none', borderRadius: '12px', fontSize: '16px', fontWeight: '700', cursor: 'pointer', fontFamily: 'inherit', marginTop: '8px' },
  attendedBox: { background: '#d1fae5', borderRadius: '12px', padding: '16px', textAlign: 'center' },
  attendedText: { color: '#065f46', fontWeight: '700', fontSize: '15px' },
  confirmOverlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 },
  confirmBox: { background: 'white', borderRadius: '20px', padding: '40px', maxWidth: '420px', width: '90%', textAlign: 'center', boxShadow: '0 20px 60px rgba(0,0,0,0.2)', display: 'flex', flexDirection: 'column', alignItems: 'center' },
  confirmIconWrap: { width: '60px', height: '60px', borderRadius: '50%', background: '#d1fae5', color: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px' },
  confirmTitle: { fontSize: '20px', fontWeight: '800', color: '#1a1a1a', marginBottom: '8px' },
  confirmDesc: { fontSize: '14px', color: '#666', lineHeight: '1.6', marginBottom: '28px' },
  confirmBtns: { display: 'flex', gap: '12px', justifyContent: 'center' },
  confirmYes: { padding: '12px 28px', background: '#10b981', color: 'white', border: 'none', borderRadius: '10px', fontSize: '15px', fontWeight: '700', cursor: 'pointer', fontFamily: 'inherit' },
  confirmNo: { padding: '12px 28px', background: '#f4f4f4', color: '#666', border: 'none', borderRadius: '10px', fontSize: '15px', fontWeight: '600', cursor: 'pointer', fontFamily: 'inherit' },
  savedMsg: { fontSize: '13px', color: '#1a6b4a', fontWeight: '600', marginTop: '8px' },
  loadingBox: { textAlign: 'center', padding: '80px 0', fontSize: '16px', color: '#999' },
};

const Icon = ({ name, size = 15 }) => {
  const props = { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', style: { flexShrink: 0 } };
  switch (name) {
    case 'check':
      return <svg {...props}><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg>;
    case 'card':
      return <svg {...props}><rect width="20" height="14" x="2" y="5" rx="2" /><line x1="2" x2="22" y1="10" y2="10" /></svg>;
    case 'clinic':
      return <svg {...props}><path d="M3 21h18" /><path d="M5 21V7l7-4 7 4v14" /><path d="M9 21v-6h6v6" /><path d="M12 7v4" /><path d="M10 9h4" /></svg>;
    case 'refresh':
      return <svg {...props}><path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" /><path d="M3 3v5h5" /><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" /><path d="M16 16h5v5" /></svg>;
    case 'alert':
      return <svg {...props}><circle cx="12" cy="12" r="10" /><line x1="12" x2="12" y1="8" y2="12" /><line x1="12" x2="12.01" y1="16" y2="16" /></svg>;
    default:
      return null;
  }
};

const AppointmentDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [appt, setAppt] = useState(null);
  const [vaultRecords, setVaultRecords] = useState([]);
  const [prescription, setPrescription] = useState('');
  const [files, setFiles] = useState([]);
  const [messages, setMessages] = useState([]);
  const [legacyFiles, setLegacyFiles] = useState([]);
  const [status, setStatus] = useState('');
  const [showConfirm, setShowConfirm] = useState(false);
  const [prescSaved, setPrescSaved] = useState(false);
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);

  // Billing & Payment state
  const [consultFeeInput, setConsultFeeInput] = useState('');
  const [medFeeInput, setMedFeeInput] = useState('');
  const [feeNoteInput, setFeeNoteInput] = useState('');
  const [savingFee, setSavingFee] = useState(false);
  const [markingPaid, setMarkingPaid] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [billFeedback, setBillFeedback] = useState({ text: '', isError: false });

  const adminToken = localStorage.getItem('adminToken');
  const headers = { Authorization: `Bearer ${adminToken}`, 'Content-Type': 'application/json' };

  const fetchAppointment = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    try {
      const res = await fetch(`${process.env.REACT_APP_API_URL}/api/appointments/${id}`, { headers });
      const data = await res.json();
      setAppt(data);
      setStatus(data.status);
      setMessages(data.prescriptionMessages || []);
      setLegacyFiles(data.prescriptionFiles || []);
      setConsultFeeInput(data.consultationFee ? String(data.consultationFee) : '');
      setMedFeeInput(data.medicineFee ? String(data.medicineFee) : '');
      setFeeNoteInput(data.feeNote || '');

      // Fetch patient's MediVault uploaded records (works via patientId or email fallback)
      const patientId = data.patient?._id || data.patient || 'lookup';
      const queryEmail = data.email ? `?email=${encodeURIComponent(data.email)}` : '';
      const vaultRes = await fetch(
        `${process.env.REACT_APP_API_URL}/api/medivault/patient/${patientId}${queryEmail}`,
        { headers: { Authorization: `Bearer ${adminToken}` } }
      );
      if (vaultRes.ok) {
        const vaultData = await vaultRes.json();
        setVaultRecords(Array.isArray(vaultData) ? vaultData : []);
      }
    } catch (err) {
      console.log('Fetch error:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [id, adminToken]);

  useEffect(() => {
    fetchAppointment();
  }, [fetchAppointment]);

  const handleSavePrescription = async () => {
    if (!prescription.trim() && files.length === 0) {
      alert('Please write a message or attach a file.');
      return;
    }
    setSending(true);
    try {
      const formData = new FormData();
      formData.append('prescription', prescription);
      files.forEach((f) => formData.append('files', f));

      const res = await fetch(`${process.env.REACT_APP_API_URL}/api/appointments/${id}/prescription`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${adminToken}` },
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.message || 'Failed to send prescription');
        return;
      }
      setMessages(data.appointment.prescriptionMessages || []);
      setPrescription('');
      setFiles([]);
      setPrescSaved(true);
      setTimeout(() => setPrescSaved(false), 3000);
    } catch (err) {
      alert('Failed to send prescription');
    } finally {
      setSending(false);
    }
  };

  const handleDeleteFile = async (fileId) => {
    if (!window.confirm('Remove this file?')) return;
    try {
      const res = await fetch(`${process.env.REACT_APP_API_URL}/api/appointments/${id}/prescription/files/${fileId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      const data = await res.json();
      if (res.ok) {
        setMessages(data.appointment.prescriptionMessages || []);
        setLegacyFiles(data.appointment.prescriptionFiles || []);
      } else {
        alert(data.message || 'Failed to remove file');
      }
    } catch (err) {
      alert('Failed to remove file');
    }
  };

  const handleConfirmAttend = async () => {
    try {
      const res = await fetch(`${process.env.REACT_APP_API_URL}/api/appointments/${id}/attend`, {
        method: 'PATCH',
        headers,
      });
      if (!res.ok) {
        alert('Failed to mark as attended');
        return;
      }
      setStatus('Attended');
      setAppt((prev) => (prev ? { ...prev, status: 'Attended' } : prev));
      setShowConfirm(false);
    } catch (err) {
      alert('Failed to mark as attended');
    }
  };

  const handleSaveFee = async () => {
    setBillFeedback({ text: '', isError: false });
    const consultAmt = Number(consultFeeInput || 0);
    const medAmt = Number(medFeeInput || 0);

    if (consultAmt < 0 || medAmt < 0 || Number.isNaN(consultAmt) || Number.isNaN(medAmt)) {
      setBillFeedback({ text: 'Please enter valid non-negative amounts.', isError: true });
      return;
    }
    if (consultAmt + medAmt <= 0) {
      setBillFeedback({ text: 'Total bill must be greater than ₹0.', isError: true });
      return;
    }

    setSavingFee(true);
    try {
      const res = await fetch(`${process.env.REACT_APP_API_URL}/api/payments/admin/${id}/fee`, {
        method: 'PATCH',
        headers,
        body: JSON.stringify({
          consultationFee: consultAmt,
          medicineFee: medAmt,
          feeNote: feeNoteInput,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setBillFeedback({ text: data.message || 'Failed to save bill.', isError: true });
        return;
      }
      setAppt(data.appointment);
      setBillFeedback({ text: 'Bill saved! Patient can now pay from their portal.', isError: false });
      setTimeout(() => setBillFeedback({ text: '', isError: false }), 4000);
    } catch (err) {
      setBillFeedback({ text: 'Failed to save bill.', isError: true });
    } finally {
      setSavingFee(false);
    }
  };

  const handleMarkPaidAtClinic = async () => {
    if (!window.confirm('Confirm that payment has been received at the clinic?')) return;
    setBillFeedback({ text: '', isError: false });
    setMarkingPaid(true);
    try {
      const res = await fetch(`${process.env.REACT_APP_API_URL}/api/payments/admin/${id}/mark-paid`, {
        method: 'PATCH',
        headers,
      });
      const data = await res.json();
      if (!res.ok) {
        setBillFeedback({ text: data.message || 'Failed to mark as paid.', isError: true });
        return;
      }
      setAppt(data.appointment);
      setBillFeedback({ text: 'Payment marked as Paid at Clinic.', isError: false });
    } catch (err) {
      setBillFeedback({ text: 'Failed to mark as paid.', isError: true });
    } finally {
      setMarkingPaid(false);
    }
  };

  if (loading) return <div style={styles.loadingBox}>Loading appointment...</div>;

  if (!appt) return (
    <div style={{ textAlign: 'center', padding: '80px 0' }}>
      <h2 style={{ fontSize: '20px', color: '#666' }}>Appointment not found</h2>
      <Link to="/admin/appointments" style={{ color: '#1a6b4a', fontWeight: '600', marginTop: '12px', display: 'inline-block' }}>
        Back to Appointments
      </Link>
    </div>
  );

  const statusLower = status?.toLowerCase();
  const isAttended = statusLower === 'attended' || statusLower === 'completed';
  const savedTotal = Number(appt.consultationFee || 0) + Number(appt.medicineFee || 0);
  const draftTotal = Math.max(0, Number(consultFeeInput || 0)) + Math.max(0, Number(medFeeInput || 0));
  const isPaid = appt.paymentStatus === 'paid';
  const isPaymentFailed = appt.paymentStatus === 'failed';
  const isClinicPending = !isPaid && savedTotal > 0 && appt.paymentMode === 'clinic';

  const getPaymentBadgeProps = () => {
    if (isPaid) return { label: 'Paid', color: '#065f46', bg: '#d1fae5' };
    if (isPaymentFailed) return { label: 'Failed', color: '#991b1b', bg: '#fee2e2' };
    if (savedTotal <= 0) return { label: 'Awaiting Bill', color: '#4b5563', bg: '#f3f4f6' };
    return { label: appt.paymentMode === 'clinic' ? 'Clinic Pending' : 'Pending', color: '#92400e', bg: '#fef3c7' };
  };

  const payBadge = getPaymentBadgeProps();
  const hasHistory = messages.length > 0 || !!appt.prescription || legacyFiles.length > 0;

  return (
    <div style={styles.wrapper}>

      {showConfirm && (
        <div style={styles.confirmOverlay}>
          <div style={styles.confirmBox}>
            <div style={styles.confirmIconWrap}>
              <svg width={30} height={30} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                <polyline points="22 4 12 14.01 9 11.01" />
              </svg>
            </div>
            <div style={styles.confirmTitle}>Mark as Attended?</div>
            <div style={styles.confirmDesc}>
              Are you sure you want to mark this appointment for
              <strong> {appt.name}</strong> as attended?
              After this, you can enter consultation charges for payment.
            </div>
            <div style={styles.confirmBtns}>
              <button style={styles.confirmNo} onClick={() => setShowConfirm(false)}>Cancel</button>
              <button style={styles.confirmYes} onClick={handleConfirmAttend}>Yes, Mark Attended</button>
            </div>
          </div>
        </div>
      )}

      <button style={styles.backBtn} onClick={() => navigate('/admin/appointments')}>
        ← Back to Appointments
      </button>

      <div style={styles.grid}>
        <div>
          <div style={styles.card}>
            <div style={styles.patientHeader}>
              <div style={styles.avatar}>{appt.name[0]}</div>
              <div>
                <div style={styles.patientName}>{appt.name}</div>
                <div style={styles.patientSub}>{appt.gender} - {appt.age} years old</div>
              </div>
            </div>
            <div style={styles.infoGrid}>
              {[
                { label: 'Phone', value: appt.phone },
                { label: 'Email', value: appt.email },
                { label: 'Service', value: appt.service },
                { label: 'Date', value: new Date(appt.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) },
                { label: 'Time Slot', value: appt.slot },
                { label: 'Duration', value: appt.duration },
              ].map((item) => (
                <div key={item.label} style={styles.infoItem}>
                  <div style={styles.infoLabel}>{item.label}</div>
                  <div style={styles.infoValue}>{item.value}</div>
                </div>
              ))}
            </div>
          </div>

          <div style={styles.card}>
            <div style={styles.cardTitle}>Appointment Status</div>
            <div style={{ marginBottom: '16px' }}>
              <span style={styles.badge(
                isAttended ? '#065f46' : '#92400e',
                isAttended ? '#d1fae5' : '#fef3c7'
              )}>
                {status}
              </span>
            </div>
            {isAttended ? (
              <div style={styles.attendedBox}>
                <div style={styles.attendedText}>Appointment has been attended.</div>
              </div>
            ) : (
              <button style={styles.attendBtn} onClick={() => setShowConfirm(true)}>
                Mark as Attended
              </button>
            )}
          </div>

          {/* Billing & Payment Card */}
          <div style={styles.card}>
            <div style={styles.cardHeaderRow}>
              <span style={{ fontSize: '16px', fontWeight: '700', color: '#1a1a1a', display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                <Icon name="card" size={17} />
                Billing & Payment
              </span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <button style={styles.refreshBtn} onClick={() => fetchAppointment(true)} disabled={refreshing}>
                  <Icon name="refresh" size={12} />
                  {refreshing ? 'Syncing...' : 'Refresh'}
                </button>
                <span style={styles.badge(payBadge.color, payBadge.bg)}>
                  {payBadge.label}
                </span>
              </div>
            </div>

            {!isAttended ? (
              <div style={styles.noticeBox}>
                Mark this appointment as <strong>Attended</strong> above to add consultation and medicine charges.
              </div>
            ) : isPaid ? (
              <div style={styles.paidBox}>
                <div style={styles.paidHeader}>
                  <Icon name="check" size={18} />
                  Payment Completed
                </div>
                <div style={styles.paidGrid}>
                  <div>
                    <div style={styles.paidItemLabel}>Consultation Fee</div>
                    <div style={styles.paidItemValue}>₹{appt.consultationFee || 0}</div>
                  </div>
                  <div>
                    <div style={styles.paidItemLabel}>Medicine Fee</div>
                    <div style={styles.paidItemValue}>₹{appt.medicineFee || 0}</div>
                  </div>
                  <div>
                    <div style={styles.paidItemLabel}>Total Paid</div>
                    <div style={styles.paidItemValue}>₹{savedTotal}</div>
                  </div>
                  <div>
                    <div style={styles.paidItemLabel}>Payment Mode</div>
                    <div style={{ ...styles.paidItemValue, textTransform: 'capitalize' }}>
                      {appt.paymentMode || 'online'}
                    </div>
                  </div>
                  <div>
                    <div style={styles.paidItemLabel}>Transaction ID</div>
                    <div style={styles.paidItemValue}>
                      {appt.razorpayPaymentId || 'Paid at Clinic'}
                    </div>
                  </div>
                  <div>
                    <div style={styles.paidItemLabel}>Paid On</div>
                    <div style={styles.paidItemValue}>
                      {appt.paidAt
                        ? new Date(appt.paidAt).toLocaleString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })
                        : '—'}
                    </div>
                  </div>
                </div>
                {appt.feeNote && (
                  <div style={{ marginTop: '12px', paddingTop: '10px', borderTop: '1px solid #a7f3d0', fontSize: '12px', color: '#065f46' }}>
                    <strong>Note:</strong> {appt.feeNote}
                  </div>
                )}
              </div>
            ) : (
              <>
                {isPaymentFailed && (
                  <div style={styles.modeBanner(false)}>
                    <Icon name="alert" size={15} />
                    Patient's last online payment failed. They can retry or pay at clinic.
                  </div>
                )}
                {isClinicPending && (
                  <div style={styles.modeBanner(true)}>
                    <Icon name="clinic" size={15} />
                    Patient selected Pay at Clinic (₹{savedTotal}). Click "Mark Paid at Clinic" once collected.
                  </div>
                )}

                <div style={styles.billRow}>
                  <div>
                    <label style={styles.label}>Consultation Fee (₹)</label>
                    <input
                      style={styles.input}
                      type="number"
                      min="0"
                      placeholder="e.g. 500"
                      value={consultFeeInput}
                      onChange={(e) => setConsultFeeInput(e.target.value)}
                    />
                  </div>
                  <div>
                    <label style={styles.label}>Medicine Fee (₹)</label>
                    <input
                      style={styles.input}
                      type="number"
                      min="0"
                      placeholder="e.g. 200"
                      value={medFeeInput}
                      onChange={(e) => setMedFeeInput(e.target.value)}
                    />
                  </div>
                </div>

                <div>
                  <label style={styles.label}>Bill Note (Optional)</label>
                  <input
                    style={styles.input}
                    type="text"
                    placeholder="e.g. Consultation + 15-day remedy"
                    value={feeNoteInput}
                    onChange={(e) => setFeeNoteInput(e.target.value)}
                  />
                </div>

                <div style={styles.totalBar}>
                  <span style={styles.totalLabel}>Total Bill Amount</span>
                  <span style={styles.totalValue}>₹{draftTotal}</span>
                </div>

                <div style={styles.billBtnGroup}>
                  <button
                    style={{ ...styles.saveFeeBtn, opacity: savingFee ? 0.7 : 1 }}
                    onClick={handleSaveFee}
                    disabled={savingFee || markingPaid}
                  >
                    {savingFee ? 'Saving...' : savedTotal > 0 ? 'Update Bill' : 'Save & Send Bill'}
                  </button>

                  {savedTotal > 0 && (
                    <button
                      style={{ ...styles.markPaidBtn, opacity: markingPaid ? 0.7 : 1 }}
                      onClick={handleMarkPaidAtClinic}
                      disabled={markingPaid || savingFee}
                    >
                      <Icon name="check" size={14} />
                      {markingPaid ? 'Updating...' : 'Mark Paid at Clinic'}
                    </button>
                  )}
                </div>

                {billFeedback.text && (
                  <div style={styles.billMsg(billFeedback.isError)}>{billFeedback.text}</div>
                )}
              </>
            )}
          </div>

          {/* Patient's MediVault Records */}
          <div style={styles.card}>
            <div style={styles.cardTitle}>
              Patient's MediVault ({vaultRecords.length})
            </div>
            {vaultRecords.length === 0 ? (
              <div style={styles.emptyVault}>
                No external reports or documents uploaded by this patient.
              </div>
            ) : (
              vaultRecords.map((rec) => (
                <div key={rec._id} style={styles.vaultItem}>
                  <span style={styles.vaultCategory}>{rec.category}</span>
                  <div style={styles.vaultTitle}>{rec.title}</div>
                  <div style={styles.vaultMeta}>
                    {new Date(rec.createdAt).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                    {rec.notes ? ` • ${rec.notes}` : ''}
                  </div>
                  <PrescriptionFiles
                    files={[
                      {
                        _id: rec._id,
                        url: rec.fileUrl,
                        originalName: rec.originalName,
                        mimetype: rec.mimetype,
                        size: rec.size,
                      },
                    ]}
                  />
                </div>
              ))
            )}
          </div>
        </div>

        <div>
          <div style={styles.card}>
            <div style={styles.cardTitle}>Patient Issue and Description</div>
            <div style={styles.issueBox}>{appt.issue}</div>
          </div>

          {appt.cancelReason && (
            <div style={styles.card}>
              <div style={styles.cardTitle}>Cancellation Reason</div>
              <div style={{ background: '#fff0f0', borderRadius: '12px', padding: '16px', fontSize: '14px', color: '#cc0000', lineHeight: '1.7', border: '1px solid #ffcccc' }}>
                {appt.cancelReason}
              </div>
            </div>
          )}

          <div style={styles.card}>
            <div style={styles.cardTitle}>Prescription</div>

            {hasHistory && (
              <div style={styles.chatThread}>
                {(appt.prescription || legacyFiles.length > 0) && (
                  <div style={styles.rightBubble}>
                    {appt.prescription && (
                      <div style={{ whiteSpace: 'pre-wrap' }}>{appt.prescription}</div>
                    )}
                    <PrescriptionFiles files={legacyFiles} onDelete={handleDeleteFile} />
                  </div>
                )}

                {messages.map((msg) => (
                  <div key={msg._id} style={styles.rightBubble}>
                    {msg.text && (
                      <div style={{ whiteSpace: 'pre-wrap' }}>{msg.text}</div>
                    )}
                    <PrescriptionFiles files={msg.files} onDelete={handleDeleteFile} />
                    {msg.createdAt && (
                      <div style={styles.msgTime}>
                        {new Date(msg.createdAt).toLocaleString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            <textarea
              style={styles.textarea}
              placeholder="Write prescription message here (optional if attaching a file)..."
              value={prescription}
              onChange={(e) => setPrescription(e.target.value)}
            />

            <div style={{ marginTop: '14px' }}>
              <input
                id="rx-files"
                type="file"
                multiple
                accept=".pdf,image/jpeg,image/png,image/webp"
                style={{ display: 'none' }}
                onChange={(e) => setFiles(Array.from(e.target.files))}
              />
              <label
                htmlFor="rx-files"
                style={{ display: 'inline-block', padding: '10px 18px', background: '#f0faf5', color: '#1a6b4a', border: '1.5px dashed #1a6b4a', borderRadius: '10px', fontSize: '14px', fontWeight: '600', cursor: 'pointer' }}
              >
                + Browse images or PDFs
              </label>
              <span style={{ fontSize: '12px', color: '#999', marginLeft: '10px' }}>
                Max 5 files, 5 MB each
              </span>
              {files.length > 0 && (
                <div style={{ fontSize: '13px', color: '#444', marginTop: '8px' }}>
                  Ready to upload: {files.map((f) => f.name).join(', ')}
                </div>
              )}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <button style={styles.saveBtn} onClick={handleSavePrescription} disabled={sending}>
                {sending ? 'Sending...' : 'Send Prescription'}
              </button>
              {prescSaved && <span style={styles.savedMsg}>Sent!</span>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AppointmentDetail;