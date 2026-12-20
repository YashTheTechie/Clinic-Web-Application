const crypto = require('crypto');
const Patient = require('../models/Patient');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const sendEmail = require('../utils/sendEmail');

const OTP_EXPIRY_MINUTES = 10;

const generateOtp = () => crypto.randomInt(100000, 999999).toString();

const hashOtp = (otp) => crypto.createHash('sha256').update(otp).digest('hex');

const signToken = (patient) =>
  jwt.sign({ id: patient._id, email: patient.email }, process.env.JWT_SECRET, {
    expiresIn: '7d',
  });

const formatPatient = (patient) => ({
  id: patient._id,
  fullName: patient.fullName,
  email: patient.email,
  phone: patient.phone,
  age: patient.age,
  gender: patient.gender,
  isVerified: patient.isVerified,
});

const sendOtpEmail = async ({ to, name, otp, purpose }) => {
  const copyMap = {
    register: {
      subject: 'Verify your HomeoEase Clinic account',
      heading: 'Welcome to HomeoEase Clinic',
      intro: 'Use the OTP below to verify your email address and complete registration.',
    },
    login: {
      subject: 'Your HomeoEase Clinic Login OTP',
      heading: 'Two-Factor Verification',
      intro: 'Use the OTP below to complete your sign-in to HomeoEase Clinic.',
    },
    reset: {
      subject: 'Reset your HomeoEase Clinic password',
      heading: 'Password Reset Request',
      intro: 'Use the OTP below to reset your account password. If you did not request this, you can safely ignore this email.',
    },
  };

  const copy = copyMap[purpose];

  await sendEmail({
    to,
    subject: copy.subject,
    text: `${copy.intro} Your OTP is ${otp}. It expires in ${OTP_EXPIRY_MINUTES} minutes.`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; border: 1px solid #e5e7eb; border-radius: 12px;">
        <h2 style="color: #1a6b4a; margin: 0 0 12px;">${copy.heading}</h2>
        <p style="color: #374151; font-size: 14px; line-height: 1.6;">Hi ${name || 'there'},</p>
        <p style="color: #374151; font-size: 14px; line-height: 1.6;">${copy.intro}</p>
        <div style="margin: 24px 0; padding: 16px; background: #f0faf5; border: 1px dashed #1a6b4a; border-radius: 10px; text-align: center;">
          <span style="font-size: 32px; font-weight: 800; letter-spacing: 8px; color: #1a6b4a;">${otp}</span>
        </div>
        <p style="color: #6b7280; font-size: 12px;">This code expires in ${OTP_EXPIRY_MINUTES} minutes. Do not share it with anyone.</p>
      </div>
    `,
  });
};

const assignAndSendOtp = async (patient, purpose) => {
  const otp = generateOtp();
  patient.otpCode = hashOtp(otp);
  patient.otpExpires = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);
  patient.otpPurpose = purpose;
  await patient.save();

  await sendOtpEmail({
    to: patient.email,
    name: patient.fullName,
    otp,
    purpose,
  });
};

// POST /api/auth/register — Step 1: create/update unverified account & send OTP
const registerPatient = async (req, res) => {
  try {
    const { fullName, email, phone, age, gender, password } = req.body;
    const normalizedEmail = email?.trim().toLowerCase();

    if (!fullName || !normalizedEmail || !phone || !age || !gender || !password) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    let patient = await Patient.findOne({ email: normalizedEmail });

    if (patient && patient.isVerified) {
      return res.status(400).json({ message: 'Patient already exists with this email' });
    }

    if (patient && !patient.isVerified) {
      // Allow re-registration if previous attempt was never verified
      patient.fullName = fullName.trim();
      patient.phone = phone.trim();
      patient.age = age;
      patient.gender = gender;
      patient.password = hashedPassword;
    } else {
      patient = new Patient({
        fullName: fullName.trim(),
        email: normalizedEmail,
        phone: phone.trim(),
        age,
        gender,
        password: hashedPassword,
        isVerified: false,
      });
    }

    await assignAndSendOtp(patient, 'register');

    res.status(200).json({
      message: 'OTP sent to your email. Please verify to complete registration.',
      requiresOtp: true,
      email: patient.email,
    });
  } catch (error) {
    console.error('registerPatient error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// POST /api/auth/verify-register-otp — Step 2: verify email & issue JWT
const verifyRegisterOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;
    const normalizedEmail = email?.trim().toLowerCase();

    if (!normalizedEmail || !otp) {
      return res.status(400).json({ message: 'Email and OTP are required' });
    }

    const patient = await Patient.findOne({ email: normalizedEmail });
    if (!patient) {
      return res.status(404).json({ message: 'Account not found' });
    }

    if (patient.isVerified) {
      return res.status(400).json({ message: 'Account is already verified. Please log in.' });
    }

    if (
      patient.otpPurpose !== 'register' ||
      !patient.otpCode ||
      !patient.otpExpires ||
      patient.otpExpires < new Date()
    ) {
      return res.status(400).json({ message: 'OTP expired or invalid. Please request a new one.' });
    }

    if (patient.otpCode !== hashOtp(otp.toString().trim())) {
      return res.status(400).json({ message: 'Invalid OTP' });
    }

    patient.isVerified = true;
    patient.otpCode = null;
    patient.otpExpires = null;
    patient.otpPurpose = null;
    await patient.save();

    const token = signToken(patient);

    res.status(201).json({
      message: 'Email verified and registration successful',
      token,
      patient: formatPatient(patient),
    });
  } catch (error) {
    console.error('verifyRegisterOtp error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// POST /api/auth/login — Step 1: check password & send 2FA OTP
const loginPatient = async (req, res) => {
  try {
    const { email, password } = req.body;
    const normalizedEmail = email?.trim().toLowerCase();

    if (!normalizedEmail || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const patient = await Patient.findOne({ email: normalizedEmail });
    if (!patient) {
      return res.status(400).json({ message: 'Invalid email or password' });
    }

    const isMatch = await bcrypt.compare(password, patient.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid email or password' });
    }

    if (!patient.isVerified) {
      await assignAndSendOtp(patient, 'register');
      return res.status(403).json({
        message: 'Email not verified yet. We sent a new verification OTP to your email.',
        requiresVerification: true,
        email: patient.email,
      });
    }

    await assignAndSendOtp(patient, 'login');

    res.status(200).json({
      message: 'OTP sent to your email for 2-factor verification.',
      requiresOtp: true,
      email: patient.email,
    });
  } catch (error) {
    console.error('loginPatient error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// POST /api/auth/verify-login-otp — Step 2: verify 2FA OTP & issue JWT
const verifyLoginOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;
    const normalizedEmail = email?.trim().toLowerCase();

    if (!normalizedEmail || !otp) {
      return res.status(400).json({ message: 'Email and OTP are required' });
    }

    const patient = await Patient.findOne({ email: normalizedEmail });
    if (!patient) {
      return res.status(400).json({ message: 'Invalid email or OTP' });
    }

    if (
      patient.otpPurpose !== 'login' ||
      !patient.otpCode ||
      !patient.otpExpires ||
      patient.otpExpires < new Date()
    ) {
      return res.status(400).json({ message: 'OTP expired or invalid. Please log in again.' });
    }

    if (patient.otpCode !== hashOtp(otp.toString().trim())) {
      return res.status(400).json({ message: 'Invalid OTP' });
    }

    patient.otpCode = null;
    patient.otpExpires = null;
    patient.otpPurpose = null;
    await patient.save();

    const token = signToken(patient);

    res.status(200).json({
      message: 'Login successful',
      token,
      patient: formatPatient(patient),
    });
  } catch (error) {
    console.error('verifyLoginOtp error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// POST /api/auth/resend-otp
const resendOtp = async (req, res) => {
  try {
    const { email, purpose } = req.body;
    const normalizedEmail = email?.trim().toLowerCase();

    if (!normalizedEmail || !['register', 'login', 'reset'].includes(purpose)) {
      return res.status(400).json({ message: 'Valid email and purpose are required' });
    }

    const patient = await Patient.findOne({ email: normalizedEmail });
    if (!patient) {
      return res.status(200).json({ message: 'If that email is registered, a new OTP has been sent.' });
    }

    if (purpose === 'register' && patient.isVerified) {
      return res.status(400).json({ message: 'Account is already verified.' });
    }

    await assignAndSendOtp(patient, purpose);

    res.status(200).json({ message: 'A new OTP has been sent to your email.' });
  } catch (error) {
    console.error('resendOtp error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// POST /api/auth/forgot-password — Step 1: send reset OTP
const forgotPassword = async (req, res) => {
  try {
    const normalizedEmail = req.body.email?.trim().toLowerCase();
    if (!normalizedEmail) {
      return res.status(400).json({ message: 'Email is required' });
    }

    const patient = await Patient.findOne({ email: normalizedEmail });
    if (patient) {
      await assignAndSendOtp(patient, 'reset');
    }

    // Generic response prevents attackers from checking which emails exist
    res.status(200).json({
      message: 'If that email is registered, a password reset OTP has been sent.',
    });
  } catch (error) {
    console.error('forgotPassword error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// POST /api/auth/reset-password — Step 2: verify OTP & set new password
const resetPassword = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;
    const normalizedEmail = email?.trim().toLowerCase();

    if (!normalizedEmail || !otp || !newPassword) {
      return res.status(400).json({ message: 'Email, OTP, and new password are required' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ message: 'New password must be at least 6 characters' });
    }

    const patient = await Patient.findOne({ email: normalizedEmail });
    if (!patient) {
      return res.status(400).json({ message: 'Invalid email or OTP' });
    }

    if (
      patient.otpPurpose !== 'reset' ||
      !patient.otpCode ||
      !patient.otpExpires ||
      patient.otpExpires < new Date()
    ) {
      return res.status(400).json({ message: 'OTP expired or invalid. Please request a new one.' });
    }

    if (patient.otpCode !== hashOtp(otp.toString().trim())) {
      return res.status(400).json({ message: 'Invalid OTP' });
    }

    const salt = await bcrypt.genSalt(10);
    patient.password = await bcrypt.hash(newPassword, salt);
    patient.otpCode = null;
    patient.otpExpires = null;
    patient.otpPurpose = null;
    await patient.save();

    res.status(200).json({ message: 'Password reset successful. You can now log in.' });
  } catch (error) {
    console.error('resetPassword error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// GET /api/auth/profile
const getPatientProfile = async (req, res) => {
  try {
    const patient = await Patient.findById(req.patient.id).select(
      '-password -otpCode -otpExpires -otpPurpose'
    );
    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }
    res.status(200).json(patient);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  registerPatient,
  verifyRegisterOtp,
  loginPatient,
  verifyLoginOtp,
  resendOtp,
  forgotPassword,
  resetPassword,
  getPatientProfile,
};