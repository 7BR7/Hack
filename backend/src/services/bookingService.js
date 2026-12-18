const crypto = require('crypto');
const mongoose = require('mongoose');
const Booking = require('../models/Booking');
const Classroom = require('../models/Classroom');
const Notification = require('../models/Notification');
const AppError = require('../utils/AppError');
const {
  parseTimeToMinutes,
  minutesToTime,
  hasTimeOverlap,
  kolkataDateTimeToUTC,
  getCurrentKolkataDateStr,
} = require('../utils/timeUtils');

const searchAvailableClassrooms = async (query) => {
  const { department, building, floor, capacity, facilities, date, startTime, endTime } = query;

  const filter = { isActive: true };
  if (department) filter.department = department;
  if (building) filter.building = building;
  if (floor) filter.floor = floor;
  if (capacity) filter.capacity = { $gte: Number(capacity) };
  if (facilities) {
    const list = Array.isArray(facilities) ? facilities : String(facilities).split(',');
    const cleaned = list.map((f) => f.trim()).filter(Boolean);
    if (cleaned.length > 0) filter.facilities = { $all: cleaned };
  }

  const classrooms = await Classroom.find(filter)
    .populate('building', 'name buildingCode')
    .populate('floor', 'floorNumber floorName')
    .populate('department', 'name shortName departmentCode')
    .sort({ roomNumber: 1 })
    .lean();

  const targetDate = date || getCurrentKolkataDateStr();
  const reqStart = startTime ? parseTimeToMinutes(startTime) : null;
  const reqEnd = endTime ? parseTimeToMinutes(endTime) : null;

  if ((startTime && reqStart === null) || (endTime && reqEnd === null)) {
    throw new AppError('Invalid startTime or endTime format (expected HH:mm)', 400);
  }
  if (reqStart !== null && reqEnd !== null && reqStart >= reqEnd) {
    throw new AppError('endTime must be after startTime', 400);
  }

  const bookings = await Booking.find({
    classroom: { $in: classrooms.map((c) => c._id) },
    date: targetDate,
    status: 'CONFIRMED',
  })
    .sort({ startMinutes: 1 })
    .lean();

  const bookingsByRoom = new Map();
  for (const b of bookings) {
    const key = String(b.classroom);
    if (!bookingsByRoom.has(key)) bookingsByRoom.set(key, []);
    bookingsByRoom.get(key).push(b);
  }

  const now = new Date();
  return classrooms.map((room) => {
    const roomBookings = bookingsByRoom.get(String(room._id)) || [];
    const isBlocked = room.status === 'under_maintenance' || room.status === 'restricted';

    const hasActiveNow = roomBookings.some(
      (b) => b.startAt && b.endAt && new Date(b.startAt) <= now && now < new Date(b.endAt)
    );

    let isAvailableForSlot = !isBlocked;
    if (!isBlocked && reqStart !== null && reqEnd !== null) {
      isAvailableForSlot = !roomBookings.some((b) =>
        hasTimeOverlap(reqStart, reqEnd, b.startMinutes, b.endMinutes)
      );
    }

    let liveStatus = 'AVAILABLE';
    if (isBlocked) {
      liveStatus = room.status.toUpperCase();
    } else if (hasActiveNow) {
      liveStatus = 'ACTIVE';
    } else if (!isAvailableForSlot) {
      liveStatus = 'BOOKED';
    }

    // Compute next available 1-hour slot starting from 08:00 (480 mins) to 18:00 (1080 mins)
    let nextAvailableSlot = null;
    if (!isBlocked) {
      for (let t = 480; t <= 1020; t += 60) {
        const conflict = roomBookings.some((b) => hasTimeOverlap(t, t + 60, b.startMinutes, b.endMinutes));
        if (!conflict) {
          nextAvailableSlot = `${minutesToTime(t)} - ${minutesToTime(t + 60)}`;
          break;
        }
      }
    }

    return {
      ...room,
      isAvailableForSlot,
      liveStatus,
      nextAvailableSlot,
      bookingsCountToday: roomBookings.length,
    };
  });
};

const createBooking = async ({ user, classroomId, date, startTime, endTime, purpose, io }) => {
  const startMinutes = parseTimeToMinutes(startTime);
  const endMinutes = parseTimeToMinutes(endTime);

  if (startMinutes === null || endMinutes === null) {
    throw new AppError('Invalid time format. Use HH:mm (24-hour).', 400);
  }
  if (startMinutes >= endMinutes) {
    throw new AppError('End time must be strictly after start time.', 400);
  }

  const startAt = kolkataDateTimeToUTC(date, startTime);
  const endAt = kolkataDateTimeToUTC(date, endTime);
  if (endAt <= new Date()) {
    throw new AppError('Cannot create a booking in the past.', 400);
  }

  const classroom = await Classroom.findById(classroomId);
  if (!classroom || !classroom.isActive) {
    throw new AppError('Classroom not found or inactive', 404);
  }
  if (classroom.status === 'under_maintenance' || classroom.status === 'restricted') {
    throw new AppError(`Classroom is currently ${classroom.status.replace('_', ' ')} and cannot be booked`, 409);
  }

  // Overlap condition: requestedStart < existingEnd AND requestedEnd > existingStart
  const conflict = await Booking.findOne({
    classroom: classroom._id,
    date,
    status: 'CONFIRMED',
    startMinutes: { $lt: endMinutes },
    endMinutes: { $gt: startMinutes },
  });

  if (conflict) {
    throw new AppError(
      `Booking conflict: room is already booked from ${conflict.startTime} to ${conflict.endTime}`,
      409
    );
  }

  const bookingCode = `BK-${date.replace(/-/g, '')}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
  const createdBooking = await Booking.create({
    bookingCode,
    user: user._id,
    classroom: classroom._id,
    department: classroom.department || user.department || null,
    date,
    startTime,
    endTime,
    startMinutes,
    endMinutes,
    startAt,
    endAt,
    purpose,
    status: 'CONFIRMED',
  });

  const populated = await Booking.findById(createdBooking._id)
    .populate('user', 'name email role')
    .populate({
      path: 'classroom',
      select: 'roomNumber building floor capacity',
      populate: [
        { path: 'building', select: 'name buildingCode' },
        { path: 'floor', select: 'floorNumber floorName' },
      ],
    });

  await Notification.create({
    recipient: user._id,
    title: 'Booking Confirmed',
    message: `Room ${populated.classroom.roomNumber} booked for ${date} (${startTime} - ${endTime}).`,
    type: 'booking',
    link: '/bookings',
  });

  if (io) {
    io.emit('booking:created', { booking: populated });
    io.emit('classroom:availabilityChanged', { classroomId: populated.classroom._id, date });
  }

  return populated;
};

const cancelBooking = async ({ bookingId, user, reason = '', io }) => {
  const booking = await Booking.findById(bookingId);
  if (!booking) throw new AppError('Booking not found', 404);

  if (user.role !== 'admin' && String(booking.user) !== String(user._id)) {
    throw new AppError('You can only cancel your own bookings', 403);
  }
  if (booking.status === 'CANCELLED') {
    throw new AppError('Booking is already cancelled', 400);
  }
  if (booking.status === 'EXPIRED' || (booking.endAt && booking.endAt <= new Date())) {
    throw new AppError('Cannot cancel an expired booking', 400);
  }

  booking.status = 'CANCELLED';
  booking.cancellationReason = reason;
  booking.cancelledAt = new Date();
  await booking.save();

  if (io) {
    io.emit('booking:cancelled', { bookingId: booking._id, classroomId: booking.classroom, date: booking.date });
    io.emit('classroom:availabilityChanged', { classroomId: booking.classroom, date: booking.date });
  }

  return booking;
};

module.exports = { searchAvailableClassrooms, createBooking, cancelBooking };
