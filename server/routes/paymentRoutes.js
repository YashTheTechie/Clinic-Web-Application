const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const adminAuth = require('../middleware/adminAuth');
const {
  createOrder,
  verifyPayment,
  markPaymentFailed,
  selectPayAtClinic,
  setConsultationFee,
  markPaidAtClinic,
} = require('../controllers/paymentController');

// Patient routes
router.post('/create-order', auth, createOrder);
router.post('/verify', auth, verifyPayment);
router.post('/mark-failed', auth, markPaymentFailed);
router.post('/pay-at-clinic', auth, selectPayAtClinic);

// Doctor / Admin routes
router.patch('/admin/:id/fee', adminAuth, setConsultationFee);
router.patch('/admin/:id/mark-paid', adminAuth, markPaidAtClinic);

module.exports = router;