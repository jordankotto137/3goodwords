# 3GoodWords Deployment Guide

## Current Status

✅ **Frontend**: Successfully deployed to https://dthfauwv.manus.space
❌ **Backend**: Requires manual deployment (Node.js/Express not supported by auto-deployment)

## Frontend Deployment (Completed)

The React frontend has been deployed to:
**URL**: https://dthfauwv.manus.space

Features available:
- Send Money interface
- Redeem Code interface  
- Admin Dashboard interface
- Responsive design
- Navigation between screens

## Backend Deployment Options

### Option 1: Render.com (Recommended)

1. **Create Render Account**: Sign up at https://render.com

2. **Create PostgreSQL Database**:
   - Go to Dashboard → New → PostgreSQL
   - Name: `3goodwords-db`
   - Plan: Free tier
   - Save the connection string

3. **Deploy Backend Service**:
   - Go to Dashboard → New → Web Service
   - Connect your GitHub repository
   - Select the `backend` folder
   - Configuration:
     - **Build Command**: `npm install`
     - **Start Command**: `npm start`
     - **Environment**: Node.js
     - **Plan**: Free tier

4. **Set Environment Variables**:
   ```
   NODE_ENV=production
   PORT=10000
   DATABASE_URL=[your-postgresql-connection-string]
   STRIPE_SECRET_KEY=[your-stripe-secret-key]
   STRIPE_PUBLISHABLE_KEY=[your-stripe-publishable-key]
   STRIPE_WEBHOOK_SECRET=[your-stripe-webhook-secret]
   FRONTEND_URL=https://dthfauwv.manus.space
   JWT_SECRET=[generate-random-string]
   ```

5. **Initialize Database**:
   - Connect to your PostgreSQL database
   - Run the SQL commands from `backend/database.sql`

### Option 2: Railway

1. **Create Railway Account**: Sign up at https://railway.app

2. **Deploy from GitHub**:
   - Connect your repository
   - Select the backend folder
   - Railway will auto-detect Node.js

3. **Add PostgreSQL**:
   - Add PostgreSQL service to your project
   - Railway will provide connection string

4. **Set Environment Variables** (same as Render)

### Option 3: Fly.io

1. **Install Fly CLI**: https://fly.io/docs/getting-started/installing-flyctl/

2. **Deploy**:
   ```bash
   cd backend
   fly launch
   fly deploy
   ```

3. **Add PostgreSQL**:
   ```bash
   fly postgres create
   fly postgres attach [postgres-app-name]
   ```

### Option 4: Heroku

1. **Install Heroku CLI**: https://devcenter.heroku.com/articles/heroku-cli

2. **Deploy**:
   ```bash
   cd backend
   heroku create 3goodwords-backend
   heroku addons:create heroku-postgresql:mini
   git push heroku main
   ```

3. **Set Environment Variables**:
   ```bash
   heroku config:set NODE_ENV=production
   heroku config:set STRIPE_SECRET_KEY=[your-key]
   # ... other variables
   ```

## Required Environment Variables

For any deployment platform, you'll need:

```bash
# Required
DATABASE_URL=postgresql://user:password@host:port/database
STRIPE_SECRET_KEY=sk_live_... (or sk_test_... for testing)
STRIPE_PUBLISHABLE_KEY=pk_live_... (or pk_test_... for testing)
STRIPE_WEBHOOK_SECRET=whsec_...
FRONTEND_URL=https://dthfauwv.manus.space

# Optional
NODE_ENV=production
PORT=3000 (or platform-specific)
JWT_SECRET=your-random-secret-string
```

## Stripe Configuration

1. **Update Webhook URL**:
   - Go to Stripe Dashboard → Webhooks
   - Add endpoint: `https://your-backend-url.com/api/stripe/webhook`
   - Select events: `payment_intent.succeeded`, `payment_intent.payment_failed`, `account.updated`

2. **Update Frontend Stripe Key**:
   - Edit `frontend/src/utils/stripe.js`
   - Replace with your live publishable key for production

3. **Connect Settings**:
   - Go to Stripe Dashboard → Connect → Settings
   - Set redirect URLs for onboarding flow

## Database Setup

After deploying, initialize your database:

```sql
-- Connect to your PostgreSQL database and run:
\i database.sql
```

Or copy the contents of `backend/database.sql` and execute in your database console.

## Testing Deployment

1. **Backend Health Check**:
   ```bash
   curl https://your-backend-url.com/
   # Should return: {"message":"Welcome to 3GoodWords API","version":"1.0.0","status":"running"}
   ```

2. **Frontend Integration**:
   - Update API endpoints in frontend components
   - Replace `http://localhost:3000` with your backend URL

3. **End-to-End Test**:
   - Create a code on frontend
   - Verify in admin dashboard
   - Test redemption flow

## Security Checklist

- [ ] Use HTTPS for all endpoints
- [ ] Set strong JWT_SECRET
- [ ] Use production Stripe keys
- [ ] Configure CORS for your frontend domain only
- [ ] Set up database backups
- [ ] Monitor error logs
- [ ] Set up uptime monitoring

## Monitoring

- **Logs**: Check platform logs for errors
- **Stripe Dashboard**: Monitor payments and webhooks
- **Admin Dashboard**: Track application metrics
- **Database**: Monitor connection and performance

## Support

If you encounter issues:
1. Check platform logs
2. Verify environment variables
3. Test Stripe webhook delivery
4. Check database connectivity
5. Verify CORS configuration

