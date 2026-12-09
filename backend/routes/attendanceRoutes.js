const express = require('express');
const attendanceController = require('../controllers/attendanceController');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(authenticate, authorize('organizer', 'admin'));

router.get('/:eventId', attendanceController.getEventAttendance);
router.get('/:eventId/report', attendanceController.getAttendanceReport);
router.patch('/:registrationId', attendanceController.markAttendance);

module.exports = router;
