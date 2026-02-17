-- Migration: Add notification settings column
-- Description: Adds notification_settings JSONB for user notification preferences

ALTER TABLE users
ADD COLUMN notification_settings JSONB DEFAULT '{
  "pushEnabled": true,
  "matchNotifications": true,
  "messageNotifications": true,
  "mutedMatches": []
}'::jsonb;
