import axios, { AxiosResponse } from 'axios';
import PushToken from '../models/PushToken';
import User from '../models/User';

const EXPO_PUSH_ENDPOINT = 'https://exp.host/--/api/v2/push/send';

/**
 * Push notification payload structure
 */
export interface PushNotification {
  title: string;
  body: string;
  data?: Record<string, unknown>;
}

/**
 * Information about a matched user for notification purposes
 */
export interface MatchedUserInfo {
  first_name: string;
  id: string;
  match_id: string;
}

/**
 * Message for Expo Push API
 */
interface ExpoPushMessage {
  to: string;
  sound: string;
  title: string;
  body: string;
  data: Record<string, unknown>;
  priority: string;
  channelId: string;
}

/**
 * Receipt from Expo Push API response
 */
interface ExpoPushReceipt {
  status: 'ok' | 'error';
  message?: string;
  details?: Record<string, unknown>;
}

/**
 * Response from Expo Push API
 */
interface ExpoPushResponse {
  data?: ExpoPushReceipt[];
  errors?: Array<{ message: string }>;
}

class PushNotificationService {
  /**
   * Send a push notification to a user
   */
  static async sendToUser(userId: string, notification: PushNotification): Promise<void> {
    try {
      // Get user's push tokens
      const tokens = await PushToken.getUserTokens(userId);

      if (tokens.length === 0) {
        console.log(`No push tokens found for user ${userId}`);
        return;
      }

      // Prepare messages for all tokens
      const messages: ExpoPushMessage[] = tokens.map(tokenData => ({
        to: tokenData.token,
        sound: 'default',
        title: notification.title,
        body: notification.body,
        data: notification.data || {},
        priority: 'high',
        channelId: 'default'
      }));

      // Send notifications
      await this.sendPushNotifications(messages);

      console.log(`Sent push notification to user ${userId} (${tokens.length} devices)`);
    } catch (error) {
      console.error('Error sending push notification:', error);
    }
  }

  /**
   * Send push notifications via Expo Push API
   */
  static async sendPushNotifications(messages: ExpoPushMessage[]): Promise<ExpoPushResponse> {
    try {
      const response: AxiosResponse<ExpoPushResponse> = await axios.post(EXPO_PUSH_ENDPOINT, messages, {
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        }
      });

      // Check for errors in response
      if (response.data && response.data.data) {
        response.data.data.forEach((receipt, index) => {
          if (receipt.status === 'error') {
            console.error(`Push notification error for token ${messages[index].to}:`, receipt.message);
          }
        });
      }

      return response.data;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      console.error('Error calling Expo Push API:', errorMessage);
      throw error;
    }
  }

  /**
   * Send new match notification
   */
  static async sendMatchNotification(userId: string, matchedUser: MatchedUserInfo): Promise<void> {
    // Check user's notification settings
    const settings = await User.getNotificationSettings(userId);

    if (!settings.pushEnabled) {
      console.log(`Push notifications disabled for user ${userId}`);
      return;
    }

    if (!settings.matchNotifications) {
      console.log(`Match notifications disabled for user ${userId}`);
      return;
    }

    const notification: PushNotification = {
      title: "It's a Match!",
      body: `You and ${matchedUser.first_name} liked each other!`,
      data: {
        type: 'match',
        matchId: matchedUser.match_id,
        userId: matchedUser.id
      }
    };

    await this.sendToUser(userId, notification);
  }

  /**
   * Send new message notification
   */
  static async sendMessageNotification(
    userId: string,
    senderName: string,
    message: string,
    matchId: string
  ): Promise<void> {
    // Check user's notification settings
    const settings = await User.getNotificationSettings(userId);

    if (!settings.pushEnabled) {
      console.log(`Push notifications disabled for user ${userId}`);
      return;
    }

    if (!settings.messageNotifications) {
      console.log(`Message notifications disabled for user ${userId}`);
      return;
    }

    // Check if this specific match is muted
    if (settings.mutedMatches.includes(matchId)) {
      console.log(`Match ${matchId} is muted for user ${userId}`);
      return;
    }

    const notification: PushNotification = {
      title: senderName,
      body: message.length > 100 ? message.substring(0, 100) + '...' : message,
      data: {
        type: 'message',
        matchId: matchId
      }
    };

    await this.sendToUser(userId, notification);
  }

  /**
   * Test notification (for debugging)
   */
  static async sendTestNotification(userId: string): Promise<void> {
    const notification: PushNotification = {
      title: 'Test Notification',
      body: 'This is a test notification from your dating app!',
      data: {
        type: 'test'
      }
    };

    await this.sendToUser(userId, notification);
  }
}

export default PushNotificationService;
