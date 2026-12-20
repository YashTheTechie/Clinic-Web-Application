const mongoose = require('mongoose');

const patientSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
    },
    age: {
      type: Number,
      required: true,
    },
    gender: {
      type: String,
      enum: ['male', 'female', 'other'],
      required: true,
    },
    password: {
      type: String,
      required: true,
    },

    // --- Email Verification, 2FA & Password Reset Fields ---
    isVerified: {
      type: Boolean,
      default: false,
    },
    otpCode: {
      type: String,
      default: null, // stored hashed
    },
    otpExpires: {
      type: Date,
      default: null,
    },
    otpPurpose: {
      type: String,
      enum: ['register', 'login', 'reset', null],
      default: null,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Patient', patientSchema);