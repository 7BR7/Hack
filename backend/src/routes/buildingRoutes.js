const express = require('express');
const buildingController = require('../controllers/buildingController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.get('/', protect, buildingController.listBuildings);
router.get('/:id', protect, buildingController.getBuilding);
router.post('/', protect, authorize('admin'), buildingController.createBuilding);
router.put('/:id', protect, authorize('admin'), buildingController.updateBuilding);

module.exports = router;
