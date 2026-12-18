const { body } = require('express-validator');

const createBookingValidator = [
  body('classroom').isMongoId().withMessage('Valid classroom ID is required'),
  body('date')
    .matches(/^\d{4}-\d{2}-\d{2}$/)
    .withMessage('Date must be in YYYY-MM-DD format'),
  body('startTime')
    .matches(/^\d{2}:\d{2}$/)
    .withMessage('startTime must be in HH:mm format'),
  body('endTime')
    .matches(/^\d{2}:\d{2}$/)
    .withMessage('endTime must be in HH:mm format'),
  body('purpose')
    .trim()
    .isLength({ min: 3, max: 300 })
    .withMessage('Purpose must be 3-300 characters'),
];

module.exports = { createBookingValidator };
