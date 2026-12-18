import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import axiosInstance from '../../utils/axiosInstance';
import PrescriptionFiles from '../../components/PrescriptionFiles';
import { printPrescriptionSheet } from '../../utils/printPrescription';

const styles = {
  pageWrapper: { minHeight: '100vh', display: 'flex', flexDirection: 'column', fontFamily: 'Plus Jakarta Sans, sans-serif' },
  container: { maxWidth: '900px', margin: '0 auto', padding: '0 24px' },
  section: { padding: '60px 0', flex: 1, background: '#f9fafb' },
  backBtn: { background: 'none', border: 'none', cursor: 'pointer', fontSize: '14px', color: '#1a6b4a', fontWeight: '600', fontFamily: 'inherit', padding: 0, marginBottom: '28px', display: 'inline-flex', alignItems: 'center', gap: '6px' },
  card: { background: 'white', borderRadius: '16px', padding: '28px', boxShadow: '0 2px 12px rgba(0,0,0,0.05)', marginBottom: '20px' },
  cardTitle: { fontSize: '17px', fontWeight: '700', color: '#1a1a1a', marginBottom: '20px', paddingBottom: '12px', borderBottom: '1px solid #f0f0f0' },
  cardHeaderRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '20px', paddingBottom: '12px', borderBottom: '1px solid #f0f0f0' },
  pdfBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '8px',
    padding: '8px 16px',
    background: '#1a6b4a',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '13px',
    fontWeight: '700',
    cursor: 'pointer',
    fontFamily: 'inherit',
  },
  badge: (status) => {
    const s = status?.toLowerCase();
    const map = {
      attended: { color: '#065f46', bg: '#d1fae5' },
      completed: { color: '#065f46', bg: '#d1fae5' },
      cancelled: { color: '#991b1b', bg: '#fee2e2' },
      pending: { color: '#92400e', bg: '#fef3c7' },
    };
    const c = map[s] || map.pending;
    return { display: 'inline-block', padding: '5px 16px', borderRadius: '99px', fontSize: '13px', fontWeight: '600', color: c.color, background: c.bg };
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
    return { display: 'inline-block', padding: '4px 14px', borderRadius: '99px', fontSize: '12px', fontWeight: '700', color: c.color, background: c.bg };
  },
  refreshBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '5px',
    padding: '5px 10px',
    background: '#f3f4f6',
    color: '#4b5563',
    border: '1px solid #e5e7eb',
    borderRadius: '8px',
    fontSize: '12px',
    fontWeight: '600',
    cursor: 'pointer',
    fontFamily: 'inherit',
  },
  awaitingBox: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: '12px',
    background: '#f9fafb',
    border: '1px dashed #d1d5db',
    borderRadius: '12px',
    padding: '18px',
    color: '#4b5563',
    fontSize: '14px',
  },
  breakdownBox: {
    background: '#f9fafb',
    border: '1px solid #eef2f0',
    borderRadius: '12px',
    padding: '16px 18px',
    marginBottom: '18px',
  },
  breakdownRow: { display: 'flex', justifyContent: 'space-between', fontSize: '14px', color: '#444', marginBottom: '8px' },
  breakdownTotal: { display: 'flex', justifyContent: 'space-between', fontSize: '16px', fontWeight: '800', color: '#1a1a1a', paddingTop: '10px', borderTop: '1px solid #e5e7eb', marginTop: '6px' },
  feeNoteText: { fontSize: '12px', color: '#6b7280', marginTop: '10px', fontStyle: 'italic' },
  payRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' },
  payAmount: { fontSize: '28px', fontWeight: '800', color: '#1a1a1a' },
  paySub: { fontSize: '13px', color: '#666', marginTop: '4px', maxWidth: '460px', lineHeight: '1.5' },
  payBtnGroup: { display: 'flex', gap: '12px', flexWrap: 'wrap' },
  payOnlineBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '8px',
    padding: '12px 22px',
    background: '#1a6b4a',
    color: 'white',
    border: 'none',
    borderRadius: '10px',
    fontSize: '14px',
    fontWeight: '700',
    cursor: 'pointer',
    fontFamily: 'inherit',
  },
  payClinicBtn: (selected) => ({
    display: 'inline-flex',
    alignItems: 'center',
    gap: '8px',
    padding: '12px 22px',
    background: selected ? '#e6f4ed' : 'white',
    color: '#1a6b4a',
    border: `1.5px solid ${selected ? '#1a6b4a' : '#d1d5db'}`,
    borderRadius: '10px',
    fontSize: '14px',
    fontWeight: '700',
    cursor: 'pointer',
    fontFamily: 'inherit',
  }),
  clinicBanner: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    background: '#f0faf5',
    border: '1px solid #bbf7d0',
    color: '#065f46',
    borderRadius: '10px',
    padding: '12px 14px',
    fontSize: '13px',
    fontWeight: '500',
    marginBottom: '16px',
  },
  receiptBox: { background: '#d1fae5', border: '1px solid #6ee7b7', borderRadius: '12px', padding: '18px' },
  receiptGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' },
  receiptLabel: { fontSize: '11px', color: '#047857', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '3px' },
  receiptValue: { fontSize: '14px', color: '#064e3b', fontWeight: '700', wordBreak: 'break-all' },
  receiptFooter: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginTop: '16px', paddingTop: '14px', borderTop: '1px solid #a7f3d0' },
  payErrorBox: { display: 'flex', alignItems: 'center', gap: '10px', background: '#fff0f0', border: '1px solid #ffcccc', color: '#991b1b', borderRadius: '10px', padding: '12px 14px', fontSize: '13px', marginBottom: '16px' },
  infoGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' },
  infoItem: { background: '#f9fafb', borderRadius: '10px', padding: '12px 14px' },
  infoLabel: { fontSize: '11px', color: '#999', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '4px' },
  infoValue: { fontSize: '14px', color: '#1a1a1a', fontWeight: '600' },
  issueBox: { background: '#f9fafb', borderRadius: '12px', padding: '16px', lineHeight: '1.7', fontSize: '14px', color: '#444' },
  chatThread: { display: 'flex', flexDirection: 'column', gap: '14px' },
  leftBubble: {
    alignSelf: 'flex-start',
    maxWidth: '80%',
    background: '#f0faf5',
    border: '1px solid #d4eddf',
    borderRadius: '16px 16px 16px 4px',
    padding: '16px 18px',
    lineHeight: '1.7',
    fontSize: '14px',
    color: '#1a3a2a',
  },
  senderTag: { fontSize: '12px', fontWeight: '700', color: '#1a6b4a', marginBottom: '6px' },
  msgTime: { fontSize: '11px', color: '#6b8f7e', marginTop: '8px', textAlign: 'right' },
  noPrescBox: { background: '#f9fafb', borderRadius: '12px', padding: '20px', textAlign: 'center', color: '#999', fontSize: '14px' },

  // Action buttons
  actionRow: { display: 'flex', gap: '12px', flexWrap: 'wrap', marginTop: '20px', paddingTop: '20px', borderTop: '1px solid #f0f0f0' },
  rescheduleBtn: { padding: '10px 22px', background: '#fff8e6', color: '#b07800', border: '1px solid #f4d58d', borderRadius: '10px', fontSize: '14px', fontWeight: '600', cursor: 'pointer', fontFamily: 'inherit' },
  cancelBtn: { padding: '10px 22px', background: '#fff0f0', color: '#cc0000', border: '1px solid #ffcccc', borderRadius: '10px', fontSize: '14px', fontWeight: '600', cursor: 'pointer', fontFamily: 'inherit' },

  // Timeline
  timeline: { display: 'flex', flexDirection: 'column' },
  timelineItem: (done) => ({ display: 'flex', gap: '16px', alignItems: 'flex-start', opacity: done ? 1 : 0.45 }),
  timelineDot: (done, isRed) => ({
    width: '36px',
    height: '36px',
    borderRadius: '50%',
    background: isRed ? '#fee2e2' : done ? '#1a6b4a' : '#e5e7eb',
    color: isRed ? '#991b1b' : done ? 'white' : '#6b7280',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    marginTop: '4px',
  }),
  timelineConnector: (done, isRed) => ({ width: '2px', height: '32px', background: isRed ? '#fca5a5' : done ? '#1a6b4a' : '#e5e7eb', margin: '4px 0 4px 17px' }),
  timelineTitle: (isRed) => ({ fontSize: '15px', fontWeight: '700', color: isRed ? '#991b1b' : '#1a1a1a', marginBottom: '2px' }),
  timelineDesc: { fontSize: '13px', color: '#999' },
  timelineReason: { fontSize: '13px', color: '#cc0000', background: '#fff0f0', padding: '6px 10px', borderRadius: '6px', marginTop: '4px', display: 'inline-block' },

  // Overlay
  overlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 },
  modal: { background: 'white', borderRadius: '20px', padding: '36px', maxWidth: '460px', width: '90%', boxShadow: '0 20px 60px rgba(0,0,0,0.2)' },
  modalTitle: { fontSize: '20px', fontWeight: '800', color: '#1a1a1a', marginBottom: '8px' },
  modalDesc: { fontSize: '14px', color: '#666', marginBottom: '20px', lineHeight: '1.6' },
  label: { display: 'block', fontSize: '13px', fontWeight: '600', color: '#444', marginBottom: '6px' },
  modalInput: { width: '100%', padding: '12px 16px', border: '1.5px solid #e0e0e0', borderRadius: '10px', fontSize: '14px', fontFamily: 'inherit', outline: 'none', boxSizing: 'border-box', marginBottom: '16px' },
  modalSelect: { width: '100%', padding: '12px 16px', border: '1.5px solid #e0e0e0', borderRadius: '10px', fontSize: '14px', fontFamily: 'inherit', outline: 'none', boxSizing: 'border-box', background: 'white', marginBottom: '16px' },
  modalTextarea: { width: '100%', padding: '12px 16px', border: '1.5px solid #e0e0e0', borderRadius: '10px', fontSize: '14px', fontFamily: 'inherit', outline: 'none', boxSizing: 'border-box', resize: 'vertical', minHeight: '100px', marginBottom: '16px' },
  modalBtns: { display: 'flex', gap: '10px', justifyContent: 'flex-end' },
  modalCancelBtn: { padding: '10px 20px', background: '#f4f4f4', color: '#666', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: '600', cursor: 'pointer', fontFamily: 'inherit' },
  modalConfirm: (color) => ({ padding: '10px 20px', background: color, color: 'white', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: '700', cursor: 'pointer', fontFamily: 'inherit' }),
  slotFullMsg: { fontSize: '13px', color: '#cc0000', marginBottom: '12px', padding: '10px', background: '#fff0f0', borderRadius: '8px' },
  loadingBox: { textAlign: 'center', padding: '80px 0', color: '#999', fontSize: '16px' },
};

const Icon = ({ name, size = 16 }) => {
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
    case 'card':
      return <svg {...props}><rect width="20" height="14" x="2" y="5" rx="2" /><line x1="2" x2="22" y1="10" y2="10" /></svg>;
    case 'clinic':
      return <svg {...props}><path d="M3 21h18" /><path d="M5 21V7l7-4 7 4v14" /><path d="M9 21v-6h6v6" /><path d="M12 7v4" /><path d="M10 9h4" /></svg>;
    case 'check':
      return <svg {...props}><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg>;
    case 'clock':
      return <svg {...props}><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>;
    case 'refresh':
      return <svg {...props}><path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" /><path d="M3 3v5h5" /><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" /><path d="M16 16h5v5" /></svg>;
    case 'alert':
      return <svg {...props}><circle cx="12" cy="12" r="10" /><line x1="12" x2="12" y1="8" y2="12" /><line x1="12" x2="12.01" y1="16" y2="16" /></svg>;
    case 'clipboard':
      return <svg {...props}><rect width="8" height="4" x="8" y="2" rx="1" ry="1" /><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" /></svg>;
    case 'userCheck':
      return <svg {...props}><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><polyline points="16 11 18 13 22 9" /></svg>;
    case 'pill':
      return <svg {...props}><path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z" /><path d="m8.5 8.5 7 7" /></svg>;
    case 'xCircle':
      return <svg {...props}><circle cx="12" cy="12" r="10" /><path d="m15 9-6 6" /><path d="m9 9 6 6" /></svg>;
    case 'arrowLeft':
      return <svg {...props}><path d="m12 19-7-7 7-7" /><path d="M19 12H5" /></svg>;
    case 'download':
      return <svg {...props}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></svg>;
    default:
      return null;
  }
};

const slots = [
  '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM',
  '12:00 PM', '12:30 PM', '1:00 PM', '1:30 PM',
  '6:30 PM', '7:00 PM', '7:30 PM', '8:00 PM', '8:30 PM',
];

const PatientAppointmentDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [appt, setAppt] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Cancel
  const [showCancel, setShowCancel] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelling, setCancelling] = useState(false);

  // Reschedule
  const [showReschedule, setShowReschedule] = useState(false);
  const [newDate, setNewDate] = useState('');
  const [newSlot, setNewSlot] = useState('');
  const [slotFullMsg, setSlotFullMsg] = useState('');
  const [updating, setUpdating] = useState(false);

  // Payment
  const [paying, setPaying] = useState(false);
  const [selectingClinic, setSelectingClinic] = useState(false);
  const [payError, setPayError] = useState('');

  const fetchAppointment = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    try {
      const res = await axiosInstance.get(`/appointments/patient/${id}`);
      setAppt(res.data);
    } catch (err) {
      console.log('Fetch error:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [id]);

  useEffect(() => {
    fetchAppointment();
  }, [fetchAppointment]);

  const getTodayDate = () => new Date().toISOString().split('T')[0];
  const todayStr = getTodayDate();
  const isUpcoming = appt && appt.date?.split('T')[0] >= todayStr && appt.status?.toLowerCase() === 'pending';

  const handleCancel = async () => {
    if (!cancelReason.trim()) { alert('Please provide a reason for cancellation.'); return; }
    setCancelling(true);
    try {
      await axiosInstance.patch(`/appointments/${id}/cancel`, { reason: cancelReason });
      setShowCancel(false);
      fetchAppointment();
    } catch (err) {
      alert(err.response?.data?.message || 'Cancellation failed.');
    } finally {
      setCancelling(false);
    }
  };

  const handleReschedule = async () => {
    if (!newDate || !newSlot) { alert('Please select date and slot.'); return; }
    setSlotFullMsg('');
    setUpdating(true);
    try {
      await axiosInstance.patch(`/appointments/${id}/reschedule`, { date: newDate, slot: newSlot });
      setShowReschedule(false);
      fetchAppointment();
    } catch (err) {
      const msg = err.response?.data?.message || 'Update failed.';
      if (msg.toLowerCase().includes('slot') || msg.toLowerCase().includes('booked')) {
        setSlotFullMsg(msg);
      } else {
        alert(msg);
      }
    } finally {
      setUpdating(false);
    }
  };

  const handlePayNow = async () => {
    setPayError('');

    if (!window.Razorpay) {
      setPayError('Razorpay checkout script failed to load. Please refresh the page and try again.');
      return;
    }

    setPaying(true);
    try {
      const { data } = await axiosInstance.post('/payments/create-order', {
        appointmentId: appt._id,
      });

      const options = {
        key: data.keyId,
        amount: data.amount,
        currency: data.currency,
        name: 'HomeoEase Clinic',
        description: `Consultation Bill - ${appt.service}`,
        order_id: data.orderId,
        prefill: {
          name: appt.name,
          email: appt.email,
          contact: appt.phone,
        },
        theme: {
          color: '#1a6b4a',
        },
        handler: async (response) => {
          try {
            await axiosInstance.post('/payments/verify', {
              appointmentId: appt._id,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            fetchAppointment();
          } catch (verifyErr) {
            setPayError(
              verifyErr.response?.data?.message ||
                'Payment received, but verification failed. Please contact the clinic.'
            );
          } finally {
            setPaying(false);
          }
        },
        modal: {
          ondismiss: () => {
            setPaying(false);
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', async (response) => {
        setPayError(response.error?.description || 'Payment failed. Please try again.');
        try {
          await axiosInstance.post('/payments/mark-failed', {
            appointmentId: appt._id,
          });
          fetchAppointment();
        } catch (err) {
          console.log('mark-failed error:', err);
        } finally {
          setPaying(false);
        }
      });

      rzp.open();
    } catch (err) {
      setPayError(err.response?.data?.message || 'Unable to start payment. Please try again.');
      setPaying(false);
    }
  };

  const handlePayAtClinic = async () => {
    setPayError('');
    setSelectingClinic(true);
    try {
      await axiosInstance.post('/payments/pay-at-clinic', {
        appointmentId: appt._id,
      });
      fetchAppointment();
    } catch (err) {
      setPayError(err.response?.data?.message || 'Failed to update payment mode.');
    } finally {
      setSelectingClinic(false);
    }
  };

  const handleDownloadPdf = () => {
    printPrescriptionSheet({
      patientName: appt.name,
      age: appt.age,
      gender: appt.gender,
      phone: appt.phone,
      service: appt.service,
      date: appt.date,
      slot: appt.slot,
      appointmentId: appt._id,
      messages: appt.prescriptionMessages || [],
      legacyText: appt.prescription || '',
    });
  };

  const handleDownloadReceipt = () => {
    const consultFee = Number(appt.consultationFee || 0);
    const medFee = Number(appt.medicineFee || 0);
    const total = consultFee + medFee;
    const paidDate = appt.paidAt
      ? new Date(appt.paidAt).toLocaleString('en-IN', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        })
      : '—';

    const win = window.open('', '_blank', 'width=720,height=800');
    if (!win) {
      alert('Please allow popups to download your payment receipt.');
      return;
    }

    win.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Payment Receipt - ${appt._id.slice(-8).toUpperCase()}</title>
          <style>
            body { font-family: 'Plus Jakarta Sans', Arial, sans-serif; color: #1a1a1a; padding: 36px; max-width: 640px; margin: 0 auto; }
            .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #1a6b4a; padding-bottom: 16px; margin-bottom: 24px; }
            .clinic { font-size: 22px; font-weight: 800; color: #1a6b4a; }
            .sub { font-size: 12px; color: #666; margin-top: 4px; }
            .badge { background: #d1fae5; color: #065f46; padding: 6px 14px; border-radius: 99px; font-size: 12px; font-weight: 700; }
            .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin-bottom: 24px; }
            .label { font-size: 11px; color: #888; text-transform: uppercase; letter-spacing: 0.05em; }
            .value { font-size: 14px; font-weight: 600; margin-top: 2px; }
            table { width: 100%; border-collapse: collapse; margin-bottom: 18px; }
            th, td { text-align: left; padding: 12px; border-bottom: 1px solid #e5e7eb; font-size: 14px; }
            th { background: #f9fafb; font-size: 12px; text-transform: uppercase; color: #666; }
            .right { text-align: right; }
            .total-row td { font-weight: 800; font-size: 16px; color: #1a6b4a; border-top: 2px solid #1a6b4a; border-bottom: none; }
            .footer { margin-top: 32px; font-size: 12px; color: #777; text-align: center; border-top: 1px solid #eee; padding-top: 14px; }
            @media print { .no-print { display: none; } }
          </style>
        </head>
        <body>
          <div class="header">
            <div>
              <div class="clinic">HomeoEase Clinic</div>
              <div class="sub">Dr. Priyanka Singh — BHMS, MD (Homeopathy)</div>
              <div class="sub">Chembur Camp, Mumbai - 400074</div>
            </div>
            <span class="badge">PAID</span>
          </div>
          <div class="grid">
            <div><div class="label">Receipt ID</div><div class="value">${appt._id.slice(-8).toUpperCase()}</div></div>
            <div><div class="label">Paid On</div><div class="value">${paidDate}</div></div>
            <div><div class="label">Patient Name</div><div class="value">${appt.name}</div></div>
            <div><div class="label">Service</div><div class="value">${appt.service}</div></div>
            <div><div class="label">Payment Mode</div><div class="value" style="text-transform:capitalize">${appt.paymentMode || 'online'}</div></div>
            <div><div class="label">Transaction ID</div><div class="value">${appt.razorpayPaymentId || 'Paid at Clinic'}</div></div>
          </div>
          <table>
            <thead>
              <tr><th>Description</th><th class="right">Amount (INR)</th></tr>
            </thead>
            <tbody>
              <tr><td>Consultation Fee</td><td class="right">₹${consultFee}</td></tr>
              <tr><td>Medicine Fee</td><td class="right">₹${medFee}</td></tr>
              <tr class="total-row"><td>Total Paid</td><td class="right">₹${total}</td></tr>
            </tbody>
          </table>
          ${appt.feeNote ? `<p style="font-size:13px;color:#555;"><strong>Note:</strong> ${appt.feeNote}</p>` : ''}
          <div class="footer">
            Thank you for choosing HomeoEase Clinic. This is a computer-generated receipt.
          </div>
          <script>window.onload = function() { window.print(); };</script>
        </body>
      </html>
    `);
    win.document.close();
  };

  if (loading) return (
    <div style={styles.pageWrapper}>
      <Navbar />
      <div style={styles.loadingBox}>Loading appointment details...</div>
      <Footer />
    </div>
  );

  if (!appt) return (
    <div style={styles.pageWrapper}>
      <Navbar />
      <div style={styles.loadingBox}>Appointment not found.</div>
      <Footer />
    </div>
  );

  const statusLower = appt.status?.toLowerCase();
  const isAttended = statusLower === 'attended' || statusLower === 'completed';
  const isCancelled = statusLower === 'cancelled';

  const consultationFee = Number(appt.consultationFee || 0);
  const medicineFee = Number(appt.medicineFee || 0);
  const totalAmount = consultationFee + medicineFee;
  const hasBill = totalAmount > 0;
  const isPaid = appt.paymentStatus === 'paid';
  const isPaymentFailed = appt.paymentStatus === 'failed';
  const isClinicSelected = !isPaid && hasBill && appt.paymentMode === 'clinic' && appt.paymentStatus === 'pending';

  const payBadgeLabel = isPaid
    ? 'Paid'
    : isPaymentFailed
    ? 'Failed'
    : !hasBill
    ? 'Awaiting Bill'
    : appt.paymentMode === 'clinic'
    ? 'Clinic Pending'
    : 'Pending';

  const messages = appt.prescriptionMessages || [];
  const hasLegacy = !!appt.prescription || (appt.prescriptionFiles && appt.prescriptionFiles.length > 0);
  const hasPrescription = messages.length > 0 || hasLegacy;

  const timeline = isCancelled ? [
    {
      icon: 'clipboard',
      title: 'Appointment Booked',
      desc: new Date(appt.createdAt).toLocaleString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }),
      done: true,
      isRed: false,
    },
    {
      icon: 'xCircle',
      title: 'Appointment Cancelled',
      desc: new Date(appt.updatedAt).toLocaleString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }),
      reason: appt.cancelReason || 'Cancelled by patient',
      done: true,
      isRed: true,
    },
  ] : [
    {
      icon: 'clipboard',
      title: 'Appointment Booked',
      desc: new Date(appt.createdAt).toLocaleString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }),
      done: true,
      isRed: false,
    },
    {
      icon: 'check',
      title: 'Appointment Confirmed',
      desc: `Scheduled for ${new Date(appt.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })} at ${appt.slot}`,
      done: true,
      isRed: false,
    },
    {
      icon: 'userCheck',
      title: 'Patient Attended',
      desc: isAttended
        ? new Date(appt.updatedAt).toLocaleString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })
        : 'Pending',
      done: isAttended,
      isRed: false,
    },
    {
      icon: 'pill',
      title: 'Prescription Provided',
      desc: isAttended && hasPrescription ? 'Prescription has been added by doctor' : 'Pending',
      done: isAttended && hasPrescription,
      isRed: false,
    },
  ];

  return (
    <div style={styles.pageWrapper}>
      <Navbar />

      {/* Cancel Modal */}
      {showCancel && (
        <div style={styles.overlay}>
          <div style={styles.modal}>
            <div style={styles.modalTitle}>Cancel Appointment</div>
            <div style={styles.modalDesc}>
              Please tell us why you are cancelling. This helps us improve our services.
            </div>
            <label style={styles.label}>Reason for Cancellation</label>
            <textarea
              style={styles.modalTextarea}
              placeholder="e.g. Schedule conflict, feeling better, want to reschedule..."
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
            />
            <div style={styles.modalBtns}>
              <button style={styles.modalCancelBtn} onClick={() => setShowCancel(false)}>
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

      {/* Reschedule Modal */}
      {showReschedule && (
        <div style={styles.overlay}>
          <div style={styles.modal}>
            <div style={styles.modalTitle}>Reschedule Appointment</div>
            <div style={styles.modalDesc}>
              Select a new date and time. Max 5 appointments allowed per slot.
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
              <button style={styles.modalCancelBtn} onClick={() => setShowReschedule(false)}>
                Cancel
              </button>
              <button
                style={styles.modalConfirm('#1a6b4a')}
                onClick={handleReschedule}
                disabled={updating}
              >
                {updating ? 'Updating...' : 'Confirm Reschedule'}
              </button>
            </div>
          </div>
        </div>
      )}

      <section style={styles.section}>
        <div style={styles.container}>
          <button style={styles.backBtn} onClick={() => navigate('/my-appointments')}>
            <Icon name="arrowLeft" size={16} />
            Back to My Appointments
          </button>

          {/* Status Card */}
          <div style={styles.card}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: '22px', fontWeight: '800', color: '#1a1a1a', marginBottom: '4px' }}>
                  {appt.service}
                </div>
                <div style={{ fontSize: '14px', color: '#999' }}>
                  Appointment ID: {appt._id.slice(-8).toUpperCase()}
                </div>
              </div>
              <span style={styles.badge(appt.status)}>{appt.status}</span>
            </div>

            {isUpcoming && (
              <div style={styles.actionRow}>
                <button
                  style={styles.rescheduleBtn}
                  onClick={() => {
                    setNewDate(appt.date?.split('T')[0] || '');
                    setNewSlot(appt.slot);
                    setSlotFullMsg('');
                    setShowReschedule(true);
                  }}
                >
                  Reschedule Appointment
                </button>
                <button
                  style={styles.cancelBtn}
                  onClick={() => { setCancelReason(''); setShowCancel(true); }}
                >
                  Cancel Appointment
                </button>
              </div>
            )}
          </div>

          {/* Consultation Payment Card (Only after completion/attended) */}
          {isAttended && (
            <div style={styles.card}>
              <div style={styles.cardHeaderRow}>
                <span style={{ fontSize: '17px', fontWeight: '700', color: '#1a1a1a', display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                  <Icon name={isPaid ? 'check' : 'card'} size={18} />
                  Consultation Payment
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <button
                    style={styles.refreshBtn}
                    onClick={() => fetchAppointment(true)}
                    disabled={refreshing}
                  >
                    <Icon name="refresh" size={13} />
                    {refreshing ? 'Checking...' : 'Refresh'}
                  </button>
                  <span style={styles.payBadge(payBadgeLabel)}>
                    {payBadgeLabel}
                  </span>
                </div>
              </div>

              {payError && (
                <div style={styles.payErrorBox}>
                  <Icon name="alert" size={16} />
                  <span>{payError}</span>
                </div>
              )}

              {!hasBill && !isPaid ? (
                <div style={styles.awaitingBox}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <Icon name="clock" size={18} />
                    <span>
                      Your consultation is complete. Waiting for <strong>Dr. Priyanka Singh</strong> to add your final charges.
                    </span>
                  </div>
                </div>
              ) : isPaid ? (
                <div style={styles.receiptBox}>
                  <div style={styles.receiptGrid}>
                    <div>
                      <div style={styles.receiptLabel}>Consultation Fee</div>
                      <div style={styles.receiptValue}>₹{consultationFee}</div>
                    </div>
                    <div>
                      <div style={styles.receiptLabel}>Medicine Fee</div>
                      <div style={styles.receiptValue}>₹{medicineFee}</div>
                    </div>
                    <div>
                      <div style={styles.receiptLabel}>Total Paid</div>
                      <div style={styles.receiptValue}>₹{totalAmount}</div>
                    </div>
                    <div>
                      <div style={styles.receiptLabel}>Payment Mode</div>
                      <div style={{ ...styles.receiptValue, textTransform: 'capitalize' }}>
                        {appt.paymentMode || 'online'}
                      </div>
                    </div>
                    <div>
                      <div style={styles.receiptLabel}>Transaction ID</div>
                      <div style={styles.receiptValue}>
                        {appt.razorpayPaymentId || 'Paid at Clinic'}
                      </div>
                    </div>
                    <div>
                      <div style={styles.receiptLabel}>Paid On</div>
                      <div style={styles.receiptValue}>
                        {appt.paidAt
                          ? new Date(appt.paidAt).toLocaleString('en-IN', {
                              day: 'numeric',
                              month: 'long',
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            })
                          : '—'}
                      </div>
                    </div>
                  </div>
                  {appt.feeNote && (
                    <div style={{ marginTop: '12px', fontSize: '13px', color: '#065f46' }}>
                      <strong>Note:</strong> {appt.feeNote}
                    </div>
                  )}
                  <div style={styles.receiptFooter}>
                    <span style={{ fontSize: '13px', color: '#065f46', fontWeight: '600', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                      <Icon name="check" size={16} />
                      Payment verified and complete
                    </span>
                    <button style={styles.pdfBtn} onClick={handleDownloadReceipt}>
                      <Icon name="download" size={14} />
                      Download Receipt PDF
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div style={styles.breakdownBox}>
                    <div style={styles.breakdownRow}>
                      <span>Consultation Fee</span>
                      <span>₹{consultationFee}</span>
                    </div>
                    <div style={styles.breakdownRow}>
                      <span>Medicine Fee</span>
                      <span>₹{medicineFee}</span>
                    </div>
                    <div style={styles.breakdownTotal}>
                      <span>Total Payable</span>
                      <span>₹{totalAmount}</span>
                    </div>
                    {appt.feeNote && (
                      <div style={styles.feeNoteText}>Doctor's Note: {appt.feeNote}</div>
                    )}
                  </div>

                  {isClinicSelected && (
                    <div style={styles.clinicBanner}>
                      <Icon name="clinic" size={17} />
                      <span>
                        <strong>Pay at Clinic selected.</strong> You can pay ₹{totalAmount} at HomeoEase Clinic reception—or pay online below anytime.
                      </span>
                    </div>
                  )}

                  <div style={styles.payRow}>
                    <div>
                      <div style={styles.payAmount}>₹{totalAmount}</div>
                      <div style={styles.paySub}>
                        {isPaymentFailed
                          ? 'Your previous online payment failed. You can retry online or choose Pay at Clinic.'
                          : 'Choose to pay securely online via Razorpay or directly at the clinic.'}
                      </div>
                    </div>

                    <div style={styles.payBtnGroup}>
                      <button
                        style={{ ...styles.payOnlineBtn, opacity: paying ? 0.7 : 1 }}
                        onClick={handlePayNow}
                        disabled={paying || selectingClinic}
                      >
                        <Icon name="card" size={16} />
                        {paying
                          ? 'Opening Checkout...'
                          : isPaymentFailed
                          ? `Retry Online ₹${totalAmount}`
                          : `Pay Online ₹${totalAmount}`}
                      </button>

                      <button
                        style={{
                          ...styles.payClinicBtn(isClinicSelected),
                          opacity: selectingClinic ? 0.7 : 1,
                        }}
                        onClick={handlePayAtClinic}
                        disabled={selectingClinic || paying}
                      >
                        <Icon name={isClinicSelected ? 'check' : 'clinic'} size={16} />
                        {selectingClinic
                          ? 'Saving...'
                          : isClinicSelected
                          ? 'Pay at Clinic Selected'
                          : 'Pay at Clinic'}
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* Appointment Info */}
          <div style={styles.card}>
            <div style={styles.cardTitle}>Appointment Details</div>
            <div style={styles.infoGrid}>
              {[
                { label: 'Patient Name', value: appt.name },
                { label: 'Phone', value: appt.phone },
                { label: 'Email', value: appt.email },
                { label: 'Age', value: `${appt.age} years` },
                { label: 'Gender', value: appt.gender },
                { label: 'Service', value: appt.service },
                { label: 'Date', value: new Date(appt.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) },
                { label: 'Time Slot', value: appt.slot },
                { label: 'Duration of Issue', value: appt.duration },
              ].map((item) => (
                <div key={item.label} style={styles.infoItem}>
                  <div style={styles.infoLabel}>{item.label}</div>
                  <div style={styles.infoValue}>{item.value}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Issue */}
          <div style={styles.card}>
            <div style={styles.cardTitle}>Health Issue Description</div>
            <div style={styles.issueBox}>{appt.issue}</div>
          </div>

          {/* Timeline */}
          <div style={styles.card}>
            <div style={styles.cardTitle}>Appointment Timeline</div>
            <div style={styles.timeline}>
              {timeline.map((item, i) => (
                <div key={i}>
                  <div style={styles.timelineItem(item.done)}>
                    <div style={styles.timelineDot(item.done, item.isRed)}>
                      <Icon name={item.icon} size={17} />
                    </div>
                    <div style={{ paddingTop: '6px' }}>
                      <div style={styles.timelineTitle(item.isRed)}>{item.title}</div>
                      <div style={styles.timelineDesc}>{item.desc}</div>
                      {item.reason && (
                        <div style={styles.timelineReason}>
                          Reason: {item.reason}
                        </div>
                      )}
                    </div>
                  </div>
                  {i < timeline.length - 1 && (
                    <div style={styles.timelineConnector(item.done, timeline[i + 1]?.isRed)} />
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Prescription Messages */}
          {!isCancelled && (
            <div style={styles.card}>
              <div style={styles.cardHeaderRow}>
                <span style={{ fontSize: '17px', fontWeight: '700', color: '#1a1a1a' }}>
                  Prescription from Dr. Priyanka Singh
                </span>
                {hasPrescription && (
                  <button style={styles.pdfBtn} onClick={handleDownloadPdf}>
                    <Icon name="download" size={15} />
                    Download Prescription PDF
                  </button>
                )}
              </div>

              {hasPrescription ? (
                <div style={styles.chatThread}>
                  {hasLegacy && (
                    <div style={styles.leftBubble}>
                      <div style={styles.senderTag}>Dr. Priyanka Singh</div>
                      {appt.prescription && (
                        <div style={{ whiteSpace: 'pre-wrap' }}>{appt.prescription}</div>
                      )}
                      <PrescriptionFiles files={appt.prescriptionFiles} />
                    </div>
                  )}

                  {messages.map((msg) => (
                    <div key={msg._id} style={styles.leftBubble}>
                      <div style={styles.senderTag}>Dr. Priyanka Singh</div>
                      {msg.text && (
                        <div style={{ whiteSpace: 'pre-wrap' }}>{msg.text}</div>
                      )}
                      <PrescriptionFiles files={msg.files} />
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
              ) : (
                <div style={styles.noPrescBox}>
                  {isAttended
                    ? 'No prescription has been added yet.'
                    : 'Prescription will be available after your appointment is attended by the doctor.'}
                </div>
              )}
            </div>
          )}

        </div>
      </section>

      <Footer />
    </div>
  );
};

export default PatientAppointmentDetail;