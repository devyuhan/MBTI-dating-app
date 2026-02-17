# Task: Advanced Discovery Filters

## Status: Pending
## Priority: Medium
## Category: Discovery

## Description
Add more filtering options beyond age, distance, and MBTI type for better match quality.

## Filter Options
- Height range
- Education level
- Smoking preference
- Drinking preference
- Has kids / Wants kids
- Religion
- Languages spoken
- Interests/hobbies
- Relationship goals (casual, serious, marriage)
- Recently active (online now, today, this week)

## Files to Create/Modify

### Backend
- `backend/src/services/matchingService.ts` - Add filter logic
- `backend/src/controllers/matchController.ts` - Accept filter params
- Database migration for new user fields

### Frontend
- `frontend/src/screens/discover/FiltersScreen.tsx`
- `frontend/src/components/discover/FilterChips.tsx`
- `frontend/src/store/filterStore.ts`

## Implementation Details

### Database Changes
```sql
ALTER TABLE users ADD COLUMN height_cm INTEGER;
ALTER TABLE users ADD COLUMN education VARCHAR(50);
ALTER TABLE users ADD COLUMN smoking VARCHAR(20);
ALTER TABLE users ADD COLUMN drinking VARCHAR(20);
ALTER TABLE users ADD COLUMN has_kids BOOLEAN;
ALTER TABLE users ADD COLUMN wants_kids VARCHAR(20);
ALTER TABLE users ADD COLUMN religion VARCHAR(50);
ALTER TABLE users ADD COLUMN relationship_goal VARCHAR(50);

CREATE TABLE user_languages (
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  language VARCHAR(50),
  PRIMARY KEY (user_id, language)
);

CREATE TABLE user_interests (
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  interest VARCHAR(100),
  PRIMARY KEY (user_id, interest)
);
```

### API Changes
```typescript
GET /api/matches/discover?
  minHeight=160&
  maxHeight=190&
  education=bachelors,masters&
  smoking=never&
  activeWithin=24h
```

## Acceptance Criteria
- [ ] Filter screen accessible from discover
- [ ] All filter options functional
- [ ] Filters persist across sessions
- [ ] Can clear/reset filters
- [ ] Results update based on filters
- [ ] Show active filter count on button
