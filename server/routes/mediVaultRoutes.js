const express = require('express');
const router = express.Router();
const {
  getMediVault,
  uploadMedicalRecord,
  deleteMedicalRecord,
  getPatientRecordsForAdmin,
} = require('../controllers/mediVaultController');
const auth = require('../middleware/auth');
const adminAuth = require('../middleware/adminAuth');
const uploadPrescription = require('../middleware/upload');

router.get('/', auth, getMediVault);
router.post('/upload', auth, uploadPrescription, uploadMedicalRecord);
router.delete('/:id', auth, deleteMedicalRecord);

// Admin route to view a patient's uploaded MediVault records
router.get('/patient/:patientId', adminAuth, getPatientRecordsForAdmin);

module.exports = router;