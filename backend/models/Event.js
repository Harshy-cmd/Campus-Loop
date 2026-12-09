const mongoose = require('mongoose');

const EVENT_CATEGORIES = [
  'Technical Events',
  'Hackathons',
  'Workshops',
  'Cultural Events',
  'Sports',
  'Seminars',
  'Competitions',
  'Academic Events',
  'Entrepreneurship Events',
  'Other Campus Activities'
];

const EVENT_STATUSES = [
  'draft',
  'published',
  'registration_open',
  'registration_closed',
  'ongoing',
  'completed',
  'cancelled'
];

const scheduleItemSchema = new mongoose.Schema(
  {
    time: { type: String, required: true, trim: true },
    activity: { type: String, required: true, trim: true }
  },
  { _id: false }
);

const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Event title is required'],
      trim: true,
      maxlength: 160
    },
    description: {
      type: String,
      required: [true, 'Event description is required'],
      trim: true
    },
    objectives: {
      type: String,
      trim: true,
      default: ''
    },
    category: {
      type: String,
      required: [true, 'Event category is required'],
      enum: EVENT_CATEGORIES
    },
    bannerImage: {
      type: String,
      default: ''
    },
    date: {
      type: Date,
      required: [true, 'Event date is required']
    },
    startTime: {
      type: String,
      required: [true, 'Start time is required'],
      trim: true
    },
    endTime: {
      type: String,
      required: [true, 'End time is required'],
      trim: true
    },
    venue: {
      type: String,
      required: [true, 'Venue is required'],
      trim: true
    },
    department: {
      type: String,
      required: [true, 'Department is required'],
      trim: true
    },
    organizerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    registrationStart: {
      type: Date,
      required: [true, 'Registration opening date is required']
    },
    registrationDeadline: {
      type: Date,
      required: [true, 'Registration deadline is required']
    },
    capacity: {
      type: Number,
      required: [true, 'Maximum capacity is required'],
      min: 1,
      max: 10000
    },
    registeredCount: {
      type: Number,
      default: 0,
      min: 0
    },
    eligibility: {
      type: String,
      trim: true,
      default: 'Open to all students'
    },
    eligibleDepartments: {
      type: [String],
      default: []
    },
    schedule: {
      type: [scheduleItemSchema],
      default: []
    },
    contactInformation: {
      type: String,
      required: [true, 'Contact information is required'],
      trim: true
    },
    status: {
      type: String,
      enum: EVENT_STATUSES,
      default: 'draft'
    },
    requiresApproval: {
      type: Boolean,
      default: false
    },
    isFeatured: {
      type: Boolean,
      default: false
    },
    moderationStatus: {
      type: String,
      enum: ['approved', 'pending_review', 'rejected'],
      default: 'approved'
    }
  },
  { timestamps: true }
);

eventSchema.index({ status: 1, date: 1 });
eventSchema.index({ category: 1, department: 1 });
eventSchema.index({ organizerId: 1 });
eventSchema.index({ title: 'text', description: 'text', venue: 'text' });

module.exports = mongoose.model('Event', eventSchema);
module.exports.EVENT_CATEGORIES = EVENT_CATEGORIES;
module.exports.EVENT_STATUSES = EVENT_STATUSES;
