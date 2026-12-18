const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema(
  {
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Patient',
      required: true,
    },
    name: {
      type: String,
      required: true,
    },
    phone: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
    },
    age: {
      type: Number,
      required: true,
    },
    gender: {
      type: String,
      required: true,
    },
    service: {
      type: String,
      required: true,
    },
    date: {
      type: String,
      required: true,
    },
    slot: {
      type: String,
      required: true,
    },
    issue: {
      type: String,
      required: true,
    },
    duration: {
      type: String,
      required: true,
    },
    prescription: {
      type: String,
      default: '',
    },
    prescriptionFiles: [
      {
        url: String,
        publicId: String,
        originalName: String,
        mimetype: String,
        size: Number,
      },
    ],
    prescriptionMessages: [
      {
        sender: { type: String, default: 'doctor' },
        text: { type: String, default: '' },
        files: [
          {
            url: String,
            publicId: String,
            originalName: String,
            mimetype: String,
            size: Number,
          },
        ],
        createdAt: { type: Date, default: Date.now },
      },
    ],
    cancelReason: {
      type: String,
      default: '',
    },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'completed', 'cancelled', 'Attended', 'Cancelled'],
      default: 'pending',
    },

    // --- Payment Tracking Fields ---
    consultationFee: {
      type: Number,
      default: 0, // 0 means doctor hasn't added the bill yet
    },
    medicineFee: {
      type: Number,
      default: 0,
    },
    feeNote: {
      type: String,
      default: '',
    },
    paymentMode: {
      type: String,
      enum: ['online', 'clinic'],
      default: 'clinic',
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid', 'failed', 'refunded'],
      default: 'pending',
    },
    razorpayOrderId: {
      type: String,
      default: '',
    },
    razorpayPaymentId: {
      type: String,
      default: '',
    },
    paidAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Appointment', appointmentSchema);