const express = require('express');
const router = express.Router();
const Review = require('../models/Review');
const Appointment = require('../models/Appointment');
const auth = require('../middleware/auth');

// PUBLIC: all reviews for the Reviews page
router.get('/', async (req, res) => {
  try {
    const reviews = await Review.find().sort({ createdAt: -1 });

    const total = reviews.length;
    const average = total
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / total
      : 0;

    res.json({
      average: Number(average.toFixed(1)),
      total,
      reviews: reviews.map((r) => ({
        _id: r._id,
        name: 'Verified Patient',
        rating: r.rating,
        comment: r.comment,
        service: r.service,
        createdAt: r.createdAt,
      })),
    });
  } catch (err) {
    console.error('GET /reviews error:', err);
    res.status(500).json({ message: 'Failed to load reviews' });
  }
});

// LOGGED IN: ids of appointments this user already reviewed
router.get('/mine', auth, async (req, res) => {
  try {
    const mine = await Review.find({ user: req.patient.id }).select('appointment');
    res.json(mine.map((r) => r.appointment.toString()));
  } catch (err) {
    res.status(500).json({ message: 'Failed to load user reviews' });
  }
});

// LOGGED IN: submit a review
router.post('/', auth, async (req, res) => {
  try {
    const { appointmentId, rating, comment } = req.body;

    if (!appointmentId || !rating || !comment?.trim()) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const appointment = await Appointment.findOne({
      _id: appointmentId,
      patient: req.patient.id,
    });

    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }
    if (appointment.status?.toLowerCase() !== 'attended') {
      return res
        .status(403)
        .json({ message: 'You can review only after a completed visit' });
    }

    const exists = await Review.findOne({ appointment: appointmentId });
    if (exists) {
      return res.status(409).json({ message: 'You already reviewed this visit' });
    }

    const review = await Review.create({
      user: req.patient.id,
      appointment: appointmentId,
      rating: Number(rating),
      comment: comment.trim(),
      service: appointment.service,
    });

    res.status(201).json(review);
  } catch (err) {
    res.status(500).json({ message: 'Could not save review' });
  }
});

module.exports = router;