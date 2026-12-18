const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Staff = require('../models/Staff');
const AppError = require('../utils/AppError');

const signToken = (user) => {
  const secret = process.env.JWT_SECRET || 'dev_secret_change_me';
  const expiresIn = process.env.JWT_EXPIRES_IN || '7d';
  return jwt.sign({ id: user._id, role: user.role }, secret, { expiresIn });
};

const sanitizeUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  department: user.department,
  registrationNumber: user.registrationNumber,
  phone: user.phone,
  isActive: user.isActive,
  lastLoginAt: user.lastLoginAt,
});

const registerUser = async (payload) => {
  const existing = await User.findOne({ email: payload.email });
  if (existing) {
    throw new AppError('Email is already registered', 409);
  }

  // Public registration cannot self-assign admin unless explicitly seeded
  const role = payload.role && payload.role !== 'admin' ? payload.role : 'student';

  const user = await User.create({
    name: payload.name,
    email: payload.email,
    password: payload.password,
    role,
    department: payload.department || null,
    registrationNumber: payload.registrationNumber || '',
    phone: payload.phone || '',
  });

  if (role === 'maintenance') {
    await Staff.create({
      user: user._id,
      department: user.department,
      specialization: 'General Maintenance',
    });
  }

  const populated = await User.findById(user._id).populate('department', 'name shortName departmentCode');
  const token = signToken(populated);
  return { user: sanitizeUser(populated), token };
};

const loginUser = async ({ email, password }) => {
  const user = await User.findOne({ email })
    .select('+password')
    .populate('department', 'name shortName departmentCode');

  if (!user || !(await user.comparePassword(password))) {
    throw new AppError('Invalid email or password', 401);
  }

  if (!user.isActive) {
    throw new AppError('Account is deactivated. Contact administrator.', 403);
  }

  user.lastLoginAt = new Date();
  await user.save({ validateBeforeSave: false });

  const token = signToken(user);
  return { user: sanitizeUser(user), token };
};

module.exports = { registerUser, loginUser, sanitizeUser };
