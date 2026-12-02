import React, { useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';

const styles = {
  wrapper: { display: 'flex', minHeight: '100vh', fontFamily: 'Plus Jakarta Sans, sans-serif' },
  sidebar: { width: '260px', background: '#1a6b4a', display: 'flex', flexDirection: 'column', position: 'fixed', top: 0, left: 0, height: '100vh', zIndex: 100, transition: 'transform 0.3s' },
  sidebarTop: { padding: '28px 24px', borderBottom: '1px solid rgba(255,255,255,0.1)' },
  sidebarLogo: { display: 'flex', alignItems: 'center', gap: '10px' },
  logoCircle: { width: '40px', height: '40px', background: 'rgba(255,255,255,0.15)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: '800', fontSize: '18px' },
  logoName: { fontSize: '16px', fontWeight: '700', color: 'white' },
  logoSub: { fontSize: '11px', color: '#a8d5bc' },
  doctorBadge: { marginTop: '16px', background: 'rgba(255,255,255,0.08)', borderRadius: '10px', padding: '10px 14px' },
  doctorName: { fontSize: '13px', fontWeight: '700', color: 'white' },
  doctorRole: { fontSize: '11px', color: '#a8d5bc', marginTop: '2px' },
  sidebarNav: { flex: 1, padding: '20px 12px', display: 'flex', flexDirection: 'column', gap: '4px', overflowY: 'auto' },
  navLabel: { fontSize: '11px', fontWeight: '600', color: '#6aad8a', textTransform: 'uppercase', letterSpacing: '0.08em', padding: '8px 12px', marginTop: '8px' },
  navLink: (active) => ({
    display: 'flex', alignItems: 'center', gap: '12px', padding: '11px 14px',
    borderRadius: '10px', fontSize: '14px', fontWeight: active ? '600' : '500', textDecoration: 'none',
    transition: 'all 0.2s', cursor: 'pointer', border: 'none', width: '100%', textAlign: 'left',
    background: active ? 'rgba(255,255,255,0.15)' : 'transparent',
    color: active ? 'white' : '#a8d5bc',
  }),
  navIcon: { width: '20px', height: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  sidebarBottom: { padding: '16px 12px', borderTop: '1px solid rgba(255,255,255,0.1)' },
  logoutBtn: { display: 'flex', alignItems: 'center', gap: '12px', padding: '11px 14px', borderRadius: '10px', fontSize: '14px', fontWeight: '500', color: '#ffaaaa', background: 'transparent', border: 'none', cursor: 'pointer', width: '100%', fontFamily: 'inherit', transition: 'background 0.2s' },
  main: { marginLeft: '260px', flex: 1, background: '#f4f6f9', minHeight: '100vh' },
  topbar: { background: 'white', padding: '16px 28px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 1px 4px rgba(0,0,0,0.06)', position: 'sticky', top: 0, zIndex: 50 },
  topbarTitle: { fontSize: '20px', fontWeight: '700', color: '#1a1a1a' },
  topbarRight: { display: 'flex', alignItems: 'center', gap: '12px' },
  topbarDate: { fontSize: '13px', color: '#999' },
  topbarAvatar: { width: '38px', height: '38px', background: '#1a6b4a', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: '700', fontSize: '16px' },
  content: { padding: '28px' },
};

const SidebarIcon = ({ name }) => {
  const props = { width: 18, height: 18, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' };
  switch (name) {
    case 'dashboard':
      return <svg {...props}><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /></svg>;
    case 'patients':
      return <svg {...props}><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>;
    case 'appointments':
      return <svg {...props}><line x1="8" y1="6" x2="21" y2="6" /><line x1="8" y1="12" x2="21" y2="12" /><line x1="8" y1="18" x2="21" y2="18" /><line x1="3" y1="6" x2="3.01" y2="6" /><line x1="3" y1="12" x2="3.01" y2="12" /><line x1="3" y1="18" x2="3.01" y2="18" /></svg>;
    case 'calendar':
      return <svg {...props}><rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg>;
    case 'history':
      return <svg {...props}><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" /><path d="M3 3v5h5" /><path d="M12 7v5l4 2" /></svg>;
    case 'contacts':
      return <svg {...props}><rect x="2" y="4" width="20" height="16" rx="2" /><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" /></svg>;
    case 'logout':
      return <svg {...props}><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" /></svg>;
    default:
      return null;
  }
};

const navItems = [
  { icon: 'dashboard', label: 'Dashboard', path: '/admin' },
  { icon: 'patients', label: 'All Patients', path: '/admin/patients' },
  { icon: 'appointments', label: 'All Appointments', path: '/admin/appointments' },
  { icon: 'calendar', label: 'Calendar', path: '/admin/calendar' },
  { icon: 'history', label: 'History', path: '/admin/history' },
  { icon: 'contacts', label: 'Contact Messages', path: '/admin/contacts' },
];

const pageTitles = {
  '/admin': 'Dashboard',
  '/admin/patients': 'All Patients',
  '/admin/appointments': 'Appointments',
  '/admin/calendar': 'Appointment Calendar',
  '/admin/history': 'Appointment History',
  '/admin/contacts': 'Contact Messages',
};

const AdminLayout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    navigate('/admin/login');
  };

  const currentTitle = pageTitles[location.pathname] || 'Admin Panel';
  const today = new Date().toLocaleDateString('en-IN', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  });

  return (
    <div style={styles.wrapper}>
      <div style={{ ...styles.sidebar, transform: mobileOpen ? 'translateX(0)' : undefined }}>
        <div style={styles.sidebarTop}>
          <div style={styles.sidebarLogo}>
            <div style={styles.logoCircle}>H</div>
            <div>
              <div style={styles.logoName}>HomeoEase</div>
              <div style={styles.logoSub}>Admin Panel</div>
            </div>
          </div>
          <div style={styles.doctorBadge}>
            <div style={styles.doctorName}>Dr. Priyanka Singh</div>
            <div style={styles.doctorRole}>BHMS, MD - Homeopathy</div>
          </div>
        </div>

        <nav style={styles.sidebarNav}>
          <span style={styles.navLabel}>Main Menu</span>
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              style={styles.navLink(location.pathname === item.path)}
              onClick={() => setMobileOpen(false)}
            >
              <span style={styles.navIcon}><SidebarIcon name={item.icon} /></span>
              {item.label}
            </Link>
          ))}
        </nav>

        <div style={styles.sidebarBottom}>
          <button style={styles.logoutBtn} onClick={handleLogout}>
            <span style={styles.navIcon}><SidebarIcon name="logout" /></span>
            Logout
          </button>
        </div>
      </div>

      <div style={styles.main}>
        <div style={styles.topbar}>
          <div style={styles.topbarTitle}>{currentTitle}</div>
          <div style={styles.topbarRight}>
            <span style={styles.topbarDate}>{today}</span>
            <div style={styles.topbarAvatar}>P</div>
          </div>
        </div>
        <div style={styles.content}>
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default AdminLayout;