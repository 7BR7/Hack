const mongoose = require('mongoose');

const buildingSchema = new mongoose.Schema(
  {
    buildingCode: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      default: '',
      trim: true,
    },
    departments: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Department',
      },
    ],
    numberOfFloors: {
      type: Number,
      required: true,
      min: 1,
      max: 30,
    },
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

buildingSchema.index({ name: 1 });
buildingSchema.index({ departments: 1 });

module.exports = mongoose.model('Building', buildingSchema);
