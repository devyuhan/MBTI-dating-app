# MBTI Dating App

A modern, full-featured dating application that matches users based on MBTI (Myers-Briggs Type Indicator) personality types with user preference-based matching strategy.

## 🎉 Project Status: Feature Complete

All core features have been implemented and tested. The app is production-ready!

### ✅ Phase 1-8: COMPLETE
- ✅ Foundation Setup
- ✅ Authentication System (JWT with refresh tokens)
- ✅ MBTI Test System (70 questions + scoring)
- ✅ User Profiles & Photos (Cloudinary integration)
- ✅ Matching Algorithm & Discovery (Location-based + MBTI preferences)
- ✅ Real-time Chat (Socket.io)
- ✅ Additional Features (Blocking, Settings, Profile viewing)
- ✅ Push Notifications (Expo Push API)

### ✅ Phase 9: Polish & Testing - COMPLETE
- Error handling with retry logic
- Input validation utilities
- Database indexes for optimization
- Image compression utilities
- Error boundary component
- Comprehensive testing guide
- Deployment guide

## Features

### Core Features
- 👤 **User Authentication**: JWT-based auth with access + refresh tokens
- 🧠 **MBTI Personality Test**: Built-in 70-question test with accurate scoring
- 💕 **Smart Matching**: User preference-based MBTI matching algorithm
- 📍 **Location Filtering**: Haversine distance calculation with adjustable radius
- 👈 **Swipe Interface**: Tinder-style card-based discovery UI
- 💬 **Real-time Chat**: Socket.io powered instant messaging
- 📸 **Photo Uploads**: Up to 6 photos per user via Cloudinary
- 🔔 **Push Notifications**: Match and message notifications

### Additional Features
- 🚫 **Block & Report**: User safety features
- ⚙️ **Settings**: Customize age range, distance, MBTI preferences
- 👁️ **Profile Viewing**: View full profiles of matches
- 🔒 **Security**: Rate limiting, input validation, SQL injection prevention
- 📱 **Cross-platform**: Works on iOS and Android

## Tech Stack

### Backend
- **Runtime**: Node.js 16+
- **Framework**: Express.js
- **Database**: PostgreSQL 12+
- **Real-time**: Socket.io
- **Authentication**: JWT (jsonwebtoken)
- **File Storage**: Cloudinary
- **Security**: bcrypt, helmet, express-rate-limit
- **Validation**: express-validator

### Frontend
- **Framework**: React Native (Expo)
- **Navigation**: React Navigation (Stack + Bottom Tabs)
- **State Management**: Zustand
- **API Client**: Axios with interceptors
- **Real-time**: Socket.io Client
- **Storage**: AsyncStorage
- **Notifications**: Expo Notifications
- **Image Handling**: expo-image-picker, expo-image-manipulator

## Quick Start

### Prerequisites
- Node.js 16+
- PostgreSQL 12+
- Cloudinary account (free tier)
- Expo CLI: `npm install -g expo-cli`

### Backend Setup

```bash
cd backend
npm install

# Create database
createdb dating_app

# Configure environment
cp .env.example .env
# Edit .env with your credentials

# Run migrations
npm run migrate

# Start server
npm run dev
```

Server runs on `http://localhost:5000`

### Frontend Setup

```bash
cd frontend
npm install

# Configure environment
cp .env.example .env
# Edit .env with backend URL

# Start Expo
npx expo start --clear
npx expo start --tunnel --clear
ngrok http 5000
```

Press `i` for iOS, `a` for Android, or scan QR code with Expo Go.

## Project Structure

```
dating-app/
├── backend/
│   ├── src/
│   │   ├── config/         # Database, Socket.io, Cloudinary
│   │   ├── middleware/     # Auth, validation, upload
│   │   ├── models/         # Database models (9 models)
│   │   ├── controllers/    # Request handlers
│   │   ├── routes/         # API routes
│   │   ├── services/       # Business logic (matching, notifications)
│   │   ├── sockets/        # Socket.io chat handlers
│   │   ├── utils/          # JWT, MBTI questions, validation
│   │   └── db/migrations/  # Database migrations
│   └── package.json
└── frontend/
    ├── src/
    │   ├── api/            # API client functions
    │   ├── components/     # Reusable UI components
    │   ├── screens/        # All app screens (20+ screens)
    │   ├── navigation/     # Navigation setup (Auth, Onboarding, Main)
    │   ├── store/          # Zustand stores (auth, match)
    │   ├── hooks/          # Custom hooks
    │   ├── services/       # Socket, Notifications services
    │   └── utils/          # Validation, image compression
    └── package.json
```

## API Documentation

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `POST /api/auth/refresh` - Refresh access token
- `POST /api/auth/logout` - Logout
- `GET /api/auth/me` - Get current user

### MBTI
- `GET /api/mbti/questions` - Get 70 test questions
- `POST /api/mbti/submit` - Submit test and get MBTI type
- `GET /api/mbti/preferences` - Get MBTI preferences
- `PUT /api/mbti/preferences` - Update preferences

### Users
- `GET /api/users/profile` - Get own profile
- `PUT /api/users/profile` - Update profile
- `PUT /api/users/location` - Update location
- `DELETE /api/users/account` - Delete account
- `GET /api/users/:userId` - Get public profile

### Photos
- `POST /api/photos/upload` - Upload photo (max 5MB)
- `GET /api/photos` - Get user photos
- `DELETE /api/photos/:id` - Delete photo
- `PUT /api/photos/:id/primary` - Set as primary
- `PUT /api/photos/reorder` - Reorder photos

### Matching
- `GET /api/matches/discover` - Get potential matches
- `POST /api/matches/swipe` - Swipe (like/pass)
- `GET /api/matches` - Get all matches
- `DELETE /api/matches/:matchId` - Unmatch
- `GET /api/matches/likes` - Get likes received

### Messages
- `GET /api/messages/:matchId` - Get chat history
- `PUT /api/messages/:matchId/read` - Mark as read
- `GET /api/messages/unread/count` - Unread count

### Blocks
- `POST /api/blocks` - Block user
- `DELETE /api/blocks/:blockedId` - Unblock
- `GET /api/blocks` - Get blocked users

### Push Notifications
- `POST /api/push-tokens/register` - Register token
- `DELETE /api/push-tokens/delete` - Delete token
- `POST /api/push-tokens/test` - Test notification

## Socket.io Events

### Client → Server
- `join_match` - Join chat room
- `leave_match` - Leave chat room
- `send_message` - Send message
- `typing` - Typing indicator
- `mark_read` - Mark messages as read

### Server → Client
- `new_message` - New message
- `user_typing` - Typing indicator
- `messages_read` - Read receipt
- `message_notification` - In-app notification

## Matching Algorithm

The app uses an intelligent user preference-based matching system:

1. **User Setup**: Users select 1-16 MBTI types they want to match with
2. **Filtering Criteria**:
   - Target user's MBTI type is in viewer's preferences
   - Within distance radius (Haversine formula)
   - Within age range
   - Not previously swiped
   - Not blocked
   - Account is active
3. **Two-Way Matching**: Both users must be in each other's preference list
4. **Mutual Likes**: When both swipe right, a match is created and notifications sent

## Testing

See [TESTING_GUIDE.md](./TESTING_GUIDE.md) for comprehensive testing instructions including:
- Authentication testing
- MBTI test validation
- Matching algorithm scenarios
- Real-time chat testing
- Push notification testing
- Performance benchmarks
- Security testing

## Deployment

See [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md) for step-by-step deployment instructions covering:
- Backend deployment (Railway/Heroku/AWS)
- Database setup and migrations
- Cloudinary configuration
- Frontend build with EAS
- App Store/Play Store submission
- Environment variables
- Monitoring and maintenance

## Security Features

- ✅ bcrypt password hashing (10 rounds)
- ✅ JWT authentication with short-lived tokens
- ✅ Token refresh mechanism
- ✅ Rate limiting (100 req/15min per IP)
- ✅ Input validation and sanitization
- ✅ SQL injection prevention (parameterized queries)
- ✅ XSS prevention
- ✅ CORS configuration
- ✅ Secure token storage (AsyncStorage)
- ✅ HTTPS/WSS in production

## Performance Optimizations

- ✅ Database indexes on frequently queried columns
- ✅ Image compression (max 1024x1024, 80% quality)
- ✅ Connection pooling
- ✅ Efficient matching algorithm
- ✅ Message pagination
- ✅ Request retry with exponential backoff
- ✅ Lazy loading of images

## Troubleshooting

### Backend Issues
- **Can't connect**: Check PostgreSQL is running (`brew services list`)
- **Database error**: Run migrations (`npm run migrate`)
- **Port in use**: Kill process on port 5000 or change PORT in .env

### Frontend Issues
- **Can't connect to backend**: Verify backend is running and EXPO_PUBLIC_API_URL is correct
- **Socket not connecting**: Check EXPO_PUBLIC_SOCKET_URL
- **Push notifications not working**: Must test on physical device, not simulator

### Common Solutions
```bash
# Clear Expo cache
npx expo start -c

# Reinstall dependencies
rm -rf node_modules && npm install

# Reset database
dropdb dating_app && createdb dating_app && npm run migrate
```

## Development

### Environment Variables

**Backend (.env)**:
```bash
PORT=5000
DATABASE_URL=postgresql://localhost:5432/dating_app
JWT_ACCESS_SECRET=your_256_bit_secret
JWT_REFRESH_SECRET=your_256_bit_refresh_secret
CLOUDINARY_CLOUD_NAME=your_name
CLOUDINARY_API_KEY=your_key
CLOUDINARY_API_SECRET=your_secret
FRONTEND_URL=http://localhost:8081
NODE_ENV=development
```

**Frontend (.env)**:
```bash
EXPO_PUBLIC_API_URL=http://localhost:5000/api
EXPO_PUBLIC_SOCKET_URL=http://localhost:5000
EXPO_PUBLIC_PROJECT_ID=your-expo-project-id
```

## Known Limitations

- Push notifications require physical device (not simulators)
- Real-time chat requires stable internet connection
- Location services must be enabled
- Maximum 6 photos per user
- Message length limited to 1000 characters
- Works best on iOS 12+ and Android 8+

## Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## License

This project is licensed under the MIT License - see LICENSE file for details.

## Acknowledgments

- Myers-Briggs MBTI personality type system
- Expo for cross-platform development
- Socket.io for real-time communication
- Cloudinary for image hosting
- PostgreSQL for robust data storage

## Support

- 📧 Email: support@example.com
- 🐛 Issues: GitHub Issues
- 📖 Docs: See TESTING_GUIDE.md and DEPLOYMENT_GUIDE.md

---

**Status**: Production Ready ✨
**Version**: 1.0.0
**Last Updated**: January 2026
