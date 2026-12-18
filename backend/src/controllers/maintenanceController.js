const crypto = require('crypto');
const MaintenanceIssue = require('../models/MaintenanceIssue');
const Classroom = require('../models/Classroom');
const WorkOrder = require('../models/WorkOrder');
const MaintenanceHistory = require('../models/MaintenanceHistory');
const Notification = require('../models/Notification');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { uploadBufferToCloudinary } = require('../services/uploadService');

const listIssues = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.user.role === 'student' || req.user.role === 'faculty') {
    filter.reporter = req.user._id;
  } else if (req.user.role === 'maintenance') {
    filter.assignedStaff = req.user._id;
  }

  if (req.query.status) filter.status = req.query.status;
  if (req.query.priority) filter.priority = req.query.priority;
  if (req.query.category) filter.category = req.query.category;

  const issues = await MaintenanceIssue.find(filter)
    .populate('reporter', 'name email role')
    .populate('building', 'name buildingCode')
    .populate('floor', 'floorNumber floorName')
    .populate('classroom', 'roomNumber status')
    .populate('assignedStaff', 'name email')
    .sort({ createdAt: -1 })
    .limit(100)
    .lean();

  res.json({ success: true, data: issues });
});

const getIssue = asyncHandler(async (req, res) => {
  const issue = await MaintenanceIssue.findById(req.params.id)
    .populate('reporter', 'name email role')
    .populate('building', 'name buildingCode')
    .populate('floor', 'floorNumber floorName')
    .populate('classroom', 'roomNumber status')
    .populate('assignedStaff', 'name email')
    .populate('statusHistory.changedBy', 'name role');

  if (!issue) throw new AppError('Maintenance issue not found', 404);
  res.json({ success: true, data: issue });
});

const createIssue = asyncHandler(async (req, res) => {
  const { classroom: classroomId, description, category, priority = 'Medium' } = req.body;
  const classroom = await Classroom.findById(classroomId);
  if (!classroom) throw new AppError('Classroom not found', 404);

  const photos = [];
  if (req.files && req.files.length > 0) {
    for (const file of req.files) {
      const uploaded = await uploadBufferToCloudinary(file.buffer, 'campusiq/complaints');
      photos.push(uploaded);
    }
  }

  const issueId = `ISS-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${crypto
    .randomBytes(3)
    .toString('hex')
    .toUpperCase()}`;

  const issue = await MaintenanceIssue.create({
    issueId,
    reporter: req.user._id,
    building: classroom.building,
    floor: classroom.floor,
    classroom: classroom._id,
    description,
    category,
    priority,
    photos,
    status: 'REPORTED',
    statusHistory: [
      {
        status: 'REPORTED',
        changedBy: req.user._id,
        note: 'Complaint submitted',
      },
    ],
  });

  await MaintenanceHistory.create({
    issue: issue._id,
    classroom: classroom._id,
    performedBy: req.user._id,
    action: 'REPORTED',
    notes: description,
  });

  const populated = await MaintenanceIssue.findById(issue._id)
    .populate('reporter', 'name email')
    .populate('building', 'name buildingCode')
    .populate('floor', 'floorNumber floorName')
    .populate('classroom', 'roomNumber');

  const io = req.app.get('io');
  if (io) {
    io.emit('maintenance:created', { issue: populated });
  }

  res.status(201).json({ success: true, data: populated });
});

const assignStaff = asyncHandler(async (req, res) => {
  const { staffId, notes = '' } = req.body;
  const issue = await MaintenanceIssue.findById(req.params.id);
  if (!issue) throw new AppError('Maintenance issue not found', 404);

  issue.assignedStaff = staffId;
  issue.status = 'ASSIGNED';
  issue.statusHistory.push({
    status: 'ASSIGNED',
    changedBy: req.user._id,
    note: notes || 'Assigned to maintenance staff',
  });
  await issue.save();

  const workOrderNumber = `WO-${Date.now().toString().slice(-6)}-${crypto
    .randomBytes(2)
    .toString('hex')
    .toUpperCase()}`;

  await WorkOrder.create({
    workOrderNumber,
    issue: issue._id,
    assignedTo: staffId,
    assignedBy: req.user._id,
    notes,
  });

  await Notification.create({
    recipient: staffId,
    title: 'New Maintenance Assignment',
    message: `You have been assigned issue ${issue.issueId} (${issue.priority} priority).`,
    type: 'assignment',
    link: `/maintenance/tasks/${issue._id}`,
  });

  const io = req.app.get('io');
  if (io) {
    io.emit('maintenance:assigned', { issueId: issue._id, staffId });
    io.emit('maintenance:statusChanged', { issueId: issue._id, status: issue.status });
  }

  res.json({ success: true, data: issue });
});

const updateStatus = asyncHandler(async (req, res) => {
  const { status, note = '' } = req.body;
  const issue = await MaintenanceIssue.findById(req.params.id);
  if (!issue) throw new AppError('Maintenance issue not found', 404);

  // Sensitive actions require admin approval
  if (['CLOSED', 'REJECTED'].includes(status) && req.user.role !== 'admin') {
    throw new AppError('Only administrators can close or reject maintenance issues', 403);
  }

  issue.status = status;
  issue.statusHistory.push({
    status,
    changedBy: req.user._id,
    note,
  });

  if (req.files && req.files.length > 0) {
    for (const file of req.files) {
      const uploaded = await uploadBufferToCloudinary(file.buffer, 'campusiq/evidence');
      issue.repairEvidence.push(uploaded);
    }
  }

  await issue.save();

  await MaintenanceHistory.create({
    issue: issue._id,
    classroom: issue.classroom,
    performedBy: req.user._id,
    action: status,
    notes: note,
  });

  await Notification.create({
    recipient: issue.reporter,
    title: 'Complaint Status Updated',
    message: `Issue ${issue.issueId} status changed to ${status}.`,
    type: 'maintenance',
    link: `/complaints/${issue._id}`,
  });

  const io = req.app.get('io');
  if (io) {
    io.emit('maintenance:statusChanged', { issueId: issue._id, status });
  }

  res.json({ success: true, data: issue });
});

module.exports = { listIssues, getIssue, createIssue, assignStaff, updateStatus };
