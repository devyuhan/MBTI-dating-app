# MBTI Dating App - Testing Guide

## Prerequisites

- Node.js 16+ installed
- PostgreSQL 12+ installed and running
- iOS Simulator or Android Emulator (or physical devices)
- Expo CLI installed globally: `npm install -g expo-cli`

## Setup

### Backend Setup

1. Navigate to backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create PostgreSQL database:
   ```bash
   createdb dating_app
   ```

4. Create `.env` file:
   ```bash
   PORT=5000
   DATABASE_URL=postgresql://localhost:5432/dating_app
   JWT_ACCESS_SECRET=your_256_bit_secret_key_here
   JWT_REFRESH_SECRET=your_256_bit_refresh_key_here
   CLOUDINARY_CLOUD_NAME=your_cloudinary_name
   CLOUDINARY_API_KEY=your_cloudinary_key
   CLOUDINARY_API_SECRET=your_cloudinary_secret
   FRONTEND_URL=http://localhost:8081
   NODE_ENV=development
   ```

5. Run migrations:
   ```bash
   psql dating_app < src/db/migrations/001_initial_schema.sql
   psql dating_app < src/db/migrations/002_add_indexes.sql
   ```

6. Start server:
   ```bash
   npm start
   ```

### Frontend Setup

1. Navigate to frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create `.env` file:
   ```bash
   EXPO_PUBLIC_API_URL=http://localhost:5000/api
   EXPO_PUBLIC_SOCKET_URL=http://localhost:5000
   EXPO_PUBLIC_PROJECT_ID=your-expo-project-id
   ```

4. Start Expo:
   ```bash
   npx expo start
   ```

## Test Scenarios

### 1. Authentication Testing

#### Test Case 1.1: User Registration
1. Open the app
2. Tap "Sign Up"
3. Fill in all fields:
   - Email: test1@example.com
   - Password: password123
   - First Name: John
   - Date of Birth: 01/01/1995
4. Tap "Sign Up"
5. **Expected**: Successfully registered and navigated to MBTI test

#### Test Case 1.2: User Login
1. Logout if logged in
2. Tap "Login"
3. Enter credentials:
   - Email: test1@example.com
   - Password: password123
4. Tap "Login"
5. **Expected**: Successfully logged in

#### Test Case 1.3: Invalid Login
1. Try logging in with wrong password
2. **Expected**: Error message displayed

### 2. MBTI Test Testing

#### Test Case 2.1: Complete MBTI Test
1. After registration, start MBTI test
2. Answer all 70 questions
3. **Expected**: Results displayed with accurate MBTI type
4. **Expected**: Navigated to MBTI preferences screen

#### Test Case 2.2: MBTI Preferences Selection
1. Select at least 3 MBTI types you want to match with
2. Save preferences
3. **Expected**: Preferences saved, navigated to profile setup

### 3. Profile Setup Testing

#### Test Case 3.1: Profile Information
1. Enter bio (at least 20 characters)
2. Select gender
3. Save profile
4. **Expected**: Navigated to photo upload

#### Test Case 3.2: Photo Upload
1. Upload 3-6 photos
2. Set one as primary
3. Complete onboarding
4. **Expected**: Navigated to main app

### 4. Matching Algorithm Testing

#### Test Case 4.1: Discovery Screen
1. Create 2 users with compatible MBTI preferences
2. Login as User 1
3. Navigate to Discovery tab
4. **Expected**: User 2 appears in discovery

#### Test Case 4.2: Swiping Right (Like)
1. Swipe right on a user
2. **Expected**: User disappears, next user shown

#### Test Case 4.3: Mutual Match
1. User 1 likes User 2
2. Login as User 2
3. Swipe right on User 1
4. **Expected**: Match modal appears
5. **Expected**: Both users receive push notification (on physical device)

#### Test Case 4.4: Swiping Left (Pass)
1. Swipe left on a user
2. **Expected**: User disappears, next user shown
3. **Expected**: User should not reappear

### 5. Chat Testing

#### Test Case 5.1: Send Message
1. Go to Matches tab
2. Tap on a match
3. Type and send a message
4. **Expected**: Message appears immediately
5. **Expected**: Other user receives message in real-time

#### Test Case 5.2: Typing Indicator
1. Start typing in chat
2. Check on other device
3. **Expected**: "User is typing..." appears

#### Test Case 5.3: Message Notifications
1. Send message to user who is not in chat
2. **Expected**: Push notification received (on physical device)
3. Tap notification
4. **Expected**: App opens to chat screen

### 6. Settings & Preferences Testing

#### Test Case 6.1: Update Age Range
1. Go to Profile tab
2. Tap Settings
3. Change age range to 25-35
4. Save
5. **Expected**: Settings saved
6. **Expected**: Discovery shows only users in age range

#### Test Case 6.2: Update Distance
1. In Settings, change max distance to 30 km
2. Save
3. **Expected**: Discovery shows only users within 30 km

#### Test Case 6.3: Block User
1. View a user's profile
2. Tap "Block User"
3. Confirm
4. **Expected**: User blocked, match removed
5. **Expected**: User no longer appears in discovery

### 7. Error Handling Testing

#### Test Case 7.1: Network Error
1. Turn off WiFi/data
2. Try to load discovery
3. **Expected**: User-friendly error message
4. Turn on WiFi/data
5. Pull to refresh
6. **Expected**: Data loads successfully

#### Test Case 7.2: Server Error
1. Stop backend server
2. Try any action
3. **Expected**: Appropriate error message
4. Restart server
5. Retry action
6. **Expected**: Action succeeds with auto-retry

### 8. Performance Testing

#### Test Case 8.1: Large Dataset
1. Create 100+ test users
2. Test discovery pagination
3. **Expected**: Smooth scrolling
4. **Expected**: Fast load times (<2 seconds)

#### Test Case 8.2: Chat with Many Messages
1. Send 100+ messages in a chat
2. Scroll through history
3. **Expected**: Smooth scrolling
4. **Expected**: Messages load quickly

### 9. Security Testing

#### Test Case 9.1: SQL Injection
1. Try entering SQL in form fields: `'; DROP TABLE users; --`
2. **Expected**: Input sanitized, no SQL executed

#### Test Case 9.2: XSS Prevention
1. Try entering HTML/JS in bio: `<script>alert('xss')</script>`
2. **Expected**: HTML tags stripped/escaped

#### Test Case 9.3: Unauthorized Access
1. Try accessing API without token
2. **Expected**: 401 Unauthorized response

### 10. Push Notification Testing

**Note**: Must test on physical device

#### Test Case 10.1: Match Notification
1. Get a new match
2. **Expected**: Push notification received
3. Tap notification
4. **Expected**: App opens to Matches tab

#### Test Case 10.2: Message Notification
1. Receive a message while app is backgrounded
2. **Expected**: Push notification received
3. Tap notification
4. **Expected**: App opens to chat with that match

## Automated Testing

### Backend Unit Tests
```bash
cd backend
npm test
```

### API Integration Tests
```bash
cd backend
npm run test:integration
```

### Frontend Component Tests
```bash
cd frontend
npm test
```

## Common Issues & Solutions

### Issue: Cannot connect to backend
- **Solution**: Check if backend is running on port 5000
- **Solution**: Check if EXPO_PUBLIC_API_URL is correct in .env

### Issue: Database connection failed
- **Solution**: Ensure PostgreSQL is running: `brew services start postgresql`
- **Solution**: Verify DATABASE_URL in backend .env

### Issue: Images not uploading
- **Solution**: Check Cloudinary credentials in backend .env
- **Solution**: Ensure file size is under 5MB

### Issue: Push notifications not working
- **Solution**: Must use physical device (doesn't work on simulator)
- **Solution**: Check notification permissions are granted
- **Solution**: Verify EXPO_PUBLIC_PROJECT_ID is set

### Issue: Socket connection fails
- **Solution**: Check if server is running
- **Solution**: Verify EXPO_PUBLIC_SOCKET_URL is correct
- **Solution**: Check firewall settings

## Performance Benchmarks

- **Discovery load time**: < 2 seconds
- **Image upload**: < 5 seconds (for 2MB image)
- **Message delivery**: < 500ms
- **Match creation**: < 1 second

## Security Checklist

- [ ] All API endpoints have authentication
- [ ] Input validation on all forms
- [ ] SQL injection protection (parameterized queries)
- [ ] XSS prevention (input sanitization)
- [ ] Rate limiting enabled (100 requests/15min)
- [ ] HTTPS in production
- [ ] Secure token storage (AsyncStorage)
- [ ] Password hashing (bcrypt, 10 rounds)
- [ ] CORS configured correctly

## Production Readiness Checklist

- [ ] All tests passing
- [ ] Error handling on all screens
- [ ] Loading states implemented
- [ ] Database indexes created
- [ ] Image compression enabled
- [ ] Push notifications working
- [ ] Environment variables configured
- [ ] Cloudinary configured
- [ ] PostgreSQL in production mode
- [ ] Backend deployed
- [ ] Frontend built for production
- [ ] App submitted to app stores
