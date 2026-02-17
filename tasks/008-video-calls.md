# Task: Video & Voice Calls

## Status: Pending
## Priority: Medium
## Category: Communication

## Description
Enable matched users to have video and voice calls within the app for safer dating without sharing phone numbers.

## Features
- Video call between matches
- Voice-only call option
- Call notifications
- In-call controls (mute, camera toggle, end)
- Call history
- Blur background option

## Files to Create/Modify

### Backend
- `backend/src/controllers/callController.ts`
- `backend/src/routes/calls.ts`
- `backend/src/services/webrtcService.ts` - Signaling server
- Socket.IO events for call signaling

### Frontend
- `frontend/src/screens/chat/VideoCallScreen.tsx`
- `frontend/src/screens/chat/VoiceCallScreen.tsx`
- `frontend/src/components/chat/CallButton.tsx`
- `frontend/src/services/webrtc.ts`

## Implementation Details

### Dependencies
- `react-native-webrtc` for WebRTC
- TURN/STUN server (Twilio, Agora, or self-hosted)

### Database Table
```sql
CREATE TABLE calls (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  match_id UUID NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
  caller_id UUID NOT NULL REFERENCES users(id),
  receiver_id UUID NOT NULL REFERENCES users(id),
  type VARCHAR(10) NOT NULL, -- 'video', 'voice'
  status VARCHAR(20) NOT NULL, -- 'ringing', 'connected', 'ended', 'missed'
  started_at TIMESTAMP,
  ended_at TIMESTAMP,
  duration_seconds INTEGER,
  created_at TIMESTAMP DEFAULT NOW()
);
```

### Socket Events
```typescript
// Signaling events
'call:initiate' - Start call
'call:offer' - WebRTC offer
'call:answer' - WebRTC answer
'call:ice-candidate' - ICE candidate
'call:end' - End call
'call:reject' - Reject incoming call
```

## Acceptance Criteria
- [ ] Users can initiate video call from chat
- [ ] Incoming call notification with accept/reject
- [ ] Video and audio streaming works
- [ ] Can toggle camera and mute
- [ ] Call ends properly when either user hangs up
- [ ] Call history shown in chat
