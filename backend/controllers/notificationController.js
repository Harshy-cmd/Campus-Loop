const Notification = require('../models/Notification');
const Event = require('../models/Event');
const Registration = require('../models/Registration');
const { AppError, sendSuccess, asyncHandler } = require('../utils/apiResponse');
const { announcementSchema } = require('../validators/schemas');

exports.getNotifications = asyncHandler(async (req, res) => {
  const notifications = await Notification.find({ userId: req.user._id })
    .populate('relatedEventId', 'title date venue')
    .sort({ createdAt: -1 })
    .limit(50);

  const unreadCount = await Notification.countDocuments({ userId: req.user._id, isRead: false });

  sendSuccess(res, {
    data: { notifications, unreadCount }
  });
});

exports.markAsRead = asyncHandler(async (req, res) => {
  const notification = await Notification.findOneAndUpdate(
    { _id: req.params.id, userId: req.user._id },
    { isRead: true },
    { new: true }
  );
  if (!notification) throw new AppError('Notification not found.', 404);

  sendSuccess(res, {
    message: 'Notification marked as read.',
    data: { notification }
  });
});

exports.markAllAsRead = asyncHandler(async (req, res) => {
  await Notification.updateMany({ userId: req.user._id, isRead: false }, { isRead: true });
  sendSuccess(res, { message: 'All notifications marked as read.' });
});

exports.sendEventAnnouncement = asyncHandler(async (req, res) => {
  const { eventId } = req.params;
  const { title, message } = announcementSchema.parse(req.body);

  const event = await Event.findById(eventId);
  if (!event) throw new AppError('Event not found.', 404);

  const isOwner = event.organizerId.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== 'admin') {
    throw new AppError('You are not authorized to send announcements for this event.', 403);
  }

  const regs = await Registration.find({
    eventId,
    registrationStatus: { $in: ['confirmed', 'pending'] }
  }).select('studentId');

  if (regs.length === 0) {
    return sendSuccess(res, {
      message: 'No active registrants to notify.',
      data: { recipientCount: 0 }
    });
  }

  await Notification.insertMany(
    regs.map(r => ({
      userId: r.studentId,
      title,
      message,
      type: 'announcement',
      relatedEventId: event._id
    }))
  );

  sendSuccess(res, {
    statusCode: 201,
    message: `Announcement sent to ${regs.length} participant(s).`,
    data: { recipientCount: regs.length }
  });
});
