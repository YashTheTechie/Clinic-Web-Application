import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

const styles = {
  wrapper: { fontFamily: 'Plus Jakarta Sans, sans-serif' },
  welcome: { marginBottom: '28px' },
  welcomeTitle: { fontSize: '24px', fontWeight: '800', color: '#1a1a1a', marginBottom: '4px' },
  welcomeDesc: { fontSize: '15px', color: '#666' },
  statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px', marginBottom: '20px' },
  statsGrid2: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px', marginBottom: '20px' },
  statsGrid3: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px', marginBottom: '32px' },
  statCard: (color) => ({
    background: 'white', borderRadius: '16px', padding: '24px',
    boxShadow: '0 2px 12px rgba(0,0,0,0.05)', borderLeft: `4px solid ${color}`,
    display: 'flex', flexDirection: 'column', gap: '8px', textDecoration: 'none',
    transition: 'transform 0.15s ease, box-shadow 0.15s ease',
  }),
  statTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' },
  statLabel: { fontSize: '13px', color: '#999', fontWeight: '500' },
  statIcon: (color) => ({
    width: '44px', height: '44px', background: color + '18', color,
    borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center',
  }),
  statNum: { fontSize: '36px', fontWeight: '800', color: '#1a1a1a' },
  statFooter: { fontSize: '12px', color: '#999' },
  section: { background: 'white', borderRadius: '16px', padding: '24px', boxShadow: '0 2px 12px rgba(0,0,0,0.05)', marginBottom: '24px' },
  sectionTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' },
  sectionTitle: { fontSize: '17px', fontWeight: '700', color: '#1a1a1a' },
  viewAll: { fontSize: '13px', color: '#1a6b4a', fontWeight: '600', textDecoration: 'none' },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: { textAlign: 'left', fontSize: '12px', fontWeight: '600', color: '#999', textTransform: 'uppercase', letterSpacing: '0.05em', padding: '10px 16px', borderBottom: '1px solid #f0f0f0' },
  td: { padding: '14px 16px', fontSize: '14px', color: '#333', borderBottom: '1px solid #f9f9f9' },
  badge: (status) => {
    const s = status?.toLowerCase();
    const map = {
      attended: { color: '#065f46', bg: '#d1fae5' },
      completed: { color: '#065f46', bg: '#d1fae5' },
      cancelled: { color: '#991b1b', bg: '#fee2e2' },
      pending: { color: '#92400e', bg: '#fef3c7' },
    };
    const c = map[s] || map.pending;
    return { display: 'inline-block', padding: '4px 12px', borderRadius: '99px', fontSize: '12px', fontWeight: '600', color: c.color, background: c.bg };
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
    return { display: 'inline-block', padding: '4px 10px', borderRadius: '99px', fontSize: '12px', fontWeight: '600', color: c.color, background: c.bg };
  },
  payCell: { display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '4px' },
  payAmount: { fontSize: '12px', color: '#555', fontWeight: '700' },
  viewBtn: { padding: '6px 14px', background: '#f0faf5', color: '#1a6b4a', border: '1px solid #d4eddf', borderRadius: '8px', fontSize: '13px', fontWeight: '600', cursor: 'pointer', textDecoration: 'none', display: 'inline-block' },
  avatar: { width: '34px', height: '34px', background: '#d4eddf', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#1a6b4a', fontWeight: '700', fontSize: '14px' },
  nameCell: { display: 'flex', alignItems: 'center', gap: '10px' },
  actionsGrid: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' },
  actionCard: { background: '#f9fafb', border: '1px solid #eef2f0', borderRadius: '14px', padding: '24px', textAlign: 'center', textDecoration: 'none', display: 'flex', flexDirection: 'column', alignItems: 'center' },
  actionIconWrap: { width: '48px', height: '48px', borderRadius: '12px', background: '#e6f4ed', color: '#1a6b4a', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '12px' },
  actionTitle: { fontSize: '15px', fontWeight: '700', color: '#1a1a1a', marginBottom: '4px' },
  actionDesc: { fontSize: '13px', color: '#999' },
  emptyState: { textAlign: 'center', padding: '40px 0', color: '#999' },
};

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

const getPaymentBadgeLabel = (a) => {
  const total = getApptTotal(a);
  if (a.paymentStatus === 'paid') return 'Paid';
  if (a.paymentStatus === 'failed') return 'Failed';
  if (total <= 0) return 'Awaiting Bill';
  return a.paymentMode === 'clinic' ? 'Clinic Pending' : 'Pending';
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
          'Authorization': `Bearer ${adminToken}`,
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
    { label: 'Total Patients', num: stats.totalPatients, icon: 'patients', color: '#1a6b4a', footer: 'Registered patients', path: '/admin/patients' },
    { label: 'Total Appointments', num: stats.totalAppointments, icon: 'calendar', color: '#3b82f6', footer: 'All time', path: '/admin/appointments' },
    { label: 'Pending', num: stats.pendingTotal, icon: 'pending', color: '#f4a535', footer: 'Awaiting attendance', path: '/admin/appointments' },
  ];

  const row2 = [
    { label: 'Today Appointments', num: stats.todayAppointments, icon: 'clock', color: '#8b5cf6', footer: new Date().toLocaleDateString('en-IN'), path: '/admin/calendar' },
    { label: 'Attended Today', num: stats.attendedToday, icon: 'check', color: '#10b981', footer: 'Completed today', path: '/admin/history' },
    { label: 'Total Cancelled', num: stats.totalCancelled, icon: 'cancel', color: '#ef4444', footer: 'All time', path: '/admin/appointments' },
  ];

  const row3 = [
    { label: "Today's Collection", num: `₹${stats.todayRevenue.toLocaleString('en-IN')}`, icon: 'rupee', color: '#059669', footer: 'Paid today', path: '/admin/history' },
    { label: "This Month's Revenue", num: `₹${stats.monthRevenue.toLocaleString('en-IN')}`, icon: 'wallet', color: '#0f766e', footer: new Date().toLocaleString('en-IN', { month: 'long', year: 'numeric' }), path: '/admin/history' },
    { label: 'Pending Payments', num: stats.pendingPayments, icon: 'pending', color: '#d97706', footer: 'Attended but unpaid', path: '/admin/history' },
  ];

  return (
    <div style={styles.wrapper}>
      <div style={styles.welcome}>
        <h1 style={styles.welcomeTitle}>Welcome Back, Dr. Priyanka!</h1>
        <p style={styles.welcomeDesc}>Here is your clinic overview for today.</p>
      </div>

      <div style={styles.statsGrid}>
        {row1.map((s) => (
          <Link key={s.label} to={s.path} style={styles.statCard(s.color)}>
            <div style={styles.statTop}>
              <span style={styles.statLabel}>{s.label}</span>
              <div style={styles.statIcon(s.color)}><CardIcon name={s.icon} /></div>
            </div>
            <div style={styles.statNum}>{loading ? '...' : s.num}</div>
            <div style={styles.statFooter}>{s.footer}</div>
          </Link>
        ))}
      </div>

      <div style={styles.statsGrid2}>
        {row2.map((s) => (
          <Link key={s.label} to={s.path} style={styles.statCard(s.color)}>
            <div style={styles.statTop}>
              <span style={styles.statLabel}>{s.label}</span>
              <div style={styles.statIcon(s.color)}><CardIcon name={s.icon} /></div>
            </div>
            <div style={styles.statNum}>{loading ? '...' : s.num}</div>
            <div style={styles.statFooter}>{s.footer}</div>
          </Link>
        ))}
      </div>

      <div style={styles.statsGrid3}>
        {row3.map((s) => (
          <Link key={s.label} to={s.path} style={styles.statCard(s.color)}>
            <div style={styles.statTop}>
              <span style={styles.statLabel}>{s.label}</span>
              <div style={styles.statIcon(s.color)}><CardIcon name={s.icon} /></div>
            </div>
            <div style={styles.statNum}>{loading ? '...' : s.num}</div>
            <div style={styles.statFooter}>{s.footer}</div>
          </Link>
        ))}
      </div>

      <div style={styles.section}>
        <div style={styles.sectionTop}>
          <span style={styles.sectionTitle}>Today's Appointments</span>
          <Link to="/admin/appointments" style={styles.viewAll}>View All</Link>
        </div>
        {loading ? (
          <div style={styles.emptyState}>Loading...</div>
        ) : todayAppts.length === 0 ? (
          <div style={styles.emptyState}>No appointments today</div>
        ) : (
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Patient</th>
                <th style={styles.th}>Service</th>
                <th style={styles.th}>Time Slot</th>
                <th style={styles.th}>Status</th>
                <th style={styles.th}>Payment</th>
                <th style={styles.th}>Action</th>
              </tr>
            </thead>
            <tbody>
              {todayAppts.map((appt) => {
                const apptId = appt._id || appt.id;
                const completed = isCompletedStatus(appt.status);
                const total = getApptTotal(appt);
                const payLabel = getPaymentBadgeLabel(appt);
                return (
                  <tr key={apptId}>
                    <td style={styles.td}>
                      <div style={styles.nameCell}>
                        <div style={styles.avatar}>
                          {appt.name ? appt.name[0].toUpperCase() : '?'}
                        </div>
                        {appt.name || 'Unknown'}
                      </div>
                    </td>
                    <td style={styles.td}>{appt.service || 'General'}</td>
                    <td style={styles.td}>{appt.slot}</td>
                    <td style={styles.td}>
                      <span style={styles.badge(appt.status)}>
                        {appt.status || 'Pending'}
                      </span>
                    </td>
                    <td style={styles.td}>
                      {completed ? (
                        <div style={styles.payCell}>
                          <span style={styles.payBadge(payLabel)}>{payLabel}</span>
                          {total > 0 && <span style={styles.payAmount}>₹{total}</span>}
                        </div>
                      ) : (
                        <span style={{ color: '#bbb' }}>—</span>
                      )}
                    </td>
                    <td style={styles.td}>
                      <Link to={`/admin/appointments/${apptId}`} style={styles.viewBtn}>
                        View
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      <div style={styles.section}>
        <div style={styles.sectionTop}>
          <span style={styles.sectionTitle}>Quick Actions</span>
        </div>
        <div style={styles.actionsGrid}>
          {[
            { icon: 'calendar', title: 'Appointment Calendar', desc: 'View monthly schedule and slots', path: '/admin/calendar' },
            { icon: 'history', title: 'View History', desc: 'See all attended appointments', path: '/admin/history' },
            { icon: 'globe', title: 'Patient Website', desc: 'Go to the patient facing website', path: '/' },
          ].map((action) => (
            <Link key={action.title} to={action.path} style={styles.actionCard}>
              <div style={styles.actionIconWrap}><CardIcon name={action.icon} /></div>
              <div style={styles.actionTitle}>{action.title}</div>
              <div style={styles.actionDesc}>{action.desc}</div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;