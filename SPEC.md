# MBTI Dating App - Technical Specification

## Overview

A React Native dating app that matches users based on Myers-Briggs Type Indicator (MBTI) personality types. Features include swipe-based discovery, real-time messaging, push notifications, and comprehensive profile management.

**Tech Stack:**
- **Frontend:** React Native + Expo
- **Backend:** Node.js + Express
- **Database:** PostgreSQL
- **Real-time:** Socket.io
- **Storage:** Cloudinary (images)
- **Notifications:** Expo Push API

---

## 1. Project Structure

### Backend (`/backend`)
```
src/
├── app.js                    # Express app setup
├── server.js                 # Entry point
├── config/
│   ├── database.js           # PostgreSQL pool
│   ├── socket.js             # Socket.io config
│   └── cloudinary.js         # Image upload config
├── middleware/
│   ├── auth.js               # JWT authentication
│   ├── upload.js             # Multer file handling
│   └── validation.js         # Input validation
├── models/                   # Database queries
│   ├── User.js
│   ├── Photo.js
│   ├── MBTI.js
│   ├── Match.js
│   ├── Swipe.js
│   ├── Message.js
│   ├── Block.js
│   └── PushToken.js
├── controllers/              # Request handlers
├── routes/                   # API route definitions
├── services/
│   ├── matchingService.js    # Matching algorithm
│   └── pushNotificationService.js
├── sockets/
│   └── chatHandler.js        # Real-time chat
├── utils/
│   ├── jwt.js
│   ├── password.js
│   └── mbtiQuestions.js      # 70 test questions
└── db/migrations/
```

### Frontend (`/frontend`)
```
src/
├── api/                      # API client modules
│   ├── client.js             # Axios instance
│   ├── auth.js
│   ├── mbti.js
│   ├── matches.js
│   ├── messages.js
│   ├── users.js
│   ├── photos.js
│   ├── blocks.js
│   └── pushTokens.js
├── screens/
│   ├── auth/                 # Login, Register
│   ├── onboarding/           # Welcome, MBTI test, etc.
│   ├── main/                 # Home, Matches, Profile
│   └── chat/                 # ChatScreen
├── navigation/
│   ├── AppNavigator.js       # Main routing logic
│   ├── AuthNavigator.js
│   ├── OnboardingNavigator.js
│   └── MainNavigator.js
├── store/                    # Zustand state
│   ├── authStore.js
│   └── matchStore.js
├── services/
│   ├── socketService.js
│   └── notificationService.js
└── utils/
```

---

## 2. Database Schema

### Tables

#### `users`
| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| email | VARCHAR(255) | Unique, required |
| password_hash | VARCHAR(255) | bcrypt hash |
| first_name | VARCHAR(100) | Required |
| last_name | VARCHAR(100) | Optional |
| date_of_birth | DATE | Required (18+) |
| gender | VARCHAR(50) | Optional |
| bio | TEXT | User description |
| mbti_type | VARCHAR(4) | E.g., "INFP" |
| mbti_completed_at | TIMESTAMP | Test completion time |
| location_lat | DECIMAL(10,8) | Latitude |
| location_lng | DECIMAL(11,8) | Longitude |
| location_city | VARCHAR(100) | City name |
| location_country | VARCHAR(100) | Country |
| max_distance_km | INTEGER | Default: 50 |
| age_min | INTEGER | Default: 18 |
| age_max | INTEGER | Default: 100 |
| is_active | BOOLEAN | Default: true |
| is_verified | BOOLEAN | Default: false |
| last_active | TIMESTAMP | Last activity |
| created_at | TIMESTAMP | Account creation |
| updated_at | TIMESTAMP | Auto-updated |

#### `mbti_preferences`
| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| user_id | UUID | FK → users |
| preferred_mbti_type | VARCHAR(4) | MBTI type preference |
| created_at | TIMESTAMP | |

Unique constraint: (user_id, preferred_mbti_type)

#### `mbti_test_responses`
| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| user_id | UUID | FK → users |
| question_id | INTEGER | 1-70 |
| answer | VARCHAR(1) | 'A' or 'B' |
| created_at | TIMESTAMP | |

#### `photos`
| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| user_id | UUID | FK → users |
| url | VARCHAR(500) | Cloudinary URL |
| public_id | VARCHAR(255) | Cloudinary ID |
| is_primary | BOOLEAN | Profile picture |
| order_index | INTEGER | Display order |
| created_at | TIMESTAMP | |

Max 6 photos per user.

#### `matches`
| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| user1_id | UUID | FK → users |
| user2_id | UUID | FK → users |
| matched_at | TIMESTAMP | Match creation |

Constraint: user1_id < user2_id (ordering)

#### `swipes`
| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| swiper_id | UUID | User who swiped |
| swiped_id | UUID | User swiped on |
| direction | VARCHAR(10) | 'like' or 'pass' |
| created_at | TIMESTAMP | |

Unique constraint: (swiper_id, swiped_id)

#### `messages`
| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| match_id | UUID | FK → matches |
| sender_id | UUID | FK → users |
| content | TEXT | Max 1000 chars |
| is_read | BOOLEAN | Default: false |
| read_at | TIMESTAMP | When read |
| created_at | TIMESTAMP | |

#### `blocks`
| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| blocker_id | UUID | User who blocked |
| blocked_id | UUID | User blocked |
| reason | VARCHAR(255) | Optional |
| created_at | TIMESTAMP | |

#### `push_tokens`
| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| user_id | UUID | FK → users |
| token | VARCHAR(500) | Expo push token |
| platform | VARCHAR(20) | 'ios' or 'android' |
| created_at | TIMESTAMP | |
| updated_at | TIMESTAMP | |

---

## 3. API Endpoints

Base URL: `/api`

### Authentication (`/auth`)
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/register` | No | Create account |
| POST | `/login` | No | Login |
| POST | `/refresh` | No | Refresh access token |
| POST | `/logout` | No | Logout |
| GET | `/me` | Yes | Get current user |

### MBTI (`/mbti`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/questions` | Get 70 test questions |
| POST | `/submit` | Submit answers, get type |
| GET | `/result` | Get user's MBTI result |
| GET | `/types` | Get all 16 types |
| GET | `/preferences` | Get preferred types |
| PUT | `/preferences` | Update preferences |
| PUT | `/type` | Set type directly |

### Matches (`/matches`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/discover` | Get potential matches |
| POST | `/swipe` | Swipe on user |
| GET | `/` | Get all matches |
| DELETE | `/:matchId` | Unmatch |
| GET | `/likes` | Get users who liked you |

### Users (`/users`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/profile` | Get own profile |
| PUT | `/profile` | Update profile |
| PUT | `/location` | Update location |
| DELETE | `/account` | Delete account |
| GET | `/:userId` | Get user profile |

### Photos (`/photos`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/upload` | Upload photo |
| GET | `/` | Get user's photos |
| DELETE | `/:photoId` | Delete photo |
| PUT | `/:photoId/primary` | Set primary |
| PUT | `/reorder` | Reorder photos |

### Messages (`/messages`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/:matchId` | Get chat history |
| PUT | `/:matchId/read` | Mark as read |
| GET | `/unread/count` | Total unread |
| GET | `/unread/by-match` | Unread per match |

### Blocks (`/blocks`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/` | Block user |
| DELETE | `/:blockedId` | Unblock user |
| GET | `/` | Get blocked users |
| GET | `/check/:userId` | Check if blocked |

### Push Tokens (`/push-tokens`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/register` | Register token |
| DELETE | `/delete` | Delete token |
| GET | `/` | Get user's tokens |
| POST | `/test` | Send test notification |

---

## 4. Socket.io Events

### Client → Server
| Event | Payload | Description |
|-------|---------|-------------|
| `join_match` | matchId | Join chat room |
| `leave_match` | matchId | Leave chat room |
| `send_message` | { matchId, content } | Send message |
| `typing` | { matchId, isTyping } | Typing indicator |
| `mark_read` | { matchId } | Mark messages read |

### Server → Client
| Event | Payload | Description |
|-------|---------|-------------|
| `new_message` | message object | New message received |
| `user_typing` | { matchId, userId, isTyping } | Typing status |
| `messages_read` | { matchId, readBy } | Read receipt |
| `message_notification` | notification data | In-app notification |
| `joined_match` | { matchId } | Join confirmation |
| `error` | { message } | Error notification |

---

## 5. Authentication

### JWT Token Strategy
- **Access Token:** 15 min expiry, contains userId & email
- **Refresh Token:** 7 days expiry, contains userId
- **Storage:** AsyncStorage (frontend), in-memory Set (backend)

### Flow
1. Register/Login → Returns both tokens
2. API requests use `Authorization: Bearer <accessToken>`
3. On 401, Axios interceptor calls `/auth/refresh`
4. Refresh returns new access token
5. Logout invalidates refresh token

### Password Security
- bcrypt with 10 salt rounds
- Minimum 8 characters

---

## 6. Core Features

### Matching Algorithm
Filters candidates by:
1. MBTI type in user's preferences
2. Distance ≤ max_distance_km (Haversine formula)
3. Age within user's min/max range
4. Not already swiped
5. Not blocked
6. Active account with complete profile

**Match Creation:**
- User A likes User B → creates swipe record
- If User B already liked User A → mutual match created
- Both users notified via push notification

### MBTI System
- **70 questions** across 4 dimensions:
  - E/I (18 questions): Extraversion/Introversion
  - S/N (18 questions): Sensing/Intuition
  - T/F (17 questions): Thinking/Feeling
  - J/P (17 questions): Judging/Perceiving
- Each answer scores one pole
- Majority per dimension determines letter
- Result: 4-letter type (16 possible combinations)

### Real-time Chat
- Socket.io for instant delivery
- Typing indicators
- Read receipts (✓ sent, ✓✓ read)
- Message history (50 per page)
- Push notifications for offline users

### Push Notifications
- **Match:** "It's a Match! You and [Name] liked each other!"
- **Message:** Shows sender name and message preview
- Expo Push API for iOS/Android

---

## 7. Frontend Screens

### Auth (2 screens)
1. **LoginScreen** - Email/password login
2. **RegisterScreen** - New user signup

### Onboarding (6 screens)
3. **WelcomeScreen** - Introduction
4. **ProfileSetupScreen** - Basic info
5. **MBTITestScreen** - 70-question test
6. **MBTIResultsScreen** - Show result
7. **PhotoUploadScreen** - Upload photos
8. **PreferencesScreen** - Set preferences

### Main App (8 screens)
9. **HomeScreen** - Discovery/swipe cards
10. **MatchesScreen** - Match list
11. **ChatScreen** - Real-time messaging
12. **UserProfileScreen** - View match profile
13. **ProfileScreen** - Own profile
14. **EditProfileScreen** - Edit profile
15. **EditMBTIPreferencesScreen** - Edit preferences
16. **SettingsScreen** - App settings

---

## 8. Environment Variables

### Backend
```env
PORT=5000
NODE_ENV=development
DATABASE_URL=postgresql://user:pass@localhost:5432/dating_app
JWT_ACCESS_SECRET=<32+ char secret>
JWT_REFRESH_SECRET=<32+ char secret>
CLOUDINARY_CLOUD_NAME=<cloud_name>
CLOUDINARY_API_KEY=<api_key>
CLOUDINARY_API_SECRET=<api_secret>
FRONTEND_URL=http://localhost:8081
```

### Frontend
```env
EXPO_PUBLIC_API_URL=http://localhost:5000/api
EXPO_PUBLIC_SOCKET_URL=http://localhost:5000
EXPO_PUBLIC_PROJECT_ID=<expo_project_id>
```

---

## 9. Security

- **Password Hashing:** bcrypt (10 rounds)
- **JWT:** Short-lived access tokens
- **CORS:** Whitelisted origins
- **Helmet:** Security headers
- **Rate Limiting:** 100 req/15min per IP
- **Input Validation:** express-validator
- **SQL Injection:** Parameterized queries
- **XSS Protection:** Content sanitization

---

## 10. Dependencies

### Backend
- express, pg, socket.io
- jsonwebtoken, bcrypt
- multer, cloudinary
- express-validator, helmet, cors

### Frontend
- react-native, expo
- @react-navigation (native, stack, bottom-tabs)
- zustand (state management)
- axios, socket.io-client
- expo-notifications, expo-image-picker
- @react-native-async-storage/async-storage

---

## 11. Performance

### Database Indexes
- users: email, mbti_type, (lat, lng), is_active
- messages: (match_id, created_at), (match_id, read_at)
- swipes: swiper_id, (swiped_id, direction)

### Optimizations
- Image compression (max 1024x1024, 80% quality)
- Message pagination (50 per request)
- Connection pooling (20 connections)
- Socket rooms for efficient broadcasting

---

## 12. Limitations

1. Push notifications require physical device
2. Real-time chat needs stable connection
3. Location must be enabled for discovery
4. Max 6 photos per user
5. Refresh tokens stored in-memory (use Redis for production)
