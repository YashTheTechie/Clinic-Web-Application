import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import axiosInstance from '../../utils/axiosInstance';
import PrescriptionFiles from '../../components/PrescriptionFiles';
import { printPrescriptionSheet } from '../../utils/printPrescription';
import './PatientAppointmentDetail.css';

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
  const [cancelError, setCancelError] = useState('');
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
    if (!cancelReason.trim()) {
      setCancelError('Please provide a reason for cancellation.');
      return;
    }
    setCancelError('');
    setCancelling(true);
    try {
      await axiosInstance.patch(`/appointments/${id}/cancel`, { reason: cancelReason });
      setShowCancel(false);
      fetchAppointment();
    } catch (err) {
      setCancelError(err.response?.data?.message || 'Cancellation failed.');
    } finally {
      setCancelling(false);
    }
  };

  const handleReschedule = async () => {
    if (!newDate || !newSlot) {
      setSlotFullMsg('Please select both a date and a time slot.');
      return;
    }
    setSlotFullMsg('');
    setUpdating(true);
    try {
      await axiosInstance.patch(`/appointments/${id}/reschedule`, { date: newDate, slot: newSlot });
      setShowReschedule(false);
      fetchAppointment();
    } catch (err) {
      setSlotFullMsg(err.response?.data?.message || 'Update failed.');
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
      setPayError('Please allow popups in your browser to download the payment receipt.');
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
    <div className="pad-page-wrapper">
      <Navbar />
      <div className="pad-loading-box">Loading appointment details...</div>
      <Footer />
    </div>
  );

  if (!appt) return (
    <div className="pad-page-wrapper">
      <Navbar />
      <div className="pad-loading-box">Appointment not found.</div>
      <Footer />
    </div>
  );

  const statusLower = (appt.status || 'pending').toLowerCase();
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

  const payBadgeClass = isPaid
    ? 'paid'
    : isPaymentFailed
    ? 'failed'
    : !hasBill
    ? 'awaiting'
    : 'pending';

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
    <div className="pad-page-wrapper">
      <Navbar />

      {/* Cancel Modal */}
      {showCancel && (
        <div className="pad-overlay" onClick={() => setShowCancel(false)}>
          <div className="pad-modal" onClick={(e) => e.stopPropagation()}>
            <div className="pad-modal-title">Cancel Appointment</div>
            <div className="pad-modal-desc">
              Please tell us why you are cancelling. This helps us improve our services.
            </div>
            {cancelError && <div className="pad-modal-error">{cancelError}</div>}
            <label className="pad-label">Reason for Cancellation</label>
            <textarea
              className="pad-modal-textarea"
              placeholder="e.g. Schedule conflict, feeling better, want to reschedule..."
              value={cancelReason}
              onChange={(e) => { setCancelReason(e.target.value); setCancelError(''); }}
            />
            <div className="pad-modal-btns">
              <button type="button" className="pad-modal-cancel-btn" onClick={() => setShowCancel(false)}>
                Keep Appointment
              </button>
              <button
                type="button"
                className="pad-modal-confirm danger"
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
        <div className="pad-overlay" onClick={() => setShowReschedule(false)}>
          <div className="pad-modal" onClick={(e) => e.stopPropagation()}>
            <div className="pad-modal-title">Reschedule Appointment</div>
            <div className="pad-modal-desc">
              Select a new date and time. Max 5 appointments allowed per slot.
            </div>
            {slotFullMsg && <div className="pad-modal-error">{slotFullMsg}</div>}
            <label className="pad-label">New Date</label>
            <input
              className="pad-modal-input"
              type="date"
              min={getTodayDate()}
              value={newDate}
              onChange={(e) => { setNewDate(e.target.value); setSlotFullMsg(''); }}
            />
            <label className="pad-label">New Time Slot</label>
            <select
              className="pad-modal-select"
              value={newSlot}
              onChange={(e) => { setNewSlot(e.target.value); setSlotFullMsg(''); }}
            >
              <option value="">Select a slot</option>
              {slots.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            <div className="pad-modal-btns">
              <button type="button" className="pad-modal-cancel-btn" onClick={() => setShowReschedule(false)}>
                Cancel
              </button>
              <button
                type="button"
                className="pad-modal-confirm"
                onClick={handleReschedule}
                disabled={updating}
              >
                {updating ? 'Updating...' : 'Confirm Reschedule'}
              </button>
            </div>
          </div>
        </div>
      )}

      <section className="pad-section">
        <div className="pad-container">
          <button type="button" className="pad-back-btn" onClick={() => navigate('/my-appointments')}>
            <Icon name="arrowLeft" size={16} />
            Back to My Appointments
          </button>

          {/* Status Card */}
          <div className="pad-card fade-in-up">
            <div className="pad-status-top">
              <div>
                <div className="pad-service-title">{appt.service}</div>
                <div className="pad-appt-id">
                  Appointment ID: {appt._id.slice(-8).toUpperCase()}
                </div>
              </div>
              <span className={`pad-badge ${statusLower}`}>{appt.status || 'Pending'}</span>
            </div>

            {isUpcoming && (
              <div className="pad-action-row">
                <button
                  type="button"
                  className="pad-reschedule-btn"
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
                  type="button"
                  className="pad-cancel-btn"
                  onClick={() => { setCancelReason(''); setCancelError(''); setShowCancel(true); }}
                >
                  Cancel Appointment
                </button>
              </div>
            )}
          </div>

          {/* Consultation Payment Card */}
          {isAttended && (
            <div className="pad-card fade-in-up" style={{ animationDelay: '0.05s' }}>
              <div className="pad-card-header-row">
                <span className="pad-header-title">
                  <Icon name={isPaid ? 'check' : 'card'} size={18} />
                  Consultation Payment
                </span>
                <div className="pad-header-actions">
                  <button
                    type="button"
                    className="pad-refresh-btn"
                    onClick={() => fetchAppointment(true)}
                    disabled={refreshing}
                  >
                    <Icon name="refresh" size={13} />
                    {refreshing ? 'Checking...' : 'Refresh'}
                  </button>
                  <span className={`pad-pay-badge ${payBadgeClass}`}>
                    {payBadgeLabel}
                  </span>
                </div>
              </div>

              {payError && (
                <div className="pad-pay-error-box">
                  <Icon name="alert" size={16} />
                  <span>{payError}</span>
                </div>
              )}

              {!hasBill && !isPaid ? (
                <div className="pad-awaiting-box">
                  <Icon name="clock" size={18} />
                  <span>
                    Your consultation is complete. Waiting for <strong>Dr. Priyanka Singh</strong> to add your final charges.
                  </span>
                </div>
              ) : isPaid ? (
                <div className="pad-receipt-box">
                  <div className="pad-receipt-grid">
                    <div>
                      <div className="pad-receipt-label">Consultation Fee</div>
                      <div className="pad-receipt-value">₹{consultationFee}</div>
                    </div>
                    <div>
                      <div className="pad-receipt-label">Medicine Fee</div>
                      <div className="pad-receipt-value">₹{medicineFee}</div>
                    </div>
                    <div>
                      <div className="pad-receipt-label">Total Paid</div>
                      <div className="pad-receipt-value">₹{totalAmount}</div>
                    </div>
                    <div>
                      <div className="pad-receipt-label">Payment Mode</div>
                      <div className="pad-receipt-value capitalize">
                        {appt.paymentMode || 'online'}
                      </div>
                    </div>
                    <div>
                      <div className="pad-receipt-label">Transaction ID</div>
                      <div className="pad-receipt-value">
                        {appt.razorpayPaymentId || 'Paid at Clinic'}
                      </div>
                    </div>
                    <div>
                      <div className="pad-receipt-label">Paid On</div>
                      <div className="pad-receipt-value">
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
                    <div className="pad-receipt-note">
                      <strong>Note:</strong> {appt.feeNote}
                    </div>
                  )}
                  <div className="pad-receipt-footer">
                    <span className="pad-verified-text">
                      <Icon name="check" size={16} />
                      Payment verified and complete
                    </span>
                    <button type="button" className="pad-pdf-btn" onClick={handleDownloadReceipt}>
                      <Icon name="download" size={14} />
                      Download Receipt PDF
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="pad-breakdown-box">
                    <div className="pad-breakdown-row">
                      <span>Consultation Fee</span>
                      <span>₹{consultationFee}</span>
                    </div>
                    <div className="pad-breakdown-row">
                      <span>Medicine Fee</span>
                      <span>₹{medicineFee}</span>
                    </div>
                    <div className="pad-breakdown-total">
                      <span>Total Payable</span>
                      <span>₹{totalAmount}</span>
                    </div>
                    {appt.feeNote && (
                      <div className="pad-fee-note">Doctor&apos;s Note: {appt.feeNote}</div>
                    )}
                  </div>

                  {isClinicSelected && (
                    <div className="pad-clinic-banner">
                      <Icon name="clinic" size={17} />
                      <span>
                        <strong>Pay at Clinic selected.</strong> You can pay ₹{totalAmount} at HomeoEase Clinic reception—or pay online below anytime.
                      </span>
                    </div>
                  )}

                  <div className="pad-pay-row">
                    <div>
                      <div className="pad-pay-amount">₹{totalAmount}</div>
                      <div className="pad-pay-sub">
                        {isPaymentFailed
                          ? 'Your previous online payment failed. You can retry online or choose Pay at Clinic.'
                          : 'Choose to pay securely online via Razorpay or directly at the clinic.'}
                      </div>
                    </div>

                    <div className="pad-pay-btn-group">
                      <button
                        type="button"
                        className="pad-pay-online-btn"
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
                        type="button"
                        className={`pad-pay-clinic-btn ${isClinicSelected ? 'selected' : ''}`}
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
          <div className="pad-card fade-in-up" style={{ animationDelay: '0.08s' }}>
            <div className="pad-card-title">Appointment Details</div>
            <div className="pad-info-grid">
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
                <div key={item.label} className="pad-info-item">
                  <div className="pad-info-label">{item.label}</div>
                  <div className="pad-info-value">{item.value}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Issue */}
          <div className="pad-card fade-in-up" style={{ animationDelay: '0.1s' }}>
            <div className="pad-card-title">Health Issue Description</div>
            <div className="pad-issue-box">{appt.issue}</div>
          </div>

          {/* Timeline */}
          <div className="pad-card fade-in-up" style={{ animationDelay: '0.12s' }}>
            <div className="pad-card-title">Appointment Timeline</div>
            <div className="pad-timeline">
              {timeline.map((item, i) => (
                <div key={i}>
                  <div className={`pad-timeline-item ${item.done ? 'done' : ''}`}>
                    <div className={`pad-timeline-dot ${item.isRed ? 'red' : item.done ? 'done' : ''}`}>
                      <Icon name={item.icon} size={17} />
                    </div>
                    <div className="pad-timeline-content">
                      <div className={`pad-timeline-title ${item.isRed ? 'red' : ''}`}>{item.title}</div>
                      <div className="pad-timeline-desc">{item.desc}</div>
                      {item.reason && (
                        <div className="pad-timeline-reason">
                          Reason: {item.reason}
                        </div>
                      )}
                    </div>
                  </div>
                  {i < timeline.length - 1 && (
                    <div className={`pad-timeline-connector ${timeline[i + 1]?.isRed ? 'red' : item.done ? 'done' : ''}`} />
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Prescription Messages */}
          {!isCancelled && (
            <div className="pad-card fade-in-up" style={{ animationDelay: '0.14s' }}>
              <div className="pad-card-header-row">
                <span className="pad-header-title">
                  Prescription from Dr. Priyanka Singh
                </span>
                {hasPrescription && (
                  <button type="button" className="pad-pdf-btn" onClick={handleDownloadPdf}>
                    <Icon name="download" size={15} />
                    Download Prescription PDF
                  </button>
                )}
              </div>

              {hasPrescription ? (
                <div className="pad-chat-thread">
                  {hasLegacy && (
                    <div className="pad-left-bubble">
                      <div className="pad-sender-tag">Dr. Priyanka Singh</div>
                      {appt.prescription && (
                        <div className="pad-msg-text">{appt.prescription}</div>
                      )}
                      <PrescriptionFiles files={appt.prescriptionFiles} />
                    </div>
                  )}

                  {messages.map((msg) => (
                    <div key={msg._id} className="pad-left-bubble">
                      <div className="pad-sender-tag">Dr. Priyanka Singh</div>
                      {msg.text && (
                        <div className="pad-msg-text">{msg.text}</div>
                      )}
                      <PrescriptionFiles files={msg.files} />
                      {msg.createdAt && (
                        <div className="pad-msg-time">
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
                <div className="pad-no-presc-box">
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