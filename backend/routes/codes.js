const express = require('express');
const router = express.Router();
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const Code = require('../models/Code');
const User = require('../models/User');
const Transaction = require('../models/Transaction');
const AuditLog = require('../models/AuditLog');
const { generateThreeWords, validateThreeWords } = require('../utils/wordGenerator');

// Create a new code (send money)
router.post('/create', async (req, res) => {
  try {
    const { amount, senderName, senderEmail } = req.body;
    const ipAddress = req.ip;

    // Validate amount (between $1 and $200)
    if (!amount || amount < 100 || amount > 20000) {
      return res.status(400).json({ 
        error: 'Amount must be between $1.00 and $200.00' 
      });
    }

    // Find or create sender
    let sender = await User.findByEmail(senderEmail);
    if (!sender) {
      sender = await User.create({ name: senderName, email: senderEmail });
    }

    // Generate unique 3-word code
    let threeWordCode;
    let codeExists = true;
    let attempts = 0;
    
    while (codeExists && attempts < 10) {
      threeWordCode = generateThreeWords();
      const hashedCode = await Code.hashCode(threeWordCode);
      const existingCode = await Code.findByHash(hashedCode);
      if (!existingCode) {
        codeExists = false;
      }
      attempts++;
    }

    if (codeExists) {
      return res.status(500).json({ error: 'Unable to generate unique code' });
    }

    // Create SetupIntent for saving payment method
    const setupIntent = await stripe.setupIntents.create({
      customer: sender.stripe_customer_id || undefined,
      payment_method_types: ['card'],
      usage: 'off_session',
      metadata: {
        sender_id: sender.id,
        amount: amount.toString()
      }
    });

    // If no customer ID, update user with the customer from SetupIntent
    if (!sender.stripe_customer_id && setupIntent.customer) {
      await User.updateStripeCustomerId(sender.id, setupIntent.customer);
    }

    // Hash and store the code
    const hashedCode = await Code.hashCode(threeWordCode);
    const code = await Code.create({
      hash: hashedCode,
      amount,
      senderId: sender.id,
      setupIntentId: setupIntent.id
    });

    // Log the event
    await AuditLog.create({
      event: 'code_created',
      userId: sender.id,
      metadata: { codeId: code.id, amount },
      ipAddress
    });

    // Calculate fees for display
    const stripeFee = Math.round(amount * 0.029 + 30); // 2.9% + $0.30
    const platformFee = Math.round(amount * 0.01); // 1%
    const totalFees = stripeFee + platformFee;

    res.json({
      success: true,
      code: threeWordCode,
      codeId: code.id,
      setupIntent: {
        client_secret: setupIntent.client_secret,
        id: setupIntent.id
      },
      fees: {
        amount,
        stripeFee,
        platformFee,
        totalFees,
        totalCharge: amount + totalFees
      },
      expiresAt: code.expires_at
    });

  } catch (error) {
    console.error('Error creating code:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Redeem a code
router.post('/redeem', async (req, res) => {
  try {
    const { code: threeWordCode, recipientName, recipientEmail } = req.body;
    const ipAddress = req.ip;

    // Validate code format
    if (!validateThreeWords(threeWordCode)) {
      return res.status(400).json({ error: 'Invalid code format' });
    }

    // Find or create recipient
    let recipient = await User.findByEmail(recipientEmail);
    if (!recipient) {
      recipient = await User.create({ name: recipientName, email: recipientEmail });
    }

    // Find the code by trying to match against all stored hashes
    // This is not the most efficient approach, but works for demo purposes
    const allCodes = await Code.findAllWithUsers();
    let matchingCode = null;

    for (const storedCode of allCodes) {
      if (await Code.verifyCode(threeWordCode, storedCode.hash)) {
        matchingCode = storedCode;
        break;
      }
    }

    if (!matchingCode) {
      await AuditLog.create({
        event: 'code_redeem_failed',
        userId: recipient.id,
        metadata: { reason: 'code_not_found' },
        ipAddress
      });
      return res.status(404).json({ error: 'Code not found' });
    }

    // Check if code is already redeemed
    if (matchingCode.status === 'redeemed') {
      return res.status(400).json({ error: 'Code has already been redeemed' });
    }

    // Check if code is expired
    if (matchingCode.status === 'expired' || new Date() > new Date(matchingCode.expires_at)) {
      await Code.markExpired(matchingCode.id);
      return res.status(400).json({ error: 'Code has expired' });
    }

    // Check if recipient needs Stripe Connect onboarding
    if (!recipient.stripe_account_id) {
      return res.json({
        success: false,
        needsOnboarding: true,
        recipientId: recipient.id,
        codeId: matchingCode.id,
        amount: matchingCode.amount
      });
    }

    // Process payment
    const result = await processPayment(matchingCode, recipient, ipAddress);
    res.json(result);

  } catch (error) {
    console.error('Error redeeming code:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Complete onboarding and redeem
router.post('/complete-onboarding', async (req, res) => {
  try {
    const { recipientId, codeId } = req.body;
    const ipAddress = req.ip;

    const recipient = await User.findById(recipientId);
    const code = await Code.findById(codeId);

    if (!recipient || !code) {
      return res.status(404).json({ error: 'Recipient or code not found' });
    }

    if (!recipient.stripe_account_id) {
      return res.status(400).json({ error: 'Onboarding not completed' });
    }

    const result = await processPayment(code, recipient, ipAddress);
    res.json(result);

  } catch (error) {
    console.error('Error completing onboarding:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Helper function to process payment
async function processPayment(code, recipient, ipAddress) {
  try {
    // Get the setup intent to retrieve the payment method
    const setupIntent = await stripe.setupIntents.retrieve(code.setup_intent_id);
    
    if (!setupIntent.payment_method) {
      throw new Error('No payment method found');
    }

    // Calculate fees
    const platformFee = Math.round(code.amount * 0.01); // 1%

    // Create PaymentIntent with transfer to recipient
    const paymentIntent = await stripe.paymentIntents.create({
      amount: code.amount,
      currency: code.currency.toLowerCase(),
      payment_method: setupIntent.payment_method,
      customer: setupIntent.customer,
      confirm: true,
      off_session: true,
      transfer_data: {
        destination: recipient.stripe_account_id,
      },
      application_fee_amount: platformFee,
      metadata: {
        code_id: code.id,
        recipient_id: recipient.id
      }
    });

    // Update code status
    await Code.updateStatus(code.id, 'redeemed', recipient.id, paymentIntent.id);

    // Create transaction record
    await Transaction.create({
      codeId: code.id,
      stripeChargeId: paymentIntent.id,
      status: 'succeeded',
      feeAmount: platformFee,
      stripeFeeAmount: Math.round(code.amount * 0.029 + 30)
    });

    // Log the event
    await AuditLog.create({
      event: 'code_redeemed',
      userId: recipient.id,
      metadata: { 
        codeId: code.id, 
        amount: code.amount,
        paymentIntentId: paymentIntent.id 
      },
      ipAddress
    });

    return {
      success: true,
      message: 'Code redeemed successfully',
      amount: code.amount,
      currency: code.currency,
      paymentIntentId: paymentIntent.id
    };

  } catch (error) {
    console.error('Payment processing error:', error);
    
    // Log failed payment
    await AuditLog.create({
      event: 'payment_failed',
      userId: recipient.id,
      metadata: { 
        codeId: code.id, 
        error: error.message 
      },
      ipAddress
    });

    throw error;
  }
}

// Get code status
router.get('/status/:codeId', async (req, res) => {
  try {
    const { codeId } = req.params;
    const code = await Code.findById(codeId);

    if (!code) {
      return res.status(404).json({ error: 'Code not found' });
    }

    res.json({
      id: code.id,
      status: code.status,
      amount: code.amount,
      currency: code.currency,
      expiresAt: code.expires_at,
      redeemedAt: code.redeemed_at
    });

  } catch (error) {
    console.error('Error getting code status:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;

