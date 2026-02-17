import { Router } from 'express';
import * as messageController from '../controllers/messageController';
import { authenticate } from '../middleware/auth';

const router = Router();

// All routes require authentication
router.use(authenticate);

// Get message history for a match
router.get('/:matchId', messageController.getMessages);

// Mark messages as read
router.put('/:matchId/read', messageController.markAsRead);

// Get unread message count
router.get('/unread/count', messageController.getUnreadCount);

// Get unread count by match
router.get('/unread/by-match', messageController.getUnreadCountByMatch);

export default router;
