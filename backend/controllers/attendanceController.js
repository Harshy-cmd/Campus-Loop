const Event = require('../models/Event');
const Registration = require('../models/Registration');
const { AppError, sendSuccess, asyncHandler } = require('../utils/apiResponse');

exports.getEventAttendance = asyncHandler(async (req, res) => {
  const { eventId } = req.params;
  const event = await Event.findById(eventId);
  if (!event) throw new AppError('Event not found.', 404);

  const isOwner = event.organizerId.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== 'admin') {
    throw new AppError('You are not authorized to view attendance for this event.', 403);
  }

  const registrations = await Registration.find({
    eventId,
    registrationStatus: 'confirmed'
  })
    .populate('studentId', 'fullName email USN department year')
    .sort({ registeredAt: 1 });

  const totalConfirmed = registrations.length;
  const presentCount = registrations.filter(r => r.attendanceStatus === 'present').length;
  const absentCount = registrations.filter(r => r.attendanceStatus === 'absent').length;
  const unmarkedCount = registrations.filter(r => r.attendanceStatus === 'not_marked').length;
  const attendancePercentage = totalConfirmed > 0 ? Math.round((presentCount / totalConfirmed) * 100) : 0;

  sendSuccess(res, {
    data: {
      event,
      summary: { totalConfirmed, presentCount, absentCount, unmarkedCount, attendancePercentage },
      participants: registrations
    }
  });
});

exports.markAttendance = asyncHandler(async (req, res) => {
  const { registrationId } = req.params;
  const { attendanceStatus } = req.body;

  if (!['present', 'absent', 'not_marked'].includes(attendanceStatus)) {
    throw new AppError('attendanceStatus must be present, absent, or not_marked.', 400);
  }

  const registration = await Registration.findById(registrationId).populate('eventId');
  if (!registration) throw new AppError('Registration not found.', 404);

  const event = registration.eventId;
  const isOwner = event.organizerId.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== 'admin') {
    throw new AppError('You are not authorized to mark attendance for this event.', 403);
  }

  if (registration.registrationStatus !== 'confirmed') {
    throw new AppError('Attendance can only be marked for confirmed registrations.', 400);
  }

  registration.attendanceStatus = attendanceStatus;
  registration.attendanceMarkedAt = attendanceStatus === 'not_marked' ? null : new Date();
  await registration.save();

  const populated = await registration.populate('studentId', 'fullName email USN department year');

  sendSuccess(res, {
    message: `Attendance marked as ${attendanceStatus}.`,
    data: { registration: populated }
  });
});

exports.getAttendanceReport = asyncHandler(async (req, res) => {
  const { eventId } = req.params;
  const event = await Event.findById(eventId);
  if (!event) throw new AppError('Event not found.', 404);

  const isOwner = event.organizerId.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== 'admin') {
    throw new AppError('You are not authorized to view attendance reports for this event.', 403);
  }

  const registrations = await Registration.find({
    eventId,
    registrationStatus: { $in: ['confirmed', 'pending', 'rejected'] }
  })
    .populate('studentId', 'fullName email USN department year')
    .sort({ registeredAt: 1 });

  const confirmed = registrations.filter(r => r.registrationStatus === 'confirmed');
  const presentCount = confirmed.filter(r => r.attendanceStatus === 'present').length;
  const absentCount = confirmed.filter(r => r.attendanceStatus === 'absent').length;
  const unmarkedCount = confirmed.filter(r => r.attendanceStatus === 'not_marked').length;

  sendSuccess(res, {
    data: {
      event: {
        _id: event._id,
        title: event.title,
        date: event.date,
        venue: event.venue,
        capacity: event.capacity
      },
      stats: {
        totalRegistrations: registrations.length,
        confirmedCount: confirmed.length,
        presentCount,
        absentCount,
        unmarkedCount,
        attendancePercentage: confirmed.length > 0 ? Math.round((presentCount / confirmed.length) * 100) : 0
      },
      rows: registrations.map(r => ({
        fullName: r.studentId?.fullName || 'Unknown',
        USN: r.studentId?.USN || '',
        email: r.studentId?.email || '',
        department: r.studentId?.department || '',
        year: r.studentId?.year || '',
        registrationStatus: r.registrationStatus,
        attendanceStatus: r.attendanceStatus,
        registeredAt: r.registeredAt,
        attendanceMarkedAt: r.attendanceMarkedAt
      }))
    }
  });
});
