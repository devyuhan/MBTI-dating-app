import { pool } from '../config/database';
import { QueryResult } from 'pg';
import { Message, MessageWithSender, UnreadCount } from '../types/models';

interface CreateMessageData {
  matchId: string;
  senderId: string;
  content: string;
}

interface MarkedMessageId {
  id: string;
}

class MessageModel {
  /**
   * Create a new message
   */
  static async create({ matchId, senderId, content }: CreateMessageData): Promise<Message> {
    const query = `
      INSERT INTO messages (match_id, sender_id, content)
      VALUES ($1, $2, $3)
      RETURNING id, match_id, sender_id, content, created_at, read_at
    `;
    const result: QueryResult<Message> = await pool.query(query, [matchId, senderId, content]);
    return result.rows[0];
  }

  /**
   * Get messages for a match
   */
  static async getByMatchId(matchId: string, limit: number = 50, offset: number = 0): Promise<MessageWithSender[]> {
    const query = `
      SELECT
        m.id,
        m.match_id,
        m.sender_id,
        m.content,
        m.created_at,
        m.read_at,
        u.first_name as sender_name
      FROM messages m
      JOIN users u ON m.sender_id = u.id
      WHERE m.match_id = $1
      ORDER BY m.created_at DESC
      LIMIT $2 OFFSET $3
    `;
    const result: QueryResult<MessageWithSender> = await pool.query(query, [matchId, limit, offset]);
    return result.rows.reverse(); // Return in ascending order (oldest first)
  }

  /**
   * Mark messages as read
   */
  static async markAsRead(matchId: string, userId: string): Promise<MarkedMessageId[]> {
    const query = `
      UPDATE messages
      SET read_at = NOW()
      WHERE match_id = $1
        AND sender_id != $2
        AND read_at IS NULL
      RETURNING id
    `;
    const result: QueryResult<MarkedMessageId> = await pool.query(query, [matchId, userId]);
    return result.rows;
  }

  /**
   * Get unread message count for a user
   */
  static async getUnreadCount(userId: string): Promise<number> {
    const query = `
      SELECT COUNT(*) as count
      FROM messages m
      JOIN matches mt ON m.match_id = mt.id
      WHERE (mt.user1_id = $1 OR mt.user2_id = $1)
        AND m.sender_id != $1
        AND m.read_at IS NULL
    `;
    const result: QueryResult<{ count: string }> = await pool.query(query, [userId]);
    return parseInt(result.rows[0].count);
  }

  /**
   * Get unread count per match for a user
   */
  static async getUnreadCountByMatch(userId: string): Promise<UnreadCount[]> {
    const query = `
      SELECT
        m.match_id,
        COUNT(*) as unread_count
      FROM messages m
      JOIN matches mt ON m.match_id = mt.id
      WHERE (mt.user1_id = $1 OR mt.user2_id = $1)
        AND m.sender_id != $1
        AND m.read_at IS NULL
      GROUP BY m.match_id
    `;
    const result: QueryResult<UnreadCount> = await pool.query(query, [userId]);
    return result.rows;
  }

  /**
   * Get last message for each match
   */
  static async getLastMessagesByUser(userId: string): Promise<Message[]> {
    const query = `
      SELECT DISTINCT ON (m.match_id)
        m.id,
        m.match_id,
        m.sender_id,
        m.content,
        m.created_at,
        m.read_at
      FROM messages m
      JOIN matches mt ON m.match_id = mt.id
      WHERE mt.user1_id = $1 OR mt.user2_id = $1
      ORDER BY m.match_id, m.created_at DESC
    `;
    const result: QueryResult<Message> = await pool.query(query, [userId]);
    return result.rows;
  }

  /**
   * Delete all messages for a match
   */
  static async deleteByMatchId(matchId: string): Promise<void> {
    const query = 'DELETE FROM messages WHERE match_id = $1';
    await pool.query(query, [matchId]);
  }
}

export default MessageModel;
