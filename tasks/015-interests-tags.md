# Task: Interests & Tags System

## Status: Pending
## Priority: Low
## Category: Profile

## Description
Allow users to add interests and tags to their profile for better matching and conversation starters.

## Features
- Predefined interest categories
- Custom interests
- Interest badges on profile
- Filter by shared interests
- Conversation starters based on interests

## Categories
- Sports & Fitness
- Music & Arts
- Food & Dining
- Travel & Adventure
- Movies & TV
- Books & Reading
- Gaming
- Technology
- Nature & Outdoors
- Pets & Animals

## Files to Create/Modify

### Backend
- `backend/src/controllers/interestController.ts`
- `backend/src/routes/interests.ts`
- Database migration for interests

### Frontend
- `frontend/src/screens/profile/InterestsScreen.tsx`
- `frontend/src/components/profile/InterestPicker.tsx`
- `frontend/src/components/profile/InterestBadge.tsx`

## Implementation Details

### Database Tables
```sql
CREATE TABLE interests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL UNIQUE,
  category VARCHAR(50),
  icon VARCHAR(50),
  is_custom BOOLEAN DEFAULT false
);

CREATE TABLE user_interests (
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  interest_id UUID REFERENCES interests(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT NOW(),
  PRIMARY KEY (user_id, interest_id)
);

-- Seed default interests
INSERT INTO interests (name, category, icon) VALUES
('Hiking', 'Nature & Outdoors', 'hiking'),
('Photography', 'Music & Arts', 'camera'),
('Cooking', 'Food & Dining', 'chef-hat'),
-- ... more
```

### API Endpoints
- `GET /api/interests` - List all interests
- `GET /api/interests/categories` - List categories
- `POST /api/users/interests` - Update user interests
- `GET /api/users/:id/interests` - Get user interests

## Acceptance Criteria
- [ ] Users can select from predefined interests
- [ ] Can add custom interests
- [ ] Interests shown on profile cards
- [ ] Shared interests highlighted
- [ ] Can filter discover by interests
- [ ] Max 10 interests per user
