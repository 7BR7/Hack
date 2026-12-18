const Department = require('../models/Department');
const Classroom = require('../models/Classroom');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const listDepartments = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.activeOnly === 'true') filter.isActive = true;

  const departments = await Department.find(filter)
    .populate('head', 'name email role')
    .sort({ name: 1 })
    .lean();

  const [roomCounts, staffCounts] = await Promise.all([
    Classroom.aggregate([
      { $match: { department: { $ne: null }, isActive: true } },
      { $group: { _id: '$department', count: { $sum: 1 } } },
    ]),
    User.aggregate([
      { $match: { department: { $ne: null }, isActive: true } },
      { $group: { _id: '$department', count: { $sum: 1 } } },
    ]),
  ]);

  const roomMap = new Map(roomCounts.map((r) => [String(r._id), r.count]));
  const staffMap = new Map(staffCounts.map((s) => [String(s._id), s.count]));

  const enriched = departments.map((d) => ({
    ...d,
    classroomCount: roomMap.get(String(d._id)) || 0,
    memberCount: staffMap.get(String(d._id)) || 0,
  }));

  res.json({ success: true, data: enriched });
});

const getDepartment = asyncHandler(async (req, res) => {
  const dept = await Department.findById(req.params.id).populate('head', 'name email');
  if (!dept) throw new AppError('Department not found', 404);

  const classrooms = await Classroom.find({ department: dept._id })
    .populate('building', 'name buildingCode')
    .populate('floor', 'floorNumber floorName')
    .lean();

  res.json({ success: true, data: { ...dept.toObject(), classrooms } });
});

const createDepartment = asyncHandler(async (req, res) => {
  const dept = await Department.create(req.body);
  res.status(201).json({ success: true, data: dept });
});

const updateDepartment = asyncHandler(async (req, res) => {
  const dept = await Department.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  }).populate('head', 'name email');

  if (!dept) throw new AppError('Department not found', 404);
  res.json({ success: true, data: dept });
});

module.exports = { listDepartments, getDepartment, createDepartment, updateDepartment };
