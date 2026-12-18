const express = require('express');
const floorController = require('../controllers/floorController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.get('/', protect, floorController.listFloors);
router.post('/', protect, authorize('admin'), floorController.createFloor);
router.put('/:id', protect, authorize('admin'), floorController.updateFloor);

module.exports = router;
