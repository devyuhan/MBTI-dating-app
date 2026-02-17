# Tasks - Dating App Feature Roadmap

This folder contains pending feature tasks and improvements for the dating app.

## Task Format

Each task file includes:
- **Status**: Pending / In Progress / Completed
- **Priority**: High / Medium / Low
- **Category**: Feature area
- **Description**: What needs to be done
- **Files to Modify**: Which files will be changed
- **Implementation Details**: Code snippets and approach
- **Acceptance Criteria**: Checklist for completion

---

## High Priority Tasks

| # | Task | Category | Status |
|---|------|----------|--------|
| 001 | [Forgot Password](./001-forgot-password.md) | Authentication | Pending |
| 002 | [Email Verification](./002-email-verification.md) | Authentication | Pending |
| 003 | [Social Login](./003-social-login.md) | Authentication | Pending |
| 004 | [Photo Verification](./004-photo-verification.md) | Trust & Safety | Pending |
| 005 | [Premium Subscriptions](./005-premium-subscriptions.md) | Monetization | Pending |
| 013 | [Safety Features](./013-safety-features.md) | Trust & Safety | Pending |
| 014 | [Admin Dashboard](./014-admin-dashboard.md) | Admin | Pending |

## Medium Priority Tasks

| # | Task | Category | Status |
|---|------|----------|--------|
| 006 | [Super Likes](./006-super-likes.md) | Premium Features | Pending |
| 007 | [Profile Boost](./007-profile-boost.md) | Premium Features | Pending |
| 008 | [Video Calls](./008-video-calls.md) | Communication | Pending |
| 009 | [Media Messages](./009-media-messages.md) | Communication | Pending |
| 010 | [Dark Mode](./010-dark-mode.md) | Settings | Pending |
| 011 | [Advanced Filters](./011-advanced-filters.md) | Discovery | Pending |
| 012 | [See Who Liked You](./012-see-who-liked-you.md) | Premium Features | Pending |

## Low Priority Tasks

| # | Task | Category | Status |
|---|------|----------|--------|
| 015 | [Interests & Tags](./015-interests-tags.md) | Profile | Pending |

---

## Already Implemented Features

- ✅ Email/password authentication with JWT
- ✅ Profile management (edit, photos, bio)
- ✅ MBTI personality test & preferences
- ✅ Discovery/swiping with distance & age filters
- ✅ Matching system with mutual like detection
- ✅ Real-time messaging with Socket.IO
- ✅ Read receipts & typing indicators
- ✅ Push notifications (matches, messages)
- ✅ Blocking & reporting users
- ✅ Notification settings
- ✅ Undo last swipe
- ✅ AI-powered chat bots

---

## Working on a Task

1. Update the task status to "In Progress"
2. Follow the implementation details
3. Check off acceptance criteria as you complete them
4. Update status to "Completed" when done

## Adding New Tasks

Create a new file with the next number (e.g., `016-new-feature.md`) following the same format.

---

## Quick Start Commands

```bash
# Start backend
cd backend && npm run dev

# Start frontend
cd frontend && npm start

# Run database migrations
cd backend && npm run migrate
```
