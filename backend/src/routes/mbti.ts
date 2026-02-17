import { Router } from 'express';
import * as mbtiController from '../controllers/mbtiController';
import { authenticate } from '../middleware/auth';

const router = Router();

// All MBTI routes require authentication
router.use(authenticate);

// Get all MBTI test questions
router.get('/questions', mbtiController.getQuestions);

// Submit MBTI test answers
router.post('/submit', mbtiController.submitTest);

// Get user's MBTI result
router.get('/result', mbtiController.getResult);

// Get all possible MBTI types
router.get('/types', mbtiController.getTypes);

// Get user's MBTI preferences (which types they want to match with)
router.get('/preferences', mbtiController.getPreferences);

// Update user's MBTI preferences
router.put('/preferences', mbtiController.updatePreferences);

// Set MBTI type directly (skip test)
router.put('/type', mbtiController.setType);

export default router;
