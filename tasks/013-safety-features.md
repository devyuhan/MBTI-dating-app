# Task: Safety Features (Panic Button & Date Check-in)

## Status: Pending
## Priority: High
## Category: Trust & Safety

## Description
Implement safety features to help users feel secure when meeting matches in person.

## Features
- Emergency/panic button
- Share date details with trusted contacts
- Check-in reminders during dates
- Quick escape call feature
- Safety tips and resources

## Files to Create/Modify

### Backend
- `backend/src/controllers/safetyController.ts`
- `backend/src/routes/safety.ts`
- `backend/src/services/emergencyService.ts`
- Database migration for safety contacts and check-ins

### Frontend
- `frontend/src/screens/safety/SafetyScreen.tsx`
- `frontend/src/screens/safety/TrustedContactsScreen.tsx`
- `frontend/src/screens/safety/DateCheckInScreen.tsx`
- `frontend/src/components/safety/PanicButton.tsx`
- `frontend/src/components/safety/FakeCallButton.tsx`

## Implementation Details

### Database Tables
```sql
CREATE TABLE trusted_contacts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(100) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  email VARCHAR(255),
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE date_checkins (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  match_id UUID REFERENCES matches(id),
  location_name VARCHAR(255),
  location_lat DECIMAL(10, 8),
  location_lng DECIMAL(11, 8),
  scheduled_time TIMESTAMP,
  checkin_interval_minutes INTEGER DEFAULT 60,
  last_checkin_at TIMESTAMP,
  status VARCHAR(20) DEFAULT 'active', -- active, completed, emergency
  created_at TIMESTAMP DEFAULT NOW()
);
```

### Features
1. **Panic Button**: Sends location + alert to trusted contacts
2. **Date Share**: Share match profile, location, time with contacts
3. **Check-in Reminders**: Periodic "Are you okay?" notifications
4. **Fake Call**: Schedule a fake incoming call to escape awkward situation

### API Endpoints
- `POST /api/safety/contacts` - Add trusted contact
- `POST /api/safety/date` - Share date details
- `POST /api/safety/checkin` - Check in during date
- `POST /api/safety/emergency` - Trigger emergency alert

## Acceptance Criteria
- [ ] Can add up to 3 trusted contacts
- [ ] Can share date details via SMS/email
- [ ] Check-in reminders sent at intervals
- [ ] Missing check-in alerts contacts
- [ ] Panic button sends immediate alert
- [ ] Fake call feature works
