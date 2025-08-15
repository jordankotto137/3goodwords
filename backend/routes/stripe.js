const express = require('express');
const router = express.Router();
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const User = require('../models/User');
const AuditLog = require('../models/AuditLog');

// Create Stripe Connect account for recipient
router.post('/create-connect-account', async (req, res) => {
  try {
    const { recipientId, email } = req.body;
    const ipAddress = req.ip;

    const recipient = await User.findById(recipientId);
    if (!recipient) {
      return res.status(404).json({ error: 'Recipient not found' });
    }

    // Create Stripe Connect Express account
    const account = await stripe.accounts.create({
      type: 'express',
      email: email || recipient.email,
      capabilities: {
        card_payments: { requested: true },
        transfers: { requested: true },
      },
      business_type: 'individual',
      metadata: {
        user_id: recipientId
      }
    });

    // Update user with Stripe account ID
    await User.updateStripeAccountId(recipientId, account.id);

    // Create account link for onboarding
    const accountLink = await stripe.accountLinks.create({
      account: account.id,
      refresh_url: `${process.env.FRONTEND_URL}/onboarding/refresh`,
      return_url: `${process.env.FRONTEND_URL}/onboarding/complete`,
      type: 'account_onboarding',
    });

    // Log the event
    await AuditLog.create({
      event: 'stripe_account_created',
      userId: recipientId,
      metadata: { stripeAccountId: account.id },
      ipAddress
    });

    res.json({
      success: true,
      accountId: account.id,
      onboardingUrl: accountLink.url
    });

  } catch (error) {
    console.error('Error creating Stripe Connect account:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Check account status
router.get('/account-status/:accountId', async (req, res) => {
  try {
    const { accountId } = req.params;

    const account = await stripe.accounts.retrieve(accountId);

    res.json({
      id: account.id,
      charges_enabled: account.charges_enabled,
      payouts_enabled: account.payouts_enabled,
      details_submitted: account.details_submitted,
      requirements: account.requirements
    });

  } catch (error) {
    console.error('Error checking account status:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Webhook handler
router.post('/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    console.error('Webhook signature verification failed:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  try {
    switch (event.type) {
      case 'payment_intent.succeeded':
        await handlePaymentSucceeded(event.data.object);
        break;
      
      case 'payment_intent.payment_failed':
        await handlePaymentFailed(event.data.object);
        break;
      
      case 'account.updated':
        await handleAccountUpdated(event.data.object);
        break;
      
      default:
        console.log(`Unhandled event type ${event.type}`);
    }

    res.json({ received: true });

  } catch (error) {
    console.error('Error handling webhook:', error);
    res.status(500).json({ error: 'Webhook handler failed' });
  }
});

async function handlePaymentSucceeded(paymentIntent) {
  await AuditLog.create({
    event: 'payment_succeeded',
    metadata: {
      paymentIntentId: paymentIntent.id,
      amount: paymentIntent.amount,
      codeId: paymentIntent.metadata.code_id
    }
  });
}

async function handlePaymentFailed(paymentIntent) {
  await AuditLog.create({
    event: 'payment_failed',
    metadata: {
      paymentIntentId: paymentIntent.id,
      amount: paymentIntent.amount,
      codeId: paymentIntent.metadata.code_id,
      failureReason: paymentIntent.last_payment_error?.message
    }
  });
}

async function handleAccountUpdated(account) {
  await AuditLog.create({
    event: 'account_updated',
    metadata: {
      accountId: account.id,
      charges_enabled: account.charges_enabled,
      payouts_enabled: account.payouts_enabled
    }
  });
}

module.exports = router;

