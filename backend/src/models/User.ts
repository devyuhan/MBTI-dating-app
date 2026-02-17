import { pool } from '../config/database';
import { QueryResult } from 'pg';
import { User, CreateUserData, UpdateUserData, UserPublic, NotificationSettings } from '../types/models';

interface UserUpdateResult {
  id: string;
  email: string;
  first_name: string;
  last_name: string | null;
  date_of_birth: string;
  gender: string | null;
  bio: string | null;
  mbti_type: string | null;
  location_lat: number | null;
  location_lng: number | null;
  location_city: string | null;
  location_country: string | null;
  max_distance_km: number | null;
  age_min: number | null;
  age_max: number | null;
  updated_at: string;
}

class UserModel {
  /**
   * Create a new user
   */
  static async create(userData: CreateUserData): Promise<UserPublic> {
    const { email, password_hash, first_name, last_name, date_of_birth, gender } = userData;

    const query = `
      INSERT INTO users (email, password_hash, first_name, last_name, date_of_birth, gender)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id, email, first_name, last_name, date_of_birth, gender, created_at
    `;

    const values = [email, password_hash, first_name, last_name || null, date_of_birth, gender || null];
    const result: QueryResult<UserPublic> = await pool.query(query, values);
    return result.rows[0];
  }

  /**
   * Find user by email
   */
  static async findByEmail(email: string): Promise<User | null> {
    const query = 'SELECT * FROM users WHERE email = $1';
    const result: QueryResult<User> = await pool.query(query, [email]);
    return result.rows[0] || null;
  }

  /**
   * Find user by ID
   */
  static async findById(id: string): Promise<User | null> {
    const query = `
      SELECT id, email, first_name, last_name, date_of_birth, gender, bio,
             mbti_type, mbti_completed_at, location_lat, location_lng,
             location_city, location_country, max_distance_km, age_min, age_max,
             is_active, is_verified, last_active, created_at, updated_at,
             is_bot, bot_config, notification_settings
      FROM users
      WHERE id = $1
    `;
    const result: QueryResult<User> = await pool.query(query, [id]);
    return result.rows[0] || null;
  }

  /**
   * Update user profile
   */
  static async update(id: string, updates: UpdateUserData): Promise<UserUpdateResult | null> {
    const allowedFields = [
      'first_name', 'last_name', 'bio', 'gender', 'date_of_birth',
      'mbti_type', 'location_lat', 'location_lng', 'location_city',
      'location_country', 'max_distance_km', 'age_min', 'age_max'
    ];

    const fields: string[] = [];
    const values: (string | number | null)[] = [];
    let paramCount = 1;

    Object.keys(updates).forEach(key => {
      if (allowedFields.includes(key)) {
        fields.push(`${key} = $${paramCount}`);
        values.push(updates[key as keyof UpdateUserData] as string | number | null);
        paramCount++;
      }
    });

    if (fields.length === 0) {
      throw new Error('No valid fields to update');
    }

    values.push(id);

    const query = `
      UPDATE users
      SET ${fields.join(', ')}, updated_at = NOW()
      WHERE id = $${paramCount}
      RETURNING id, email, first_name, last_name, date_of_birth, gender, bio,
                mbti_type, location_lat, location_lng, location_city, location_country,
                max_distance_km, age_min, age_max, updated_at
    `;

    const result: QueryResult<UserUpdateResult> = await pool.query(query, values);
    return result.rows[0] || null;
  }

  /**
   * Update last active timestamp
   */
  static async updateLastActive(id: string): Promise<void> {
    const query = 'UPDATE users SET last_active = NOW() WHERE id = $1';
    await pool.query(query, [id]);
  }

  /**
   * Delete user account
   */
  static async delete(id: string): Promise<void> {
    const query = 'DELETE FROM users WHERE id = $1';
    await pool.query(query, [id]);
  }

  /**
   * Check if email exists
   */
  static async emailExists(email: string): Promise<boolean> {
    const query = 'SELECT EXISTS(SELECT 1 FROM users WHERE email = $1)';
    const result: QueryResult<{ exists: boolean }> = await pool.query(query, [email]);
    return result.rows[0].exists;
  }

  /**
   * Get notification settings for a user
   */
  static async getNotificationSettings(id: string): Promise<NotificationSettings> {
    const query = 'SELECT notification_settings FROM users WHERE id = $1';
    const result = await pool.query(query, [id]);

    const defaultSettings: NotificationSettings = {
      pushEnabled: true,
      matchNotifications: true,
      messageNotifications: true,
      mutedMatches: []
    };

    return result.rows[0]?.notification_settings || defaultSettings;
  }

  /**
   * Update notification settings for a user
   */
  static async updateNotificationSettings(id: string, settings: Partial<NotificationSettings>): Promise<NotificationSettings> {
    // Get current settings first
    const currentSettings = await this.getNotificationSettings(id);

    // Merge with new settings
    const newSettings: NotificationSettings = {
      ...currentSettings,
      ...settings
    };

    const query = `
      UPDATE users
      SET notification_settings = $1, updated_at = NOW()
      WHERE id = $2
      RETURNING notification_settings
    `;

    const result = await pool.query(query, [JSON.stringify(newSettings), id]);
    return result.rows[0]?.notification_settings || newSettings;
  }

  /**
   * Mute a specific match for notifications
   */
  static async muteMatch(userId: string, matchId: string): Promise<NotificationSettings> {
    const settings = await this.getNotificationSettings(userId);

    if (!settings.mutedMatches.includes(matchId)) {
      settings.mutedMatches.push(matchId);
      return this.updateNotificationSettings(userId, { mutedMatches: settings.mutedMatches });
    }

    return settings;
  }

  /**
   * Unmute a specific match for notifications
   */
  static async unmuteMatch(userId: string, matchId: string): Promise<NotificationSettings> {
    const settings = await this.getNotificationSettings(userId);

    settings.mutedMatches = settings.mutedMatches.filter(id => id !== matchId);
    return this.updateNotificationSettings(userId, { mutedMatches: settings.mutedMatches });
  }
}

export default UserModel;
