# Task: Photo Verification

## Status: Pending
## Priority: High
## Category: Trust & Safety

## Description
Implement photo verification to ensure users are who they claim to be, reducing catfishing and fake profiles.

## Features
- Selfie verification flow
- Pose matching challenge (copy a random pose)
- AI-powered face comparison
- Verification badge on profile
- Re-verification option

## Files to Create/Modify

### Backend
- `backend/src/controllers/verificationController.ts`
- `backend/src/routes/verification.ts`
- `backend/src/services/faceVerificationService.ts` - AI face comparison
- Database migration for verifications table

### Frontend
- `frontend/src/screens/profile/PhotoVerificationScreen.tsx`
- `frontend/src/components/profile/VerifiedBadge.tsx`

## Implementation Details

### Database Table
```sql
CREATE TABLE photo_verifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  selfie_url VARCHAR(500) NOT NULL,
  pose_type VARCHAR(50) NOT NULL,
  status VARCHAR(20) DEFAULT 'pending', -- pending, approved, rejected
  reviewed_at TIMESTAMP,
  reviewer_notes TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

ALTER TABLE users ADD COLUMN is_photo_verified BOOLEAN DEFAULT false;
ALTER TABLE users ADD COLUMN photo_verified_at TIMESTAMP;
```

### Verification Flow
1. User taps "Get Verified"
2. Show random pose to copy (hand on chin, peace sign, etc.)
3. User takes selfie matching the pose
4. AI compares selfie to profile photos
5. If match > 85%, auto-approve
6. If match 60-85%, queue for manual review
7. If match < 60%, reject

### API Endpoints
- `GET /api/verification/pose` - Get random pose challenge
- `POST /api/verification/submit` - Submit verification selfie
- `GET /api/verification/status` - Check verification status

## Acceptance Criteria
- [ ] User can initiate verification from profile
- [ ] Random pose displayed for user to copy
- [ ] Selfie captured and uploaded
- [ ] AI compares faces and scores similarity
- [ ] Verified badge shown on profile
- [ ] Verified users appear higher in discover
