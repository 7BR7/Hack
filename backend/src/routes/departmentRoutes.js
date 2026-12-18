const express = require('express');
const departmentController = require('../controllers/departmentController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.get('/', departmentController.listDepartments);
router.get('/:id', protect, departmentController.getDepartment);
router.post('/', protect, authorize('admin'), departmentController.createDepartment);
router.put('/:id', protect, authorize('admin'), departmentController.updateDepartment);

module.exports = router;
