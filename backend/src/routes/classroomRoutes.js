const express = require('express');
const classroomController = require('../controllers/classroomController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.get('/', protect, classroomController.listClassrooms);
router.get('/:id', protect, classroomController.getClassroom);
router.post('/', protect, authorize('admin'), classroomController.createClassroom);
router.put('/:id', protect, authorize('admin'), classroomController.updateClassroom);

module.exports = router;
