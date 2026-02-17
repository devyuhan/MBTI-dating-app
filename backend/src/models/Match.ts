import { pool } from '../config/database';
import { QueryResult } from 'pg';
import { Match, MatchWithUser } from '../types/models';

class MatchModel {
  /**
   * Create a match between two users
   * Ensures user1_id < user2_id for consistency
   */
  static async create(user1Id: string, user2Id: string): Promise<Match | null> {
    // Ensure user1_id is always less than user2_id
    const [smallerId, largerId] = user1Id < user2Id ? [user1Id, user2Id] : [user2Id, user1Id];

    const query = `
      INSERT INTO matches (user1_id, user2_id)
      VALUES ($1, $2)
      ON CONFLICT DO NOTHING
      RETURNING *
    `;

    const result: QueryResult<Match> = await pool.query(query, [smallerId, largerId]);
    return result.rows[0] || null;
  }

  /**
   * Get all matches for a user
   */
  static async getUserMatches(userId: string): Promise<MatchWithUser[]> {
    const query = `
      SELECT
        m.id,
        m.matched_at,
        CASE
          WHEN m.user1_id = $1 THEN m.user2_id
          ELSE m.user1_id
        END as matched_user_id,
        u.first_name,
        u.date_of_birth,
        u.gender,
        u.bio,
        u.mbti_type,
        u.location_city,
        u.last_active
      FROM matches m
      JOIN users u ON (
        CASE
          WHEN m.user1_id = $1 THEN m.user2_id
          ELSE m.user1_id
        END = u.id
      )
      WHERE m.user1_id = $1 OR m.user2_id = $1
      ORDER BY m.matched_at DESC
    `;

    const result: QueryResult<MatchWithUser> = await pool.query(query, [userId]);
    return result.rows;
  }

  /**
   * Check if two users are matched
   */
  static async areMatched(user1Id: string, user2Id: string): Promise<boolean> {
    const [smallerId, largerId] = user1Id < user2Id ? [user1Id, user2Id] : [user2Id, user1Id];

    const query = `
      SELECT EXISTS(
        SELECT 1 FROM matches
        WHERE user1_id = $1 AND user2_id = $2
      )
    `;

    const result: QueryResult<{ exists: boolean }> = await pool.query(query, [smallerId, largerId]);
    return result.rows[0].exists;
  }

  /**
   * Delete a match (unmatch)
   */
  static async delete(user1Id: string, user2Id: string): Promise<Match | null> {
    const [smallerId, largerId] = user1Id < user2Id ? [user1Id, user2Id] : [user2Id, user1Id];

    const query = `
      DELETE FROM matches
      WHERE user1_id = $1 AND user2_id = $2
      RETURNING *
    `;

    const result: QueryResult<Match> = await pool.query(query, [smallerId, largerId]);
    return result.rows[0] || null;
  }

  /**
   * Get match count for a user
   */
  static async getMatchCount(userId: string): Promise<number> {
    const query = `
      SELECT COUNT(*) FROM matches
      WHERE user1_id = $1 OR user2_id = $1
    `;

    const result: QueryResult<{ count: string }> = await pool.query(query, [userId]);
    return parseInt(result.rows[0].count);
  }

  /**
   * Get match by ID
   */
  static async findById(matchId: string): Promise<Match | null> {
    const query = 'SELECT * FROM matches WHERE id = $1';
    const result: QueryResult<Match> = await pool.query(query, [matchId]);
    return result.rows[0] || null;
  }

  /**
   * Check if user is part of a match
   */
  static async isUserInMatch(matchId: string, userId: string): Promise<boolean> {
    const query = `
      SELECT EXISTS(
        SELECT 1 FROM matches
        WHERE id = $1 AND (user1_id = $2 OR user2_id = $2)
      )
    `;

    const result: QueryResult<{ exists: boolean }> = await pool.query(query, [matchId, userId]);
    return result.rows[0].exists;
  }
}

export default MatchModel;
