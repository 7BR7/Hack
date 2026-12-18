const express = require('express');
const bookingController = require('../controllers/bookingController');
const { protect, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { createBookingValidator } = require('../validators/bookingValidator');

const router = express.Router();

router.get('/search-classrooms', protect, bookingController.searchClassrooms);
router.get('/', protect, bookingController.listBookings);
router.post('/', protect, authorize('student', 'faculty', 'admin'), createBookingValidator, validate, bookingController.createBooking);
router.patch('/:id/cancel', protect, bookingController.cancelBooking);

module.exports = router;
