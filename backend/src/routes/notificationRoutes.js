const express = require('express');
const notificationController = require('../controllers/notificationController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.get('/', protect, notificationController.listMyNotifications);
router.patch('/:id/read', protect, notificationController.markAsRead);

module.exports = router;
