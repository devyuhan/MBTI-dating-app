import { Request, Response } from 'express';
import User from '../models/User';
import Photo from '../models/Photo';
import PushNotificationService from '../services/pushNotificationService';

interface UpdateProfileBody {
  first_name?: string;
  last_name?: string;
  bio?: string;
  gender?: string;
  date_of_birth?: string;
  location_lat?: number;
  location_lng?: number;
  location_city?: string;
  location_country?: string;
  max_distance_km?: number;
  age_min?: number;
  age_max?: number;
}

interface UpdateLocationBody {
  latitude: number;
  longitude: number;
  city?: string;
  country?: string;
}

interface PublicProfileParams {
  userId: string;
}

/**
 * Get user profile
 */
export const getProfile = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.userId;

    const user = await User.findById(userId);
    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    // Get user photos
    const photos = await Photo.getUserPhotos(userId);

    res.json({
      user: {
        id: user.id,
        email: user.email,
        first_name: user.first_name,
        last_name: user.last_name,
        date_of_birth: user.date_of_birth,
        gender: user.gender,
        bio: user.bio,
        mbti_type: user.mbti_type,
        mbti_completed_at: user.mbti_completed_at,
        location_lat: user.location_lat,
        location_lng: user.location_lng,
        location_city: user.location_city,
        location_country: user.location_country,
        max_distance_km: user.max_distance_km,
        age_min: user.age_min,
        age_max: user.age_max,
        is_active: user.is_active,
        is_verified: user.is_verified,
        created_at: user.created_at,
        photos
      }
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ error: 'Failed to get profile' });
  }
};

/**
 * Update user profile
 */
export const updateProfile = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.userId;
    const updates = req.body as UpdateProfileBody;

    // Validate allowed fields
    const allowedFields = [
      'first_name',
      'last_name',
      'bio',
      'gender',
      'date_of_birth',
      'location_lat',
      'location_lng',
      'location_city',
      'location_country',
      'max_distance_km',
      'age_min',
      'age_max'
    ];

    // Filter out non-allowed fields
    const filteredUpdates: Record<string, unknown> = {};
    for (const key of Object.keys(updates)) {
      if (allowedFields.includes(key)) {
        filteredUpdates[key] = (updates as Record<string, unknown>)[key];
      }
    }

    if (Object.keys(filteredUpdates).length === 0) {
      res.status(400).json({ error: 'No valid fields to update' });
      return;
    }

    // Validate age range
    if (filteredUpdates.age_min !== undefined && filteredUpdates.age_max !== undefined) {
      if ((filteredUpdates.age_min as number) > (filteredUpdates.age_max as number)) {
        res.status(400).json({ error: 'Minimum age cannot be greater than maximum age' });
        return;
      }
      if ((filteredUpdates.age_min as number) < 18) {
        res.status(400).json({ error: 'Minimum age must be at least 18' });
        return;
      }
    }

    // Validate distance
    if (filteredUpdates.max_distance_km !== undefined) {
      const distance = filteredUpdates.max_distance_km as number;
      if (distance < 1 || distance > 500) {
        res.status(400).json({ error: 'Distance must be between 1 and 500 km' });
        return;
      }
    }

    // Update user
    const updatedUser = await User.update(userId, filteredUpdates);

    if (!updatedUser) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    res.json({
      message: 'Profile updated successfully',
      user: updatedUser
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ error: 'Failed to update profile' });
  }
};

/**
 * Update location
 */
export const updateLocation = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.userId;
    const { latitude, longitude, city, country } = req.body as UpdateLocationBody;

    if (!latitude || !longitude) {
      res.status(400).json({ error: 'Latitude and longitude are required' });
      return;
    }

    // Validate latitude and longitude
    if (latitude < -90 || latitude > 90) {
      res.status(400).json({ error: 'Invalid latitude' });
      return;
    }
    if (longitude < -180 || longitude > 180) {
      res.status(400).json({ error: 'Invalid longitude' });
      return;
    }

    const updates = {
      location_lat: latitude,
      location_lng: longitude,
      location_city: city,
      location_country: country
    };

    const updatedUser = await User.update(userId, updates);
    if (!updatedUser) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    res.json({
      message: 'Location updated successfully',
      location: {
        latitude: updatedUser.location_lat,
        longitude: updatedUser.location_lng,
        city: updatedUser.location_city,
        country: updatedUser.location_country
      }
    });
  } catch (error) {
    console.error('Update location error:', error);
    res.status(500).json({ error: 'Failed to update location' });
  }
};

/**
 * Get public profile (for viewing other users)
 */
export const getPublicProfile = async (req: Request, res: Response): Promise<void> => {
  try {
    const { userId } = req.params as unknown as PublicProfileParams;

    const user = await User.findById(userId);
    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    // Get user photos
    const photos = await Photo.getUserPhotos(userId);

    // Calculate age from date_of_birth
    const age = Math.floor(
      (Date.now() - new Date(user.date_of_birth).getTime()) / (365.25 * 24 * 60 * 60 * 1000)
    );

    // Return only public information
    res.json({
      user: {
        id: user.id,
        first_name: user.first_name,
        age,
        gender: user.gender,
        bio: user.bio,
        mbti_type: user.mbti_type,
        location_city: user.location_city,
        photos
      }
    });
  } catch (error) {
    console.error('Get public profile error:', error);
    res.status(500).json({ error: 'Failed to get profile' });
  }
};

/**
 * Delete user account
 */
export const deleteAccount = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.userId;

    // Delete user (cascade will delete related data)
    await User.delete(userId);

    res.json({
      success: true,
      message: 'Account deleted successfully'
    });
  } catch (error) {
    console.error('Delete account error:', error);
    res.status(500).json({ error: 'Failed to delete account' });
  }
};

/**
 * Get notification settings
 */
export const getNotificationSettings = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.userId;
    const settings = await User.getNotificationSettings(userId);

    res.json({ settings });
  } catch (error) {
    console.error('Get notification settings error:', error);
    res.status(500).json({ error: 'Failed to get notification settings' });
  }
};

/**
 * Update notification settings
 */
export const updateNotificationSettings = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.userId;
    const { pushEnabled, matchNotifications, messageNotifications } = req.body;

    const updates: Record<string, boolean> = {};

    if (typeof pushEnabled === 'boolean') {
      updates.pushEnabled = pushEnabled;
    }
    if (typeof matchNotifications === 'boolean') {
      updates.matchNotifications = matchNotifications;
    }
    if (typeof messageNotifications === 'boolean') {
      updates.messageNotifications = messageNotifications;
    }

    if (Object.keys(updates).length === 0) {
      res.status(400).json({ error: 'No valid settings to update' });
      return;
    }

    const settings = await User.updateNotificationSettings(userId, updates);

    res.json({
      message: 'Notification settings updated',
      settings
    });
  } catch (error) {
    console.error('Update notification settings error:', error);
    res.status(500).json({ error: 'Failed to update notification settings' });
  }
};

/**
 * Mute notifications for a specific match
 */
export const muteMatch = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.userId;
    const matchId = req.params.matchId as string;

    if (!matchId) {
      res.status(400).json({ error: 'Match ID is required' });
      return;
    }

    const settings = await User.muteMatch(userId, matchId);

    res.json({
      message: 'Match muted',
      settings
    });
  } catch (error) {
    console.error('Mute match error:', error);
    res.status(500).json({ error: 'Failed to mute match' });
  }
};

/**
 * Unmute notifications for a specific match
 */
export const unmuteMatch = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.userId;
    const matchId = req.params.matchId as string;

    if (!matchId) {
      res.status(400).json({ error: 'Match ID is required' });
      return;
    }

    const settings = await User.unmuteMatch(userId, matchId);

    res.json({
      message: 'Match unmuted',
      settings
    });
  } catch (error) {
    console.error('Unmute match error:', error);
    res.status(500).json({ error: 'Failed to unmute match' });
  }
};

/**
 * Send a test push notification to the current user
 */
export const sendTestNotification = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.userId;

    await PushNotificationService.sendTestNotification(userId);

    res.json({
      success: true,
      message: 'Test notification sent. Check your device!'
    });
  } catch (error) {
    console.error('Send test notification error:', error);
    res.status(500).json({ error: 'Failed to send test notification' });
  }
};
