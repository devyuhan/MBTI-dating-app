import { Request, Response } from 'express';
import MBTI from '../models/MBTI';
import User from '../models/User';
import { mbtiQuestions, calculateMBTI, getAllMBTITypes } from '../utils/mbtiQuestions';
import { MBTIType } from '../types/models';

interface TestResponse {
  questionId: number;
  answer: 'A' | 'B';
}

interface SubmitTestBody {
  responses: TestResponse[];
}

interface UpdatePreferencesBody {
  preferences: string[];
}

interface SetTypeBody {
  mbtiType: string;
}

/**
 * Get all MBTI test questions
 */
export const getQuestions = async (req: Request, res: Response): Promise<void> => {
  try {
    // Return questions without scores (don't expose scoring logic to client)
    const questions = mbtiQuestions.map((q: { id: number; question: string; answerA: string; answerB: string }) => ({
      id: q.id,
      question: q.question,
      answerA: q.answerA,
      answerB: q.answerB
    }));

    res.json({ questions });
  } catch (error) {
    console.error('Get questions error:', error);
    res.status(500).json({ error: 'Failed to get questions' });
  }
};

/**
 * Submit MBTI test and calculate result
 */
export const submitTest = async (req: Request, res: Response): Promise<void> => {
  try {
    const { responses } = req.body as SubmitTestBody;
    const userId = req.userId;

    // Validate responses
    if (!responses || !Array.isArray(responses)) {
      res.status(400).json({ error: 'Invalid responses format' });
      return;
    }

    if (responses.length !== 70) {
      res.status(400).json({ error: 'All 70 questions must be answered' });
      return;
    }

    // Validate each response
    for (const response of responses) {
      if (!response.questionId || !response.answer) {
        res.status(400).json({ error: 'Invalid response format' });
        return;
      }
      if (response.answer !== 'A' && response.answer !== 'B') {
        res.status(400).json({ error: 'Answer must be A or B' });
        return;
      }
    }

    // Calculate MBTI type
    const mbtiType = calculateMBTI(responses);

    // Save test responses to database
    await MBTI.saveTestResponses(userId, responses);

    // Update user's MBTI type
    await MBTI.updateUserMBTI(userId, mbtiType);

    // Get updated user info
    const user = await User.findById(userId);
    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    res.json({
      message: 'MBTI test completed successfully',
      mbtiType,
      user: {
        id: user.id,
        email: user.email,
        first_name: user.first_name,
        mbti_type: user.mbti_type,
        mbti_completed_at: user.mbti_completed_at
      }
    });
  } catch (error) {
    console.error('Submit test error:', error);
    res.status(500).json({ error: 'Failed to submit test' });
  }
};

/**
 * Get user's MBTI preferences
 */
export const getPreferences = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.userId;

    const preferences = await MBTI.getUserPreferences(userId);

    res.json({ preferences });
  } catch (error) {
    console.error('Get preferences error:', error);
    res.status(500).json({ error: 'Failed to get preferences' });
  }
};

/**
 * Update user's MBTI preferences
 */
export const updatePreferences = async (req: Request, res: Response): Promise<void> => {
  try {
    const { preferences } = req.body as UpdatePreferencesBody;
    const userId = req.userId;

    // Validate preferences
    if (!Array.isArray(preferences)) {
      res.status(400).json({ error: 'Preferences must be an array' });
      return;
    }

    // Validate each preference is a valid MBTI type
    const validTypes = getAllMBTITypes();
    for (const type of preferences) {
      if (!validTypes.includes(type as MBTIType)) {
        res.status(400).json({ error: `Invalid MBTI type: ${type}` });
        return;
      }
    }

    // Check for duplicates
    const uniquePreferences = [...new Set(preferences)] as MBTIType[];
    if (uniquePreferences.length !== preferences.length) {
      res.status(400).json({ error: 'Duplicate preferences found' });
      return;
    }

    // Update preferences
    await MBTI.updateUserPreferences(userId, uniquePreferences);

    res.json({
      message: 'Preferences updated successfully',
      preferences: uniquePreferences
    });
  } catch (error) {
    console.error('Update preferences error:', error);
    res.status(500).json({ error: 'Failed to update preferences' });
  }
};

/**
 * Get all possible MBTI types
 */
export const getTypes = async (req: Request, res: Response): Promise<void> => {
  try {
    const types = getAllMBTITypes();
    res.json({ types });
  } catch (error) {
    console.error('Get types error:', error);
    res.status(500).json({ error: 'Failed to get types' });
  }
};

/**
 * Get user's MBTI test result
 */
export const getResult = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.userId;

    const user = await User.findById(userId);
    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    if (!user.mbti_type) {
      res.status(404).json({ error: 'User has not completed MBTI test' });
      return;
    }

    res.json({
      mbtiType: user.mbti_type,
      completedAt: user.mbti_completed_at
    });
  } catch (error) {
    console.error('Get result error:', error);
    res.status(500).json({ error: 'Failed to get result' });
  }
};

/**
 * Set MBTI type directly (skip test)
 */
export const setType = async (req: Request, res: Response): Promise<void> => {
  try {
    const { mbtiType } = req.body as SetTypeBody;
    const userId = req.userId;

    // Validate MBTI type
    if (!mbtiType) {
      res.status(400).json({ error: 'MBTI type is required' });
      return;
    }

    const validTypes = getAllMBTITypes();
    const upperType = mbtiType.toUpperCase() as MBTIType;
    if (!validTypes.includes(upperType)) {
      res.status(400).json({ error: `Invalid MBTI type: ${mbtiType}` });
      return;
    }

    // Update user's MBTI type
    await MBTI.updateUserMBTI(userId, upperType);

    // Get updated user info
    const user = await User.findById(userId);
    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    res.json({
      message: 'MBTI type set successfully',
      mbtiType: user.mbti_type,
      user: {
        id: user.id,
        email: user.email,
        first_name: user.first_name,
        mbti_type: user.mbti_type,
        mbti_completed_at: user.mbti_completed_at
      }
    });
  } catch (error) {
    console.error('Set type error:', error);
    res.status(500).json({ error: 'Failed to set MBTI type' });
  }
};
