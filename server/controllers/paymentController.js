const crypto = require('crypto');
const Razorpay = require('razorpay');
const Appointment = require('../models/Appointment');

const getRazorpayInstance = () => {
  return new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });
};

const getTotalAmount = (appointment) => {
  return Number(appointment.consultationFee || 0) + Number(appointment.medicineFee || 0);
};

// POST /api/payments/create-order (Patient)
const createOrder = async (req, res) => {
  try {
    const { appointmentId } = req.body;

    if (!appointmentId) {
      return res.status(400).json({ message: 'appointmentId is required' });
    }

    const appointment = await Appointment.findById(appointmentId);
    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    // Ensure the logged-in patient owns this appointment
    const patientId = req.patient.id || req.patient._id;
    if (patientId && appointment.patient.toString() !== patientId.toString()) {
      return res.status(403).json({ message: 'Not authorized to pay for this appointment' });
    }

    // Allow payment only after appointment completion
    const allowedStatuses = ['completed', 'Attended'];
    if (!allowedStatuses.includes(appointment.status)) {
      return res.status(400).json({
        message: 'Payment is available only after your appointment is completed.',
      });
    }

    if (appointment.paymentStatus === 'paid') {
      return res.status(400).json({ message: 'This appointment is already paid' });
    }

    const amountInINR = getTotalAmount(appointment);
    if (amountInINR <= 0) {
      return res.status(400).json({
        message: 'Consultation charges have not been added by the doctor yet.',
      });
    }

    const options = {
      amount: Math.round(amountInINR * 100), // Razorpay expects paise
      currency: 'INR',
      receipt: `appt_${appointment._id.toString().slice(-12)}`,
      notes: {
        appointmentId: appointment._id.toString(),
        service: appointment.service,
      },
    };

    const razorpay = getRazorpayInstance();
    const order = await razorpay.orders.create(options);

    appointment.paymentMode = 'online';
    appointment.razorpayOrderId = order.id;
    await appointment.save();

    res.status(200).json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: process.env.RAZORPAY_KEY_ID,
      appointmentId: appointment._id,
    });
  } catch (error) {
    console.error('Razorpay createOrder error:', error);
    res.status(500).json({ message: 'Failed to create payment order' });
  }
};

// POST /api/payments/verify (Patient)
const verifyPayment = async (req, res) => {
  try {
    const {
      appointmentId,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = req.body;

    if (!appointmentId || !razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ message: 'Missing payment verification details' });
    }

    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    if (expectedSignature !== razorpay_signature) {
      await Appointment.findByIdAndUpdate(appointmentId, { paymentStatus: 'failed' });
      return res.status(400).json({ message: 'Invalid payment signature' });
    }

    const appointment = await Appointment.findById(appointmentId);
    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    appointment.paymentMode = 'online';
    appointment.paymentStatus = 'paid';
    appointment.razorpayOrderId = razorpay_order_id;
    appointment.razorpayPaymentId = razorpay_payment_id;
    appointment.paidAt = new Date();
    await appointment.save();

    res.status(200).json({
      message: 'Payment verified successfully',
      appointment,
    });
  } catch (error) {
    console.error('Razorpay verifyPayment error:', error);
    res.status(500).json({ message: 'Payment verification failed' });
  }
};

// POST /api/payments/mark-failed (Patient)
const markPaymentFailed = async (req, res) => {
  try {
    const { appointmentId } = req.body;
    if (!appointmentId) {
      return res.status(400).json({ message: 'appointmentId is required' });
    }

    await Appointment.findByIdAndUpdate(appointmentId, {
      paymentMode: 'online',
      paymentStatus: 'failed',
    });

    res.status(200).json({ message: 'Payment status updated to failed' });
  } catch (error) {
    console.error('markPaymentFailed error:', error);
    res.status(500).json({ message: 'Failed to update payment status' });
  }
};

// POST /api/payments/pay-at-clinic (Patient)
const selectPayAtClinic = async (req, res) => {
  try {
    const { appointmentId } = req.body;

    if (!appointmentId) {
      return res.status(400).json({ message: 'appointmentId is required' });
    }

    const appointment = await Appointment.findById(appointmentId);
    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    // Ensure the logged-in patient owns this appointment
    const patientId = req.patient.id || req.patient._id;
    if (patientId && appointment.patient.toString() !== patientId.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this appointment' });
    }

    // Allow selecting payment mode only after appointment completion
    const allowedStatuses = ['completed', 'Attended'];
    if (!allowedStatuses.includes(appointment.status)) {
      return res.status(400).json({
        message: 'Payment option is available only after your appointment is completed.',
      });
    }

    if (appointment.paymentStatus === 'paid') {
      return res.status(400).json({ message: 'This appointment is already paid' });
    }

    if (getTotalAmount(appointment) <= 0) {
      return res.status(400).json({
        message: 'Consultation charges have not been added by the doctor yet.',
      });
    }

    appointment.paymentMode = 'clinic';
    appointment.paymentStatus = 'pending';
    await appointment.save();

    res.status(200).json({
      message: 'Pay at Clinic selected successfully',
      appointment,
    });
  } catch (error) {
    console.error('selectPayAtClinic error:', error);
    res.status(500).json({ message: 'Failed to select Pay at Clinic' });
  }
};

// PATCH /api/payments/admin/:id/fee (Doctor/Admin)
const setConsultationFee = async (req, res) => {
  try {
    const { consultationFee, medicineFee = 0, feeNote = '' } = req.body;
    const consultAmt = Number(consultationFee || 0);
    const medAmt = Number(medicineFee || 0);

    if (!Number.isFinite(consultAmt) || consultAmt < 0 || !Number.isFinite(medAmt) || medAmt < 0) {
      return res.status(400).json({ message: 'Fee amounts must be valid non-negative numbers.' });
    }

    if (consultAmt + medAmt <= 0) {
      return res.status(400).json({ message: 'Total bill amount must be greater than ₹0.' });
    }

    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    if (appointment.paymentStatus === 'paid') {
      return res.status(400).json({ message: 'Cannot change charges after payment is completed.' });
    }

    const allowedStatuses = ['completed', 'Attended'];
    if (!allowedStatuses.includes(appointment.status)) {
      return res.status(400).json({
        message: 'Please mark the appointment as Attended/Completed before adding charges.',
      });
    }

    appointment.consultationFee = consultAmt;
    appointment.medicineFee = medAmt;
    appointment.feeNote = feeNote.trim();
    await appointment.save();

    res.status(200).json({
      message: 'Bill updated successfully',
      appointment,
    });
  } catch (error) {
    console.error('setConsultationFee error:', error);
    res.status(500).json({ message: 'Failed to update bill amount' });
  }
};

// PATCH /api/payments/admin/:id/mark-paid (Doctor/Admin)
const markPaidAtClinic = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    if (getTotalAmount(appointment) <= 0) {
      return res.status(400).json({ message: 'Add consultation charges before marking as paid.' });
    }

    appointment.paymentMode = 'clinic';
    appointment.paymentStatus = 'paid';
    appointment.paidAt = new Date();
    await appointment.save();

    res.status(200).json({
      message: 'Marked as paid at clinic',
      appointment,
    });
  } catch (error) {
    console.error('markPaidAtClinic error:', error);
    res.status(500).json({ message: 'Failed to mark payment as paid' });
  }
};

module.exports = {
  createOrder,
  verifyPayment,
  markPaymentFailed,
  selectPayAtClinic,
  setConsultationFee,
  markPaidAtClinic,
};