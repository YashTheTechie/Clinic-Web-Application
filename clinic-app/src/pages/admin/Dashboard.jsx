import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import './Dashboard.css';

const CardIcon = ({ name }) => {
  const props = { width: 22, height: 22, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' };
  switch (name) {
    case 'patients':
      return <svg {...props}><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>;
    case 'calendar':
      return <svg {...props}><rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg>;
    case 'pending':
      return <svg {...props}><path d="M5 22h14" /><path d="M5 2h14" /><path d="M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22" /><path d="M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2" /></svg>;
    case 'clock':
      return <svg {...props}><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>;
    case 'check':
      return <svg {...props}><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg>;
    case 'cancel':
      return <svg {...props}><circle cx="12" cy="12" r="10" /><line x1="15" y1="9" x2="9" y2="15" /><line x1="9" y1="9" x2="15" y2="15" /></svg>;
    case 'history':
      return <svg {...props}><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" /><path d="M3 3v5h5" /><path d="M12 7v5l4 2" /></svg>;
    case 'globe':
      return <svg {...props}><circle cx="12" cy="12" r="10" /><line x1="2" y1="12" x2="22" y2="12" /><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" /></svg>;
    case 'rupee':
      return <svg {...props}><path d="M6 3h12" /><path d="M6 8h12" /><path d="m6 13 8.5 8" /><path d="M6 13h3" /><path d="M9 13c6.667 0 6.667-10 0-10" /></svg>;
    case 'wallet':
      return <svg {...props}><path d="M21 12V7H5a2 2 0 0 1 0-4h14v4" /><path d="M3 5v14a2 2 0 0 0 2 2h16v-5" /><path d="M18 12a2 2 0 0 0 0 4h4v-4Z" /></svg>;
    default:
      return null;
  }
};

const getApptTotal = (a) => Number(a.consultationFee || 0) + Number(a.medicineFee || 0);

const getPaymentBadgeInfo = (a) => {
  const total = getApptTotal(a);
  if (a.paymentStatus === 'paid') return { label: 'Paid', cls: 'paid' };
  if (a.paymentStatus === 'failed') return { label: 'Failed', cls: 'failed' };
  if (total <= 0) return { label: 'Awaiting Bill', cls: 'awaiting' };
  return {
    label: a.paymentMode === 'clinic' ? 'Clinic Pending' : 'Pending',
    cls: 'pending',
  };
};

const isCompletedStatus = (status) => {
  const s = status?.toLowerCase();
  return s === 'attended' || s === 'completed';
};

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalPatients: 0,
    totalAppointments: 0,
    todayAppointments: 0,
    attendedToday: 0,
    totalCancelled: 0,
    pendingTotal: 0,
    todayRevenue: 0,
    monthRevenue: 0,
    pendingPayments: 0,
  });
  const [todayAppts, setTodayAppts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const adminToken = localStorage.getItem('adminToken');
        if (!adminToken) { setLoading(false); return; }

        const headers = {
          Authorization: `Bearer ${adminToken}`,
          'Content-Type': 'application/json',
        };

        const [statsRes, allRes] = await Promise.all([
          fetch(`${process.env.REACT_APP_API_URL}/api/admin/stats`, { headers }),
          fetch(`${process.env.REACT_APP_API_URL}/api/appointments/all`, { headers }),
        ]);

        const statsData = await statsRes.json();
        const allData = await allRes.json();
        const allAppts = Array.isArray(allData) ? allData : [];

        const now = new Date();
        const todayStr = now.toLocaleDateString('en-CA');
        const currentMonth = now.getMonth();
        const currentYear = now.getFullYear();

        const todayList = allAppts.filter((a) => {
          const d = a.date?.includes('T') ? a.date.split('T')[0] : a.date;
          return d === todayStr;
        });

        let todayRevenue = 0;
        let monthRevenue = 0;
        let pendingPayments = 0;

        allAppts.forEach((a) => {
          const total = getApptTotal(a);
          if (a.paymentStatus === 'paid' && a.paidAt) {
            const paidDate = new Date(a.paidAt);
            const paidStr = paidDate.toLocaleDateString('en-CA');
            if (paidStr === todayStr) todayRevenue += total;
            if (paidDate.getMonth() === currentMonth && paidDate.getFullYear() === currentYear) {
              monthRevenue += total;
            }
          } else if (isCompletedStatus(a.status) && a.paymentStatus !== 'paid') {
            pendingPayments += 1;
          }
        });

        setTodayAppts(todayList);
        setStats({
          totalPatients: statsData.totalPatients || 0,
          totalAppointments: allAppts.length,
          todayAppointments: todayList.length,
          attendedToday: todayList.filter((a) => isCompletedStatus(a.status)).length,
          totalCancelled: statsData.totalCancelled || 0,
          pendingTotal: allAppts.filter((a) => a.status?.toLowerCase() === 'pending').length,
          todayRevenue,
          monthRevenue,
          pendingPayments,
        });
      } catch (err) {
        console.error('Dashboard fetch error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const row1 = [
    { label: 'Total Patients', num: stats.totalPatients, icon: 'patients', color: '#1a6b4a', bg: 'rgba(26, 107, 74, 0.14)', footer: 'Registered patients', path: '/admin/patients' },
    { label: 'Total Appointments', num: stats.totalAppointments, icon: 'calendar', color: '#3b82f6', bg: 'rgba(59, 130, 246, 0.14)', footer: 'All time', path: '/admin/appointments' },
    { label: 'Pending', num: stats.pendingTotal, icon: 'pending', color: '#f4a535', bg: 'rgba(244, 165, 53, 0.14)', footer: 'Awaiting attendance', path: '/admin/appointments' },
  ];

  const row2 = [
    { label: 'Today Appointments', num: stats.todayAppointments, icon: 'clock', color: '#8b5cf6', bg: 'rgba(139, 92, 246, 0.14)', footer: new Date().toLocaleDateString('en-IN'), path: '/admin/calendar' },
    { label: 'Attended Today', num: stats.attendedToday, icon: 'check', color: '#10b981', bg: 'rgba(16, 185, 129, 0.14)', footer: 'Completed today', path: '/admin/history' },
    { label: 'Total Cancelled', num: stats.totalCancelled, icon: 'cancel', color: '#ef4444', bg: 'rgba(239, 68, 68, 0.14)', footer: 'All time', path: '/admin/appointments' },
  ];

  const row3 = [
    { label: "Today's Collection", num: `₹${stats.todayRevenue.toLocaleString('en-IN')}`, icon: 'rupee', color: '#059669', bg: 'rgba(5, 150, 105, 0.14)', footer: 'Paid today', path: '/admin/history' },
    { label: "This Month's Revenue", num: `₹${stats.monthRevenue.toLocaleString('en-IN')}`, icon: 'wallet', color: '#0f766e', bg: 'rgba(15, 118, 110, 0.14)', footer: new Date().toLocaleString('en-IN', { month: 'long', year: 'numeric' }), path: '/admin/history' },
    { label: 'Pending Payments', num: stats.pendingPayments, icon: 'pending', color: '#d97706', bg: 'rgba(217, 119, 6, 0.14)', footer: 'Attended but unpaid', path: '/admin/history' },
  ];

  const renderStatRow = (items, extraClass = '') => (
    <div className={`db-stats-grid ${extraClass}`}>
      {items.map((s) => (
        <Link
          key={s.label}
          to={s.path}
          className="db-stat-card"
          style={{ '--card-accent': s.color, '--card-accent-bg': s.bg }}
        >
          <div className="db-stat-top">
            <span className="db-stat-label">{s.label}</span>
            <div className="db-stat-icon"><CardIcon name={s.icon} /></div>
          </div>
          <div className="db-stat-num">{loading ? '...' : s.num}</div>
          <div className="db-stat-footer">{s.footer}</div>
        </Link>
      ))}
    </div>
  );

  return (
    <div className="db-wrapper fade-in-up">
      <div className="db-welcome">
        <h1 className="db-welcome-title">Welcome Back, Dr. Priyanka!</h1>
        <p className="db-welcome-desc">Here is your clinic overview for today.</p>
      </div>

      {renderStatRow(row1)}
      {renderStatRow(row2)}
      {renderStatRow(row3, 'last')}

      <div className="db-section">
        <div className="db-section-top">
          <span className="db-section-title">Today&apos;s Appointments</span>
          <Link to="/admin/appointments" className="db-view-all">View All</Link>
        </div>

        {loading ? (
          <div className="db-empty-state">Loading...</div>
        ) : todayAppts.length === 0 ? (
          <div className="db-empty-state">No appointments today</div>
        ) : (
          <div className="db-table-wrap">
            <table className="db-table">
              <thead>
                <tr>
                  <th>Patient</th>
                  <th>Service</th>
                  <th>Time Slot</th>
                  <th>Status</th>
                  <th>Payment</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {todayAppts.map((appt) => {
                  const apptId = appt._id || appt.id;
                  const statusLower = (appt.status || 'pending').toLowerCase();
                  const completed = isCompletedStatus(appt.status);
                  const total = getApptTotal(appt);
                  const payInfo = getPaymentBadgeInfo(appt);

                  return (
                    <tr key={apptId}>
                      <td>
                        <div className="db-name-cell">
                          <div className="db-avatar">
                            {appt.name ? appt.name[0].toUpperCase() : '?'}
                          </div>
                          <span>{appt.name || 'Unknown'}</span>
                        </div>
                      </td>
                      <td>{appt.service || 'General'}</td>
                      <td>{appt.slot}</td>
                      <td>
                        <span className={`db-badge ${statusLower}`}>
                          {appt.status || 'Pending'}
                        </span>
                      </td>
                      <td>
                        {completed ? (
                          <div className="db-pay-cell">
                            <span className={`db-pay-badge ${payInfo.cls}`}>{payInfo.label}</span>
                            {total > 0 && <span className="db-pay-amount">₹{total}</span>}
                          </div>
                        ) : (
                          <span className="db-dash">—</span>
                        )}
                      </td>
                      <td>
                        <Link to={`/admin/appointments/${apptId}`} className="db-view-btn">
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

      <div className="db-section">
        <div className="db-section-top">
          <span className="db-section-title">Quick Actions</span>
        </div>
        <div className="db-actions-grid">
          {[
            { icon: 'calendar', title: 'Appointment Calendar', desc: 'View monthly schedule and slots', path: '/admin/calendar' },
            { icon: 'history', title: 'View History', desc: 'See all attended appointments', path: '/admin/history' },
            { icon: 'globe', title: 'Patient Website', desc: 'Go to the patient facing website', path: '/' },
          ].map((action) => (
            <Link key={action.title} to={action.path} className="db-action-card">
              <div className="db-action-icon-wrap"><CardIcon name={action.icon} /></div>
              <div className="db-action-title">{action.title}</div>
              <div className="db-action-desc">{action.desc}</div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;