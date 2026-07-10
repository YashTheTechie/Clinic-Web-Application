import React, { useState, useEffect } from 'react';

const styles = {
  wrapper: { fontFamily: 'Plus Jakarta Sans, sans-serif' },
  topRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' },
  pageTitle: { fontSize: '22px', fontWeight: '800', color: '#1a1a1a' },
  searchInput: { padding: '10px 16px', border: '1.5px solid #e0e0e0', borderRadius: '10px', fontSize: '14px', outline: 'none', fontFamily: 'inherit', width: '280px' },
  summaryRow: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '24px' },
  summaryCard: (color) => ({ background: 'white', borderRadius: '14px', padding: '20px 24px', boxShadow: '0 2px 12px rgba(0,0,0,0.05)', borderLeft: `4px solid ${color}` }),
  summaryNum: { fontSize: '28px', fontWeight: '800', color: '#1a1a1a' },
  summaryLabel: { fontSize: '13px', color: '#999', marginTop: '4px' },
  section: { background: 'white', borderRadius: '16px', padding: '24px', boxShadow: '0 2px 12px rgba(0,0,0,0.05)' },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: { textAlign: 'left', fontSize: '12px', fontWeight: '600', color: '#999', textTransform: 'uppercase', letterSpacing: '0.05em', padding: '10px 16px', borderBottom: '1px solid #f0f0f0' },
  td: { padding: '14px 16px', fontSize: '14px', color: '#333', borderBottom: '1px solid #f9f9f9' },
  nameCell: { display: 'flex', alignItems: 'center', gap: '10px' },
  avatar: (color) => ({ width: '38px', height: '38px', background: color, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: '700', fontSize: '15px', flexShrink: 0 }),
  viewBtn: { padding: '6px 14px', background: '#f0faf5', color: '#1a6b4a', border: '1px solid #d4eddf', borderRadius: '8px', fontSize: '13px', fontWeight: '600', textDecoration: 'none', display: 'inline-block' },
  genderBadge: (gender) => ({
    display: 'inline-block', padding: '3px 10px', borderRadius: '99px', fontSize: '12px', fontWeight: '600',
    color: gender === 'male' ? '#1e40af' : gender === 'female' ? '#9d174d' : '#374151',
    background: gender === 'male' ? '#dbeafe' : gender === 'female' ? '#fce7f3' : '#f3f4f6',
  }),
  emptyState: { textAlign: 'center', padding: '60px 0', color: '#999' },
  emptyIcon: { fontSize: '48px', marginBottom: '12px' },
  emptyText: { fontSize: '16px', fontWeight: '600', color: '#666' },
  countBadge: { background: '#f0faf5', color: '#1a6b4a', fontSize: '12px', fontWeight: '700', padding: '2px 8px', borderRadius: '99px', marginLeft: '6px' },

  // Modal
  overlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 },
  modal: { background: 'white', borderRadius: '20px', padding: '36px', maxWidth: '600px', width: '90%', boxShadow: '0 20px 60px rgba(0,0,0,0.2)', maxHeight: '80vh', overflowY: 'auto' },
  modalHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' },
  modalTitle: { fontSize: '20px', fontWeight: '800', color: '#1a1a1a' },
  closeBtn: { background: 'none', border: 'none', fontSize: '22px', cursor: 'pointer', color: '#999', padding: '4px' },
  patientCard: { display: 'flex', gap: '16px', alignItems: 'center', background: '#f9fafb', borderRadius: '12px', padding: '16px', marginBottom: '20px' },
  patientAvatar: (color) => ({ width: '56px', height: '56px', background: color, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: '800', fontSize: '22px', flexShrink: 0 }),
  patientName: { fontSize: '18px', fontWeight: '800', color: '#1a1a1a' },
  patientSub: { fontSize: '13px', color: '#999', marginTop: '2px' },
  infoGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '20px' },
  infoItem: { background: '#f9fafb', borderRadius: '10px', padding: '12px 14px' },
  infoLabel: { fontSize: '11px', color: '#999', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '4px' },
  infoValue: { fontSize: '14px', color: '#1a1a1a', fontWeight: '600' },
  apptTitle: { fontSize: '15px', fontWeight: '700', color: '#1a1a1a', marginBottom: '12px' },
  apptCard: { background: '#f9fafb', borderRadius: '10px', padding: '12px 14px', marginBottom: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  apptService: { fontSize: '14px', fontWeight: '600', color: '#1a1a1a' },
  apptDate: { fontSize: '12px', color: '#999', marginTop: '2px' },
  apptBadge: (status) => {
    const map = {
      attended: { color: '#065f46', bg: '#d1fae5' },
      cancelled: { color: '#991b1b', bg: '#fee2e2' },
      pending: { color: '#92400e', bg: '#fef3c7' },
    };
    const c = map[status?.toLowerCase()] || map.pending;
    return { display: 'inline-block', padding: '3px 10px', borderRadius: '99px', fontSize: '12px', fontWeight: '600', color: c.color, background: c.bg };
  },
  noAppts: { textAlign: 'center', padding: '20px', color: '#999', fontSize: '14px', background: '#f9fafb', borderRadius: '10px' },
};

const avatarColors = ['#1a6b4a', '#3b82f6', '#8b5cf6', '#ef4444', '#f4a535', '#10b981', '#ec4899'];

const getColor = (name) => {
  if (!name) return avatarColors[0];
  return avatarColors[name.charCodeAt(0) % avatarColors.length];
};

const Patients = () => {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [patientAppts, setPatientAppts] = useState([]);
  const [apptLoading, setApptLoading] = useState(false);

  useEffect(() => {
    const fetchPatients = async () => {
      try {
        const adminToken = localStorage.getItem('adminToken');
        const res = await fetch(`${process.env.REACT_APP_API_URL}/api/admin/patients`, {
          headers: { Authorization: `Bearer ${adminToken}` },
        });
        const data = await res.json();
        setPatients(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error('Fetch error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchPatients();
  }, []);

  const fetchPatientAppointments = async (patientId) => {
    setApptLoading(true);
    try {
      const adminToken = localStorage.getItem('adminToken');
      const res = await fetch(`${process.env.REACT_APP_API_URL}/api/appointments/all`, {
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      const data = await res.json();
      const filtered = Array.isArray(data)
        ? data.filter((a) => a.patient === patientId || a.patient?._id === patientId)
        : [];
      setPatientAppts(filtered);
    } catch (err) {
      console.error('Appt fetch error:', err);
    } finally {
      setApptLoading(false);
    }
  };

  const handleViewPatient = (patient) => {
    setSelectedPatient(patient);
    fetchPatientAppointments(patient._id);
  };

  const filtered = patients.filter((p) =>
    (p.fullName || '').toLowerCase().includes(search.toLowerCase()) ||
    (p.email || '').toLowerCase().includes(search.toLowerCase()) ||
    (p.phone || '').toLowerCase().includes(search.toLowerCase())
  );

  const formatDate = (date) => {
    if (!date) return 'N/A';
    return new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  return (
    <div style={styles.wrapper}>

      {/* Patient Detail Modal */}
      {selectedPatient && (
        <div style={styles.overlay} onClick={() => setSelectedPatient(null)}>
          <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
            <div style={styles.modalHeader}>
              <div style={styles.modalTitle}>Patient Details</div>
              <button style={styles.closeBtn} onClick={() => setSelectedPatient(null)}>x</button>
            </div>

            <div style={styles.patientCard}>
              <div style={styles.patientAvatar(getColor(selectedPatient.fullName))}>
                {selectedPatient.fullName?.[0]?.toUpperCase() || 'P'}
              </div>
              <div>
                <div style={styles.patientName}>{selectedPatient.fullName}</div>
                <div style={styles.patientSub}>{selectedPatient.email}</div>
              </div>
            </div>

            <div style={styles.infoGrid}>
              {[
                { label: 'Phone', value: selectedPatient.phone },
                { label: 'Age', value: selectedPatient.age ? selectedPatient.age + ' years' : 'N/A' },
                { label: 'Gender', value: selectedPatient.gender || 'N/A' },
                { label: 'Registered On', value: formatDate(selectedPatient.createdAt) },
                { label: 'Email', value: selectedPatient.email },
                { label: 'Total Appointments', value: patientAppts.length },
              ].map((item) => (
                <div key={item.label} style={styles.infoItem}>
                  <div style={styles.infoLabel}>{item.label}</div>
                  <div style={styles.infoValue}>{item.value}</div>
                </div>
              ))}
            </div>

            <div style={styles.apptTitle}>
              Appointment History ({patientAppts.length})
            </div>

            {apptLoading ? (
              <div style={styles.noAppts}>Loading appointments...</div>
            ) : patientAppts.length === 0 ? (
              <div style={styles.noAppts}>No appointments found for this patient.</div>
            ) : (
              patientAppts.map((appt) => (
                <div key={appt._id} style={styles.apptCard}>
                  <div>
                    <div style={styles.apptService}>{appt.service}</div>
                    <div style={styles.apptDate}>
                      {formatDate(appt.date)} at {appt.slot}
                    </div>
                  </div>
                  <span style={styles.apptBadge(appt.status)}>
                    {appt.status || 'Pending'}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      <div style={styles.topRow}>
        <h1 style={styles.pageTitle}>
          All Patients
          <span style={styles.countBadge}>{filtered.length}</span>
        </h1>
        <input
          style={styles.searchInput}
          type="text"
          placeholder="Search by name, email or phone..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div style={styles.summaryRow}>
        {[
          { label: 'Total Patients', num: patients.length, color: '#1a6b4a' },
          { label: 'Male Patients', num: patients.filter((p) => p.gender === 'male').length, color: '#3b82f6' },
          { label: 'Female Patients', num: patients.filter((p) => p.gender === 'female').length, color: '#ec4899' },
        ].map((s) => (
          <div key={s.label} style={styles.summaryCard(s.color)}>
            <div style={styles.summaryNum}>{s.num}</div>
            <div style={styles.summaryLabel}>{s.label}</div>
          </div>
        ))}
      </div>

      <div style={styles.section}>
        {loading ? (
          <div style={styles.emptyState}>Loading patients...</div>
        ) : filtered.length === 0 ? (
          <div style={styles.emptyState}>
            <div style={styles.emptyIcon}>👥</div>
            <div style={styles.emptyText}>No patients found</div>
          </div>
        ) : (
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Patient</th>
                <th style={styles.th}>Phone</th>
                <th style={styles.th}>Age</th>
                <th style={styles.th}>Gender</th>
                <th style={styles.th}>Registered On</th>
                <th style={styles.th}>Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((patient) => (
                <tr key={patient._id}>
                  <td style={styles.td}>
                    <div style={styles.nameCell}>
                      <div style={styles.avatar(getColor(patient.fullName))}>
                        {patient.fullName?.[0]?.toUpperCase() || 'P'}
                      </div>
                      <div>
                        <div style={{ fontWeight: '600' }}>{patient.fullName}</div>
                        <div style={{ fontSize: '12px', color: '#999' }}>{patient.email}</div>
                      </div>
                    </div>
                  </td>
                  <td style={styles.td}>{patient.phone}</td>
                  <td style={styles.td}>{patient.age ? patient.age + ' yrs' : 'N/A'}</td>
                  <td style={styles.td}>
                    <span style={styles.genderBadge(patient.gender)}>
                      {patient.gender || 'N/A'}
                    </span>
                  </td>
                  <td style={styles.td}>{formatDate(patient.createdAt)}</td>
                  <td style={styles.td}>
                    <button
                      style={styles.viewBtn}
                      onClick={() => handleViewPatient(patient)}
                    >
                      View Details
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default Patients;