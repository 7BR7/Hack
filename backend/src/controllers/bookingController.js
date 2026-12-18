const Booking = require('../models/Booking');
const asyncHandler = require('../utils/asyncHandler');
const bookingService = require('../services/bookingService');

const searchClassrooms = asyncHandler(async (req, res) => {
  const results = await bookingService.searchAvailableClassrooms(req.query);
  res.json({ success: true, data: results });
});

const listBookings = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.user.role !== 'admin') {
    filter.user = req.user._id;
  } else if (req.query.user) {
    filter.user = req.query.user;
  }
  if (req.query.classroom) filter.classroom = req.query.classroom;
  if (req.query.date) filter.date = req.query.date;
  if (req.query.status) filter.status = req.query.status;

  const bookings = await Booking.find(filter)
    .populate('user', 'name email role')
    .populate({
      path: 'classroom',
      select: 'roomNumber building floor capacity',
      populate: [
        { path: 'building', select: 'name buildingCode' },
        { path: 'floor', select: 'floorNumber floorName' },
      ],
    })
    .sort({ date: -1, startMinutes: -1 })
    .limit(100)
    .lean();

  res.json({ success: true, data: bookings });
});

const createBooking = asyncHandler(async (req, res) => {
  const booking = await bookingService.createBooking({
    user: req.user,
    classroomId: req.body.classroom,
    date: req.body.date,
    startTime: req.body.startTime,
    endTime: req.body.endTime,
    purpose: req.body.purpose,
    io: req.app.get('io'),
  });
  res.status(201).json({ success: true, data: booking });
});

const cancelBooking = asyncHandler(async (req, res) => {
  const booking = await bookingService.cancelBooking({
    bookingId: req.params.id,
    user: req.user,
    reason: req.body.reason,
    io: req.app.get('io'),
  });
  res.json({ success: true, data: booking });
});

module.exports = { searchClassrooms, listBookings, createBooking, cancelBooking };
