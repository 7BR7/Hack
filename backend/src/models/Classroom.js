const mongoose = require('mongoose');

const ROOM_TYPES = ['lecture_hall', 'laboratory', 'seminar_hall', 'smart_classroom', 'tutorial_room'];
const ROOM_STATUSES = ['available', 'occupied', 'reserved', 'under_maintenance', 'restricted'];

const classroomSchema = new mongoose.Schema(
  {
    roomNumber: {
      type: String,
      required: true,
      trim: true,
    },
    building: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Building',
      required: true,
      index: true,
    },
    floor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Floor',
      required: true,
      index: true,
    },
    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Department',
      default: null,
      index: true,
    },
    capacity: {
      type: Number,
      required: true,
      min: 1,
      max: 1000,
      index: true,
    },
    facilities: [
      {
        type: String,
        trim: true,
      },
    ],
    roomType: {
      type: String,
      enum: ROOM_TYPES,
      default: 'lecture_hall',
    },
    status: {
      type: String,
      enum: ROOM_STATUSES,
      default: 'available',
      index: true,
    },
    qrIdentifier: {
      type: String,
      unique: true,
      sparse: true,
      index: true,
    },
    images: [
      {
        url: String,
        publicId: String,
      },
    ],
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    isDemoData: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

classroomSchema.index({ building: 1, floor: 1, roomNumber: 1 }, { unique: true });
classroomSchema.index({ facilities: 1 });

module.exports = mongoose.model('Classroom', classroomSchema);
module.exports.ROOM_TYPES = ROOM_TYPES;
module.exports.ROOM_STATUSES = ROOM_STATUSES;
