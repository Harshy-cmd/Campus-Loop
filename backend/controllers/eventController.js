const Event = require('../models/Event');
const Registration = require('../models/Registration');
const Notification = require('../models/Notification');
const { AppError, sendSuccess, asyncHandler } = require('../utils/apiResponse');
const { eventSchema, updateEventSchema } = require('../validators/schemas');

const PUBLIC_STATUSES = ['published', 'registration_open', 'registration_closed', 'ongoing', 'completed'];

function computeEffectiveStatus(event) {
  if (['draft', 'cancelled', 'completed'].includes(event.status)) return event.status;
  const now = new Date();
  const regStart = new Date(event.registrationStart);
  const regEnd = new Date(event.registrationDeadline);
  if (event.registeredCount >= event.capacity && event.status === 'registration_open') {
    return 'registration_closed';
  }
  if (now > regEnd && ['published', 'registration_open'].includes(event.status)) {
    return 'registration_closed';
  }
  if (now >= regStart && now <= regEnd && event.status === 'published') {
    return 'registration_open';
  }
  return event.status;
}

exports.listEvents = asyncHandler(async (req, res) => {
  const {
    search,
    category,
    department,
    status,
    featured,
    dateFrom,
    dateTo,
    mine,
    all,
    sort = 'date_asc',
    page = 1,
    limit = 12
  } = req.query;

  const filter = {};

  if (mine === 'true' && req.user && ['organizer', 'admin'].includes(req.user.role)) {
    filter.organizerId = req.user._id;
  } else if (all === 'true' && req.user && req.user.role === 'admin') {
    // Admin sees all events including drafts & pending moderation
  } else {
    filter.status = { $in: PUBLIC_STATUSES };
    filter.moderationStatus = 'approved';
  }

  if (status && status !== 'all') {
    filter.status = status;
  }
  if (category && category !== 'all') {
    filter.category = category;
  }
  if (department && department !== 'all') {
    filter.department = new RegExp(department.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
  }
  if (featured === 'true') {
    filter.isFeatured = true;
  }
  if (dateFrom || dateTo) {
    filter.date = {};
    if (dateFrom) filter.date.$gte = new Date(dateFrom);
    if (dateTo) filter.date.$lte = new Date(dateTo);
  }
  if (search) {
    const rx = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ title: rx }, { description: rx }, { venue: rx }, { department: rx }];
  }

  const sortMap = {
    date_asc: { date: 1 },
    date_desc: { date: -1 },
    newest: { createdAt: -1 },
    popular: { registeredCount: -1 }
  };
  const sortOrder = sortMap[sort] || { date: 1 };

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(50, Math.max(1, Number(limit) || 12));
  const skip = (pageNum - 1) * limitNum;

  const [events, total] = await Promise.all([
    Event.find(filter)
      .populate('organizerId', 'fullName email department')
      .sort(sortOrder)
      .skip(skip)
      .limit(limitNum),
    Event.countDocuments(filter)
  ]);

  const enriched = events.map(ev => {
    const obj = ev.toObject();
    obj.effectiveStatus = computeEffectiveStatus(obj);
    return obj;
  });

  sendSuccess(res, {
    data: { events: enriched },
    meta: { page: pageNum, limit: limitNum, total, totalPages: Math.ceil(total / limitNum) }
  });
});

exports.getEventById = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.id).populate('organizerId', 'fullName email department');
  if (!event) throw new AppError('Event not found.', 404);

  const isOwner = req.user && event.organizerId._id.toString() === req.user._id.toString();
  const isAdmin = req.user && req.user.role === 'admin';
  if (event.status === 'draft' && !isOwner && !isAdmin) {
    throw new AppError('Event not found.', 404);
  }

  let myRegistration = null;
  if (req.user) {
    myRegistration = await Registration.findOne({
      studentId: req.user._id,
      eventId: event._id
    });
  }

  const obj = event.toObject();
  obj.effectiveStatus = computeEffectiveStatus(obj);

  sendSuccess(res, {
    data: {
      event: obj,
      myRegistration
    }
  });
});

exports.createEvent = asyncHandler(async (req, res) => {
  const data = eventSchema.parse(req.body);

  if (new Date(data.registrationDeadline) < new Date(data.registrationStart)) {
    throw new AppError('Registration deadline must be after registration opening date.', 400);
  }

  const event = await Event.create({
    ...data,
    organizerId: req.user._id,
    moderationStatus: 'approved'
  });

  const populated = await event.populate('organizerId', 'fullName email department');

  sendSuccess(res, {
    statusCode: 201,
    message: 'Event created successfully.',
    data: { event: populated }
  });
});

exports.updateEvent = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.id);
  if (!event) throw new AppError('Event not found.', 404);

  const isOwner = event.organizerId.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== 'admin') {
    throw new AppError('You are not authorized to edit this event.', 403);
  }

  const updates = updateEventSchema.parse(req.body);
  const oldDate = event.date.toISOString().slice(0, 10);
  const oldVenue = event.venue;

  Object.assign(event, updates);
  await event.save();

  const newDate = event.date.toISOString().slice(0, 10);
  const dateChanged = oldDate !== newDate;
  const venueChanged = oldVenue !== event.venue;

  if (dateChanged || venueChanged) {
    const regs = await Registration.find({
      eventId: event._id,
      registrationStatus: { $in: ['confirmed', 'pending'] }
    }).select('studentId');

    if (regs.length > 0) {
      const changes = [
        dateChanged ? `date updated to ${newDate}` : null,
        venueChanged ? `venue updated to ${event.venue}` : null
      ]
        .filter(Boolean)
        .join(' and ');

      await Notification.insertMany(
        regs.map(r => ({
          userId: r.studentId,
          title: `Event Update: ${event.title}`,
          message: `Please note: ${changes}.`,
          type: 'event_update',
          relatedEventId: event._id
        }))
      );
    }
  }

  const populated = await event.populate('organizerId', 'fullName email department');
  sendSuccess(res, {
    message: 'Event updated successfully.',
    data: { event: populated }
  });
});

exports.deleteEvent = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.id);
  if (!event) throw new AppError('Event not found.', 404);

  const isOwner = event.organizerId.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== 'admin') {
    throw new AppError('You are not authorized to delete this event.', 403);
  }

  const activeRegistrations = await Registration.find({
    eventId: event._id,
    registrationStatus: { $in: ['confirmed', 'pending'] }
  });

  if (activeRegistrations.length > 0 && req.query.force !== 'true') {
    // Cancel the event instead of destroying registration history
    event.status = 'cancelled';
    await event.save();

    await Notification.insertMany(
      activeRegistrations.map(r => ({
        userId: r.studentId,
        title: `Event Cancelled: ${event.title}`,
        message: 'This event has been cancelled by the organizer. Your registration history is preserved.',
        type: 'cancellation',
        relatedEventId: event._id
      }))
    );

    return sendSuccess(res, {
      message: 'Event had active registrations, so it was marked as cancelled to preserve registration history.',
      data: { event }
    });
  }

  await Registration.deleteMany({ eventId: event._id });
  await event.deleteOne();

  sendSuccess(res, { message: 'Event deleted successfully.' });
});

exports.updateEventStatus = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.id);
  if (!event) throw new AppError('Event not found.', 404);

  const isOwner = event.organizerId.toString() === req.user._id.toString();
  const isAdmin = req.user.role === 'admin';
  if (!isOwner && !isAdmin) {
    throw new AppError('You are not authorized to update this event status.', 403);
  }

  const { status, moderationStatus, isFeatured } = req.body;
  const previousStatus = event.status;

  if (status !== undefined) {
    const valid = ['draft', 'published', 'registration_open', 'registration_closed', 'ongoing', 'completed', 'cancelled'];
    if (!valid.includes(status)) throw new AppError('Invalid event status.', 400);
    event.status = status;
  }

  if (isAdmin && moderationStatus !== undefined) {
    if (!['approved', 'pending_review', 'rejected'].includes(moderationStatus)) {
      throw new AppError('Invalid moderation status.', 400);
    }
    event.moderationStatus = moderationStatus;
  }

  if (isAdmin && typeof isFeatured === 'boolean') {
    event.isFeatured = isFeatured;
  }

  await event.save();

  if (previousStatus !== 'cancelled' && event.status === 'cancelled') {
    const regs = await Registration.find({
      eventId: event._id,
      registrationStatus: { $in: ['confirmed', 'pending'] }
    }).select('studentId');

    if (regs.length > 0) {
      await Notification.insertMany(
        regs.map(r => ({
          userId: r.studentId,
          title: `Event Cancelled: ${event.title}`,
          message: 'This event has been cancelled. Check My Registrations for details.',
          type: 'cancellation',
          relatedEventId: event._id
        }))
      );
    }
  }

  sendSuccess(res, {
    message: 'Event status updated.',
    data: { event }
  });
});
