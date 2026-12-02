import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const styles = {
  wrapper: { fontFamily: 'Plus Jakarta Sans, sans-serif' },
  headerRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', marginBottom: '24px' },
  title: { fontSize: '24px', fontWeight: '800', color: '#1a1a1a', marginBottom: '4px' },
  subtitle: { fontSize: '14px', color: '#666' },
  controls: { display: 'flex', alignItems: 'center', gap: '10px', background: 'white', padding: '8px 14px', borderRadius: '12px', boxShadow: '0 2px 10px rgba(0,0,0,0.05)' },
  navBtn: { padding: '8px 14px', background: '#f0faf5', color: '#1a6b4a', border: '1px solid #d4eddf', borderRadius: '8px', fontSize: '13px', fontWeight: '700', cursor: 'pointer', fontFamily: 'inherit' },
  monthLabel: { fontSize: '16px', fontWeight: '800', color: '#1a1a1a', minWidth: '160px', textAlign: 'center' },
  layoutGrid: { display: 'grid', gridTemplateColumns: '1.8fr 1fr', gap: '24px', alignItems: 'flex-start' },
  calendarCard: { background: 'white', borderRadius: '16px', padding: '24px', boxShadow: '0 2px 12px rgba(0,0,0,0.05)' },
  weekdaysRow: { display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '8px', marginBottom: '10px', textAlign: 'center' },
  weekday: { fontSize: '12px', fontWeight: '700', color: '#888', textTransform: 'uppercase', letterSpacing: '0.05em', padding: '6px 0' },
  daysGrid: { display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '8px' },
  dayCell: (isCurrentMonth, isSelected, isToday) => ({
    minHeight: '92px',
    padding: '8px',
    borderRadius: '12px',
    border: isSelected ? '2px solid #1a6b4a' : isToday ? '1.5px solid #10b981' : '1px solid #f0f0f0',
    background: isSelected ? '#f0faf5' : isCurrentMonth ? 'white' : '#fafafa',
    opacity: isCurrentMonth ? 1 : 0.45,
    cursor: 'pointer',
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
    transition: 'all 0.15s ease',
  }),
  dayNumber: (isToday) => ({
    fontSize: '13px',
    fontWeight: '700',
    color: isToday ? 'white' : '#1a1a1a',
    background: isToday ? '#1a6b4a' : 'transparent',
    width: '24px',
    height: '24px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: '2px',
  }),
  apptPill: (status) => {
    const s = status?.toLowerCase();
    const map = {
      attended: { bg: '#d1fae5', color: '#065f46' },
      cancelled: { bg: '#fee2e2', color: '#991b1b' },
      pending: { bg: '#fef3c7', color: '#92400e' },
      confirmed: { bg: '#dbeafe', color: '#1e40af' },
    };
    const c = map[s] || map.pending;
    return {
      fontSize: '11px',
      fontWeight: '600',
      padding: '2px 6px',
      borderRadius: '6px',
      background: c.bg,
      color: c.color,
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
    };
  },
  moreTag: { fontSize: '11px', fontWeight: '700', color: '#1a6b4a', paddingLeft: '4px' },
  sideCard: { background: 'white', borderRadius: '16px', padding: '24px', boxShadow: '0 2px 12px rgba(0,0,0,0.05)' },
  sideTitle: { fontSize: '17px', fontWeight: '800', color: '#1a1a1a', marginBottom: '4px' },
  sideSub: { fontSize: '13px', color: '#888', marginBottom: '18px', paddingBottom: '12px', borderBottom: '1px solid #f0f0f0' },
  apptCard: { border: '1px solid #eef2f0', borderRadius: '12px', padding: '14px', marginBottom: '12px', background: '#fcfdfd', cursor: 'pointer' },
  apptTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' },
  slotBadge: { fontSize: '12px', fontWeight: '700', color: '#1a6b4a', background: '#f0faf5', padding: '4px 10px', borderRadius: '99px' },
  statusBadge: (status) => {
    const s = status?.toLowerCase();
    const map = {
      attended: { bg: '#d1fae5', color: '#065f46' },
      cancelled: { bg: '#fee2e2', color: '#991b1b' },
      pending: { bg: '#fef3c7', color: '#92400e' },
    };
    const c = map[s] || map.pending;
    return { fontSize: '11px', fontWeight: '700', padding: '3px 10px', borderRadius: '99px', background: c.bg, color: c.color };
  },
  patientName: { fontSize: '15px', fontWeight: '700', color: '#1a1a1a', marginBottom: '2px' },
  serviceText: { fontSize: '13px', color: '#666' },
  emptyBox: { textAlign: 'center', padding: '40px 16px', color: '#999', fontSize: '14px' },
  legendRow: { display: 'flex', gap: '14px', flexWrap: 'wrap', marginTop: '16px', paddingTop: '14px', borderTop: '1px solid #f0f0f0', fontSize: '12px', color: '#666' },
  legendDot: (bg) => ({ display: 'inline-block', width: '10px', height: '10px', borderRadius: '50%', background: bg, marginRight: '6px' }),
};

const AppointmentCalendar = () => {
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  const today = new Date();
  const [currentMonth, setCurrentMonth] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [selectedDateStr, setSelectedDateStr] = useState(today.toLocaleDateString('en-CA'));

  const adminToken = localStorage.getItem('adminToken');

  useEffect(() => {
    const fetchAllAppointments = async () => {
      try {
        const res = await fetch(`${process.env.REACT_APP_API_URL}/api/appointments/all`, {
          headers: { Authorization: `Bearer ${adminToken}` },
        });
        const data = await res.json();
        setAppointments(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error('Failed to load appointments for calendar:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAllAppointments();
  }, [adminToken]);

  // Group appointments by YYYY-MM-DD
  const apptsByDate = appointments.reduce((acc, appt) => {
    const dateKey = appt.date ? appt.date.split('T')[0] : '';
    if (!dateKey) return acc;
    if (!acc[dateKey]) acc[dateKey] = [];
    acc[dateKey].push(appt);
    return acc;
  }, {});

  // Build 42-day calendar grid (Sunday to Saturday)
  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();
  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrevMonth = new Date(year, month, 0).getDate();

  const calendarDays = [];
  for (let i = firstDayOfMonth - 1; i >= 0; i--) {
    const d = new Date(year, month - 1, daysInPrevMonth - i);
    calendarDays.push({ date: d, dateStr: d.toLocaleDateString('en-CA'), isCurrentMonth: false });
  }
  for (let day = 1; day <= daysInMonth; day++) {
    const d = new Date(year, month, day);
    calendarDays.push({ date: d, dateStr: d.toLocaleDateString('en-CA'), isCurrentMonth: true });
  }
  while (calendarDays.length < 42) {
    const nextDay = calendarDays.length - (firstDayOfMonth + daysInMonth) + 1;
    const d = new Date(year, month + 1, nextDay);
    calendarDays.push({ date: d, dateStr: d.toLocaleDateString('en-CA'), isCurrentMonth: false });
  }

  const todayStr = today.toLocaleDateString('en-CA');
  const selectedAppts = (apptsByDate[selectedDateStr] || []).sort((a, b) =>
    (a.slot || '').localeCompare(b.slot || '')
  );

  const handlePrevMonth = () => setCurrentMonth(new Date(year, month - 1, 1));
  const handleNextMonth = () => setCurrentMonth(new Date(year, month + 1, 1));
  const handleToday = () => {
    const now = new Date();
    setCurrentMonth(new Date(now.getFullYear(), now.getMonth(), 1));
    setSelectedDateStr(now.toLocaleDateString('en-CA'));
  };

  return (
    <div style={styles.wrapper}>
      <div style={styles.headerRow}>
        <div>
          <h1 style={styles.title}>Appointment Calendar</h1>
          <p style={styles.subtitle}>Monthly overview of all scheduled, attended, and cancelled consultations.</p>
        </div>

        <div style={styles.controls}>
          <button style={styles.navBtn} onClick={handlePrevMonth}>← Prev</button>
          <div style={styles.monthLabel}>
            {currentMonth.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
          </div>
          <button style={styles.navBtn} onClick={handleNextMonth}>Next →</button>
          <button style={styles.navBtn} onClick={handleToday}>Today</button>
        </div>
      </div>

      {loading ? (
        <div style={styles.emptyBox}>Loading calendar...</div>
      ) : (
        <div style={styles.layoutGrid}>
          {/* Left: Monthly Calendar Grid */}
          <div style={styles.calendarCard}>
            <div style={styles.weekdaysRow}>
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
                <div key={day} style={styles.weekday}>{day}</div>
              ))}
            </div>

            <div style={styles.daysGrid}>
              {calendarDays.map((item) => {
                const dayAppts = apptsByDate[item.dateStr] || [];
                const isSelected = item.dateStr === selectedDateStr;
                const isToday = item.dateStr === todayStr;

                return (
                  <div
                    key={item.dateStr}
                    style={styles.dayCell(item.isCurrentMonth, isSelected, isToday)}
                    onClick={() => setSelectedDateStr(item.dateStr)}
                  >
                    <div style={styles.dayNumber(isToday)}>{item.date.getDate()}</div>
                    {dayAppts.slice(0, 2).map((a) => (
                      <div key={a._id} style={styles.apptPill(a.status)}>
                        {a.slot} • {a.name}
                      </div>
                    ))}
                    {dayAppts.length > 2 && (
                      <div style={styles.moreTag}>+{dayAppts.length - 2} more</div>
                    )}
                  </div>
                );
              })}
            </div>

            <div style={styles.legendRow}>
              <span><span style={styles.legendDot('#f59e0b')} />Pending</span>
              <span><span style={styles.legendDot('#10b981')} />Attended</span>
              <span><span style={styles.legendDot('#ef4444')} />Cancelled</span>
            </div>
          </div>

          {/* Right: Selected Day Agenda */}
          <div style={styles.sideCard}>
            <div style={styles.sideTitle}>
              {new Date(selectedDateStr + 'T00:00:00').toLocaleDateString('en-IN', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              })}
            </div>
            <div style={styles.sideSub}>
              {selectedAppts.length} {selectedAppts.length === 1 ? 'appointment' : 'appointments'} scheduled
            </div>

            {selectedAppts.length === 0 ? (
              <div style={styles.emptyBox}>No appointments on this date.</div>
            ) : (
              selectedAppts.map((appt) => (
                <div
                  key={appt._id}
                  style={styles.apptCard}
                  onClick={() => navigate(`/admin/appointments/${appt._id}`)}
                >
                  <div style={styles.apptTop}>
                    <span style={styles.slotBadge}>{appt.slot}</span>
                    <span style={styles.statusBadge(appt.status)}>{appt.status}</span>
                  </div>
                  <div style={styles.patientName}>{appt.name}</div>
                  <div style={styles.serviceText}>{appt.service} • {appt.phone}</div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default AppointmentCalendar;