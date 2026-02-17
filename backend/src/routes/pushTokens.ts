import { Router } from 'express';
import * as pushTokenController from '../controllers/pushTokenController';
import { authenticate } from '../middleware/auth';

const router = Router();

// All routes require authentication
router.use(authenticate);

// Register push token
router.post('/register', pushTokenController.registerToken);

// Delete push token
router.delete('/delete', pushTokenController.deleteToken);

// Get user's push tokens
router.get('/', pushTokenController.getTokens);

// Send test notification
router.post('/test', pushTokenController.sendTestNotification);

export default router;
