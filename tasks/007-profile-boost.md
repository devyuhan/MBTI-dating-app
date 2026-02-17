# Task: Profile Boost

## Status: Pending
## Priority: Medium
## Category: Premium Features

## Description
Allow users to boost their profile to appear at the top of other users' discover queues for increased visibility.

## Features
- Boost button on profile/discover screen
- 30-minute boost duration
- Show boost active indicator
- Boost statistics (views during boost)
- Limited boosts per month

## Files to Create/Modify

### Backend
- `backend/src/controllers/boostController.ts`
- `backend/src/routes/boost.ts`
- `backend/src/services/matchingService.ts` - Prioritize boosted users
- Database migration for boosts table

### Frontend
- `frontend/src/screens/profile/BoostScreen.tsx`
- `frontend/src/components/profile/BoostButton.tsx`
- `frontend/src/store/boostStore.ts`

## Implementation Details

### Database Table
```sql
CREATE TABLE boosts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  started_at TIMESTAMP DEFAULT NOW(),
  expires_at TIMESTAMP NOT NULL,
  views_count INTEGER DEFAULT 0,
  likes_count INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_boosts_active ON boosts (user_id, expires_at)
WHERE expires_at > NOW();
```

### Matching Service Update
```typescript
// In findPotentialMatches, prioritize boosted users
ORDER BY
  CASE WHEN EXISTS (
    SELECT 1 FROM boosts
    WHERE user_id = u.id AND expires_at > NOW()
  ) THEN 0 ELSE 1 END,
  distance_km ASC
```

### API Endpoints
- `POST /api/boost/activate` - Start a boost
- `GET /api/boost/status` - Check active boost
- `GET /api/boost/stats` - Get boost statistics

## Acceptance Criteria
- [ ] Users can activate boost from profile
- [ ] Boosted users appear first in discover
- [ ] Boost lasts 30 minutes
- [ ] Active boost indicator shown
- [ ] Stats show views/likes during boost
- [ ] Free: 1/month, Premium: 1/week
