const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const codesRoutes = require('./routes/codes');
const stripeRoutes = require('./routes/stripe');
const adminRoutes = require('./routes/admin');
const { checkExpiredCodes, cleanupExpiredCodes } = require('./middleware/expiry');

const app = express();
const port = process.env.PORT || 3000;

// Security middleware
app.use(helmet());

// CORS configuration
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.'
});
app.use(limiter);

// Stricter rate limiting for code redemption
const redeemLimiter = rateLimit({
  windowMs: 5 * 60 * 1000, // 5 minutes
  max: 10, // limit each IP to 10 redemption attempts per 5 minutes
  message: 'Too many redemption attempts, please try again later.'
});

// Body parsing middleware
app.use('/api/stripe/webhook', express.raw({ type: 'application/json' }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Trust proxy for accurate IP addresses
app.set('trust proxy', 1);

// Expiry check middleware (runs on every request)
app.use(checkExpiredCodes);

// Routes
app.get('/', (req, res) => {
  res.json({ 
    message: 'Welcome to 3GoodWords API',
    version: '1.0.0',
    status: 'running'
  });
});

app.use('/api/codes', codesRoutes);
app.use('/api/stripe', stripeRoutes);
app.use('/api/admin', adminRoutes);

// Apply stricter rate limiting to redeem endpoint
app.use('/api/codes/redeem', redeemLimiter);

// Error handling middleware
app.use((error, req, res, next) => {
  console.error('Unhandled error:', error);
  res.status(500).json({ 
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Cleanup job - run every 5 minutes
setInterval(async () => {
  const expiredCount = await cleanupExpiredCodes();
  if (expiredCount > 0) {
    console.log(`Cleanup job: marked ${expiredCount} codes as expired`);
  }
}, 5 * 60 * 1000);

app.listen(port, '0.0.0.0', () => {
  console.log(`3GoodWords Backend listening at http://0.0.0.0:${port}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
});


