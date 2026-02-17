import { Router } from 'express';
import * as blockController from '../controllers/blockController';
import { authenticate } from '../middleware/auth';

const router = Router();

// All routes require authentication
router.use(authenticate);

// Block a user
router.post('/', blockController.blockUser);

// Unblock a user
router.delete('/:blockedId', blockController.unblockUser);

// Get all blocked users
router.get('/', blockController.getBlockedUsers);

// Check if a user is blocked
router.get('/check/:otherUserId', blockController.checkBlocked);

export default router;
