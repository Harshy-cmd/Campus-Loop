const Event = require('../models/Event');
const Registration = require('../models/Registration');
const Notification = require('../models/Notification');
const { AppError, sendSuccess, asyncHandler } = require('../utils/apiResponse');

exports.registerForEvent = asyncHandler(async (req, res) => {
  const { eventId } = req.params;
  const studentId = req.user._id;

  const event = await Event.findById(eventId);
  if (!event) throw new AppError('Event not found.', 404);

  if (event.moderationStatus !== 'approved') {
    throw new AppError('This event is not open for registration.', 400);
  }
  if (event.status === 'cancelled') {
    throw new AppError('Registration is unavailable because this event was cancelled.', 400);
  }
  if (!['published', 'registration_open'].includes(event.status)) {
    throw new AppError('Registration is currently closed for this event.', 400);
  }

  const now = new Date();
  if (now < new Date(event.registrationStart)) {
    throw new AppError('Registration has not opened yet for this event.', 400);
  }
  if (now > new Date(event.registrationDeadline)) {
    throw new AppError('The registration deadline for this event has passed.', 400);
  }

  if (
    Array.isArray(event.eligibleDepartments) &&
    event.eligibleDepartments.length > 0 &&
    !event.eligibleDepartments.includes(req.user.department)
  ) {
    throw new AppError(
      `This event is restricted to: ${event.eligibleDepartments.join(', ')}.`,
      403
    );
  }

  const existing = await Registration.findOne({ studentId, eventId });
  if (existing && existing.registrationStatus !== 'cancelled') {
    throw new AppError('You are already registered for this event.', 409);
  }

  // Atomic capacity check and increment to prevent race-condition overbooking
  const reservedEvent = await Event.findOneAndUpdate(
    {
      _id: eventId,
      status: { $in: ['published', 'registration_open'] },
      $expr: { $lt: ['$registeredCount', '$capacity'] }
    },
    { $inc: { registeredCount: 1 } },
    { new: true }
  );

  if (!reservedEvent) {
    throw new AppError('This event has reached maximum capacity.', 409);
  }

  const initialStatus = reservedEvent.requiresApproval ? 'pending' : 'confirmed';
  let registration;

  try {
    if (existing && existing.registrationStatus === 'cancelled') {
      existing.registrationStatus = initialStatus;
      existing.attendanceStatus = 'not_marked';
      existing.registeredAt = new Date();
      registration = await existing.save();
    } else {
      registration = await Registration.create({
        studentId,
        eventId,
        registrationStatus: initialStatus
      });
    }
  } catch (err) {
    // Roll back atomic seat reservation if registration creation fails
    await Event.findByIdAndUpdate(eventId, { $inc: { registeredCount: -1 } });
    throw err;
  }

  await Notification.create({
    userId: studentId,
    title: initialStatus === 'confirmed' ? 'Registration Confirmed' : 'Registration Submitted',
    message:
      initialStatus === 'confirmed'
        ? `Your registration for "${reservedEvent.title}" is confirmed.`
        : `Your registration for "${reservedEvent.title}" is pending organizer approval.`,
    type: 'registration',
    relatedEventId: reservedEvent._id
  });

  const populated = await registration.populate('eventId', 'title date startTime endTime venue category status');

  sendSuccess(res, {
    statusCode: 201,
    message:
      initialStatus === 'confirmed'
        ? 'Successfully registered for the event.'
        : 'Registration submitted and awaiting organizer approval.',
    data: { registration: populated }
  });
});

exports.getMyRegistrations = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const filter = { studentId: req.user._id };
  if (status && ['pending', 'confirmed', 'rejected', 'cancelled'].includes(status)) {
    filter.registrationStatus = status;
  }

  const registrations = await Registration.find(filter)
    .populate({
      path: 'eventId',
      populate: { path: 'organizerId', select: 'fullName email department' }
    })
    .sort({ registeredAt: -1 });

  sendSuccess(res, {
    data: { registrations }
  });
});

exports.getEventRegistrations = asyncHandler(async (req, res) => {
  const { eventId } = req.params;
  const { status, search } = req.query;

  const event = await Event.findById(eventId);
  if (!event) throw new AppError('Event not found.', 404);

  const isOwner = event.organizerId.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== 'admin') {
    throw new AppError('You are not authorized to view participants for this event.', 403);
  }

  const filter = { eventId };
  if (status && status !== 'all') {
    filter.registrationStatus = status;
  }

  let registrations = await Registration.find(filter)
    .populate('studentId', 'fullName email USN department year')
    .sort({ registeredAt: -1 });

  if (search) {
    const q = search.toLowerCase();
    registrations = registrations.filter(r => {
      const s = r.studentId;
      return (
        s &&
        (s.fullName.toLowerCase().includes(q) ||
          s.email.toLowerCase().includes(q) ||
          (s.USN && s.USN.toLowerCase().includes(q)) ||
          s.department.toLowerCase().includes(q))
      );
    });
  }

  sendSuccess(res, {
    data: { event, registrations }
  });
});

exports.updateRegistrationStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { registrationStatus } = req.body;

  if (!['confirmed', 'rejected'].includes(registrationStatus)) {
    throw new AppError('Status must be confirmed or rejected.', 400);
  }

  const registration = await Registration.findById(id).populate('eventId');
  if (!registration) throw new AppError('Registration not found.', 404);

  const event = registration.eventId;
  const isOwner = event.organizerId.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== 'admin') {
    throw new AppError('You are not authorized to manage this registration.', 403);
  }

  const previousStatus = registration.registrationStatus;
  if (previousStatus === registrationStatus) {
    return sendSuccess(res, { message: 'Registration status unchanged.', data: { registration } });
  }

  registration.registrationStatus = registrationStatus;
  await registration.save();

  if (['pending', 'confirmed'].includes(previousStatus) && registrationStatus === 'rejected') {
    await Event.findOneAndUpdate(
      { _id: event._id, registeredCount: { $gt: 0 } },
      { $inc: { registeredCount: -1 } }
    );
  }

  await Notification.create({
    userId: registration.studentId,
    title: registrationStatus === 'confirmed' ? 'Registration Approved' : 'Registration Rejected',
    message:
      registrationStatus === 'confirmed'
        ? `Your registration for "${event.title}" has been approved.`
        : `Your registration for "${event.title}" was not approved by the organizer.`,
    type: 'status_update',
    relatedEventId: event._id
  });

  sendSuccess(res, {
    message: `Registration ${registrationStatus}.`,
    data: { registration }
  });
});

exports.cancelRegistration = asyncHandler(async (req, res) => {
  const registration = await Registration.findById(req.params.id).populate('eventId');
  if (!registration) throw new AppError('Registration not found.', 404);

  if (registration.studentId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    throw new AppError('You can only cancel your own registrations.', 403);
  }

  if (registration.registrationStatus === 'cancelled') {
    throw new AppError('Registration is already cancelled.', 400);
  }

  const event = registration.eventId;
  if (event && event.status === 'completed') {
    throw new AppError('Cannot cancel registration for a completed event.', 400);
  }

  const wasOccupyingSeat = ['pending', 'confirmed'].includes(registration.registrationStatus);
  registration.registrationStatus = 'cancelled';
  await registration.save();

  if (wasOccupyingSeat && event) {
    await Event.findOneAndUpdate(
      { _id: event._id, registeredCount: { $gt: 0 } },
      { $inc: { registeredCount: -1 } }
    );
  }

  sendSuccess(res, {
    message: 'Registration cancelled successfully.',
    data: { registration }
  });
});
