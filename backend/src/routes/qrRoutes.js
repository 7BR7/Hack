const express = require('express');
const qrController = require('../controllers/qrController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.get('/resolve/:identifier', protect, qrController.resolveQR);

module.exports = router;
