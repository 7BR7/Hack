const express = require('express');
const userController = require('../controllers/userController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.get('/', protect, authorize('admin'), userController.listUsers);
router.get('/maintenance-staff', protect, authorize('admin', 'maintenance'), userController.listMaintenanceStaff);
router.put('/:id', protect, authorize('admin'), userController.updateUser);

module.exports = router;
