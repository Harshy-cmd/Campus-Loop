const mongoose = require('mongoose');

const registrationSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    eventId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event',
      required: true
    },
    registeredAt: {
      type: Date,
      default: Date.now
    },
    registrationStatus: {
      type: String,
      enum: ['pending', 'confirmed', 'rejected', 'cancelled'],
      default: 'confirmed'
    },
    attendanceStatus: {
      type: String,
      enum: ['not_marked', 'present', 'absent'],
      default: 'not_marked'
    },
    attendanceMarkedAt: {
      type: Date,
      default: null
    }
  },
  { timestamps: true }
);

// Prevent duplicate registrations for the same student and event
registrationSchema.index({ studentId: 1, eventId: 1 }, { unique: true });
registrationSchema.index({ eventId: 1, registrationStatus: 1 });
registrationSchema.index({ studentId: 1, registrationStatus: 1 });

module.exports = mongoose.model('Registration', registrationSchema);
