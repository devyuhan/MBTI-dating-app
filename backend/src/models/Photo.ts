import { pool } from '../config/database';
import { QueryResult, PoolClient } from 'pg';
import { Photo, CreatePhotoData, PhotoOrder } from '../types/models';

class PhotoModel {
  /**
   * Create a new photo
   */
  static async create(photoData: CreatePhotoData): Promise<Photo> {
    const { user_id, url, public_id, order_index, is_primary } = photoData;

    const query = `
      INSERT INTO photos (user_id, url, public_id, order_index, is_primary)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
    `;

    const values = [user_id, url, public_id, order_index || 0, is_primary || false];
    const result: QueryResult<Photo> = await pool.query(query, values);
    return result.rows[0];
  }

  /**
   * Get all photos for a user
   */
  static async getUserPhotos(userId: string): Promise<Photo[]> {
    const query = `
      SELECT * FROM photos
      WHERE user_id = $1
      ORDER BY order_index ASC, created_at ASC
    `;
    const result: QueryResult<Photo> = await pool.query(query, [userId]);
    return result.rows;
  }

  /**
   * Get photo by ID
   */
  static async findById(photoId: string): Promise<Photo | null> {
    const query = 'SELECT * FROM photos WHERE id = $1';
    const result: QueryResult<Photo> = await pool.query(query, [photoId]);
    return result.rows[0] || null;
  }

  /**
   * Delete photo
   */
  static async delete(photoId: string): Promise<Photo | null> {
    const query = 'DELETE FROM photos WHERE id = $1 RETURNING *';
    const result: QueryResult<Photo> = await pool.query(query, [photoId]);
    return result.rows[0] || null;
  }

  /**
   * Set photo as primary
   */
  static async setPrimary(userId: string, photoId: string): Promise<Photo | null> {
    const client: PoolClient = await pool.connect();
    try {
      await client.query('BEGIN');

      // Unset all other photos as primary
      await client.query(
        'UPDATE photos SET is_primary = false WHERE user_id = $1',
        [userId]
      );

      // Set this photo as primary
      const result: QueryResult<Photo> = await client.query(
        'UPDATE photos SET is_primary = true WHERE id = $1 AND user_id = $2 RETURNING *',
        [photoId, userId]
      );

      await client.query('COMMIT');
      return result.rows[0] || null;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Reorder photos
   */
  static async reorder(userId: string, photoOrders: PhotoOrder[]): Promise<Photo[]> {
    const client: PoolClient = await pool.connect();
    try {
      await client.query('BEGIN');

      // Update order for each photo
      for (const { id, order_index } of photoOrders) {
        await client.query(
          'UPDATE photos SET order_index = $1 WHERE id = $2 AND user_id = $3',
          [order_index, id, userId]
        );
      }

      await client.query('COMMIT');

      // Return updated photos
      const result: QueryResult<Photo> = await client.query(
        'SELECT * FROM photos WHERE user_id = $1 ORDER BY order_index ASC',
        [userId]
      );
      return result.rows;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Count photos for a user
   */
  static async countUserPhotos(userId: string): Promise<number> {
    const query = 'SELECT COUNT(*) FROM photos WHERE user_id = $1';
    const result: QueryResult<{ count: string }> = await pool.query(query, [userId]);
    return parseInt(result.rows[0].count);
  }

  /**
   * Get primary photo for a user
   */
  static async getPrimaryPhoto(userId: string): Promise<Photo | null> {
    const query = `
      SELECT * FROM photos
      WHERE user_id = $1 AND is_primary = true
      LIMIT 1
    `;
    const result: QueryResult<Photo> = await pool.query(query, [userId]);
    return result.rows[0] || null;
  }

  /**
   * Check if photo belongs to user
   */
  static async belongsToUser(photoId: string, userId: string): Promise<boolean> {
    const query = 'SELECT EXISTS(SELECT 1 FROM photos WHERE id = $1 AND user_id = $2)';
    const result: QueryResult<{ exists: boolean }> = await pool.query(query, [photoId, userId]);
    return result.rows[0].exists;
  }
}

export default PhotoModel;
