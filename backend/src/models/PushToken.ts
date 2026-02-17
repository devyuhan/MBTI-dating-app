import { pool } from '../config/database';
import { QueryResult } from 'pg';
import { PushToken } from '../types/models';

interface TokenInfo {
  id: string;
  token: string;
  device_type: string;
  created_at: string;
  updated_at: string;
}

class PushTokenModel {
  /**
   * Save or update push token for a user
   */
  static async upsert(userId: string, token: string, deviceType: string = 'mobile'): Promise<PushToken> {
    const query = `
      INSERT INTO push_tokens (user_id, token, device_type)
      VALUES ($1, $2, $3)
      ON CONFLICT (user_id, token)
      DO UPDATE SET
        device_type = EXCLUDED.device_type,
        updated_at = NOW()
      RETURNING id, user_id, token, device_type, created_at, updated_at
    `;
    const result: QueryResult<PushToken> = await pool.query(query, [userId, token, deviceType]);
    return result.rows[0];
  }

  /**
   * Get all tokens for a user
   */
  static async getUserTokens(userId: string): Promise<TokenInfo[]> {
    const query = `
      SELECT id, token, device_type, created_at, updated_at
      FROM push_tokens
      WHERE user_id = $1
      ORDER BY updated_at DESC
    `;
    const result: QueryResult<TokenInfo> = await pool.query(query, [userId]);
    return result.rows;
  }

  /**
   * Delete a specific token
   */
  static async deleteToken(userId: string, token: string): Promise<{ id: string } | null> {
    const query = `
      DELETE FROM push_tokens
      WHERE user_id = $1 AND token = $2
      RETURNING id
    `;
    const result: QueryResult<{ id: string }> = await pool.query(query, [userId, token]);
    return result.rows[0] || null;
  }

  /**
   * Delete all tokens for a user
   */
  static async deleteAllUserTokens(userId: string): Promise<void> {
    const query = 'DELETE FROM push_tokens WHERE user_id = $1';
    await pool.query(query, [userId]);
  }

  /**
   * Clean up old/expired tokens (older than 90 days)
   */
  static async cleanupOldTokens(): Promise<number> {
    const query = `
      DELETE FROM push_tokens
      WHERE updated_at < NOW() - INTERVAL '90 days'
      RETURNING id
    `;
    const result: QueryResult<{ id: string }> = await pool.query(query);
    return result.rows.length;
  }
}

export default PushTokenModel;
