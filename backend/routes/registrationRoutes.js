const express = require('express');
const registrationController = require('../controllers/registrationController');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(authenticate);

router.get('/my', authorize('student', 'organizer', 'admin'), registrationController.getMyRegistrations);
router.get('/event/:eventId', authorize('organizer', 'admin'), registrationController.getEventRegistrations);
router.post('/:eventId', authorize('student'), registrationController.registerForEvent);
router.patch('/:id/status', authorize('organizer', 'admin'), registrationController.updateRegistrationStatus);
router.delete('/:id', authorize('student', 'admin'), registrationController.cancelRegistration);

module.exports = router;
