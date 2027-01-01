import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import PrescriptionFiles from '../../components/PrescriptionFiles';
import './AppointmentDetail.css';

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

  const fetchAppointment = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    try {
      const reqHeaders = { Authorization: `Bearer ${adminToken}`, 'Content-Type': 'application/json' };
      const res = await fetch(`${process.env.REACT_APP_API_URL}/api/appointments/${id}`, { headers: reqHeaders });
      const data = await res.json();
      setAppt(data);
      setStatus(data.status);
      setMessages(data.prescriptionMessages || []);
      setLegacyFiles(data.prescriptionFiles || []);
      setConsultFeeInput(data.consultationFee ? String(data.consultationFee) : '');
      setMedFeeInput(data.medicineFee ? String(data.medicineFee) : '');
      setFeeNoteInput(data.feeNote || '');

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
        headers: { Authorization: `Bearer ${adminToken}`, 'Content-Type': 'application/json' },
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
        headers: { Authorization: `Bearer ${adminToken}`, 'Content-Type': 'application/json' },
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
        headers: { Authorization: `Bearer ${adminToken}`, 'Content-Type': 'application/json' },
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

  if (loading) return <div className="apd-loading-box">Loading appointment...</div>;

  if (!appt) return (
    <div className="apd-loading-box">
      <h2 className="apd-not-found-title">Appointment not found</h2>
      <Link to="/admin/appointments" className="apd-not-found-link">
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

  const getPayBadge = () => {
    if (isPaid) return { label: 'Paid', cls: 'success' };
    if (isPaymentFailed) return { label: 'Failed', cls: 'danger' };
    if (savedTotal <= 0) return { label: 'Awaiting Bill', cls: 'neutral' };
    return { label: appt.paymentMode === 'clinic' ? 'Clinic Pending' : 'Pending', cls: 'warning' };
  };

  const payBadge = getPayBadge();
  const hasHistory = messages.length > 0 || !!appt.prescription || legacyFiles.length > 0;

  return (
    <div className="apd-wrapper fade-in-up">
      {showConfirm && (
        <div className="apd-confirm-overlay" onClick={() => setShowConfirm(false)}>
          <div className="apd-confirm-box" onClick={(e) => e.stopPropagation()}>
            <div className="apd-confirm-icon-wrap">
              <svg width={30} height={30} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                <polyline points="22 4 12 14.01 9 11.01" />
              </svg>
            </div>
            <div className="apd-confirm-title">Mark as Attended?</div>
            <div className="apd-confirm-desc">
              Are you sure you want to mark this appointment for{' '}
              <strong>{appt.name}</strong> as attended?
              After this, you can enter consultation charges for payment.
            </div>
            <div className="apd-confirm-btns">
              <button type="button" className="apd-confirm-no" onClick={() => setShowConfirm(false)}>
                Cancel
              </button>
              <button type="button" className="apd-confirm-yes" onClick={handleConfirmAttend}>
                Yes, Mark Attended
              </button>
            </div>
          </div>
        </div>
      )}

      <button type="button" className="apd-back-btn" onClick={() => navigate('/admin/appointments')}>
        ← Back to Appointments
      </button>

      <div className="apd-grid">
        <div>
          <div className="apd-card">
            <div className="apd-patient-header">
              <div className="apd-avatar">{appt.name ? appt.name[0].toUpperCase() : '?'}</div>
              <div>
                <div className="apd-patient-name">{appt.name}</div>
                <div className="apd-patient-sub">{appt.gender} · {appt.age} years old</div>
              </div>
            </div>
            <div className="apd-info-grid">
              {[
                { label: 'Phone', value: appt.phone },
                { label: 'Email', value: appt.email },
                { label: 'Service', value: appt.service },
                { label: 'Date', value: new Date(appt.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) },
                { label: 'Time Slot', value: appt.slot },
                { label: 'Duration', value: appt.duration },
              ].map((item) => (
                <div key={item.label} className="apd-info-item">
                  <div className="apd-info-label">{item.label}</div>
                  <div className="apd-info-value">{item.value}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="apd-card">
            <div className="apd-card-title">Appointment Status</div>
            <div className="apd-status-wrap">
              <span className={`apd-badge ${isAttended ? 'success' : statusLower === 'cancelled' ? 'danger' : 'warning'}`}>
                {status}
              </span>
            </div>
            {isAttended ? (
              <div className="apd-attended-box">
                Appointment has been attended.
              </div>
            ) : (
              <button type="button" className="apd-attend-btn" onClick={() => setShowConfirm(true)}>
                Mark as Attended
              </button>
            )}
          </div>

          {/* Billing & Payment Card */}
          <div className="apd-card">
            <div className="apd-card-header-row">
              <span className="apd-header-label">
                <Icon name="card" size={17} />
                Billing &amp; Payment
              </span>
              <div className="apd-header-actions">
                <button
                  type="button"
                  className="apd-refresh-btn"
                  onClick={() => fetchAppointment(true)}
                  disabled={refreshing}
                >
                  <Icon name="refresh" size={12} />
                  {refreshing ? 'Syncing...' : 'Refresh'}
                </button>
                <span className={`apd-badge ${payBadge.cls}`}>
                  {payBadge.label}
                </span>
              </div>
            </div>

            {!isAttended ? (
              <div className="apd-notice-box">
                Mark this appointment as <strong>Attended</strong> above to add consultation and medicine charges.
              </div>
            ) : isPaid ? (
              <div className="apd-paid-box">
                <div className="apd-paid-header">
                  <Icon name="check" size={18} />
                  Payment Completed
                </div>
                <div className="apd-paid-grid">
                  <div>
                    <div className="apd-paid-label">Consultation Fee</div>
                    <div className="apd-paid-value">₹{appt.consultationFee || 0}</div>
                  </div>
                  <div>
                    <div className="apd-paid-label">Medicine Fee</div>
                    <div className="apd-paid-value">₹{appt.medicineFee || 0}</div>
                  </div>
                  <div>
                    <div className="apd-paid-label">Total Paid</div>
                    <div className="apd-paid-value">₹{savedTotal}</div>
                  </div>
                  <div>
                    <div className="apd-paid-label">Payment Mode</div>
                    <div className="apd-paid-value capitalize">
                      {appt.paymentMode || 'online'}
                    </div>
                  </div>
                  <div>
                    <div className="apd-paid-label">Transaction ID</div>
                    <div className="apd-paid-value">
                      {appt.razorpayPaymentId || 'Paid at Clinic'}
                    </div>
                  </div>
                  <div>
                    <div className="apd-paid-label">Paid On</div>
                    <div className="apd-paid-value">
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
                  <div className="apd-paid-note">
                    <strong>Note:</strong> {appt.feeNote}
                  </div>
                )}
              </div>
            ) : (
              <>
                {isPaymentFailed && (
                  <div className="apd-mode-banner failed">
                    <Icon name="alert" size={15} />
                    Patient&apos;s last online payment failed. They can retry or pay at clinic.
                  </div>
                )}
                {isClinicPending && (
                  <div className="apd-mode-banner clinic">
                    <Icon name="clinic" size={15} />
                    Patient selected Pay at Clinic (₹{savedTotal}). Click &ldquo;Mark Paid at Clinic&rdquo; once collected.
                  </div>
                )}

                <div className="apd-bill-row">
                  <div>
                    <label className="apd-label">Consultation Fee (₹)</label>
                    <input
                      className="apd-input"
                      type="number"
                      min="0"
                      placeholder="e.g. 500"
                      value={consultFeeInput}
                      onChange={(e) => setConsultFeeInput(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="apd-label">Medicine Fee (₹)</label>
                    <input
                      className="apd-input"
                      type="number"
                      min="0"
                      placeholder="e.g. 200"
                      value={medFeeInput}
                      onChange={(e) => setMedFeeInput(e.target.value)}
                    />
                  </div>
                </div>

                <div>
                  <label className="apd-label">Bill Note (Optional)</label>
                  <input
                    className="apd-input"
                    type="text"
                    placeholder="e.g. Consultation + 15-day remedy"
                    value={feeNoteInput}
                    onChange={(e) => setFeeNoteInput(e.target.value)}
                  />
                </div>

                <div className="apd-total-bar">
                  <span className="apd-total-label">Total Bill Amount</span>
                  <span className="apd-total-value">₹{draftTotal}</span>
                </div>

                <div className="apd-bill-btn-group">
                  <button
                    type="button"
                    className="apd-save-fee-btn"
                    onClick={handleSaveFee}
                    disabled={savingFee || markingPaid}
                  >
                    {savingFee ? 'Saving...' : savedTotal > 0 ? 'Update Bill' : 'Save & Send Bill'}
                  </button>

                  {savedTotal > 0 && (
                    <button
                      type="button"
                      className="apd-mark-paid-btn"
                      onClick={handleMarkPaidAtClinic}
                      disabled={markingPaid || savingFee}
                    >
                      <Icon name="check" size={14} />
                      {markingPaid ? 'Updating...' : 'Mark Paid at Clinic'}
                    </button>
                  )}
                </div>

                {billFeedback.text && (
                  <div className={`apd-bill-msg ${billFeedback.isError ? 'error' : ''}`}>
                    {billFeedback.text}
                  </div>
                )}
              </>
            )}
          </div>

          {/* Patient's MediVault Records */}
          <div className="apd-card">
            <div className="apd-card-title">
              Patient&apos;s MediVault ({vaultRecords.length})
            </div>
            {vaultRecords.length === 0 ? (
              <div className="apd-empty-vault">
                No external reports or documents uploaded by this patient.
              </div>
            ) : (
              vaultRecords.map((rec) => (
                <div key={rec._id} className="apd-vault-item">
                  <span className="apd-vault-category">{rec.category}</span>
                  <div className="apd-vault-title">{rec.title}</div>
                  <div className="apd-vault-meta">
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
          <div className="apd-card">
            <div className="apd-card-title">Patient Issue and Description</div>
            <div className="apd-issue-box">{appt.issue}</div>
          </div>

          {appt.cancelReason && (
            <div className="apd-card">
              <div className="apd-card-title">Cancellation Reason</div>
              <div className="apd-cancel-reason-box">{appt.cancelReason}</div>
            </div>
          )}

          <div className="apd-card">
            <div className="apd-card-title">Prescription</div>

            {hasHistory && (
              <div className="apd-chat-thread">
                {(appt.prescription || legacyFiles.length > 0) && (
                  <div className="apd-right-bubble">
                    {appt.prescription && (
                      <div className="apd-msg-text">{appt.prescription}</div>
                    )}
                    <PrescriptionFiles files={legacyFiles} onDelete={handleDeleteFile} />
                  </div>
                )}

                {messages.map((msg) => (
                  <div key={msg._id} className="apd-right-bubble">
                    {msg.text && (
                      <div className="apd-msg-text">{msg.text}</div>
                    )}
                    <PrescriptionFiles files={msg.files} onDelete={handleDeleteFile} />
                    {msg.createdAt && (
                      <div className="apd-msg-time">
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
              className="apd-textarea"
              placeholder="Write prescription message here (optional if attaching a file)..."
              value={prescription}
              onChange={(e) => setPrescription(e.target.value)}
            />

            <div className="apd-file-row">
              <input
                id="rx-files"
                type="file"
                multiple
                accept=".pdf,image/jpeg,image/png,image/webp"
                className="apd-file-input"
                onChange={(e) => setFiles(Array.from(e.target.files))}
              />
              <label htmlFor="rx-files" className="apd-file-label">
                + Browse images or PDFs
              </label>
              <span className="apd-file-hint">Max 5 files, 5 MB each</span>
              {files.length > 0 && (
                <div className="apd-file-selected">
                  Ready to upload: {files.map((f) => f.name).join(', ')}
                </div>
              )}
            </div>

            <div className="apd-save-row">
              <button
                type="button"
                className="apd-save-btn"
                onClick={handleSavePrescription}
                disabled={sending}
              >
                {sending ? 'Sending...' : 'Send Prescription'}
              </button>
              {prescSaved && <span className="apd-saved-msg">Sent!</span>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AppointmentDetail;