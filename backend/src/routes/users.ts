import { Router } from 'express';
import * as userController from '../controllers/userController';
import { authenticate } from '../middleware/auth';

const router = Router();

// All user routes require authentication
router.use(authenticate);

// Get own profile
router.get('/profile', userController.getProfile);

// Update profile
router.put('/profile', userController.updateProfile);

// Update location
router.put('/location', userController.updateLocation);

// Delete account
router.delete('/account', userController.deleteAccount);

// Notification settings
router.get('/notification-settings', userController.getNotificationSettings);
router.put('/notification-settings', userController.updateNotificationSettings);
router.post('/notification-settings/mute/:matchId', userController.muteMatch);
router.post('/notification-settings/unmute/:matchId', userController.unmuteMatch);

// Test push notification
router.post('/test-notification', userController.sendTestNotification);

// Get public profile of another user
router.get('/:userId', userController.getPublicProfile);

export default router;
