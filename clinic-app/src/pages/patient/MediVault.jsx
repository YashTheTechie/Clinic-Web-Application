import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import axiosInstance from '../../utils/axiosInstance';
import PrescriptionFiles from '../../components/PrescriptionFiles';
import { useAuth } from '../../context/AuthContext';
import { printPrescriptionSheet } from '../../utils/printPrescription';
import './MediVault.css';

const UploadIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <polyline points="17 8 12 3 7 8" />
    <line x1="12" y1="3" x2="12" y2="15" />
  </svg>
);

const DownloadIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <polyline points="7 10 12 15 17 10" />
    <line x1="12" y1="15" x2="12" y2="3" />
  </svg>
);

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
  const [uploadError, setUploadError] = useState('');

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
    setUploadError('');

    if (!title.trim() || !file) {
      setUploadError('Please enter a document title and select a PDF or image file.');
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
      setUploadError(err.response?.data?.message || 'Upload failed. Please try again.');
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
      console.error('Failed to delete record:', err);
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
    <div className="mv-page-wrapper">
      <Navbar />

      <section className="mv-section">
        <div className="mv-container">
          <div className="mv-header-row fade-in-up">
            <div>
              <h1 className="mv-title">MediVault</h1>
              <p className="mv-subtitle">
                Your personal health locker — all clinic prescriptions and uploaded medical reports in one place.
              </p>
            </div>
            <button
              type="button"
              className="mv-upload-toggle-btn"
              onClick={() => {
                setShowUpload((prev) => !prev);
                setUploadError('');
              }}
            >
              {showUpload ? 'Close Upload Form' : '+ Upload Medical Record'}
            </button>
          </div>

          {/* Upload Form */}
          {showUpload && (
            <form className="mv-card fade-in-up" onSubmit={handleUpload}>
              <div className="mv-card-title">Upload Document to MediVault</div>

              {uploadError && <div className="mv-error-box">{uploadError}</div>}

              <div className="mv-form-grid">
                <div className="mv-field">
                  <label className="mv-label">Document Title *</label>
                  <input
                    className="mv-input"
                    type="text"
                    placeholder="e.g. Complete Blood Count (CBC) Report"
                    value={title}
                    onChange={(e) => { setTitle(e.target.value); setUploadError(''); }}
                    required
                  />
                </div>
                <div className="mv-field">
                  <label className="mv-label">Category</label>
                  <select
                    className="mv-select"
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

              <div className="mv-field">
                <label className="mv-label">Notes (Optional)</label>
                <input
                  className="mv-input"
                  type="text"
                  placeholder="e.g. Tested at Metropolis Lab before follow-up"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>

              <div className="mv-file-row">
                <input
                  id="vault-file"
                  type="file"
                  accept=".pdf,image/jpeg,image/png,image/webp"
                  className="mv-file-input"
                  onChange={(e) => {
                    setFile(e.target.files[0] || null);
                    setUploadError('');
                  }}
                />
                <label htmlFor="vault-file" className="mv-file-label">
                  <UploadIcon />
                  <span>{file ? `Selected: ${file.name}` : 'Choose PDF or Image (Max 5 MB)'}</span>
                </label>
              </div>

              <button type="submit" className="mv-upload-toggle-btn" disabled={uploading}>
                {uploading ? 'Uploading...' : 'Save to MediVault'}
              </button>
            </form>
          )}

          {/* Filter Pills */}
          <div className="mv-filter-row">
            {filters.map((f) => (
              <button
                key={f}
                type="button"
                className={`mv-filter-pill ${filter === f ? 'active' : ''}`}
                onClick={() => setFilter(f)}
              >
                {f}
              </button>
            ))}
          </div>

          {/* Records List */}
          <div className="mv-card">
            <div className="mv-card-title">
              {filter === 'All'
                ? `All Health Records (${visibleItems.length})`
                : `${filter} (${visibleItems.length})`}
            </div>

            {loading ? (
              <div>
                {[1, 2, 3].map((n) => (
                  <div key={n} className="mv-skeleton-item">
                    <div className="mv-skel-line short" />
                    <div className="mv-skel-line medium" />
                    <div className="mv-skel-line full" />
                  </div>
                ))}
              </div>
            ) : visibleItems.length === 0 ? (
              <div className="mv-empty-box">
                No records found in this category yet. Upload a lab report or book a consultation to build your health locker.
              </div>
            ) : (
              visibleItems.map((item, index) => {
                if (item.source === 'clinic') {
                  return (
                    <div
                      key={item._id}
                      className="mv-record-item fade-in-up"
                      style={{ animationDelay: `${Math.min(index, 6) * 0.04}s` }}
                    >
                      <div className="mv-record-top">
                        <div>
                          <span className="mv-category-badge clinic">Clinic Prescription</span>
                          <div className="mv-record-title">{item.service} — Dr. Priyanka Singh</div>
                          <div className="mv-record-meta">
                            {new Date(item.createdAt).toLocaleDateString('en-IN', {
                              day: 'numeric',
                              month: 'long',
                              year: 'numeric',
                            })}
                          </div>
                        </div>
                        <div className="mv-clinic-actions">
                          <button
                            type="button"
                            className="mv-pdf-btn"
                            onClick={() => handleDownloadClinicPdf(item)}
                          >
                            <DownloadIcon />
                            <span>Download PDF</span>
                          </button>
                          <Link
                            to={`/my-appointments/${item.appointmentId}`}
                            className="mv-view-appt-link"
                          >
                            View Appointment →
                          </Link>
                        </div>
                      </div>

                      {item.text && (
                        <div className="mv-record-note-box">{item.text}</div>
                      )}
                      <PrescriptionFiles files={item.files} />
                    </div>
                  );
                }

                // Patient uploaded record
                return (
                  <div
                    key={item._id}
                    className="mv-record-item fade-in-up"
                    style={{ animationDelay: `${Math.min(index, 6) * 0.04}s` }}
                  >
                    <div className="mv-record-top">
                      <div>
                        <span className="mv-category-badge upload">{item.category}</span>
                        <div className="mv-record-title">{item.title}</div>
                        <div className="mv-record-meta">
                          Uploaded on{' '}
                          {new Date(item.createdAt).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric',
                          })}
                          {item.notes ? ` • ${item.notes}` : ''}
                        </div>
                      </div>
                      <button
                        type="button"
                        className="mv-delete-btn"
                        onClick={() => handleDeleteRecord(item._id)}
                      >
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