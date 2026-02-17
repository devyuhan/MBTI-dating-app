# Task: Admin Moderation Dashboard

## Status: Pending
## Priority: High
## Category: Admin & Moderation

## Description
Build an admin dashboard for moderating users, reviewing reports, and managing the platform.

## Features
- User management (view, suspend, ban, delete)
- Report queue and review
- Photo moderation
- Analytics overview
- Content moderation tools
- User search

## Files to Create

### Backend
- `backend/src/controllers/adminController.ts`
- `backend/src/routes/admin.ts`
- `backend/src/middleware/requireAdmin.ts`
- Database migration for admin roles

### Admin Dashboard (Web)
- Create separate web admin app or
- Add admin routes to existing backend with React admin UI

## Implementation Details

### Database Changes
```sql
ALTER TABLE users ADD COLUMN role VARCHAR(20) DEFAULT 'user';
-- 'user', 'moderator', 'admin'

CREATE TABLE user_suspensions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  reason TEXT NOT NULL,
  suspended_by UUID REFERENCES users(id),
  suspended_at TIMESTAMP DEFAULT NOW(),
  expires_at TIMESTAMP,
  lifted_at TIMESTAMP
);

CREATE TABLE moderation_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id UUID NOT NULL REFERENCES users(id),
  action VARCHAR(50) NOT NULL,
  target_user_id UUID REFERENCES users(id),
  target_type VARCHAR(50),
  details JSONB,
  created_at TIMESTAMP DEFAULT NOW()
);
```

### Admin Endpoints
- `GET /api/admin/users` - List users with search/filter
- `GET /api/admin/users/:id` - User details
- `POST /api/admin/users/:id/suspend` - Suspend user
- `POST /api/admin/users/:id/ban` - Ban user
- `GET /api/admin/reports` - Pending reports
- `POST /api/admin/reports/:id/resolve` - Resolve report
- `GET /api/admin/stats` - Platform statistics

### Dashboard Views
1. **Overview**: Active users, new signups, matches, reports
2. **Users**: Searchable list, filter by status
3. **Reports**: Queue of pending reports with details
4. **Photos**: Flagged photos for review
5. **Analytics**: Charts and metrics

## Acceptance Criteria
- [ ] Admin can log in to dashboard
- [ ] Can search and view user profiles
- [ ] Can suspend/ban users with reason
- [ ] Can review and resolve reports
- [ ] Can view platform statistics
- [ ] All actions logged for audit
