const QRCodeModel = require('../models/QRCode');
const Classroom = require('../models/Classroom');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const resolveQR = asyncHandler(async (req, res) => {
  let identifier = req.params.identifier;

  // Support JSON payload scanned from QR code
  if (identifier.startsWith('{')) {
    try {
      const parsed = JSON.parse(identifier);
      identifier = parsed.id || identifier;
    } catch {
      // keep raw identifier
    }
  }

  const qr = await QRCodeModel.findOne({ identifier, isActive: true }).lean();
  if (!qr) throw new AppError('Invalid or inactive classroom QR code', 404);

  const classroom = await Classroom.findById(qr.classroom)
    .populate('building', 'name buildingCode')
    .populate('floor', 'floorNumber floorName')
    .populate('department', 'name shortName departmentCode')
    .lean();

  if (!classroom) throw new AppError('Associated classroom not found', 404);

  res.json({ success: true, data: { qrIdentifier: identifier, classroom } });
});

module.exports = { resolveQR };
