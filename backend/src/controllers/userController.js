const User = require('../models/User');
const Staff = require('../models/Staff');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const listUsers = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.role) filter.role = req.query.role;
  if (req.query.department) filter.department = req.query.department;

  const users = await User.find(filter)
    .populate('department', 'name shortName departmentCode')
    .sort({ createdAt: -1 })
    .lean();

  res.json({ success: true, data: users });
});

const listMaintenanceStaff = asyncHandler(async (_req, res) => {
  const staffUsers = await User.find({ role: 'maintenance', isActive: true })
    .populate('department', 'name shortName')
    .lean();

  const staffProfiles = await Staff.find({
    user: { $in: staffUsers.map((u) => u._id) },
  }).lean();

  const profileMap = new Map(staffProfiles.map((p) => [String(p.user), p]));
  const data = staffUsers.map((u) => ({
    ...u,
    staffProfile: profileMap.get(String(u._id)) || null,
  }));

  res.json({ success: true, data });
});

const updateUser = asyncHandler(async (req, res) => {
  const allowed = ['name', 'role', 'department', 'isActive', 'phone', 'registrationNumber'];
  const updates = {};
  for (const key of allowed) {
    if (req.body[key] !== undefined) updates[key] = req.body[key];
  }

  const user = await User.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true,
  }).populate('department', 'name shortName departmentCode');

  if (!user) throw new AppError('User not found', 404);
  res.json({ success: true, data: user });
});

module.exports = { listUsers, listMaintenanceStaff, updateUser };
