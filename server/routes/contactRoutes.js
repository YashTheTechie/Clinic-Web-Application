const express = require('express');
const router = express.Router();
const {
  submitContact,
  getAllContacts,
  markAsRead,
  markAsReplied,
  deleteContact,
} = require('../controllers/contactController');
const adminAuth = require('../middleware/adminAuth');

// Public route
router.post('/submit', submitContact);

// Admin routes
router.get('/all', adminAuth, getAllContacts);
router.patch('/:id/read', adminAuth, markAsRead);
router.patch('/:id/replied', adminAuth, markAsReplied);
router.delete('/:id', adminAuth, deleteContact);

module.exports = router;