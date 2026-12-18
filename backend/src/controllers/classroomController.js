const crypto = require('crypto');
const QRCodeLib = require('qrcode');
const Classroom = require('../models/Classroom');
const QRCodeModel = require('../models/QRCode');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const generateQRForClassroom = async (classroomId) => {
  const identifier = `CIQ-RM-${crypto.randomBytes(8).toString('hex').toUpperCase()}`;
  const payload = JSON.stringify({ type: 'campusiq_room', id: identifier });
  const dataUrl = await QRCodeLib.toDataURL(payload, { width: 300, margin: 2 });

  const qrDoc = await QRCodeModel.create({
    identifier,
    classroom: classroomId,
    dataUrl,
  });

  await Classroom.findByIdAndUpdate(classroomId, { qrIdentifier: identifier });
  return qrDoc;
};

const listClassrooms = asyncHandler(async (req, res) => {
  const { building, floor, department, minCapacity, facility, status, search, page = 1, limit = 50 } = req.query;
  const filter = {};

  if (building) filter.building = building;
  if (floor) filter.floor = floor;
  if (department) filter.department = department;
  if (status) filter.status = status;
  if (minCapacity) filter.capacity = { $gte: Number(minCapacity) };
  if (facility) {
    const facilities = Array.isArray(facility) ? facility : String(facility).split(',');
    filter.facilities = { $all: facilities.map((f) => f.trim()).filter(Boolean) };
  }
  if (search) {
    filter.roomNumber = { $regex: search.trim(), $options: 'i' };
  }

  const skip = (Number(page) - 1) * Number(limit);
  const [items, total] = await Promise.all([
    Classroom.find(filter)
      .populate('building', 'name buildingCode')
      .populate('floor', 'floorNumber floorName')
      .populate('department', 'name shortName departmentCode')
      .sort({ roomNumber: 1 })
      .skip(skip)
      .limit(Number(limit))
      .lean(),
    Classroom.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: items,
    pagination: { total, page: Number(page), limit: Number(limit) },
  });
});

const getClassroom = asyncHandler(async (req, res) => {
  const classroom = await Classroom.findById(req.params.id)
    .populate('building', 'name buildingCode')
    .populate('floor', 'floorNumber floorName')
    .populate('department', 'name shortName departmentCode');

  if (!classroom) throw new AppError('Classroom not found', 404);
  const qr = await QRCodeModel.findOne({ classroom: classroom._id }).lean();
  res.json({ success: true, data: { ...classroom.toObject(), qr } });
});

const createClassroom = asyncHandler(async (req, res) => {
  const classroom = await Classroom.create(req.body);
  await generateQRForClassroom(classroom._id);

  const populated = await Classroom.findById(classroom._id)
    .populate('building', 'name buildingCode')
    .populate('floor', 'floorNumber floorName')
    .populate('department', 'name shortName departmentCode');

  res.status(201).json({ success: true, data: populated });
});

const updateClassroom = asyncHandler(async (req, res) => {
  const classroom = await Classroom.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  })
    .populate('building', 'name buildingCode')
    .populate('floor', 'floorNumber floorName')
    .populate('department', 'name shortName departmentCode');

  if (!classroom) throw new AppError('Classroom not found', 404);

  const io = req.app.get('io');
  if (io) {
    io.emit('classroom:updated', { classroomId: classroom._id, status: classroom.status });
  }

  res.json({ success: true, data: classroom });
});

module.exports = {
  listClassrooms,
  getClassroom,
  createClassroom,
  updateClassroom,
  generateQRForClassroom,
};
