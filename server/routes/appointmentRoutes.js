const express = require('express');
const router = express.Router();
const {
  bookAppointment,
  getSlotAvailability,
  getAllAppointments,
  getTodayAppointments,
  getAppointmentById,
  savePrescription,
  deletePrescriptionFile,
  markAttended,
  getHistory,
  getMyAppointments,
  getPatientAppointmentById,
  cancelAppointment,
  rescheduleAppointment,
} = require('../controllers/appointmentController');
const auth = require('../middleware/auth');
const adminAuth = require('../middleware/adminAuth');
const uploadPrescription = require('../middleware/upload');

// Public route for live slot availability (used by chatbot & booking page)
router.get('/availability', getSlotAvailability);

// Patient routes
router.post('/book', auth, bookAppointment);
router.get('/my', auth, getMyAppointments);
router.get('/patient/:id', auth, getPatientAppointmentById);
router.patch('/:id/cancel', auth, cancelAppointment);
router.patch('/:id/reschedule', auth, rescheduleAppointment);

// Admin routes
router.get('/all', adminAuth, getAllAppointments);
router.get('/today', adminAuth, getTodayAppointments);
router.get('/history', adminAuth, getHistory);
router.patch('/:id/prescription', adminAuth, uploadPrescription, savePrescription);
router.delete('/:id/prescription/files/:fileId', adminAuth, deletePrescriptionFile);
router.patch('/:id/attend', adminAuth, markAttended);
router.get('/:id', adminAuth, getAppointmentById);

module.exports = router;