const Booking = require('../models/Booking');

const expireOverdueBookings = async (io) => {
  const now = new Date();
  try {
    const overdue = await Booking.find({
      status: 'CONFIRMED',
      endAt: { $lte: now },
    }).select('_id classroom date bookingCode');

    if (overdue.length === 0) return 0;

    const ids = overdue.map((b) => b._id);
    await Booking.updateMany(
      { _id: { $in: ids }, status: 'CONFIRMED' },
      { $set: { status: 'EXPIRED', expiredAt: now } }
    );

    if (io) {
      const notifiedRooms = new Set();
      for (const b of overdue) {
        io.emit('booking:expired', {
          bookingId: b._id,
          bookingCode: b.bookingCode,
          classroomId: b.classroom,
          date: b.date,
        });
        const roomKey = `${b.classroom}:${b.date}`;
        if (!notifiedRooms.has(roomKey)) {
          notifiedRooms.add(roomKey);
          io.emit('classroom:availabilityChanged', {
            classroomId: b.classroom,
            date: b.date,
          });
        }
      }
    }

    console.log(`Expired ${overdue.length} overdue booking(s) at ${now.toISOString()}`);
    return overdue.length;
  } catch (err) {
    console.error('Error expiring overdue bookings:', err.message);
    return 0;
  }
};

const startExpirationScheduler = (io) => {
  // Run immediately at startup to handle server restarts
  expireOverdueBookings(io);

  // Run every 30 seconds
  const intervalMs = 30 * 1000;
  const timer = setInterval(() => {
    expireOverdueBookings(io);
  }, intervalMs);

  return timer;
};

module.exports = { expireOverdueBookings, startExpirationScheduler };
