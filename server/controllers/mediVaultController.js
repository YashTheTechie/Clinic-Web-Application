const MedicalRecord = require('../models/MedicalRecord');
const Appointment = require('../models/Appointment');
const Patient = require('../models/Patient');
const cloudinary = require('../config/cloudinary');

const uploadToCloudinary = (buffer) =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: 'homeoease/medivault', resource_type: 'auto' },
      (err, result) => (err ? reject(err) : resolve(result))
    );
    stream.end(buffer);
  });

// 1. Get all MediVault items (Patient uploads + Clinic prescriptions)
const getMediVault = async (req, res) => {
  try {
    const patientId = req.patient.id;

    // Fetch patient-uploaded documents
    const uploadedRecords = await MedicalRecord.find({ patient: patientId }).sort({
      createdAt: -1,
    });

    // Fetch clinic appointments that have prescriptions or files
    const appointments = await Appointment.find({ patient: patientId }).sort({
      createdAt: -1,
    });

    const clinicRecords = [];
    appointments.forEach((appt) => {
      // Legacy single prescription/files
      if (appt.prescription || (appt.prescriptionFiles && appt.prescriptionFiles.length > 0)) {
        clinicRecords.push({
          _id: `legacy-${appt._id}`,
          appointmentId: appt._id,
          service: appt.service,
          date: appt.date,
          text: appt.prescription || '',
          files: appt.prescriptionFiles || [],
          createdAt: appt.updatedAt || appt.createdAt,
        });
      }

      // Chat-style prescription messages
      if (appt.prescriptionMessages && appt.prescriptionMessages.length > 0) {
        appt.prescriptionMessages.forEach((msg) => {
          clinicRecords.push({
            _id: msg._id,
            appointmentId: appt._id,
            service: appt.service,
            date: appt.date,
            text: msg.text || '',
            files: msg.files || [],
            createdAt: msg.createdAt || appt.updatedAt,
          });
        });
      }
    });

    // Sort clinic records newest first
    clinicRecords.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    res.status(200).json({
      uploadedRecords,
      clinicRecords,
    });
  } catch (error) {
    console.error('Error in getMediVault:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// 2. Upload a personal medical record (Patient)
const uploadMedicalRecord = async (req, res) => {
  try {
    const { title, category, notes } = req.body;
    const incoming = req.files || [];

    if (!title || !title.trim()) {
      return res.status(400).json({ message: 'Document title is required' });
    }
    if (incoming.length === 0) {
      return res.status(400).json({ message: 'Please attach a PDF or image file' });
    }

    const file = incoming[0];
    const result = await uploadToCloudinary(file.buffer);

    const record = await MedicalRecord.create({
      patient: req.patient.id,
      title: title.trim(),
      category: category || 'Lab Report',
      notes: notes ? notes.trim() : '',
      fileUrl: result.secure_url,
      publicId: result.public_id,
      originalName: file.originalname,
      mimetype: file.mimetype,
      size: file.size,
    });

    res.status(201).json({ message: 'Record uploaded to MediVault', record });
  } catch (error) {
    console.error('Error in uploadMedicalRecord:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// 3. Delete a personal medical record (Patient)
const deleteMedicalRecord = async (req, res) => {
  try {
    const record = await MedicalRecord.findOne({
      _id: req.params.id,
      patient: req.patient.id,
    });

    if (!record) {
      return res.status(404).json({ message: 'Record not found' });
    }

    try {
      await cloudinary.uploader.destroy(record.publicId, { resource_type: 'image' });
    } catch (e) {
      console.log('Cloudinary delete warning:', e.message);
    }

    await record.deleteOne();
    res.status(200).json({ message: 'Record deleted from MediVault' });
  } catch (error) {
    console.error('Error in deleteMedicalRecord:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// 4. Get a specific patient's uploaded records (Admin/Doctor view)
const getPatientRecordsForAdmin = async (req, res) => {
  try {
    const { patientId } = req.params;
    let resolvedPatientId = null;

    // 1. Check if patientId is a valid Patient ID
    if (patientId && patientId !== 'lookup') {
      const patientExists = await Patient.findById(patientId);
      if (patientExists) {
        resolvedPatientId = patientExists._id;
      }
    }

    // 2. Fallback: look up patient via email query (?email=...) if appointment had no patient ref
    if (!resolvedPatientId && req.query.email) {
      const patientByEmail = await Patient.findOne({
        email: req.query.email.toLowerCase().trim(),
      });
      if (patientByEmail) {
        resolvedPatientId = patientByEmail._id;
      }
    }

    if (!resolvedPatientId) {
      return res.status(200).json([]);
    }

    const records = await MedicalRecord.find({ patient: resolvedPatientId }).sort({
      createdAt: -1,
    });
    res.status(200).json(records);
  } catch (error) {
    console.error('Error in getPatientRecordsForAdmin:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  getMediVault,
  uploadMedicalRecord,
  deleteMedicalRecord,
  getPatientRecordsForAdmin,
};