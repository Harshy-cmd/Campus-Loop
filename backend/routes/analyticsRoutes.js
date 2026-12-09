const express = require('express');
const analyticsController = require('../controllers/analyticsController');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

router.get('/public', analyticsController.getPublicSummary);
router.get('/student', authenticate, authorize('student', 'organizer', 'admin'), analyticsController.getStudentAnalytics);
router.get('/organizer', authenticate, authorize('organizer', 'admin'), analyticsController.getOrganizerAnalytics);
router.get('/admin', authenticate, authorize('admin'), analyticsController.getAdminAnalytics);

module.exports = router;
