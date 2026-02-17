import { Request, Response } from 'express';
import Message from '../models/Message';
import Match from '../models/Match';

interface GetMessagesParams {
  matchId: string;
}

interface GetMessagesQuery {
  limit?: string;
  offset?: string;
}

interface UnreadCountItem {
  match_id: string;
  unread_count: string;
}

/**
 * Get message history for a match
 */
export const getMessages = async (req: Request, res: Response): Promise<void> => {
  try {
    const { matchId } = req.params as unknown as GetMessagesParams;
    const userId = req.userId;
    const { limit = '50', offset = '0' } = req.query as GetMessagesQuery;

    // Verify user is part of this match
    const isInMatch = await Match.isUserInMatch(matchId, userId);
    if (!isInMatch) {
      res.status(403).json({ error: 'Not authorized to view these messages' });
      return;
    }

    const messages = await Message.getByMatchId(matchId, parseInt(limit), parseInt(offset));

    // Mark messages as read
    await Message.markAsRead(matchId, userId);

    res.json({ messages });
  } catch (error) {
    console.error('Error getting messages:', error);
    res.status(500).json({ error: 'Failed to get messages' });
  }
};

/**
 * Get unread message count
 */
export const getUnreadCount = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.userId;
    const count = await Message.getUnreadCount(userId);
    res.json({ count });
  } catch (error) {
    console.error('Error getting unread count:', error);
    res.status(500).json({ error: 'Failed to get unread count' });
  }
};

/**
 * Get unread count by match
 */
export const getUnreadCountByMatch = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.userId;
    const counts = await Message.getUnreadCountByMatch(userId);

    // Convert to object for easier lookup
    const countsByMatch: Record<string, number> = {};
    counts.forEach((item: UnreadCountItem) => {
      countsByMatch[item.match_id] = parseInt(item.unread_count);
    });

    res.json({ counts: countsByMatch });
  } catch (error) {
    console.error('Error getting unread counts by match:', error);
    res.status(500).json({ error: 'Failed to get unread counts' });
  }
};

/**
 * Mark messages as read for a match
 */
export const markAsRead = async (req: Request, res: Response): Promise<void> => {
  try {
    const { matchId } = req.params as unknown as GetMessagesParams;
    const userId = req.userId;

    // Verify user is part of this match
    const isInMatch = await Match.isUserInMatch(matchId, userId);
    if (!isInMatch) {
      res.status(403).json({ error: 'Not authorized' });
      return;
    }

    await Message.markAsRead(matchId, userId);
    res.json({ success: true });
  } catch (error) {
    console.error('Error marking messages as read:', error);
    res.status(500).json({ error: 'Failed to mark messages as read' });
  }
};
