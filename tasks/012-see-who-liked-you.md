# Task: See Who Liked You (Premium)

## Status: Pending
## Priority: Medium
## Category: Premium Features

## Description
Premium feature that shows users who have already liked them, enabling instant matches.

## Features
- Likes received screen showing blurred previews (free) or full profiles (premium)
- Like count badge on tab bar
- Tap to reveal (premium) or swipe normally
- Instant match when you like back

## Files to Create/Modify

### Backend
- `backend/src/controllers/matchController.ts` - Already has `getLikes`
- May need to add blur logic for free users

### Frontend
- `frontend/src/screens/likes/LikesScreen.tsx`
- `frontend/src/components/likes/LikeCard.tsx`
- `frontend/src/components/likes/BlurredLikeCard.tsx`
- Navigation tab for Likes

## Implementation Details

### Blurred Preview (Free Users)
```typescript
// Show first photo with heavy blur
// Show first letter of name only
// Show distance range (e.g., "5-10 km away")
```

### Premium Reveal
```typescript
// Show full profile
// Can like back instantly to match
// Can pass to remove from list
```

### UI Components
```tsx
<BlurredLikeCard>
  <BlurView intensity={80}>
    <Image source={{ uri: photo }} />
  </BlurView>
  <Text>Someone likes you!</Text>
  <Button onPress={goToPremium}>See Who</Button>
</BlurredLikeCard>
```

## Acceptance Criteria
- [ ] Free users see blurred previews
- [ ] Premium users see full profiles
- [ ] Badge shows count of pending likes
- [ ] Can like back to instant match
- [ ] Can pass to remove from likes list
- [ ] Upgrade prompt for free users
