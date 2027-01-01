import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import './History.css';

const SearchIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
);

const HistoryEmptyIcon = () => (
  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
    <path d="M3 3v5h5" />
    <path d="M12 7v5l4 2" />
  </svg>
);

const History = () => {
  const [search, setSearch] = useState('');
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const adminToken = localStorage.getItem('adminToken');
        const res = await fetch(`${process.env.REACT_APP_API_URL}/api/appointments/history`, {
          headers: { Authorization: `Bearer ${adminToken}` },
        });
        const data = await res.json();
        setHistory(Array.isArray(data) ? data : []);
      } catch (err) {
        console.log('History fetch error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, []);

  const query = search.toLowerCase();
  const filtered = history.filter((a) =>
    (a.name || '').toLowerCase().includes(query) ||
    (a.service || '').toLowerCase().includes(query)
  );

  const now = new Date();
  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const thisWeekCount = history.filter((a) => new Date(a.updatedAt) > weekAgo).length;
  const thisMonthCount = history.filter((a) => {
    const d = new Date(a.updatedAt);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  }).length;

  return (
    <div className="hist-wrapper fade-in-up">
      <div className="hist-top-row">
        <h1 className="hist-page-title">
          Appointment History
          <span className="hist-count-badge">{filtered.length}</span>
        </h1>
        <div className="hist-search-wrap">
          <span className="hist-search-icon"><SearchIcon /></span>
          <input
            className="hist-search-input"
            type="text"
            placeholder="Search patient or service..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="hist-summary-row">
        {[
          { label: 'Total Attended', num: history.length, color: '#10b981' },
          { label: 'This Week', num: thisWeekCount, color: '#3b82f6' },
          { label: 'This Month', num: thisMonthCount, color: '#1a6b4a' },
        ].map((s) => (
          <div
            key={s.label}
            className="hist-summary-card"
            style={{ '--card-accent': s.color }}
          >
            <div className="hist-summary-num">{s.num}</div>
            <div className="hist-summary-label">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="hist-section">
        {loading ? (
          <div className="hist-empty-state">Loading history...</div>
        ) : filtered.length === 0 ? (
          <div className="hist-empty-state">
            <div className="hist-empty-icon"><HistoryEmptyIcon /></div>
            <div className="hist-empty-text">No history found</div>
          </div>
        ) : (
          <div className="hist-table-wrap">
            <table className="hist-table">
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
                {filtered.map((appt) => (
                  <tr key={appt._id}>
                    <td>
                      <div className="hist-name-cell">
                        <div className="hist-avatar">
                          {appt.name ? appt.name[0].toUpperCase() : '?'}
                        </div>
                        <div>
                          <div className="hist-name">{appt.name || 'Unknown'}</div>
                          <div className="hist-phone">{appt.phone || ''}</div>
                        </div>
                      </div>
                    </td>
                    <td>{appt.service || 'N/A'}</td>
                    <td>
                      {appt.date
                        ? new Date(appt.date).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })
                        : 'N/A'}
                    </td>
                    <td>{appt.slot || 'N/A'}</td>
                    <td>
                      <span className="hist-badge">Attended</span>
                    </td>
                    <td>
                      <Link to={`/admin/appointments/${appt._id}`} className="hist-view-btn">
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default History;