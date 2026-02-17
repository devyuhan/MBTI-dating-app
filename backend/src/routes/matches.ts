import { Router } from 'express';
import * as matchController from '../controllers/matchController';
import { authenticate } from '../middleware/auth';

const router = Router();

// All match routes require authentication
router.use(authenticate);

// Get potential matches (discover)
router.get('/discover', matchController.discover);

// Swipe on a user
router.post('/swipe', matchController.swipe);

// Get all matches
router.get('/', matchController.getMatches);

// Get users who liked you
router.get('/likes', matchController.getLikes);

// Undo the last swipe
router.post('/undo', matchController.undoSwipe);

// Unmatch with a user (keep parameterized routes last)
router.delete('/:matchId', matchController.unmatch);

export default router;
