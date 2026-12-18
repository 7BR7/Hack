const mongoose = require('mongoose');

const ISSUE_CATEGORIES = [
  'Electrical',
  'Plumbing',
  'Furniture',
  'HVAC',
  'Projector and IT equipment',
  'Structural damage',
  'Cleaning',
  'Other',
];

const ISSUE_PRIORITIES = ['Low', 'Medium', 'High', 'Critical'];

const ISSUE_STATUSES = [
  'REPORTED',
  'VERIFIED',
  'ASSIGNED',
  'IN_PROGRESS',
  'AWAITING_INSPECTION',
  'RESOLVED',
  'CLOSED',
  'REJECTED',
  'REOPENED',
];

const statusHistorySchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: ISSUE_STATUSES,
      required: true,
    },
    changedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    note: {
      type: String,
      default: '',
    },
    changedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const maintenanceIssueSchema = new mongoose.Schema(
  {
    issueId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    reporter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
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
    classroom: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Classroom',
      required: true,
      index: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000,
    },
    category: {
      type: String,
      enum: ISSUE_CATEGORIES,
      required: true,
      index: true,
    },
    priority: {
      type: String,
      enum: ISSUE_PRIORITIES,
      default: 'Medium',
      index: true,
    },
    photos: [
      {
        url: String,
        publicId: String,
      },
    ],
    repairEvidence: [
      {
        url: String,
        publicId: String,
        uploadedAt: { type: Date, default: Date.now },
      },
    ],
    status: {
      type: String,
      enum: ISSUE_STATUSES,
      default: 'REPORTED',
      index: true,
    },
    assignedStaff: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },
    statusHistory: [statusHistorySchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model('MaintenanceIssue', maintenanceIssueSchema);
module.exports.ISSUE_CATEGORIES = ISSUE_CATEGORIES;
module.exports.ISSUE_PRIORITIES = ISSUE_PRIORITIES;
module.exports.ISSUE_STATUSES = ISSUE_STATUSES;
