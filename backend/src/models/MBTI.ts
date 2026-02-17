import { pool } from '../config/database';
import { QueryResult, PoolClient } from 'pg';
import { MBTIType, MBTITestResponse } from '../types/models';

interface MBTIUpdateResult {
  mbti_type: MBTIType;
  mbti_completed_at: string;
}

interface TestResponseRow {
  question_id: number;
  answer: string;
}

class MBTIModel {
  /**
   * Save user's MBTI test responses
   */
  static async saveTestResponses(userId: string, responses: MBTITestResponse[]): Promise<void> {
    const client: PoolClient = await pool.connect();
    try {
      await client.query('BEGIN');

      // Delete any existing responses for this user
      await client.query('DELETE FROM mbti_test_responses WHERE user_id = $1', [userId]);

      // Insert new responses
      for (const response of responses) {
        await client.query(
          'INSERT INTO mbti_test_responses (user_id, question_id, answer) VALUES ($1, $2, $3)',
          [userId, response.questionId, response.answer]
        );
      }

      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Update user's MBTI type in users table
   */
  static async updateUserMBTI(userId: string, mbtiType: MBTIType): Promise<MBTIUpdateResult | null> {
    const query = `
      UPDATE users
      SET mbti_type = $1, mbti_completed_at = NOW(), updated_at = NOW()
      WHERE id = $2
      RETURNING mbti_type, mbti_completed_at
    `;
    const result: QueryResult<MBTIUpdateResult> = await pool.query(query, [mbtiType, userId]);
    return result.rows[0] || null;
  }

  /**
   * Get user's MBTI preferences (which types they want to match with)
   */
  static async getUserPreferences(userId: string): Promise<MBTIType[]> {
    const query = `
      SELECT preferred_mbti_type
      FROM mbti_preferences
      WHERE user_id = $1
      ORDER BY preferred_mbti_type
    `;
    const result: QueryResult<{ preferred_mbti_type: MBTIType }> = await pool.query(query, [userId]);
    return result.rows.map(row => row.preferred_mbti_type);
  }

  /**
   * Update user's MBTI preferences
   */
  static async updateUserPreferences(userId: string, preferredTypes: MBTIType[]): Promise<MBTIType[]> {
    const client: PoolClient = await pool.connect();
    try {
      await client.query('BEGIN');

      // Delete existing preferences
      await client.query('DELETE FROM mbti_preferences WHERE user_id = $1', [userId]);

      // Insert new preferences
      if (preferredTypes && preferredTypes.length > 0) {
        for (const type of preferredTypes) {
          await client.query(
            'INSERT INTO mbti_preferences (user_id, preferred_mbti_type) VALUES ($1, $2)',
            [userId, type]
          );
        }
      }

      await client.query('COMMIT');
      return preferredTypes;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Get user's MBTI test responses
   */
  static async getUserTestResponses(userId: string): Promise<TestResponseRow[]> {
    const query = `
      SELECT question_id, answer
      FROM mbti_test_responses
      WHERE user_id = $1
      ORDER BY question_id
    `;
    const result: QueryResult<TestResponseRow> = await pool.query(query, [userId]);
    return result.rows;
  }

  /**
   * Check if user has completed MBTI test
   */
  static async hasCompletedTest(userId: string): Promise<boolean> {
    const query = `
      SELECT EXISTS(
        SELECT 1 FROM users
        WHERE id = $1 AND mbti_type IS NOT NULL
      )
    `;
    const result: QueryResult<{ exists: boolean }> = await pool.query(query, [userId]);
    return result.rows[0].exists;
  }
}

export default MBTIModel;
