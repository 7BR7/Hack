const Notification = require('../models/Notification');
const asyncHandler = require('../utils/asyncHandler');

const listMyNotifications = asyncHandler(async (req, res) => {
  const notifications = await Notification.find({ recipient: req.user._id })
    .sort({ createdAt: -1 })
    .limit(30)
    .lean();
  res.json({ success: true, data: notifications });
});

const markAsRead = asyncHandler(async (req, res) => {
  await Notification.updateOne(
    { _id: req.params.id, recipient: req.user._id },
    { isRead: true }
  );
  res.json({ success: true });
});

module.exports = { listMyNotifications, markAsRead };
