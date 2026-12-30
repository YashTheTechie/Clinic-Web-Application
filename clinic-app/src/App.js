import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import './App.css';

// Patient Pages
import Home from './pages/patient/Home';
import AllServices from './pages/patient/AllServices';
import BookAppointment from './pages/patient/BookAppointment';
import Reviews from './pages/patient/Reviews';
import AboutUs from './pages/patient/AboutUs';
import Contact from './pages/patient/Contact';
import MyAppointments from './pages/patient/MyAppointments';
import PatientAppointmentDetail from './pages/patient/PatientAppointmentDetail';
import MediVault from './pages/patient/MediVault';

// Auth Pages
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import ForgotPassword from './pages/auth/ForgotPassword';

// Admin Pages
import Patients from './pages/admin/Patients';
import AdminLogin from './pages/admin/AdminLogin';
import AdminLayout from './pages/admin/AdminLayout';
import Dashboard from './pages/admin/Dashboard';
import Contacts from './pages/admin/Contacts';
import Appointments from './pages/admin/Appointments';
import AppointmentDetail from './pages/admin/AppointmentDetail';
import AppointmentCalendar from './pages/admin/AppointmentCalendar';
import History from './pages/admin/History';

// Route Guards & Shared Widgets
import ProtectedRoute from './components/ProtectedRoute';
import AdminRoute from './components/AdminRoute';
import ClinicChatbot from './components/ClinicChatbot';

const AppRoutes = () => {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');

  return (
    <>
      <div key={location.pathname} className="page-transition">
        <Routes location={location}>
          {/* Patient Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/services" element={<AllServices />} />
          <Route path="/reviews" element={<Reviews />} />
          <Route path="/about" element={<AboutUs />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/my-appointments" element={<MyAppointments />} />
          <Route path="/my-appointments/:id" element={<PatientAppointmentDetail />} />

          {/* Protected Patient Routes */}
          <Route element={<ProtectedRoute />}>
            <Route path="/book-appointment" element={<BookAppointment />} />
            <Route path="/medivault" element={<MediVault />} />
          </Route>

          {/* Auth Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />

          {/* Admin Auth */}
          <Route path="/admin/login" element={<AdminLogin />} />

          {/* Protected Admin Routes */}
          <Route element={<AdminRoute />}>
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<Dashboard />} />
              <Route path="appointments" element={<Appointments />} />
              <Route path="appointments/:id" element={<AppointmentDetail />} />
              <Route path="calendar" element={<AppointmentCalendar />} />
              <Route path="history" element={<History />} />
              <Route path="contacts" element={<Contacts />} />
              <Route path="patients" element={<Patients />} />
            </Route>
          </Route>
        </Routes>
      </div>

      {!isAdminRoute && <ClinicChatbot />}
    </>
  );
};

function App() {
  return (
    <ThemeProvider>
      <Router>
        <AppRoutes />
      </Router>
    </ThemeProvider>
  );
}

export default App;