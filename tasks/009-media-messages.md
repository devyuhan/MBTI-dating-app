# Task: Media Sharing in Chat

## Status: Pending
## Priority: Medium
## Category: Communication

## Description
Allow users to share photos, videos, and voice messages in chat conversations.

## Features
- Send photos from camera/gallery
- Send short videos
- Record and send voice messages
- Media preview before sending
- Full-screen media viewer
- Download media option

## Files to Create/Modify

### Backend
- `backend/src/controllers/messageController.ts` - Handle media uploads
- `backend/src/routes/messages.ts` - Add media endpoint
- `backend/src/services/mediaService.ts` - Process and store media

### Frontend
- `frontend/src/screens/chat/ChatScreen.tsx` - Add media picker
- `frontend/src/components/chat/MediaMessage.tsx`
- `frontend/src/components/chat/VoiceRecorder.tsx`
- `frontend/src/components/chat/MediaViewer.tsx`

## Implementation Details

### Database Changes
```sql
ALTER TABLE messages ADD COLUMN message_type VARCHAR(20) DEFAULT 'text';
-- 'text', 'image', 'video', 'voice'
ALTER TABLE messages ADD COLUMN media_url VARCHAR(500);
ALTER TABLE messages ADD COLUMN media_thumbnail_url VARCHAR(500);
ALTER TABLE messages ADD COLUMN media_duration_seconds INTEGER;
```

### API Endpoints
```typescript
POST /api/messages/:matchId/media
Content-Type: multipart/form-data
{
  file: File,
  type: 'image' | 'video' | 'voice'
}
```

### Dependencies
- `expo-image-picker`
- `expo-av` for audio recording
- `expo-video-thumbnails`

## Acceptance Criteria
- [ ] Can send photos from camera or gallery
- [ ] Can send short videos (max 30 seconds)
- [ ] Can record and send voice messages
- [ ] Media displays properly in chat
- [ ] Can tap media to view full screen
- [ ] Thumbnails generated for videos
