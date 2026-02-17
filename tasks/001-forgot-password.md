# Task: Forgot Password / Password Reset Flow

## Status: Pending
## Priority: High
## Category: Authentication

## Description
Implement a complete password reset flow so users can recover their accounts when they forget their password.

## Features
- "Forgot Password" link on login screen
- Email input screen to request reset
- Send password reset email with secure token
- Reset password screen with token validation
- Password updated confirmation

## Files to Create/Modify

### Backend
- `backend/src/controllers/authController.ts` - Add `forgotPassword` and `resetPassword`
- `backend/src/routes/auth.ts` - Add routes
- `backend/src/services/emailService.ts` - Create email service
- `backend/src/models/PasswordReset.ts` - Token storage model
- Database migration for password_reset_tokens table

### Frontend
- `frontend/src/screens/auth/ForgotPasswordScreen.tsx`
- `frontend/src/screens/auth/ResetPasswordScreen.tsx`
- `frontend/src/api/auth.ts` - Add API calls

## Implementation Details

### Database Table
```sql
CREATE TABLE password_reset_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token VARCHAR(255) NOT NULL UNIQUE,
  expires_at TIMESTAMP NOT NULL,
  used_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW()
);
```

### API Endpoints
- `POST /api/auth/forgot-password` - Request reset email
- `POST /api/auth/reset-password` - Reset with token

## Acceptance Criteria
- [ ] User can request password reset via email
- [ ] Secure token generated and stored
- [ ] Email sent with reset link
- [ ] Token expires after 1 hour
- [ ] Password successfully updated
- [ ] Old token invalidated after use
