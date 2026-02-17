import { Request, Response } from 'express';
import Block from '../models/Block';
import Match from '../models/Match';
import Message from '../models/Message';

interface BlockUserBody {
  blockedId: string;
  reason?: string;
}

interface UnblockParams {
  blockedId: string;
}

interface CheckBlockedParams {
  otherUserId: string;
}

/**
 * Block a user
 */
export const blockUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const blockerId = req.userId;
    const { blockedId, reason } = req.body as BlockUserBody;

    if (!blockedId) {
      res.status(400).json({ error: 'Blocked user ID is required' });
      return;
    }

    // Can't block yourself
    if (blockerId === blockedId) {
      res.status(400).json({ error: 'Cannot block yourself' });
      return;
    }

    // Block the user
    const block = await Block.create(blockerId, blockedId, reason);

    // If they have a match, delete it
    const isMatched = await Match.areMatched(blockerId, blockedId);
    if (isMatched) {
      await Match.delete(blockerId, blockedId);
    }

    res.json({
      success: true,
      block,
      message: 'User blocked successfully'
    });
  } catch (error) {
    console.error('Error blocking user:', error);
    res.status(500).json({ error: 'Failed to block user' });
  }
};

/**
 * Unblock a user
 */
export const unblockUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const blockerId = req.userId;
    const { blockedId } = req.params as unknown as UnblockParams;

    if (!blockedId) {
      res.status(400).json({ error: 'Blocked user ID is required' });
      return;
    }

    const result = await Block.delete(blockerId, blockedId);

    if (!result) {
      res.status(404).json({ error: 'Block not found' });
      return;
    }

    res.json({
      success: true,
      message: 'User unblocked successfully'
    });
  } catch (error) {
    console.error('Error unblocking user:', error);
    res.status(500).json({ error: 'Failed to unblock user' });
  }
};

/**
 * Get all blocked users
 */
export const getBlockedUsers = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.userId;
    const blockedUsers = await Block.getBlockedUsers(userId);

    res.json({ blockedUsers });
  } catch (error) {
    console.error('Error getting blocked users:', error);
    res.status(500).json({ error: 'Failed to get blocked users' });
  }
};

/**
 * Check if a user is blocked
 */
export const checkBlocked = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.userId;
    const { otherUserId } = req.params as { otherUserId: string };

    const isBlocked = await Block.isBlocked(userId, otherUserId);

    res.json({ isBlocked });
  } catch (error) {
    console.error('Error checking block status:', error);
    res.status(500).json({ error: 'Failed to check block status' });
  }
};
