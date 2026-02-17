# Task: Social Login (Google, Apple, Facebook)

## Status: Pending
## Priority: High
## Category: Authentication

## Description
Allow users to sign up and log in using their social media accounts for faster onboarding and better conversion.

## Features
- Sign in with Google
- Sign in with Apple (required for iOS App Store)
- Sign in with Facebook
- Link social accounts to existing account
- Auto-fill profile from social data

## Files to Create/Modify

### Backend
- `backend/src/controllers/authController.ts` - Add social auth handlers
- `backend/src/routes/auth.ts` - Add social auth routes
- `backend/src/services/socialAuthService.ts` - Verify social tokens
- Database migration for social_accounts table

### Frontend
- `frontend/src/screens/auth/LoginScreen.tsx` - Add social buttons
- `frontend/src/screens/auth/RegisterScreen.tsx` - Add social buttons
- `frontend/src/services/socialAuth.ts` - Handle OAuth flows

## Implementation Details

### Database Table
```sql
CREATE TABLE social_accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  provider VARCHAR(50) NOT NULL, -- 'google', 'apple', 'facebook'
  provider_user_id VARCHAR(255) NOT NULL,
  email VARCHAR(255),
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(provider, provider_user_id)
);
```

### Dependencies
- `expo-auth-session` for OAuth
- `expo-apple-authentication` for Apple Sign In
- `@react-native-google-signin/google-signin`

### API Endpoints
- `POST /api/auth/social/google` - Google sign in
- `POST /api/auth/social/apple` - Apple sign in
- `POST /api/auth/social/facebook` - Facebook sign in

## Acceptance Criteria
- [ ] Google Sign In works on iOS and Android
- [ ] Apple Sign In works on iOS
- [ ] Facebook Sign In works
- [ ] New users created from social data
- [ ] Existing users can link social accounts
- [ ] Profile photo imported from social account
