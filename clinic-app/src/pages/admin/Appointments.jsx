import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import './Appointments.css';

const SearchIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
);

const CalendarEmptyIcon = () => (
  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="4" width="18" height="18" rx="2" />
    <line x1="16" y1="2" x2="16" y2="6" />
    <line x1="8" y1="2" x2="8" y2="6" />
    <line x1="3" y1="10" x2="21" y2="10" />
  </svg>
);

const Appointments = () => {
  const [tab, setTab] = useState('All');
  const [search, setSearch] = useState('');
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  const tabs = ['All', 'Today', 'Pending', 'Attended', 'Cancelled'];

  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        const adminToken = localStorage.getItem('adminToken');
        const res = await fetch(`${process.env.REACT_APP_API_URL}/api/appointments/all`, {
          headers: {
            Authorization: `Bearer ${adminToken}`,
            'Content-Type': 'application/json',
          },
        });
        const data = await res.json();
        setAppointments(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error('Fetch error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAppointments();
  }, []);

  const todayStr = new Date().toLocaleDateString('en-CA');
  const query = search.toLowerCase();

  const filtered = appointments
    .filter((a) => {
      const apptDate = a.date?.includes('T') ? a.date.split('T')[0] : a.date;
      const status = (a.status || 'pending').toLowerCase();
      if (tab === 'Today') return apptDate === todayStr;
      if (tab === 'Pending') return status === 'pending';
      if (tab === 'Attended') return status === 'attended' || status === 'completed';
      if (tab === 'Cancelled') return status === 'cancelled';
      return true;
    })
    .filter((a) =>
      (a.name || '').toLowerCase().includes(query) ||
      (a.service || '').toLowerCase().includes(query)
    );

  const formatDate = (rawDate) => {
    if (!rawDate) return 'N/A';
    const parsed = new Date(rawDate);
    return isNaN(parsed.getTime())
      ? rawDate
      : parsed.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  return (
    <div className="apt-wrapper fade-in-up">
      <div className="apt-top-row">
        <h1 className="apt-page-title">
          Appointments
          <span className="apt-count-badge">{filtered.length}</span>
        </h1>
        <div className="apt-search-wrap">
          <span className="apt-search-icon"><SearchIcon /></span>
          <input
            className="apt-search-input"
            type="text"
            placeholder="Search patient or service..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="apt-tab-row">
        {tabs.map((t) => (
          <button
            key={t}
            type="button"
            className={`apt-tab ${tab === t ? 'active' : ''}`}
            onClick={() => setTab(t)}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="apt-section">
        {loading ? (
          <div className="apt-empty-state">Loading appointments...</div>
        ) : filtered.length === 0 ? (
          <div className="apt-empty-state">
            <div className="apt-empty-icon"><CalendarEmptyIcon /></div>
            <div className="apt-empty-text">No appointments found</div>
          </div>
        ) : (
          <div className="apt-table-wrap">
            <table className="apt-table">
              <thead>
                <tr>
                  <th>Patient</th>
                  <th>Service</th>
                  <th>Date</th>
                  <th>Slot</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((appt) => {
                  const apptId = appt._id || appt.id;
                  const statusLower = (appt.status || 'pending').toLowerCase();
                  return (
                    <tr key={apptId}>
                      <td>
                        <div className="apt-name-cell">
                          <div className="apt-avatar">
                            {appt.name ? appt.name[0].toUpperCase() : '?'}
                          </div>
                          <div>
                            <div className="apt-name">{appt.name || 'Unknown'}</div>
                            <div className="apt-phone">{appt.phone || ''}</div>
                          </div>
                        </div>
                      </td>
                      <td>{appt.service || 'N/A'}</td>
                      <td>{formatDate(appt.date)}</td>
                      <td>{appt.slot || 'N/A'}</td>
                      <td>
                        <span className={`apt-badge ${statusLower}`}>
                          {appt.status || 'Pending'}
                        </span>
                      </td>
                      <td>
                        <Link to={`/admin/appointments/${apptId}`} className="apt-view-btn">
                          View
                        </Link>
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
  );
};

export default Appointments;