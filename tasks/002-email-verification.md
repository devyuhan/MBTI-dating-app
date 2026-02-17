# Task: Email Verification

## Status: Pending
## Priority: High
## Category: Authentication

## Description
Require users to verify their email address after registration to ensure valid accounts and reduce spam/fake profiles.

## Features
- Send verification email on registration
- Verification link with secure token
- Resend verification email option
- Restrict certain features until verified
- Show verification status on profile

## Files to Create/Modify

### Backend
- `backend/src/controllers/authController.ts` - Add verification logic
- `backend/src/routes/auth.ts` - Add verify endpoint
- `backend/src/services/emailService.ts` - Verification email template
- `backend/src/middleware/requireVerified.ts` - Middleware to check verification
- Database migration for email_verifications table

### Frontend
- `frontend/src/screens/auth/VerifyEmailScreen.tsx`
- `frontend/src/components/common/VerificationBanner.tsx`

## Implementation Details

### Database Changes
```sql
-- Add to users table
ALTER TABLE users ADD COLUMN email_verified_at TIMESTAMP;

-- Verification tokens table
CREATE TABLE email_verifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token VARCHAR(255) NOT NULL UNIQUE,
  expires_at TIMESTAMP NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);
```

### API Endpoints
- `POST /api/auth/send-verification` - Send/resend verification email
- `GET /api/auth/verify-email/:token` - Verify email with token

## Acceptance Criteria
- [ ] Verification email sent on registration
- [ ] Email contains secure verification link
- [ ] Clicking link verifies the account
- [ ] Can resend verification email
- [ ] Unverified users see banner prompting verification
- [ ] Token expires after 24 hours
