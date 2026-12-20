const express = require('express');
const router = express.Router();
const {
  registerPatient,
  verifyRegisterOtp,
  loginPatient,
  verifyLoginOtp,
  resendOtp,
  forgotPassword,
  resetPassword,
  getPatientProfile,
} = require('../controllers/authController');
const auth = require('../middleware/auth');

// Public routes
router.post('/register', registerPatient);
router.post('/verify-register-otp', verifyRegisterOtp);
router.post('/login', loginPatient);
router.post('/verify-login-otp', verifyLoginOtp);
router.post('/resend-otp', resendOtp);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);

// Protected routes
router.get('/profile', auth, getPatientProfile);

module.exports = router;