const express = require('express');
const maintenanceController = require('../controllers/maintenanceController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

router.get('/', protect, maintenanceController.listIssues);
router.get('/:id', protect, maintenanceController.getIssue);
router.post('/', protect, upload.array('photos', 5), maintenanceController.createIssue);
router.patch('/:id/assign', protect, authorize('admin'), maintenanceController.assignStaff);
router.patch(
  '/:id/status',
  protect,
  authorize('admin', 'maintenance'),
  upload.array('evidence', 5),
  maintenanceController.updateStatus
);

module.exports = router;
