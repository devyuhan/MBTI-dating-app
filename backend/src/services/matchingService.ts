import { pool } from '../config/database';
import { QueryResult } from 'pg';
import User from '../models/User';
import MBTI from '../models/MBTI';
import Swipe from '../models/Swipe';
import { MBTIType, Photo } from '../types/models';

/**
 * Profile data returned for discovery/matching
 */
export interface DiscoverProfile {
  id: string;
  first_name: string;
  age: number;
  gender: string | null;
  bio: string | null;
  mbti_type: MBTIType | null;
  location_city: string | null;
  distance_km: number;
  last_active: string | null;
  photos?: Photo[];
}

/**
 * Raw user row from database query with distance calculation
 */
interface MatchQueryRow {
  id: string;
  first_name: string;
  date_of_birth: string;
  gender: string | null;
  bio: string | null;
  mbti_type: MBTIType | null;
  location_lat: number;
  location_lng: number;
  location_city: string | null;
  location_country: string | null;
  last_active: string | null;
  distance_km: number;
}

/**
 * Convert degrees to radians
 */
function toRad(degrees: number): number {
  return degrees * (Math.PI / 180);
}

/**
 * Calculate distance between two points using Haversine formula
 * Returns distance in kilometers
 */
export function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Earth's radius in km
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Calculate age from date of birth
 */
export function calculateAge(dateOfBirth: string): number {
  const today = new Date();
  const birthDate = new Date(dateOfBirth);
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();

  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }

  return age;
}

/**
 * Find potential matches for a user
 * Filters by MBTI preferences, location, age, and excludes already swiped users
 */
export async function findPotentialMatches(userId: string, limit: number = 20): Promise<DiscoverProfile[]> {
  try {
    // Get current user's data
    const currentUser = await User.findById(userId);

    if (!currentUser) {
      throw new Error('User not found');
    }

    // Check if user has location set
    if (!currentUser.location_lat || !currentUser.location_lng) {
      return [];
    }

    // Get user's MBTI preferences
    const preferences = await MBTI.getUserPreferences(userId);

    if (!preferences || preferences.length === 0) {
      // No preferences set, return empty array
      return [];
    }

    // Get users already swiped on
    const swipedUserIds = await Swipe.getSwipedUserIds(userId);

    // Get blocked users
    const blockedQuery = `
      SELECT blocked_id FROM blocks WHERE blocker_id = $1
      UNION
      SELECT blocker_id FROM blocks WHERE blocked_id = $1
    `;
    const blockedResult: QueryResult<{ blocked_id?: string; blocker_id?: string }> = await pool.query(blockedQuery, [userId]);
    const blockedUserIds = blockedResult.rows.map(row => row.blocked_id || row.blocker_id).filter((id): id is string => id !== undefined);

    // Combine excluded user IDs
    const excludedIds = [...swipedUserIds, ...blockedUserIds, userId];

    // Build the query with distance calculation using a subquery
    const query = `
      SELECT * FROM (
        SELECT
          u.id,
          u.first_name,
          u.date_of_birth,
          u.gender,
          u.bio,
          u.mbti_type,
          u.location_lat,
          u.location_lng,
          u.location_city,
          u.location_country,
          u.last_active,
          (6371 * acos(
            LEAST(1.0, cos(radians($1)) * cos(radians(u.location_lat)) *
            cos(radians(u.location_lng) - radians($2)) +
            sin(radians($1)) * sin(radians(u.location_lat)))
          )) AS distance_km
        FROM users u
        WHERE u.id != $3
          AND u.is_active = true
          AND u.mbti_type = ANY($4::varchar[])
          AND u.id NOT IN (SELECT unnest($5::uuid[]))
          AND u.location_lat IS NOT NULL
          AND u.location_lng IS NOT NULL
          AND u.mbti_type IS NOT NULL
      ) AS filtered_users
      WHERE distance_km <= $6
      ORDER BY distance_km ASC, last_active DESC
      LIMIT $7
    `;

    const values = [
      currentUser.location_lat,
      currentUser.location_lng,
      userId,
      preferences,
      excludedIds.length > 0 ? excludedIds : [userId], // Avoid empty array
      currentUser.max_distance_km,
      limit
    ];

    const result: QueryResult<MatchQueryRow> = await pool.query(query, values);

    // Filter by age range and enrich with additional data
    const matches: DiscoverProfile[] = result.rows
      .map(user => {
        const age = calculateAge(user.date_of_birth);

        // Filter by age range
        if (age < (currentUser.age_min ?? 18) || age > (currentUser.age_max ?? 100)) {
          return null;
        }

        return {
          id: user.id,
          first_name: user.first_name,
          age,
          gender: user.gender,
          bio: user.bio,
          mbti_type: user.mbti_type,
          location_city: user.location_city,
          distance_km: Math.round(user.distance_km),
          last_active: user.last_active
        };
      })
      .filter((user): user is DiscoverProfile => user !== null);

    return matches;
  } catch (error) {
    console.error('Error finding potential matches:', error);
    throw error;
  }
}

/**
 * Get recommended matches with photos
 */
export async function getDiscoverUsers(userId: string, limit: number = 20): Promise<DiscoverProfile[]> {
  const matches = await findPotentialMatches(userId, limit);

  // Get photos for each match
  const matchesWithPhotos = await Promise.all(
    matches.map(async (match) => {
      const photosQuery = 'SELECT * FROM photos WHERE user_id = $1 ORDER BY order_index ASC';
      const photosResult: QueryResult<Photo> = await pool.query(photosQuery, [match.id]);

      return {
        ...match,
        photos: photosResult.rows
      };
    })
  );

  return matchesWithPhotos;
}

/**
 * Get a single user profile by ID (for undo feature)
 */
export async function getUserProfile(userId: string, requesterId: string): Promise<DiscoverProfile | null> {
  try {
    // Get requester's location for distance calculation
    const requester = await User.findById(requesterId);
    if (!requester || !requester.location_lat || !requester.location_lng) {
      return null;
    }

    const query = `
      SELECT
        u.id,
        u.first_name,
        u.date_of_birth,
        u.gender,
        u.bio,
        u.mbti_type,
        u.location_lat,
        u.location_lng,
        u.location_city,
        u.last_active
      FROM users u
      WHERE u.id = $1 AND u.is_active = true
    `;

    const result: QueryResult<MatchQueryRow> = await pool.query(query, [userId]);
    const user = result.rows[0];

    if (!user) {
      return null;
    }

    // Calculate age and distance
    const age = calculateAge(user.date_of_birth);
    const distance_km = user.location_lat && user.location_lng
      ? Math.round(calculateDistance(
          requester.location_lat,
          requester.location_lng,
          user.location_lat,
          user.location_lng
        ))
      : 0;

    // Get photos
    const photosQuery = 'SELECT * FROM photos WHERE user_id = $1 ORDER BY order_index ASC';
    const photosResult: QueryResult<Photo> = await pool.query(photosQuery, [userId]);

    return {
      id: user.id,
      first_name: user.first_name,
      age,
      gender: user.gender,
      bio: user.bio,
      mbti_type: user.mbti_type,
      location_city: user.location_city,
      distance_km,
      last_active: user.last_active,
      photos: photosResult.rows
    };
  } catch (error) {
    console.error('Error getting user profile:', error);
    throw error;
  }
}

export default {
  findPotentialMatches,
  getDiscoverUsers,
  getUserProfile,
  calculateDistance,
  calculateAge
};
