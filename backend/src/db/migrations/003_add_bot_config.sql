-- Migration: Add bot configuration columns
-- Description: Adds is_bot flag and bot_config JSONB for auto-reply functionality

ALTER TABLE users
ADD COLUMN is_bot BOOLEAN DEFAULT false,
ADD COLUMN bot_config JSONB DEFAULT NULL;

-- Index for efficient bot queries
CREATE INDEX IF NOT EXISTS idx_users_is_bot ON users (is_bot) WHERE is_bot = true;
