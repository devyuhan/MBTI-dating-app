import { pool } from '../config/database';
import { QueryResult } from 'pg';
import { Swipe, SwipeStats, MBTIType } from '../types/models';

interface UserWhoLiked {
  swiper_id: string;
  first_name: string;
  date_of_birth: string;
  gender: string | null;
  mbti_type: MBTIType | null;
  location_city: string | null;
  created_at: string;
}

class SwipeModel {
  /**
   * Create a swipe (like or pass)
   */
  static async create(swiperId: string, swipedId: string, direction: 'like' | 'pass'): Promise<Swipe> {
    const query = `
      INSERT INTO swipes (swiper_id, swiped_id, direction)
      VALUES ($1, $2, $3)
      ON CONFLICT (swiper_id, swiped_id)
      DO UPDATE SET direction = $3, created_at = NOW()
      RETURNING *
    `;

    const result: QueryResult<Swipe> = await pool.query(query, [swiperId, swipedId, direction]);
    return result.rows[0];
  }

  /**
   * Check if user has already swiped on another user
   */
  static async hasSwipedOn(swiperId: string, swipedId: string): Promise<Swipe | null> {
    const query = `
      SELECT * FROM swipes
      WHERE swiper_id = $1 AND swiped_id = $2
    `;

    const result: QueryResult<Swipe> = await pool.query(query, [swiperId, swipedId]);
    return result.rows[0] || null;
  }

  /**
   * Check if two users liked each other (mutual like)
   */
  static async isMutualLike(user1Id: string, user2Id: string): Promise<boolean> {
    const query = `
      SELECT EXISTS(
        SELECT 1 FROM swipes s1
        JOIN swipes s2 ON s1.swiper_id = s2.swiped_id AND s1.swiped_id = s2.swiper_id
        WHERE s1.swiper_id = $1 AND s1.swiped_id = $2
        AND s1.direction = 'like' AND s2.direction = 'like'
      )
    `;

    const result: QueryResult<{ exists: boolean }> = await pool.query(query, [user1Id, user2Id]);
    return result.rows[0].exists;
  }

  /**
   * Get all users that a user has swiped on
   */
  static async getSwipedUserIds(swiperId: string): Promise<string[]> {
    const query = `
      SELECT swiped_id FROM swipes
      WHERE swiper_id = $1
    `;

    const result: QueryResult<{ swiped_id: string }> = await pool.query(query, [swiperId]);
    return result.rows.map(row => row.swiped_id);
  }

  /**
   * Get all users who liked a specific user
   */
  static async getUsersWhoLiked(userId: string): Promise<UserWhoLiked[]> {
    const query = `
      SELECT
        s.swiper_id,
        u.first_name,
        u.date_of_birth,
        u.gender,
        u.mbti_type,
        u.location_city,
        s.created_at
      FROM swipes s
      JOIN users u ON s.swiper_id = u.id
      WHERE s.swiped_id = $1 AND s.direction = 'like'
      ORDER BY s.created_at DESC
    `;

    const result: QueryResult<UserWhoLiked> = await pool.query(query, [userId]);
    return result.rows;
  }

  /**
   * Get swipe statistics for a user
   */
  static async getSwipeStats(userId: string): Promise<SwipeStats> {
    const query = `
      SELECT
        COUNT(*) FILTER (WHERE direction = 'like') as likes_sent,
        COUNT(*) FILTER (WHERE direction = 'pass') as passes_sent,
        COUNT(*) as total_swipes
      FROM swipes
      WHERE swiper_id = $1
    `;

    const result: QueryResult<SwipeStats> = await pool.query(query, [userId]);
    return result.rows[0];
  }

  /**
   * Delete swipe
   */
  static async delete(swiperId: string, swipedId: string): Promise<Swipe | null> {
    const query = `
      DELETE FROM swipes
      WHERE swiper_id = $1 AND swiped_id = $2
      RETURNING *
    `;

    const result: QueryResult<Swipe> = await pool.query(query, [swiperId, swipedId]);
    return result.rows[0] || null;
  }

  /**
   * Get the last swipe for a user (most recent)
   */
  static async getLastSwipe(swiperId: string): Promise<Swipe | null> {
    const query = `
      SELECT * FROM swipes
      WHERE swiper_id = $1
      ORDER BY created_at DESC
      LIMIT 1
    `;
    const result: QueryResult<Swipe> = await pool.query(query, [swiperId]);
    return result.rows[0] || null;
  }
}

export default SwipeModel;
