const express = require('express');
const eventController = require('../controllers/eventController');
const { authenticate, optionalAuth, authorize } = require('../middleware/auth');

const router = express.Router();

router.get('/', optionalAuth, eventController.listEvents);
router.get('/:id', optionalAuth, eventController.getEventById);

router.post('/', authenticate, authorize('organizer', 'admin'), eventController.createEvent);
router.put('/:id', authenticate, authorize('organizer', 'admin'), eventController.updateEvent);
router.delete('/:id', authenticate, authorize('organizer', 'admin'), eventController.deleteEvent);
router.patch('/:id/status', authenticate, authorize('organizer', 'admin'), eventController.updateEventStatus);

module.exports = router;
