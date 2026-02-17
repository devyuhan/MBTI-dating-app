import { Request, Response } from 'express';
import Match from '../models/Match';
import Swipe from '../models/Swipe';
import Photo from '../models/Photo';
import User from '../models/User';
import { getDiscoverUsers, calculateAge, getUserProfile } from '../services/matchingService';
import PushNotificationService from '../services/pushNotificationService';

interface SwipeBody {
  targetUserId: string;
  direction: 'like' | 'pass';
}

interface DiscoverQuery {
  limit?: string;
}

/**
 * Get potential matches (discover screen)
 */
export const discover = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.userId;
    const { limit } = req.query as DiscoverQuery;
    const limitNum = parseInt(limit || '20') || 20;

    const users = await getDiscoverUsers(userId, limitNum);

    res.json({
      profiles: users,
      hasMore: users.length === limitNum
    });
  } catch (error) {
    console.error('Discover error:', error);
    res.status(500).json({ error: 'Failed to get potential matches' });
  }
};

/**
 * Swipe on a user (like or pass)
 */
export const swipe = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.userId;
    const { targetUserId, direction } = req.body as SwipeBody;

    // Validate input
    if (!targetUserId || !direction) {
      res.status(400).json({ error: 'targetUserId and direction are required' });
      return;
    }

    if (direction !== 'like' && direction !== 'pass') {
      res.status(400).json({ error: 'direction must be "like" or "pass"' });
      return;
    }

    if (userId === targetUserId) {
      res.status(400).json({ error: 'Cannot swipe on yourself' });
      return;
    }

    // Check if already swiped
    const existingSwipe = await Swipe.hasSwipedOn(userId, targetUserId);
    if (existingSwipe) {
      res.status(400).json({ error: 'Already swiped on this user' });
      return;
    }

    // Create swipe
    await Swipe.create(userId, targetUserId, direction);

    // If it's a like, check for mutual like
    let isMatch = false;
    let match: { id: string; matched_at: string } | null = null;

    if (direction === 'like') {
      const isMutual = await Swipe.isMutualLike(userId, targetUserId);

      if (isMutual) {
        // Create match
        const createdMatch = await Match.create(userId, targetUserId);
        if (!createdMatch) {
          res.status(500).json({ error: 'Failed to create match' });
          return;
        }
        match = createdMatch;
        isMatch = true;

        // Send push notifications to both users
        try {
          const currentUser = await User.findById(userId);
          const targetUser = await User.findById(targetUserId);

          if (currentUser && targetUser) {
            // Notify the target user
            PushNotificationService.sendMatchNotification(targetUserId, {
              first_name: currentUser.first_name,
              id: userId,
              match_id: match.id
            });

            // Notify the current user
            PushNotificationService.sendMatchNotification(userId, {
              first_name: targetUser.first_name,
              id: targetUserId,
              match_id: match.id
            });
          }
        } catch (notificationError) {
          console.error('Error sending match notifications:', notificationError);
          // Don't fail the request if notifications fail
        }
      }
    }

    res.json({
      message: 'Swipe recorded successfully',
      direction,
      isMatch,
      match: isMatch && match ? {
        id: match.id,
        matched_user_id: targetUserId,
        matched_at: match.matched_at
      } : null
    });
  } catch (error) {
    console.error('Swipe error:', error);
    res.status(500).json({ error: 'Failed to record swipe' });
  }
};

/**
 * Get all matches for the current user
 */
export const getMatches = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.userId;

    const matches = await Match.getUserMatches(userId);

    // Get photos for each match and return flat MatchWithUser structure
    const matchesWithPhotos = await Promise.all(
      matches.map(async (match) => {
        const photos = await Photo.getUserPhotos(match.matched_user_id);

        return {
          id: match.id,
          matched_at: match.matched_at,
          matched_user_id: match.matched_user_id,
          first_name: match.first_name,
          date_of_birth: match.date_of_birth,
          gender: match.gender,
          bio: match.bio,
          mbti_type: match.mbti_type,
          location_city: match.location_city,
          last_active: match.last_active,
          photos
        };
      })
    );

    res.json({
      matches: matchesWithPhotos
    });
  } catch (error) {
    console.error('Get matches error:', error);
    res.status(500).json({ error: 'Failed to get matches' });
  }
};

/**
 * Unmatch with a user
 */
export const unmatch = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.userId;
    const { matchId } = req.params as { matchId: string };

    // Check if user is part of this match
    const isInMatch = await Match.isUserInMatch(matchId, userId);
    if (!isInMatch) {
      res.status(403).json({ error: 'You are not part of this match' });
      return;
    }

    // Get match details
    const match = await Match.findById(matchId);
    if (!match) {
      res.status(404).json({ error: 'Match not found' });
      return;
    }

    // Get the other user's ID
    const otherUserId = match.user1_id === userId ? match.user2_id : match.user1_id;

    // Delete match
    await Match.delete(userId, otherUserId);

    res.json({ message: 'Unmatched successfully' });
  } catch (error) {
    console.error('Unmatch error:', error);
    res.status(500).json({ error: 'Failed to unmatch' });
  }
};

/**
 * Get users who liked you
 */
export const getLikes = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.userId;

    const likes = await Swipe.getUsersWhoLiked(userId);

    // Enrich with photos and age
    const likesWithDetails = await Promise.all(
      likes.map(async (like) => {
        const photos = await Photo.getUserPhotos(like.swiper_id);
        const age = calculateAge(like.date_of_birth);

        return {
          id: like.swiper_id,
          first_name: like.first_name,
          age,
          gender: like.gender,
          mbti_type: like.mbti_type,
          location_city: like.location_city,
          liked_at: like.created_at,
          photos
        };
      })
    );

    res.json({
      likes: likesWithDetails,
      count: likesWithDetails.length
    });
  } catch (error) {
    console.error('Get likes error:', error);
    res.status(500).json({ error: 'Failed to get likes' });
  }
};

/**
 * Undo the last swipe
 */
export const undoSwipe = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.userId;

    // 1. Get last swipe
    const lastSwipe = await Swipe.getLastSwipe(userId);

    if (!lastSwipe) {
      res.status(400).json({ error: 'No swipe to undo' });
      return;
    }

    // 2. Check if it resulted in a match (can't undo matches)
    const isMatch = await Match.areMatched(userId, lastSwipe.swiped_id);
    if (isMatch) {
      res.status(400).json({ error: 'Cannot undo a match. Use unmatch instead.' });
      return;
    }

    // 3. Delete the swipe
    await Swipe.delete(userId, lastSwipe.swiped_id);

    // 4. Get the user profile to return
    const profile = await getUserProfile(lastSwipe.swiped_id, userId);

    res.json({
      success: true,
      message: 'Swipe undone',
      profile
    });
  } catch (error) {
    console.error('Undo swipe error:', error);
    res.status(500).json({ error: 'Failed to undo swipe' });
  }
};
