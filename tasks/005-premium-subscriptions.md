# Task: Premium Subscriptions & Payments

## Status: Pending
## Priority: High
## Category: Monetization

## Description
Implement subscription tiers with premium features to monetize the app.

## Premium Tiers
1. **Free**: Basic features, limited swipes
2. **Plus** ($9.99/mo): Unlimited swipes, 5 super likes/day, 1 boost/month
3. **Gold** ($19.99/mo): All Plus features + see who liked you, priority likes

## Features
- Subscription management
- In-app purchases (iOS/Android)
- Feature gating based on subscription
- Subscription status display
- Cancel/upgrade flows

## Files to Create/Modify

### Backend
- `backend/src/controllers/subscriptionController.ts`
- `backend/src/routes/subscriptions.ts`
- `backend/src/services/paymentService.ts`
- `backend/src/middleware/requirePremium.ts`
- Database migrations for subscriptions

### Frontend
- `frontend/src/screens/premium/SubscriptionScreen.tsx`
- `frontend/src/screens/premium/PaywallScreen.tsx`
- `frontend/src/store/subscriptionStore.ts`
- `frontend/src/hooks/usePremiumFeature.ts`

## Implementation Details

### Database Tables
```sql
CREATE TABLE subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  tier VARCHAR(20) NOT NULL, -- 'free', 'plus', 'gold'
  status VARCHAR(20) NOT NULL, -- 'active', 'cancelled', 'expired'
  provider VARCHAR(20), -- 'apple', 'google', 'stripe'
  provider_subscription_id VARCHAR(255),
  current_period_start TIMESTAMP,
  current_period_end TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE subscription_features (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  feature VARCHAR(50) NOT NULL, -- 'super_like', 'boost'
  used_count INTEGER DEFAULT 0,
  reset_at TIMESTAMP,
  UNIQUE(user_id, feature)
);
```

### Dependencies
- `react-native-purchases` (RevenueCat) or
- `expo-in-app-purchases`

### API Endpoints
- `GET /api/subscriptions/status` - Get current subscription
- `POST /api/subscriptions/verify` - Verify purchase receipt
- `POST /api/subscriptions/restore` - Restore purchases

## Acceptance Criteria
- [ ] Users can view subscription options
- [ ] Purchase flow works on iOS and Android
- [ ] Subscription status synced with backend
- [ ] Premium features gated correctly
- [ ] Users can restore purchases
- [ ] Subscription auto-renews
