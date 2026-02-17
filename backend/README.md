# Dating App Backend

Node.js/Express backend with PostgreSQL database and Socket.IO for real-time messaging.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Configure environment variables in `.env`:
   ```
   PORT=5000
   DATABASE_URL=postgresql://localhost:5432/dating_app
   JWT_ACCESS_SECRET=your_jwt_secret
   JWT_REFRESH_SECRET=your_refresh_secret
   ANTHROPIC_API_KEY=your_anthropic_api_key
   ```

3. Run database migrations:
   ```bash
   psql -d dating_app -f src/db/migrations/001_initial_schema.sql
   psql -d dating_app -f src/db/migrations/002_add_indexes.sql
   psql -d dating_app -f src/db/migrations/003_add_bot_config.sql
   ```

4. Start the server:
   ```bash
   npm run dev
   ```

## Test Users

Create test users by running:
```bash
node create-test-users.js
```

This creates 6 users (Alice, Bob, Carol, David, Emma, Frank) with pre-configured MBTI types and some matches.

| Email | Password | MBTI | Language |
|-------|----------|------|----------|
| alice@test.com | password123 | INTJ | English |
| bob@test.com | password123 | ENFP | English |
| carol@test.com | password123 | INFJ | English |
| david@test.com | password123 | ENTJ | English |
| emma@test.com | password123 | INFP | English |
| frank@test.com | password123 | ENTP | English |
| xiaoming@test.com | password123 | INTP | Chinese |
| xiaoli@test.com | password123 | ENFJ | Chinese |
| jiahui@test.com | password123 | ISFJ | Chinese |
| wei@test.com | password123 | ENTJ | Chinese |

## Auto-Reply Bot Setup

The app supports AI-powered auto-reply for bot users using the Anthropic Claude API.

### Enable Auto-Reply for a User

1. Ensure you have run the bot migration:
   ```bash
   psql -d dating_app -f src/db/migrations/003_add_bot_config.sql
   ```

2. Set your Anthropic API key in `.env`:
   ```
   ANTHROPIC_API_KEY=sk-ant-...
   ```

3. Configure a user as a bot by running the seed file:
   ```bash
   psql -d dating_app -f src/db/seeds/configure_bots.sql
   ```

   This enables auto-reply for Emma and Alice.

### Configure a Custom Bot

To enable auto-reply for any user, update their record with a bot configuration:

```sql
UPDATE users
SET
  is_bot = true,
  bot_config = '{
    "personality": {
      "name": "Your Bot Name",
      "age": 25,
      "occupation": "software engineer",
      "interests": ["coding", "music", "travel"],
      "mbtiType": "ENFP"
    },
    "responseStyle": {
      "tone": "friendly",
      "messageLength": "medium",
      "useEmojis": true,
      "emojiFrequency": "medium"
    },
    "behavior": {
      "responseDelayMin": 2,
      "responseDelayMax": 5,
      "contextWindowSize": 10
    },
    "backstory": "Optional background story for the bot character."
  }'::jsonb
WHERE email = 'user@example.com';
```

### Bot Configuration Options

| Field | Options | Description |
|-------|---------|-------------|
| `personality.language` | english, chinese | Language for responses (default: english) |
| `personality.tone` | friendly, flirty, casual, intellectual, playful | Conversation style |
| `responseStyle.messageLength` | short, medium, long | Response length |
| `responseStyle.useEmojis` | true, false | Whether to use emojis |
| `responseStyle.emojiFrequency` | low, medium, high | How often to use emojis |
| `behavior.responseDelayMin` | number (seconds) | Minimum delay before responding |
| `behavior.responseDelayMax` | number (seconds) | Maximum delay before responding |
| `behavior.contextWindowSize` | number | Previous messages to include for context |

### Pre-configured Bots

After running `configure_bots.sql`, the following users will have auto-reply enabled:

| User | Language | Personality |
|------|----------|-------------|
| Emma | English | Friendly graphic designer |
| Alice | English | Intellectual software architect |
| 小丽 (Xiaoli) | Chinese | Friendly designer who loves travel |
| 佳慧 (Jiahui) | Chinese | Warm finance analyst who enjoys yoga |

### Disable Auto-Reply

To disable auto-reply for a user:

```sql
UPDATE users
SET is_bot = false, bot_config = NULL
WHERE email = 'user@example.com';
```

## Remote Testing with ngrok

To allow remote users to test the app, you need to expose both the frontend and backend via tunnels.

### Prerequisites

Install ngrok:
```bash
brew install ngrok
```

Sign up at [ngrok.com](https://ngrok.com) and authenticate:
```bash
ngrok config add-authtoken YOUR_AUTH_TOKEN
```

### Setup Steps

1. **Start the backend server:**
   ```bash
   cd backend
   npm run dev
   ```

2. **Start ngrok tunnel for backend (in a new terminal):**
   ```bash
   ngrok http 5000
   ```
   Copy the HTTPS URL (e.g., `https://abc123.ngrok-free.app`)

3. **Configure frontend to use the tunnel URL:**

   Create or update `frontend/.env`:
   ```
   EXPO_PUBLIC_API_URL=https://abc123.ngrok-free.app/api
   EXPO_PUBLIC_SOCKET_URL=https://abc123.ngrok-free.app
   ```

4. **Start Expo with tunnel mode:**
   ```bash
   cd frontend
   npx expo start --tunnel --clear
   ```

5. **Share the Expo QR code** with remote testers. They can scan it with Expo Go app.

### Troubleshooting

- **401 Unauthorized on login**: Check that test users exist. Run `node create-test-users.js` to create them.
- **Network Error**: Ensure the ngrok tunnel is running and the frontend `.env` has the correct URL.
- **Socket connection fails**: Make sure `EXPO_PUBLIC_SOCKET_URL` points to the ngrok URL (without `/api`).
