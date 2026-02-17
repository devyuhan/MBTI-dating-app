import { pool } from '../config/database';
import { QueryResult } from 'pg';
import { Block, BlockWithUser } from '../types/models';

class BlockModel {
  /**
   * Block a user
   */
  static async create(blockerId: string, blockedId: string, reason: string | null = null): Promise<Block | null> {
    const query = `
      INSERT INTO blocks (blocker_id, blocked_id, reason)
      VALUES ($1, $2, $3)
      ON CONFLICT (blocker_id, blocked_id) DO NOTHING
      RETURNING id, blocker_id, blocked_id, reason, created_at
    `;
    const result: QueryResult<Block> = await pool.query(query, [blockerId, blockedId, reason]);
    return result.rows[0] || null;
  }

  /**
   * Unblock a user
   */
  static async delete(blockerId: string, blockedId: string): Promise<{ id: string } | null> {
    const query = `
      DELETE FROM blocks
      WHERE blocker_id = $1 AND blocked_id = $2
      RETURNING id
    `;
    const result: QueryResult<{ id: string }> = await pool.query(query, [blockerId, blockedId]);
    return result.rows[0] || null;
  }

  /**
   * Check if user is blocked
   */
  static async isBlocked(userId1: string, userId2: string): Promise<boolean> {
    const query = `
      SELECT id FROM blocks
      WHERE (blocker_id = $1 AND blocked_id = $2)
         OR (blocker_id = $2 AND blocked_id = $1)
      LIMIT 1
    `;
    const result: QueryResult<{ id: string }> = await pool.query(query, [userId1, userId2]);
    return result.rows.length > 0;
  }

  /**
   * Get all blocked users for a user
   */
  static async getBlockedUsers(userId: string): Promise<BlockWithUser[]> {
    const query = `
      SELECT
        b.id as block_id,
        b.blocked_id,
        b.reason,
        b.created_at,
        u.first_name,
        u.age,
        u.mbti_type
      FROM blocks b
      JOIN users u ON b.blocked_id = u.id
      WHERE b.blocker_id = $1
      ORDER BY b.created_at DESC
    `;
    const result: QueryResult<BlockWithUser> = await pool.query(query, [userId]);
    return result.rows;
  }

  /**
   * Get blocked user IDs (for filtering)
   */
  static async getBlockedUserIds(userId: string): Promise<string[]> {
    const query = `
      SELECT blocked_id FROM blocks WHERE blocker_id = $1
      UNION
      SELECT blocker_id FROM blocks WHERE blocked_id = $1
    `;
    const result: QueryResult<{ blocked_id?: string; blocker_id?: string }> = await pool.query(query, [userId]);
    return result.rows.map(row => row.blocked_id || row.blocker_id!);
  }
}

export default BlockModel;
