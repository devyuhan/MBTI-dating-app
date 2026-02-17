# Notification Feature - Work in Progress

## Status: Partially Complete

### What's Done

#### Backend (Complete)

1. **Database Migration** - `backend/src/db/migrations/004_add_notification_settings.sql`
   - Adds `notification_settings` JSONB column to users table
   - Default settings: all notifications enabled, no muted matches

2. **Types** - `backend/src/types/models.ts`
   ```typescript
   interface NotificationSettings {
     pushEnabled: boolean;
     matchNotifications: boolean;
     messageNotifications: boolean;
     mutedMatches: string[];
   }
   ```

3. **User Model Methods** - `backend/src/models/User.ts`
   - `getNotificationSettings(userId)` - Get user's notification preferences
   - `updateNotificationSettings(userId, settings)` - Update preferences
   - `muteMatch(userId, matchId)` - Mute a specific match
   - `unmuteMatch(userId, matchId)` - Unmute a specific match

4. **API Endpoints** - `backend/src/routes/users.ts`
   - `GET /api/users/notification-settings` - Get settings
   - `PUT /api/users/notification-settings` - Update settings
   - `POST /api/users/notification-settings/mute/:matchId` - Mute match
   - `POST /api/users/notification-settings/unmute/:matchId` - Unmute match
   - `POST /api/users/test-notification` - Send test push notification

5. **Push Notification Service** - `backend/src/services/pushNotificationService.ts`
   - Checks user settings before sending notifications
   - Respects `pushEnabled`, `matchNotifications`, `messageNotifications`
   - Checks `mutedMatches` array for message notifications

#### Frontend (Complete)

1. **API Functions** - `frontend/src/api/users.ts`
   - `getNotificationSettings()`
   - `updateNotificationSettings(settings)`
   - `muteMatch(matchId)`
   - `unmuteMatch(matchId)`

2. **Settings UI** - `frontend/src/screens/main/SettingsScreen.tsx`
   - Toggle switches for Push, Match, and Message notifications
   - Match/Message toggles disabled when Push is off
   - "Send Test Notification" button (local notification)

3. **Local Test Notification** - `frontend/src/services/notificationService.ts`
   - `sendLocalTestNotification()` - Works in Expo Go for testing UI

---

### What's NOT Working

#### Push Notifications in Expo Go

**Issue:** As of Expo SDK 53, remote push notifications are NOT supported in Expo Go.

**Error Message:**
```
expo-notifications: Android Push notifications (remote notifications) functionality
provided by expo-notifications was removed from Expo Go with the release of SDK 53.
Use a development build instead of Expo Go.
```

---

### To Complete Push Notifications

#### Option 1: Development Build (Recommended)

```bash
cd frontend

# Install expo-dev-client
npx expo install expo-dev-client

# Build for iOS (local build, requires Xcode)
npx expo run:ios

# OR build with EAS (cloud build)
npx eas build --profile development --platform ios
```

#### Option 2: EAS Build for Production

```bash
# Configure EAS
npx eas build:configure

# Build for iOS
npx eas build --platform ios

# Build for Android
npx eas build --platform android
```

#### Required Configuration

1. **Expo Project ID** - Update `frontend/.env`:
   ```
   EXPO_PUBLIC_PROJECT_ID=your-actual-expo-project-id
   ```

2. **iOS Push Certificate** (for production):
   - Create Apple Push Notification certificate
   - Configure in Expo dashboard

3. **Android FCM** (for production):
   - Set up Firebase Cloud Messaging
   - Add `google-services.json` to project

---

### Testing Checklist

#### Local Notification Test (Works in Expo Go)
- [x] Go to Settings > Notifications
- [x] Tap "Send Test Notification"
- [x] Minimize app within 2 seconds
- [x] Should see local notification

#### Push Notification Test (Requires Dev Build)
- [ ] Build development client: `npx expo run:ios`
- [ ] Login to app
- [ ] Check push token registered: `SELECT * FROM push_tokens;`
- [ ] Send test from another device/account
- [ ] Verify notification received

#### Settings Persistence Test
- [x] Toggle settings off
- [x] Leave and return to Settings screen
- [x] Settings should remain as set
- [x] Check database: `SELECT notification_settings FROM users WHERE id = 'xxx';`

---

### Files Modified/Created

```
backend/
├── src/
│   ├── controllers/userController.ts  (added notification endpoints)
│   ├── db/migrations/004_add_notification_settings.sql  (new)
│   ├── models/User.ts  (added notification methods)
│   ├── routes/users.ts  (added notification routes)
│   ├── services/pushNotificationService.ts  (checks settings before sending)
│   └── types/models.ts  (added NotificationSettings interface)

frontend/
├── src/
│   ├── api/users.ts  (added notification API functions)
│   ├── screens/main/SettingsScreen.tsx  (added notification toggles)
│   └── services/notificationService.ts  (added local test notification)
```

---

### Database Migration

Run this if not already applied:
```bash
cd backend
psql -d dating_app -f src/db/migrations/004_add_notification_settings.sql
```

Verify:
```sql
SELECT column_name, data_type
FROM information_schema.columns
WHERE table_name = 'users' AND column_name = 'notification_settings';
```

---

### Future Enhancements

1. **Mute from Chat Screen** - Add mute/unmute button in chat header
2. **Notification Sound Options** - Custom sounds per notification type
3. **Quiet Hours** - Do not disturb schedule
4. **Email Notifications** - Fallback when push fails
5. **In-App Notification Banner** - Show notification while app is open
