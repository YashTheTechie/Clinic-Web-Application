import React, { useState, useEffect } from 'react';
import './Patients.css';

const avatarColors = ['#1a6b4a', '#3b82f6', '#8b5cf6', '#ef4444', '#e59a24', '#10b981', '#ec4899'];

const getColor = (name) => {
  if (!name) return avatarColors[0];
  return avatarColors[name.charCodeAt(0) % avatarColors.length];
};

const SearchIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
);

const UsersIcon = () => (
  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
  </svg>
);

const CloseIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);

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

  const query = search.toLowerCase();
  const filtered = patients.filter((p) =>
    (p.fullName || '').toLowerCase().includes(query) ||
    (p.email || '').toLowerCase().includes(query) ||
    (p.phone || '').toLowerCase().includes(query)
  );

  const formatDate = (date) => {
    if (!date) return 'N/A';
    return new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  return (
    <>
      {/* Patient Detail Modal — outside fade-in-up so position: fixed works against the viewport */}
      {selectedPatient && (
        <div className="pts-overlay" onClick={() => setSelectedPatient(null)}>
          <div className="pts-modal" onClick={(e) => e.stopPropagation()}>
            <div className="pts-modal-header">
              <div className="pts-modal-title">Patient Details</div>
              <button
                type="button"
                className="pts-close-btn"
                onClick={() => setSelectedPatient(null)}
                aria-label="Close patient details"
              >
                <CloseIcon />
              </button>
            </div>

            <div className="pts-patient-card">
              <div
                className="pts-patient-avatar"
                style={{ background: getColor(selectedPatient.fullName) }}
              >
                {selectedPatient.fullName?.[0]?.toUpperCase() || 'P'}
              </div>
              <div>
                <div className="pts-patient-name">{selectedPatient.fullName}</div>
                <div className="pts-patient-sub">{selectedPatient.email}</div>
              </div>
            </div>

            <div className="pts-info-grid">
              {[
                { label: 'Phone', value: selectedPatient.phone },
                { label: 'Age', value: selectedPatient.age ? `${selectedPatient.age} years` : 'N/A' },
                { label: 'Gender', value: selectedPatient.gender || 'N/A' },
                { label: 'Registered On', value: formatDate(selectedPatient.createdAt) },
                { label: 'Email', value: selectedPatient.email },
                { label: 'Total Appointments', value: patientAppts.length },
              ].map((item) => (
                <div key={item.label} className="pts-info-item">
                  <div className="pts-info-label">{item.label}</div>
                  <div className="pts-info-value">{item.value}</div>
                </div>
              ))}
            </div>

            <div className="pts-appt-title">
              Appointment History ({patientAppts.length})
            </div>

            {apptLoading ? (
              <div className="pts-no-appts">Loading appointments...</div>
            ) : patientAppts.length === 0 ? (
              <div className="pts-no-appts">No appointments found for this patient.</div>
            ) : (
              patientAppts.map((appt) => {
                const statusLower = (appt.status || 'pending').toLowerCase();
                return (
                  <div key={appt._id} className="pts-appt-card">
                    <div>
                      <div className="pts-appt-service">{appt.service}</div>
                      <div className="pts-appt-date">
                        {formatDate(appt.date)} at {appt.slot}
                      </div>
                    </div>
                    <span className={`pts-appt-badge ${statusLower}`}>
                      {appt.status || 'Pending'}
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      <div className="pts-wrapper fade-in-up">
        <div className="pts-top-row">
          <h1 className="pts-page-title">
            All Patients
            <span className="pts-count-badge">{filtered.length}</span>
          </h1>
          <div className="pts-search-wrap">
            <span className="pts-search-icon"><SearchIcon /></span>
            <input
              className="pts-search-input"
              type="text"
              placeholder="Search by name, email or phone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="pts-summary-row">
          {[
            { label: 'Total Patients', num: patients.length, color: '#1a6b4a' },
            { label: 'Male Patients', num: patients.filter((p) => p.gender === 'male').length, color: '#3b82f6' },
            { label: 'Female Patients', num: patients.filter((p) => p.gender === 'female').length, color: '#ec4899' },
          ].map((s) => (
            <div
              key={s.label}
              className="pts-summary-card"
              style={{ '--card-accent': s.color }}
            >
              <div className="pts-summary-num">{s.num}</div>
              <div className="pts-summary-label">{s.label}</div>
            </div>
          ))}
        </div>

        <div className="pts-section">
          {loading ? (
            <div className="pts-empty-state">Loading patients...</div>
          ) : filtered.length === 0 ? (
            <div className="pts-empty-state">
              <div className="pts-empty-icon"><UsersIcon /></div>
              <div className="pts-empty-text">No patients found</div>
            </div>
          ) : (
            <div className="pts-table-wrap">
              <table className="pts-table">
                <thead>
                  <tr>
                    <th>Patient</th>
                    <th>Phone</th>
                    <th>Age</th>
                    <th>Gender</th>
                    <th>Registered On</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((patient) => {
                    const genderLower = (patient.gender || '').toLowerCase();
                    return (
                      <tr key={patient._id}>
                        <td>
                          <div className="pts-name-cell">
                            <div
                              className="pts-avatar"
                              style={{ background: getColor(patient.fullName) }}
                            >
                              {patient.fullName?.[0]?.toUpperCase() || 'P'}
                            </div>
                            <div>
                              <div className="pts-name">{patient.fullName}</div>
                              <div className="pts-email">{patient.email}</div>
                            </div>
                          </div>
                        </td>
                        <td>{patient.phone}</td>
                        <td>{patient.age ? `${patient.age} yrs` : 'N/A'}</td>
                        <td>
                          <span className={`pts-gender-badge ${genderLower}`}>
                            {patient.gender || 'N/A'}
                          </span>
                        </td>
                        <td>{formatDate(patient.createdAt)}</td>
                        <td>
                          <button
                            type="button"
                            className="pts-view-btn"
                            onClick={() => handleViewPatient(patient)}
                          >
                            View Details
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default Patients;