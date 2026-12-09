const express = require('express');
const userController = require('../controllers/userController');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(authenticate);

router.get('/profile', userController.getProfile);
router.put('/profile', userController.updateProfile);

router.get('/', authorize('admin'), userController.listUsers);
router.post('/organizers', authorize('admin'), userController.createPrivilegedUser);
router.get('/:id', authorize('admin'), userController.getUserById);
router.patch('/:id/status', authorize('admin'), userController.updateUserStatus);

module.exports = router;
