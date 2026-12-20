// controllers/appointmentController.js
const Appointment = require('../models/Appointment');
const cloudinary = require('../config/cloudinary');
const sendEmail = require('../utils/sendEmail');

const uploadToCloudinary = (buffer) =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: 'homeoease/prescriptions', resource_type: 'auto' },
      (err, result) => (err ? reject(err) : resolve(result))
    );
    stream.end(buffer);
  });

// Helper: Format appointment date nicely for emails
const formatEmailDate = (dateStr) => {
  if (!dateStr) return 'N/A';
  const parsed = new Date(`${dateStr.split('T')[0]}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
};

// 1. Book Appointment (Patient)
const bookAppointment = async (req, res) => {
  try {
    const { name, phone, email, age, gender, service, date, slot, issue, duration } = req.body;

    // Check slot limit - max 3 appointments per slot per date
    const slotCount = await Appointment.countDocuments({
      date,
      slot,
      status: { $ne: 'Cancelled' },
    });
    if (slotCount >= 3) {
      return res.status(400).json({
        message: `This time slot is fully booked for ${date}. Please select another time slot.`,
      });
    }

    const appointment = await Appointment.create({
      patient: req.patient.id,
      name,
      phone,
      email,
      age,
      gender,
      service,
      date,
      slot,
      issue,
      duration,
    });

    // Send instant booking confirmation email (non-blocking for booking success)
    const recipientEmail = appointment.email || req.patient?.email;
    console.log('Booking email check -> recipientEmail:', recipientEmail);

    if (recipientEmail) {
      try {
        const formattedDate = formatEmailDate(appointment.date);
        const apptRef = appointment._id.toString().slice(-8).toUpperCase();

        await sendEmail({
          to: recipientEmail,
          subject: `Appointment Confirmed – HomeoEase Clinic (${formattedDate} at ${appointment.slot})`,
          text: `Hi ${appointment.name}, your appointment at HomeoEase Clinic is confirmed.\n\nAppointment ID: ${apptRef}\nService: ${appointment.service}\nDate: ${formattedDate}\nTime Slot: ${appointment.slot}\nDoctor: Dr. Priyanka Singh\nLocation: Chembur Camp, Mumbai - 400074\n\nIf you need to reschedule or cancel, please visit your My Appointments dashboard.`,
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; padding: 24px; border: 1px solid #e5e7eb; border-radius: 12px; color: #1a1a1a;">
              <h2 style="color: #1a6b4a; margin: 0 0 8px;">Appointment Confirmed</h2>
              <p style="font-size: 14px; color: #4b5563; margin: 0 0 20px;">
                Hi <strong>${appointment.name}</strong>, your appointment with <strong>Dr. Priyanka Singh</strong> at HomeoEase Clinic has been successfully booked.
              </p>

              <div style="background: #f0faf5; border: 1px solid #d4eddf; border-radius: 10px; padding: 16px; margin-bottom: 20px;">
                <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
                  <tr>
                    <td style="padding: 6px 0; color: #6b7280; width: 140px;">Appointment ID</td>
                    <td style="padding: 6px 0; font-weight: 700;">${apptRef}</td>
                  </tr>
                  <tr>
                    <td style="padding: 6px 0; color: #6b7280;">Service</td>
                    <td style="padding: 6px 0; font-weight: 700;">${appointment.service}</td>
                  </tr>
                  <tr>
                    <td style="padding: 6px 0; color: #6b7280;">Date</td>
                    <td style="padding: 6px 0; font-weight: 700;">${formattedDate}</td>
                  </tr>
                  <tr>
                    <td style="padding: 6px 0; color: #6b7280;">Time Slot</td>
                    <td style="padding: 6px 0; font-weight: 700;">${appointment.slot}</td>
                  </tr>
                  <tr>
                    <td style="padding: 6px 0; color: #6b7280;">Location</td>
                    <td style="padding: 6px 0;">Chembur Camp, Mumbai - 400074</td>
                  </tr>
                </table>
              </div>

              <p style="font-size: 13px; color: #4b5563; line-height: 1.6; margin: 0 0 12px;">
                Need to reschedule or cancel? Log in to your HomeoEase Clinic account and visit <strong>My Appointments</strong>.
              </p>
              <p style="font-size: 12px; color: #9ca3af; margin: 16px 0 0; border-top: 1px solid #f0f0f0; padding-top: 12px;">
                Please arrive 10 minutes before your scheduled slot. — HomeoEase Clinic
              </p>
            </div>
          `,
        });
        console.log('Booking confirmation email sent to:', recipientEmail);
      } catch (emailErr) {
        console.error('Booking confirmation email failed:', emailErr.message);
      }
    } else {
      console.warn('No email found for appointment:', appointment._id);
    }

    res.status(201).json({
      message: 'Appointment booked successfully',
      appointment,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// 1b. Get Live Slot Availability for a Given Date (Public - Chatbot & Booking)
const getSlotAvailability = async (req, res) => {
  try {
    const { date } = req.query;
    if (!date) {
      return res.status(400).json({ message: 'Date query (YYYY-MM-DD) is required' });
    }

    const parsedDate = new Date(`${date}T00:00:00Z`);
    if (Number.isNaN(parsedDate.getTime())) {
      return res.status(400).json({ message: 'Invalid date format' });
    }

    // Clinic closed on Sundays (0 = Sunday)
    if (parsedDate.getUTCDay() === 0) {
      return res.status(200).json({
        date,
        isClosed: true,
        reason: 'The clinic is closed on Sundays.',
        slots: [],
      });
    }

    const allSlots = [
      '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM',
      '12:00 PM', '12:30 PM', '1:00 PM', '1:30 PM',
      '6:30 PM', '7:00 PM', '7:30 PM', '8:00 PM', '8:30 PM',
    ];

    const activeAppointments = await Appointment.find({
      date,
      status: { $ne: 'Cancelled' },
    });

    const MAX_PER_SLOT = 3;
    const slots = allSlots.map((slot) => {
      const booked = activeAppointments.filter((a) => a.slot === slot).length;
      const available = Math.max(0, MAX_PER_SLOT - booked);
      return {
        slot,
        booked,
        available,
        isFull: available === 0,
      };
    });

    res.status(200).json({
      date,
      isClosed: false,
      slots,
    });
  } catch (error) {
    console.error('Error in getSlotAvailability:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// 2. Get All Appointments (Admin)
const getAllAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find()
      .populate('patient', 'fullName email phone')
      .sort({ createdAt: -1 });
    
    res.status(200).json(appointments);
  } catch (error) {
    console.error("Error in getAllAppointments:", error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// 3. Get Today Appointments (Admin)
const getTodayAppointments = async (req, res) => {
  try {
    const todayStr = new Date().toLocaleDateString('en-CA');
    
    const appointments = await Appointment.find({ date: todayStr })
      .populate('patient', 'fullName email phone')
      .sort({ slot: 1 });
      
    res.status(200).json(appointments);
  } catch (error) {
    console.error("Error in getTodayAppointments:", error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// 4. Get Single Appointment Details (Admin)
const getAppointmentById = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate('patient', 'fullName email phone');
      
    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }
    res.status(200).json(appointment);
  } catch (error) {
    console.error("Error in getAppointmentById:", error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// 5. Send Prescription Message (Admin)
const savePrescription = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    const text = typeof req.body.prescription === 'string' ? req.body.prescription.trim() : '';
    const incoming = req.files || [];

    if (!text && incoming.length === 0) {
      return res.status(400).json({ message: 'Please enter a message or attach a file' });
    }

    const uploadedFiles = [];
    for (const f of incoming) {
      const result = await uploadToCloudinary(f.buffer);
      uploadedFiles.push({
        url: result.secure_url,
        publicId: result.public_id,
        originalName: f.originalname,
        mimetype: f.mimetype,
        size: f.size,
      });
    }

    appointment.prescriptionMessages.push({
      sender: 'doctor',
      text,
      files: uploadedFiles,
      createdAt: new Date(),
    });

    await appointment.save();
    res.status(200).json({ message: 'Prescription sent successfully', appointment });
  } catch (error) {
    console.error("Error in savePrescription:", error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// 5b. Delete Prescription File or Message (Admin)
const deletePrescriptionFile = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    // Check legacy prescriptionFiles first
    const legacyFile = appointment.prescriptionFiles.id(req.params.fileId);
    if (legacyFile) {
      try {
        await cloudinary.uploader.destroy(legacyFile.publicId, { resource_type: 'image' });
      } catch (e) {
        console.log('Cloudinary delete warning:', e.message);
      }
      appointment.prescriptionFiles.pull({ _id: req.params.fileId });
      await appointment.save();
      return res.status(200).json({ message: 'File removed', appointment });
    }

    // Check files inside prescriptionMessages
    let removed = false;
    for (const msg of appointment.prescriptionMessages) {
      const msgFile = msg.files.id(req.params.fileId);
      if (msgFile) {
        try {
          await cloudinary.uploader.destroy(msgFile.publicId, { resource_type: 'image' });
        } catch (e) {
          console.log('Cloudinary delete warning:', e.message);
        }
        msg.files.pull({ _id: req.params.fileId });
        removed = true;
        break;
      }
    }

    if (!removed) {
      return res.status(404).json({ message: 'File not found' });
    }

    await appointment.save();
    res.status(200).json({ message: 'File removed', appointment });
  } catch (error) {
    console.error("Error in deletePrescriptionFile:", error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// 6. Mark as Attended (Admin)
const markAttended = async (req, res) => {
  try {
    const appointment = await Appointment.findByIdAndUpdate(
      req.params.id,
      { status: 'Attended' },
      { new: true }
    );
    
    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }
    res.status(200).json({
      message: 'Appointment marked as attended',
      appointment,
    });
  } catch (error) {
    console.error("Error in markAttended:", error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// 7. Get History - All Attended Appointments (Admin)
const getHistory = async (req, res) => {
  try {
    const appointments = await Appointment.find({ status: 'Attended' })
      .populate('patient', 'fullName email phone')
      .sort({ updatedAt: -1 });
      
    res.status(200).json(appointments);
  } catch (error) {
    console.error("Error in getHistory:", error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// 8. Get Single Appointment Details (Patient Side Verification)
const getPatientAppointmentById = async (req, res) => {
  try {
    const appointment = await Appointment.findOne({
      _id: req.params.id,
      patient: req.patient.id,
    });
    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }
    res.status(200).json(appointment);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// 9. Get Patient Self Appointments (Patient Dashboard)
const getMyAppointments = async (req, res) => {
  try {
    if (!req.patient || !req.patient.id) {
      return res.status(401).json({ message: 'Unauthorized access tracking' });
    }

    const appointments = await Appointment.find({ patient: req.patient.id })
      .sort({ createdAt: -1 });
      
    res.status(200).json(appointments);
  } catch (error) {
    console.error("Error in getMyAppointments:", error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const cancelAppointment = async (req, res) => {
  try {
    const { reason } = req.body;
    const appointment = await Appointment.findOne({
      _id: req.params.id,
      patient: req.patient.id,
    });
    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }
    if (appointment.status === 'Attended') {
      return res.status(400).json({ message: 'Cannot cancel an attended appointment' });
    }
    appointment.status = 'Cancelled';
    appointment.cancelReason = reason || 'Cancelled by patient';
    await appointment.save();
    res.status(200).json({ message: 'Appointment cancelled successfully', appointment });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const rescheduleAppointment = async (req, res) => {
  try {
    const { date, slot } = req.body;
    const appointment = await Appointment.findOne({
      _id: req.params.id,
      patient: req.patient.id,
    });
    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }
    if (appointment.status === 'Attended') {
      return res.status(400).json({ message: 'Cannot reschedule an attended appointment' });
    }

    // Check slot limit max 3
    const slotCount = await Appointment.countDocuments({
      date,
      slot,
      status: { $ne: 'Cancelled' },
      _id: { $ne: req.params.id },
    });
    if (slotCount >= 3) {
      return res.status(400).json({
        message: `This time slot is fully booked for ${date}. Please select another slot.`,
      });
    }

    appointment.date = date;
    appointment.slot = slot;
    await appointment.save();
    res.status(200).json({ message: 'Appointment rescheduled successfully', appointment });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// SINGLE EXPORT FOR ALL METHODS AT THE VERY BOTTOM
module.exports = {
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
};