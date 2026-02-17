# Task: Super Likes

## Status: Pending
## Priority: Medium
## Category: Premium Features

## Description
Implement Super Likes - a special type of like that notifies the recipient and stands out, increasing match chances.

## Features
- Super Like button on discover screen
- Limited super likes per day (free: 1, premium: 5)
- Super Like notification to recipient
- Visual indicator when someone super liked you
- Super Like counter reset daily

## Files to Create/Modify

### Backend
- `backend/src/controllers/matchController.ts` - Add super like logic
- `backend/src/models/Swipe.ts` - Add super_like direction
- `backend/src/services/pushNotificationService.ts` - Super like notification

### Frontend
- `frontend/src/screens/main/HomeScreen.tsx` - Add super like button
- `frontend/src/store/matchStore.ts` - Track super likes remaining
- `frontend/src/components/discover/SuperLikeButton.tsx`

## Implementation Details

### Database Changes
```sql
-- Modify swipes table
ALTER TABLE swipes ADD COLUMN is_super_like BOOLEAN DEFAULT false;

-- Track daily usage
CREATE TABLE daily_feature_usage (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  feature VARCHAR(50) NOT NULL,
  used_count INTEGER DEFAULT 0,
  reset_date DATE NOT NULL,
  UNIQUE(user_id, feature, reset_date)
);
```

### API Changes
```typescript
// Modify swipe endpoint
POST /api/matches/swipe
{
  targetUserId: string,
  direction: 'like' | 'pass',
  isSuperLike?: boolean
}
```

## Acceptance Criteria
- [ ] Super Like button appears on discover screen
- [ ] Tapping sends super like with special notification
- [ ] Counter shows remaining super likes
- [ ] Free users get 1/day, premium get 5/day
- [ ] Counter resets at midnight
- [ ] Recipients see super like indicator
