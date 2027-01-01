import React, { useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';
import './AdminLayout.css';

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
    case 'menu':
      return <svg {...props}><line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="18" x2="21" y2="18" /></svg>;
    case 'close':
      return <svg {...props}><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>;
    case 'sun':
      return <svg {...props}><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" /></svg>;
    case 'moon':
      return <svg {...props}><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" /></svg>;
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
  const { isDark, toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    navigate('/admin/login');
  };

  const currentTitle = location.pathname.startsWith('/admin/appointments/')
    ? 'Appointment Details'
    : pageTitles[location.pathname] || 'Admin Panel';

  const isNavActive = (path) =>
    path === '/admin'
      ? location.pathname === '/admin'
      : location.pathname.startsWith(path);

  const today = new Date().toLocaleDateString('en-IN', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  });

  return (
    <div className="adm-wrapper">
      <div
        className={`adm-backdrop ${mobileOpen ? 'open' : ''}`}
        onClick={() => setMobileOpen(false)}
      />

      <aside className={`adm-sidebar ${mobileOpen ? 'open' : ''}`}>
        <div className="adm-sidebar-top">
          <div className="adm-sidebar-header">
            <div className="adm-sidebar-logo">
              <div className="adm-logo-circle">H</div>
              <div>
                <div className="adm-logo-name">HomeoEase</div>
                <div className="adm-logo-sub">Admin Panel</div>
              </div>
            </div>
            <button
              type="button"
              className="adm-sidebar-close"
              onClick={() => setMobileOpen(false)}
              aria-label="Close sidebar"
            >
              <SidebarIcon name="close" />
            </button>
          </div>
          <div className="adm-doctor-badge">
            <div className="adm-doctor-name">Dr. Priyanka Singh</div>
            <div className="adm-doctor-role">BHMS, MD - Homeopathy</div>
          </div>
        </div>

        <nav className="adm-sidebar-nav">
          <span className="adm-nav-label">Main Menu</span>
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`adm-nav-link ${isNavActive(item.path) ? 'active' : ''}`}
              onClick={() => setMobileOpen(false)}
            >
              <span className="adm-nav-icon"><SidebarIcon name={item.icon} /></span>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="adm-sidebar-bottom">
          <button type="button" className="adm-logout-btn" onClick={handleLogout}>
            <span className="adm-nav-icon"><SidebarIcon name="logout" /></span>
            Logout
          </button>
        </div>
      </aside>

      <div className="adm-main">
        <header className="adm-topbar">
          <div className="adm-topbar-left">
            <button
              type="button"
              className="adm-menu-toggle"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
            >
              <SidebarIcon name="menu" />
            </button>
            <div className="adm-topbar-title">{currentTitle}</div>
          </div>

          <div className="adm-topbar-right">
            <span className="adm-topbar-date">{today}</span>
            <button
              type="button"
              className="adm-theme-btn"
              onClick={toggleTheme}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              title={isDark ? 'Light mode' : 'Dark mode'}
            >
              <SidebarIcon name={isDark ? 'sun' : 'moon'} />
            </button>
            <div className="adm-topbar-avatar" title="Dr. Priyanka Singh">P</div>
          </div>
        </header>

        <main className="adm-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;