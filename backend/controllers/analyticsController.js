const User = require('../models/User');
const Event = require('../models/Event');
const Registration = require('../models/Registration');
const { sendSuccess, asyncHandler } = require('../utils/apiResponse');

exports.getPublicSummary = asyncHandler(async (req, res) => {
  const [totalEvents, upcomingEvents, totalStudents, totalRegistrations] = await Promise.all([
    Event.countDocuments({ status: { $ne: 'draft' }, moderationStatus: 'approved' }),
    Event.countDocuments({ status: { $in: ['published', 'registration_open'] }, moderationStatus: 'approved' }),
    User.countDocuments({ role: 'student', accountStatus: 'active' }),
    Registration.countDocuments({ registrationStatus: { $in: ['confirmed', 'pending'] } })
  ]);

  sendSuccess(res, {
    data: {
      totalEvents,
      upcomingEvents,
      totalStudents,
      totalRegistrations
    }
  });
});

exports.getStudentAnalytics = asyncHandler(async (req, res) => {
  const registrations = await Registration.find({ studentId: req.user._id })
    .populate('eventId', 'title category date status venue');

  const active = registrations.filter(r => r.registrationStatus !== 'cancelled');
  const upcoming = active.filter(
    r => r.eventId && ['published', 'registration_open', 'registration_closed', 'ongoing'].includes(r.eventId.status)
  );
  const completed = active.filter(r => r.eventId && r.eventId.status === 'completed');
  const pending = active.filter(r => r.registrationStatus === 'pending');
  const attended = active.filter(r => r.attendanceStatus === 'present');

  const categoryMap = {};
  for (const r of active) {
    if (!r.eventId) continue;
    const cat = r.eventId.category;
    categoryMap[cat] = (categoryMap[cat] || 0) + 1;
  }

  sendSuccess(res, {
    data: {
      stats: {
        totalRegistrations: active.length,
        upcomingCount: upcoming.length,
        completedCount: completed.length,
        pendingCount: pending.length,
        attendedCount: attended.length
      },
      categoryBreakdown: Object.entries(categoryMap).map(([category, count]) => ({ category, count }))
    }
  });
});

exports.getOrganizerAnalytics = asyncHandler(async (req, res) => {
  const events = await Event.find({ organizerId: req.user._id }).sort({ date: 1 });
  const eventIds = events.map(e => e._id);

  const registrations = await Registration.find({
    eventId: { $in: eventIds },
    registrationStatus: { $ne: 'cancelled' }
  });

  const confirmed = registrations.filter(r => r.registrationStatus === 'confirmed');
  const presentCount = confirmed.filter(r => r.attendanceStatus === 'present').length;
  const markedCount = confirmed.filter(r => ['present', 'absent'].includes(r.attendanceStatus)).length;
  const attendancePercentage = markedCount > 0 ? Math.round((presentCount / markedCount) * 100) : 0;

  const registrationsByEvent = events.map(e => ({
    name: e.title.length > 22 ? `${e.title.slice(0, 22)}...` : e.title,
    registrations: e.registeredCount,
    capacity: e.capacity
  }));

  const categoryMap = {};
  for (const e of events) {
    categoryMap[e.category] = (categoryMap[e.category] || 0) + e.registeredCount;
  }

  sendSuccess(res, {
    data: {
      stats: {
        totalEvents: events.length,
        publishedEvents: events.filter(e => ['published', 'registration_open', 'registration_closed', 'ongoing'].includes(e.status)).length,
        draftEvents: events.filter(e => e.status === 'draft').length,
        upcomingEvents: events.filter(e => ['published', 'registration_open'].includes(e.status)).length,
        completedEvents: events.filter(e => e.status === 'completed').length,
        totalRegistrations: registrations.length,
        attendancePercentage
      },
      registrationsByEvent,
      categoryRegistrations: Object.entries(categoryMap).map(([category, count]) => ({ category, count }))
    }
  });
});

exports.getAdminAnalytics = asyncHandler(async (req, res) => {
  const [
    totalUsers,
    totalStudents,
    totalOrganizers,
    totalEvents,
    publishedEvents,
    upcomingEvents,
    completedEvents,
    totalRegistrations,
    events,
    users
  ] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ role: 'student' }),
    User.countDocuments({ role: 'organizer' }),
    Event.countDocuments(),
    Event.countDocuments({ status: { $in: ['published', 'registration_open', 'registration_closed', 'ongoing'] } }),
    Event.countDocuments({ status: { $in: ['published', 'registration_open'] } }),
    Event.countDocuments({ status: 'completed' }),
    Registration.countDocuments({ registrationStatus: { $ne: 'cancelled' } }),
    Event.find().select('category createdAt registeredCount status'),
    User.find().select('createdAt role')
  ]);

  const categoryMap = {};
  const monthEventMap = {};
  for (const e of events) {
    categoryMap[e.category] = (categoryMap[e.category] || 0) + 1;
    const monthKey = new Date(e.createdAt).toISOString().slice(0, 7);
    monthEventMap[monthKey] = (monthEventMap[monthKey] || 0) + 1;
  }

  const userGrowthMap = {};
  for (const u of users) {
    const monthKey = new Date(u.createdAt).toISOString().slice(0, 7);
    userGrowthMap[monthKey] = (userGrowthMap[monthKey] || 0) + 1;
  }

  sendSuccess(res, {
    data: {
      stats: {
        totalUsers,
        totalStudents,
        totalOrganizers,
        totalEvents,
        publishedEvents,
        upcomingEvents,
        completedEvents,
        totalRegistrations
      },
      categoryDistribution: Object.entries(categoryMap).map(([category, count]) => ({ category, count })),
      monthlyEvents: Object.entries(monthEventMap)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([month, count]) => ({ month, count })),
      userGrowth: Object.entries(userGrowthMap)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([month, count]) => ({ month, count }))
    }
  });
});
