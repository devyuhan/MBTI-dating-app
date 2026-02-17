import { Request, Response } from 'express';
import PushToken from '../models/PushToken';
import PushNotificationService from '../services/pushNotificationService';

interface RegisterTokenBody {
  token: string;
  deviceType?: string;
}

interface DeleteTokenBody {
  token: string;
}

/**
 * Register push token
 */
export const registerToken = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.userId;
    const { token, deviceType } = req.body as RegisterTokenBody;

    if (!token) {
      res.status(400).json({ error: 'Token is required' });
      return;
    }

    // Validate Expo push token format
    if (!token.startsWith('ExponentPushToken[') && !token.startsWith('ExpoPushToken[')) {
      res.status(400).json({ error: 'Invalid push token format' });
      return;
    }

    const pushToken = await PushToken.upsert(userId, token, deviceType || 'mobile');

    res.json({
      success: true,
      message: 'Push token registered successfully',
      pushToken
    });
  } catch (error) {
    console.error('Error registering push token:', error);
    res.status(500).json({ error: 'Failed to register push token' });
  }
};

/**
 * Delete push token
 */
export const deleteToken = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.userId;
    const { token } = req.body as DeleteTokenBody;

    if (!token) {
      res.status(400).json({ error: 'Token is required' });
      return;
    }

    await PushToken.deleteToken(userId, token);

    res.json({
      success: true,
      message: 'Push token deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting push token:', error);
    res.status(500).json({ error: 'Failed to delete push token' });
  }
};

/**
 * Get user's push tokens
 */
export const getTokens = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.userId;
    const tokens = await PushToken.getUserTokens(userId);

    res.json({ tokens });
  } catch (error) {
    console.error('Error getting push tokens:', error);
    res.status(500).json({ error: 'Failed to get push tokens' });
  }
};

/**
 * Send test notification
 */
export const sendTestNotification = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.userId;

    await PushNotificationService.sendTestNotification(userId);

    res.json({
      success: true,
      message: 'Test notification sent'
    });
  } catch (error) {
    console.error('Error sending test notification:', error);
    res.status(500).json({ error: 'Failed to send test notification' });
  }
};
