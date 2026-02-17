import { User, UserPublic, Match, MatchWithUser, Message, Photo, MBTIType } from './models';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  first_name: string;
  last_name?: string;
  date_of_birth: string;
  gender?: string;
}

export interface AuthResponse {
  user: UserPublic;
  accessToken: string;
  refreshToken: string;
}

export interface RefreshTokenRequest {
  refreshToken: string;
}

export interface RefreshTokenResponse {
  accessToken: string;
}

export interface SwipeRequest {
  swiped_id: string;
  direction: 'like' | 'pass';
}

export interface SwipeResponse {
  swipe: {
    id: string;
    swiper_id: string;
    swiped_id: string;
    direction: string;
    created_at: string;
  };
  isMatch: boolean;
  match?: Match;
}

export interface MBTISubmitRequest {
  responses: { questionId: number; answer: string }[];
}

export interface MBTISubmitResponse {
  mbtiType: MBTIType;
  message: string;
}

export interface UpdateProfileRequest {
  first_name?: string;
  last_name?: string;
  bio?: string;
  gender?: string;
  date_of_birth?: string;
  location_lat?: number;
  location_lng?: number;
  location_city?: string;
  location_country?: string;
  max_distance_km?: number;
  age_min?: number;
  age_max?: number;
}

export interface UpdatePreferencesRequest {
  preferred_mbti_types: MBTIType[];
}

export interface ErrorResponse {
  error: string;
  details?: unknown;
}

export interface SuccessResponse {
  message: string;
}

export interface PaginationQuery {
  limit?: string;
  offset?: string;
}

export interface JWTPayload {
  userId: string;
  email: string;
  iat?: number;
  exp?: number;
}
