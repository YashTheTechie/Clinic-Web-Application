import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './AppointmentCalendar.css';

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

  const apptsByDate = appointments.reduce((acc, appt) => {
    const dateKey = appt.date ? appt.date.split('T')[0] : '';
    if (!dateKey) return acc;
    if (!acc[dateKey]) acc[dateKey] = [];
    acc[dateKey].push(appt);
    return acc;
  }, {});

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
    <div className="cal-wrapper fade-in-up">
      <div className="cal-header-row">
        <div>
          <h1 className="cal-title">Appointment Calendar</h1>
          <p className="cal-subtitle">Monthly overview of all scheduled, attended, and cancelled consultations.</p>
        </div>

        <div className="cal-controls">
          <button type="button" className="cal-nav-btn" onClick={handlePrevMonth}>← Prev</button>
          <div className="cal-month-label">
            {currentMonth.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
          </div>
          <button type="button" className="cal-nav-btn" onClick={handleNextMonth}>Next →</button>
          <button type="button" className="cal-nav-btn" onClick={handleToday}>Today</button>
        </div>
      </div>

      {loading ? (
        <div className="cal-empty-box">Loading calendar...</div>
      ) : (
        <div className="cal-layout-grid">
          {/* Left: Monthly Calendar Grid */}
          <div className="cal-card">
            <div className="cal-scroll-wrap">
              <div className="cal-grid-inner">
                <div className="cal-weekdays-row">
                  {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
                    <div key={day} className="cal-weekday">{day}</div>
                  ))}
                </div>

                <div className="cal-days-grid">
                  {calendarDays.map((item) => {
                    const dayAppts = apptsByDate[item.dateStr] || [];
                    const isSelected = item.dateStr === selectedDateStr;
                    const isToday = item.dateStr === todayStr;
                    const cellClasses = [
                      'cal-day-cell',
                      !item.isCurrentMonth && 'outside',
                      isToday && 'today',
                      isSelected && 'selected',
                    ].filter(Boolean).join(' ');

                    return (
                      <div
                        key={item.dateStr}
                        className={cellClasses}
                        onClick={() => setSelectedDateStr(item.dateStr)}
                      >
                        <div className={`cal-day-number ${isToday ? 'today' : ''}`}>
                          {item.date.getDate()}
                        </div>
                        {dayAppts.slice(0, 2).map((a) => (
                          <div
                            key={a._id}
                            className={`cal-appt-pill ${(a.status || 'pending').toLowerCase()}`}
                          >
                            {a.slot} • {a.name}
                          </div>
                        ))}
                        {dayAppts.length > 2 && (
                          <div className="cal-more-tag">+{dayAppts.length - 2} more</div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="cal-legend-row">
              <span className="cal-legend-item"><span className="cal-legend-dot pending" />Pending</span>
              <span className="cal-legend-item"><span className="cal-legend-dot attended" />Attended</span>
              <span className="cal-legend-item"><span className="cal-legend-dot cancelled" />Cancelled</span>
            </div>
          </div>

          {/* Right: Selected Day Agenda */}
          <div className="cal-side-card">
            <div className="cal-side-title">
              {new Date(`${selectedDateStr}T00:00:00`).toLocaleDateString('en-IN', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              })}
            </div>
            <div className="cal-side-sub">
              {selectedAppts.length} {selectedAppts.length === 1 ? 'appointment' : 'appointments'} scheduled
            </div>

            {selectedAppts.length === 0 ? (
              <div className="cal-empty-box">No appointments on this date.</div>
            ) : (
              selectedAppts.map((appt) => (
                <div
                  key={appt._id}
                  className="cal-appt-card"
                  onClick={() => navigate(`/admin/appointments/${appt._id}`)}
                >
                  <div className="cal-appt-top">
                    <span className="cal-slot-badge">{appt.slot}</span>
                    <span className={`cal-status-badge ${(appt.status || 'pending').toLowerCase()}`}>
                      {appt.status}
                    </span>
                  </div>
                  <div className="cal-patient-name">{appt.name}</div>
                  <div className="cal-service-text">{appt.service} • {appt.phone}</div>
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