export type MBTIType =
  | 'INTJ' | 'INTP' | 'ENTJ' | 'ENTP'
  | 'INFJ' | 'INFP' | 'ENFJ' | 'ENFP'
  | 'ISTJ' | 'ISFJ' | 'ESTJ' | 'ESFJ'
  | 'ISTP' | 'ISFP' | 'ESTP' | 'ESFP';

export interface BotConfig {
  personality: {
    name: string;
    age: number;
    occupation: string;
    interests: string[];
    mbtiType: MBTIType;
    language?: 'english' | 'chinese';
  };
  responseStyle: {
    tone: 'friendly' | 'flirty' | 'casual' | 'intellectual' | 'playful';
    messageLength: 'short' | 'medium' | 'long';
    useEmojis: boolean;
    emojiFrequency: 'low' | 'medium' | 'high';
  };
  behavior: {
    responseDelayMin: number;
    responseDelayMax: number;
    contextWindowSize: number;
  };
  conversationStarters?: string[];
  backstory?: string;
}

export interface User {
  id: string;
  email: string;
  password_hash: string;
  first_name: string;
  last_name: string | null;
  date_of_birth: string;
  gender: string | null;
  bio: string | null;
  mbti_type: MBTIType | null;
  mbti_completed_at: string | null;
  location_lat: number | null;
  location_lng: number | null;
  location_city: string | null;
  location_country: string | null;
  max_distance_km: number | null;
  age_min: number | null;
  age_max: number | null;
  is_active: boolean;
  is_verified: boolean;
  last_active: string | null;
  created_at: string;
  updated_at: string;
  is_bot?: boolean;
  bot_config?: BotConfig | null;
  notification_settings?: NotificationSettings | null;
}

export interface UserPublic {
  id: string;
  email: string;
  first_name: string;
  last_name: string | null;
  date_of_birth: string;
  gender: string | null;
  bio: string | null;
  mbti_type: MBTIType | null;
  location_city: string | null;
  location_country: string | null;
  last_active: string | null;
  created_at: string;
  updated_at: string;
}

export interface CreateUserData {
  email: string;
  password_hash: string;
  first_name: string;
  last_name?: string | null;
  date_of_birth: string;
  gender?: string | null;
}

export interface UpdateUserData {
  first_name?: string;
  last_name?: string;
  bio?: string;
  gender?: string;
  date_of_birth?: string;
  mbti_type?: MBTIType;
  location_lat?: number;
  location_lng?: number;
  location_city?: string;
  location_country?: string;
  max_distance_km?: number;
  age_min?: number;
  age_max?: number;
}

export interface Match {
  id: string;
  user1_id: string;
  user2_id: string;
  matched_at: string;
}

export interface MatchWithUser extends Match {
  matched_user_id: string;
  first_name: string;
  date_of_birth: string;
  gender: string | null;
  bio: string | null;
  mbti_type: MBTIType | null;
  location_city: string | null;
  last_active: string | null;
}

export interface Message {
  id: string;
  match_id: string;
  sender_id: string;
  content: string;
  read_at: string | null;
  created_at: string;
}

export interface MessageWithSender extends Message {
  sender_name: string;
}

export interface Swipe {
  id: string;
  swiper_id: string;
  swiped_id: string;
  direction: 'like' | 'pass';
  created_at: string;
}

export interface SwipeStats {
  likes_sent: string;
  passes_sent: string;
  total_swipes: string;
}

export interface Photo {
  id: string;
  user_id: string;
  url: string;
  public_id: string;
  is_primary: boolean;
  order_index: number;
  created_at: string;
}

export interface CreatePhotoData {
  user_id: string;
  url: string;
  public_id: string;
  order_index?: number;
  is_primary?: boolean;
}

export interface PhotoOrder {
  id: string;
  order_index: number;
}

export interface Block {
  id: string;
  blocker_id: string;
  blocked_id: string;
  reason: string | null;
  created_at: string;
}

export interface BlockWithUser extends Block {
  block_id: string;
  first_name: string;
  age: number;
  mbti_type: MBTIType | null;
}

export interface PushToken {
  id: string;
  user_id: string;
  token: string;
  device_type: string;
  created_at: string;
  updated_at: string;
}

export interface MBTITestResponse {
  questionId: number;
  answer: string;
}

export interface MBTIQuestion {
  id: number;
  text: string;
  options: {
    value: string;
    label: string;
    dimension: string;
  }[];
}

export interface UnreadCount {
  match_id: string;
  unread_count: string;
}

export interface BotUser extends User {
  is_bot: boolean;
  bot_config: BotConfig | null;
}

export interface NotificationSettings {
  pushEnabled: boolean;
  matchNotifications: boolean;
  messageNotifications: boolean;
  mutedMatches: string[];  // Array of match IDs
}
