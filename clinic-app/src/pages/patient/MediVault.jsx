import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import axiosInstance from '../../utils/axiosInstance';
import PrescriptionFiles from '../../components/PrescriptionFiles';
import { useAuth } from '../../context/AuthContext';
import { printPrescriptionSheet } from '../../utils/printPrescription';

const styles = {
  pageWrapper: { minHeight: '100vh', display: 'flex', flexDirection: 'column', fontFamily: 'Plus Jakarta Sans, sans-serif' },
  section: { padding: '60px 0', flex: 1, background: '#f9fafb' },
  container: { maxWidth: '960px', margin: '0 auto', padding: '0 24px' },
  headerRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', marginBottom: '28px' },
  title: { fontSize: '28px', fontWeight: '800', color: '#1a1a1a', marginBottom: '4px' },
  subtitle: { fontSize: '14px', color: '#666' },
  uploadToggleBtn: { padding: '12px 22px', background: '#1a6b4a', color: 'white', border: 'none', borderRadius: '10px', fontSize: '14px', fontWeight: '700', cursor: 'pointer', fontFamily: 'inherit' },
  card: { background: 'white', borderRadius: '16px', padding: '28px', boxShadow: '0 2px 12px rgba(0,0,0,0.05)', marginBottom: '24px' },
  cardTitle: { fontSize: '17px', fontWeight: '700', color: '#1a1a1a', marginBottom: '18px', paddingBottom: '12px', borderBottom: '1px solid #f0f0f0' },
  formGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' },
  label: { display: 'block', fontSize: '13px', fontWeight: '600', color: '#444', marginBottom: '6px' },
  input: { width: '100%', padding: '12px 14px', border: '1.5px solid #e0e0e0', borderRadius: '10px', fontSize: '14px', fontFamily: 'inherit', outline: 'none', boxSizing: 'border-box' },
  select: { width: '100%', padding: '12px 14px', border: '1.5px solid #e0e0e0', borderRadius: '10px', fontSize: '14px', fontFamily: 'inherit', outline: 'none', boxSizing: 'border-box', background: 'white' },
  filterRow: { display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '24px' },
  filterPill: (active) => ({
    padding: '8px 18px',
    borderRadius: '99px',
    fontSize: '13px',
    fontWeight: '600',
    cursor: 'pointer',
    fontFamily: 'inherit',
    border: active ? '1.5px solid #1a6b4a' : '1.5px solid #e0e0e0',
    background: active ? '#1a6b4a' : 'white',
    color: active ? 'white' : '#555',
  }),
  recordItem: { border: '1px solid #eef2f0', borderRadius: '14px', padding: '20px', marginBottom: '14px', background: '#fcfdfd' },
  recordTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px', flexWrap: 'wrap' },
  categoryBadge: (isClinic) => ({
    display: 'inline-block',
    padding: '4px 12px',
    borderRadius: '99px',
    fontSize: '12px',
    fontWeight: '600',
    background: isClinic ? '#d1fae5' : '#e0f2fe',
    color: isClinic ? '#065f46' : '#075985',
    marginBottom: '8px',
  }),
  recordTitle: { fontSize: '16px', fontWeight: '700', color: '#1a1a1a', marginBottom: '4px' },
  recordMeta: { fontSize: '13px', color: '#888' },
  deleteBtn: { padding: '6px 14px', background: '#fee2e2', color: '#991b1b', border: 'none', borderRadius: '8px', fontSize: '13px', fontWeight: '600', cursor: 'pointer', fontFamily: 'inherit' },
  clinicActions: { display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' },
  pdfBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    padding: '6px 12px',
    background: '#f0faf5',
    color: '#1a6b4a',
    border: '1px solid #d4eddf',
    borderRadius: '8px',
    fontSize: '12px',
    fontWeight: '700',
    cursor: 'pointer',
    fontFamily: 'inherit',
  },
  viewApptLink: { fontSize: '13px', fontWeight: '600', color: '#1a6b4a', textDecoration: 'none' },
  emptyBox: { textAlign: 'center', padding: '50px 20px', color: '#888', fontSize: '14px' },
};

const MediVault = () => {
  const { patient } = useAuth();
  const [uploadedRecords, setUploadedRecords] = useState([]);
  const [clinicRecords, setClinicRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');

  // Upload form state
  const [showUpload, setShowUpload] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Lab Report');
  const [notes, setNotes] = useState('');
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  const fetchVault = async () => {
    try {
      const res = await axiosInstance.get('/medivault');
      setUploadedRecords(res.data.uploadedRecords || []);
      setClinicRecords(res.data.clinicRecords || []);
    } catch (err) {
      console.error('Error fetching MediVault:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVault();
  }, []);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!title.trim() || !file) {
      alert('Please enter a title and select a PDF or image file.');
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('title', title);
      formData.append('category', category);
      formData.append('notes', notes);
      formData.append('files', file);

      await axiosInstance.post('/medivault/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setTitle('');
      setCategory('Lab Report');
      setNotes('');
      setFile(null);
      setShowUpload(false);
      fetchVault();
    } catch (err) {
      alert(err.response?.data?.message || 'Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteRecord = async (recordId) => {
    if (!window.confirm('Delete this document from your MediVault?')) return;
    try {
      await axiosInstance.delete(`/medivault/${recordId}`);
      setUploadedRecords((prev) => prev.filter((r) => r._id !== recordId));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete record.');
    }
  };

  const handleDownloadClinicPdf = (item) => {
    printPrescriptionSheet({
      patientName: patient?.fullName || 'Patient',
      phone: patient?.phone || '',
      service: item.service,
      date: item.date || item.createdAt,
      appointmentId: item.appointmentId,
      messages: [{ text: item.text, files: item.files, createdAt: item.createdAt }],
    });
  };

  // Combine and filter items
  const allItems = [
    ...clinicRecords.map((c) => ({ ...c, source: 'clinic', filterType: 'Clinic Prescriptions' })),
    ...uploadedRecords.map((u) => ({ ...u, source: 'upload', filterType: u.category })),
  ].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  const visibleItems = filter === 'All'
    ? allItems
    : allItems.filter((item) => item.filterType === filter);

  const filters = ['All', 'Clinic Prescriptions', 'Lab Report', 'External Prescription', 'Scan / X-Ray', 'Other'];

  return (
    <div style={styles.pageWrapper}>
      <Navbar />

      <section style={styles.section}>
        <div style={styles.container}>
          <div style={styles.headerRow}>
            <div>
              <h1 style={styles.title}>MediVault</h1>
              <p style={styles.subtitle}>
                Your personal health locker — all clinic prescriptions and uploaded medical reports in one place.
              </p>
            </div>
            <button
              style={styles.uploadToggleBtn}
              onClick={() => setShowUpload((prev) => !prev)}
            >
              {showUpload ? 'Close Upload Form' : '+ Upload Medical Record'}
            </button>
          </div>

          {/* Upload Form */}
          {showUpload && (
            <form style={styles.card} onSubmit={handleUpload}>
              <div style={styles.cardTitle}>Upload Document to MediVault</div>
              <div style={styles.formGrid}>
                <div>
                  <label style={styles.label}>Document Title *</label>
                  <input
                    style={styles.input}
                    type="text"
                    placeholder="e.g. Complete Blood Count (CBC) Report"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label style={styles.label}>Category</label>
                  <select
                    style={styles.select}
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                  >
                    <option value="Lab Report">Lab Report</option>
                    <option value="External Prescription">External Prescription</option>
                    <option value="Scan / X-Ray">Scan / X-Ray</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div style={{ marginBottom: '16px' }}>
                <label style={styles.label}>Notes (Optional)</label>
                <input
                  style={styles.input}
                  type="text"
                  placeholder="e.g. Tested at Metropolis Lab before follow-up"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>

              <div style={{ marginBottom: '20px' }}>
                <input
                  id="vault-file"
                  type="file"
                  accept=".pdf,image/jpeg,image/png,image/webp"
                  style={{ display: 'none' }}
                  onChange={(e) => setFile(e.target.files[0] || null)}
                />
                <label
                  htmlFor="vault-file"
                  style={{
                    display: 'inline-block',
                    padding: '10px 18px',
                    background: '#f0faf5',
                    color: '#1a6b4a',
                    border: '1.5px dashed #1a6b4a',
                    borderRadius: '10px',
                    fontSize: '14px',
                    fontWeight: '600',
                    cursor: 'pointer',
                  }}
                >
                  {file ? `Selected: ${file.name}` : '+ Choose PDF or Image (Max 5 MB)'}
                </label>
              </div>

              <button type="submit" style={styles.uploadToggleBtn} disabled={uploading}>
                {uploading ? 'Uploading...' : 'Save to MediVault'}
              </button>
            </form>
          )}

          {/* Filter Pills */}
          <div style={styles.filterRow}>
            {filters.map((f) => (
              <button
                key={f}
                style={styles.filterPill(filter === f)}
                onClick={() => setFilter(f)}
              >
                {f}
              </button>
            ))}
          </div>

          {/* Records List */}
          <div style={styles.card}>
            <div style={styles.cardTitle}>
              {filter === 'All' ? `All Health Records (${visibleItems.length})` : `${filter} (${visibleItems.length})`}
            </div>

            {loading ? (
              <div style={styles.emptyBox}>Loading your MediVault...</div>
            ) : visibleItems.length === 0 ? (
              <div style={styles.emptyBox}>
                No records found in this category yet. Upload a lab report or book a consultation to build your health locker.
              </div>
            ) : (
              visibleItems.map((item) => {
                if (item.source === 'clinic') {
                  return (
                    <div key={item._id} style={styles.recordItem}>
                      <div style={styles.recordTop}>
                        <div>
                          <span style={styles.categoryBadge(true)}>Clinic Prescription</span>
                          <div style={styles.recordTitle}>{item.service} — Dr. Priyanka Singh</div>
                          <div style={styles.recordMeta}>
                            {new Date(item.createdAt).toLocaleDateString('en-IN', {
                              day: 'numeric',
                              month: 'long',
                              year: 'numeric',
                            })}
                          </div>
                        </div>
                        <div style={styles.clinicActions}>
                          <button
                            style={styles.pdfBtn}
                            onClick={() => handleDownloadClinicPdf(item)}
                          >
                            <svg width={13} height={13} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
                              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                              <polyline points="7 10 12 15 17 10" />
                              <line x1="12" y1="15" x2="12" y2="3" />
                            </svg>
                            Download PDF
                          </button>
                          <Link to={`/my-appointments/${item.appointmentId}`} style={styles.viewApptLink}>
                            View Appointment →
                          </Link>
                        </div>
                      </div>

                      {item.text && (
                        <div style={{ marginTop: '12px', padding: '12px 14px', background: '#f0faf5', borderRadius: '10px', fontSize: '14px', color: '#1a3a2a', whiteSpace: 'pre-wrap' }}>
                          {item.text}
                        </div>
                      )}
                      <PrescriptionFiles files={item.files} />
                    </div>
                  );
                }

                // Patient uploaded record
                return (
                  <div key={item._id} style={styles.recordItem}>
                    <div style={styles.recordTop}>
                      <div>
                        <span style={styles.categoryBadge(false)}>{item.category}</span>
                        <div style={styles.recordTitle}>{item.title}</div>
                        <div style={styles.recordMeta}>
                          Uploaded on{' '}
                          {new Date(item.createdAt).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric',
                          })}
                          {item.notes ? ` • ${item.notes}` : ''}
                        </div>
                      </div>
                      <button style={styles.deleteBtn} onClick={() => handleDeleteRecord(item._id)}>
                        Delete
                      </button>
                    </div>

                    <PrescriptionFiles
                      files={[
                        {
                          _id: item._id,
                          url: item.fileUrl,
                          originalName: item.originalName,
                          mimetype: item.mimetype,
                          size: item.size,
                        },
                      ]}
                    />
                  </div>
                );
              })
            )}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default MediVault;