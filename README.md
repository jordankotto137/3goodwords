# 3GoodWords - Send Cash with Secret Codes

A P2P payment application that allows users to send money using human-friendly 3-word codes. Built with Node.js, Express, React, and Stripe.

## Features

- **Send Money**: Generate 3-word codes to send cash ($1-$200)
- **Redeem Codes**: Enter codes to receive money directly to your account
- **Secure**: All payments processed through Stripe with bank-level security
- **Fast**: Codes expire in 1 hour for security
- **Simple**: No complex account setup - just name and email
- **Transparent**: All fees displayed upfront

## Architecture

### Backend (Node.js + Express)
- RESTful API with Express.js
- PostgreSQL database for data persistence
- Stripe Connect for payment processing
- bcrypt for secure code hashing
- Rate limiting and security middleware

### Frontend (React + Tailwind)
- Modern React with hooks
- Tailwind CSS for styling
- shadcn/ui components
- Responsive design
- Real-time countdown timers

### Payment Flow
1. **Send**: User creates code → Stripe SetupIntent saves payment method
2. **Redeem**: Recipient enters code → Stripe PaymentIntent charges sender → Funds transfer to recipient
3. **Platform**: 1% fee on successful transactions

## Project Structure

```
3goodwords/
├── backend/
│   ├── config/
│   │   └── database.js          # Database configuration
│   ├── middleware/
│   │   └── expiry.js           # Code expiry handling
│   ├── models/
│   │   ├── User.js             # User model
│   │   ├── Code.js             # Code model
│   │   ├── Transaction.js      # Transaction model
│   │   └── AuditLog.js         # Audit logging
│   ├── routes/
│   │   ├── codes.js            # Code creation/redemption
│   │   ├── stripe.js           # Stripe integration
│   │   └── admin.js            # Admin dashboard
│   ├── utils/
│   │   └── wordGenerator.js    # 3-word code generation
│   ├── index.js                # Main server file
│   ├── database.sql            # Database schema
│   └── .env.example            # Environment variables template
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── SendScreen.jsx      # Send money interface
    │   │   ├── RedeemScreen.jsx    # Redeem code interface
    │   │   ├── OnboardingModal.jsx # Stripe onboarding
    │   │   ├── AdminDashboard.jsx  # Admin interface
    │   │   └── Navigation.jsx      # Navigation component
    │   ├── utils/
    │   │   └── stripe.js           # Stripe configuration
    │   └── App.jsx                 # Main app component
    └── package.json
```

## Setup Instructions

### Prerequisites
- Node.js 18+
- PostgreSQL 12+
- Stripe account (for API keys)

### Backend Setup

1. **Install dependencies**:
   ```bash
   cd backend
   npm install
   ```

2. **Database setup**:
   ```bash
   # Create PostgreSQL database
   createdb 3goodwords
   
   # Run schema
   psql 3goodwords < database.sql
   ```

3. **Environment variables**:
   ```bash
   cp .env.example .env
   # Edit .env with your Stripe keys and database URL
   ```

4. **Start server**:
   ```bash
   npm start
   # or for development:
   npm run dev
   ```

### Frontend Setup

1. **Install dependencies**:
   ```bash
   cd frontend
   pnpm install
   ```

2. **Update Stripe key**:
   Edit `src/utils/stripe.js` with your Stripe publishable key

3. **Start development server**:
   ```bash
   pnpm run dev
   ```

### Stripe Configuration

1. **Create Stripe Connect Application**:
   - Go to Stripe Dashboard → Connect → Settings
   - Enable Express accounts
   - Set redirect URLs for onboarding

2. **Webhook Setup**:
   - Create webhook endpoint: `https://your-domain.com/api/stripe/webhook`
   - Listen for: `payment_intent.succeeded`, `payment_intent.payment_failed`, `account.updated`

3. **Test Keys**:
   - Use Stripe test keys for development
   - Test with card number: `4242424242424242`

## API Endpoints

### Codes
- `POST /api/codes/create` - Create new code
- `POST /api/codes/redeem` - Redeem code
- `POST /api/codes/complete-onboarding` - Complete onboarding and redeem
- `GET /api/codes/status/:codeId` - Get code status

### Stripe
- `POST /api/stripe/create-connect-account` - Create Connect account
- `GET /api/stripe/account-status/:accountId` - Check account status
- `POST /api/stripe/webhook` - Webhook handler

### Admin
- `GET /api/admin/stats` - Dashboard statistics
- `GET /api/admin/codes` - List codes with pagination
- `GET /api/admin/transactions` - List transactions
- `GET /api/admin/audit-logs` - Audit logs
- `GET /api/admin/users` - List users

## Database Schema

### Users
- `id` (UUID, Primary Key)
- `name` (VARCHAR)
- `email` (VARCHAR, Unique)
- `role` (VARCHAR, Default: 'user')
- `stripe_account_id` (VARCHAR)
- `stripe_customer_id` (VARCHAR)
- `created_at`, `updated_at` (TIMESTAMP)

### Codes
- `id` (UUID, Primary Key)
- `hash` (VARCHAR, Unique) - bcrypt hashed 3-word code
- `amount` (INTEGER) - Amount in cents
- `currency` (VARCHAR, Default: 'USD')
- `sender_id` (UUID, Foreign Key)
- `recipient_id` (UUID, Foreign Key)
- `payment_intent_id` (VARCHAR)
- `setup_intent_id` (VARCHAR)
- `status` (VARCHAR) - pending, redeemed, expired
- `expires_at` (TIMESTAMP)
- `created_at`, `redeemed_at` (TIMESTAMP)

### Transactions
- `id` (UUID, Primary Key)
- `code_id` (UUID, Foreign Key)
- `stripe_charge_id` (VARCHAR)
- `status` (VARCHAR) - pending, succeeded, failed
- `fee_amount` (INTEGER) - Platform fee in cents
- `stripe_fee_amount` (INTEGER) - Stripe fee in cents
- `created_at` (TIMESTAMP)

### Audit Log
- `id` (UUID, Primary Key)
- `event` (VARCHAR)
- `user_id` (UUID, Foreign Key)
- `metadata` (JSONB)
- `ip_address` (INET)
- `created_at` (TIMESTAMP)

## Security Features

- **Code Hashing**: 3-word codes are hashed with bcrypt (12 rounds)
- **Rate Limiting**: 100 requests/15min general, 10 redemptions/5min
- **Input Validation**: All inputs validated and sanitized
- **CORS**: Configured for frontend domain only
- **Helmet**: Security headers middleware
- **Audit Logging**: All actions logged with IP addresses
- **Code Expiry**: Automatic cleanup of expired codes

## Fee Structure

- **Stripe Fee**: 2.9% + $0.30 per transaction
- **Platform Fee**: 1% of transaction amount
- **Total**: Displayed upfront to sender

## Deployment

### Backend (Render/Fly.io)
1. Set environment variables
2. Configure PostgreSQL database
3. Deploy with `npm start`

### Frontend (Vercel)
1. Connect GitHub repository
2. Set build command: `pnpm run build`
3. Set output directory: `dist`

### Environment Variables for Production
```
DATABASE_URL=postgresql://...
STRIPE_SECRET_KEY=sk_live_...
STRIPE_PUBLISHABLE_KEY=pk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...
FRONTEND_URL=https://your-frontend-domain.com
NODE_ENV=production
```

## Testing

### Manual Testing Flow
1. **Send Money**:
   - Enter amount ($1-$200)
   - Fill sender details
   - Generate code
   - Copy 3-word code

2. **Redeem Money**:
   - Enter 3-word code
   - Fill recipient details
   - Complete Stripe onboarding (first time)
   - Receive payment

3. **Admin Dashboard**:
   - View statistics
   - Monitor transactions
   - Check audit logs

### Test Cards
- Success: `4242424242424242`
- Decline: `4000000000000002`
- Insufficient funds: `4000000000009995`

## Monitoring

- **Audit Logs**: All events logged with metadata
- **Admin Dashboard**: Real-time statistics and monitoring
- **Stripe Dashboard**: Payment and Connect account monitoring
- **Database Logs**: Transaction and error logging

## Support

For issues or questions:
1. Check the audit logs in admin dashboard
2. Review Stripe dashboard for payment issues
3. Check server logs for technical errors
4. Verify webhook delivery in Stripe

## License

MIT License - see LICENSE file for details.

