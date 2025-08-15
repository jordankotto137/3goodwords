const express = require('express');
const router = express.Router();
const Code = require('../models/Code');
const Transaction = require('../models/Transaction');
const AuditLog = require('../models/AuditLog');
const User = require('../models/User');

// Get dashboard stats
router.get('/stats', async (req, res) => {
  try {
    const transactionStats = await Transaction.getStats();
    
    // Get code stats
    const codeStatsQuery = `
      SELECT 
        COUNT(*) as total_codes,
        SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending_codes,
        SUM(CASE WHEN status = 'redeemed' THEN 1 ELSE 0 END) as redeemed_codes,
        SUM(CASE WHEN status = 'expired' THEN 1 ELSE 0 END) as expired_codes,
        SUM(CASE WHEN status = 'redeemed' THEN amount ELSE 0 END) as total_redeemed_amount
      FROM codes
    `;
    
    const db = require('../config/database');
    const codeStatsResult = await db.query(codeStatsQuery);
    const codeStats = codeStatsResult.rows[0];

    // Get user count
    const userCountQuery = 'SELECT COUNT(*) as total_users FROM users';
    const userCountResult = await db.query(userCountQuery);
    const userCount = userCountResult.rows[0].total_users;

    res.json({
      codes: {
        total: parseInt(codeStats.total_codes),
        pending: parseInt(codeStats.pending_codes),
        redeemed: parseInt(codeStats.redeemed_codes),
        expired: parseInt(codeStats.expired_codes),
        totalRedeemedAmount: parseInt(codeStats.total_redeemed_amount || 0)
      },
      transactions: {
        total: parseInt(transactionStats.total_transactions),
        successful: parseInt(transactionStats.successful_transactions),
        totalPlatformFees: parseInt(transactionStats.total_platform_fees || 0),
        totalStripeFees: parseInt(transactionStats.total_stripe_fees || 0)
      },
      users: {
        total: parseInt(userCount)
      }
    });

  } catch (error) {
    console.error('Error getting stats:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get all codes with pagination
router.get('/codes', async (req, res) => {
  try {
    const { page = 1, limit = 20, status } = req.query;
    const offset = (page - 1) * limit;

    let query = `
      SELECT 
        c.*,
        s.name as sender_name,
        s.email as sender_email,
        r.name as recipient_name,
        r.email as recipient_email
      FROM codes c
      LEFT JOIN users s ON c.sender_id = s.id
      LEFT JOIN users r ON c.recipient_id = r.id
    `;

    const params = [];
    if (status) {
      query += ' WHERE c.status = $1';
      params.push(status);
    }

    query += ` ORDER BY c.created_at DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
    params.push(limit, offset);

    const db = require('../config/database');
    const result = await db.query(query, params);

    // Get total count
    let countQuery = 'SELECT COUNT(*) FROM codes';
    const countParams = [];
    if (status) {
      countQuery += ' WHERE status = $1';
      countParams.push(status);
    }

    const countResult = await db.query(countQuery, countParams);
    const totalCount = parseInt(countResult.rows[0].count);

    res.json({
      codes: result.rows,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: totalCount,
        pages: Math.ceil(totalCount / limit)
      }
    });

  } catch (error) {
    console.error('Error getting codes:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get all transactions with pagination
router.get('/transactions', async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;

    const query = `
      SELECT 
        t.*,
        c.amount,
        c.currency,
        s.name as sender_name,
        s.email as sender_email,
        r.name as recipient_name,
        r.email as recipient_email
      FROM transactions t
      JOIN codes c ON t.code_id = c.id
      LEFT JOIN users s ON c.sender_id = s.id
      LEFT JOIN users r ON c.recipient_id = r.id
      ORDER BY t.created_at DESC 
      LIMIT $1 OFFSET $2
    `;

    const db = require('../config/database');
    const result = await db.query(query, [limit, offset]);

    // Get total count
    const countResult = await db.query('SELECT COUNT(*) FROM transactions');
    const totalCount = parseInt(countResult.rows[0].count);

    res.json({
      transactions: result.rows,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: totalCount,
        pages: Math.ceil(totalCount / limit)
      }
    });

  } catch (error) {
    console.error('Error getting transactions:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get audit logs with pagination
router.get('/audit-logs', async (req, res) => {
  try {
    const { page = 1, limit = 50, event } = req.query;
    const offset = (page - 1) * limit;

    let query = `
      SELECT 
        al.*,
        u.name as user_name,
        u.email as user_email
      FROM audit_log al
      LEFT JOIN users u ON al.user_id = u.id
    `;

    const params = [];
    if (event) {
      query += ' WHERE al.event = $1';
      params.push(event);
    }

    query += ` ORDER BY al.created_at DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
    params.push(limit, offset);

    const db = require('../config/database');
    const result = await db.query(query, params);

    // Get total count
    let countQuery = 'SELECT COUNT(*) FROM audit_log';
    const countParams = [];
    if (event) {
      countQuery += ' WHERE event = $1';
      countParams.push(event);
    }

    const countResult = await db.query(countQuery, countParams);
    const totalCount = parseInt(countResult.rows[0].count);

    res.json({
      logs: result.rows,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: totalCount,
        pages: Math.ceil(totalCount / limit)
      }
    });

  } catch (error) {
    console.error('Error getting audit logs:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get all users
router.get('/users', async (req, res) => {
  try {
    const users = await User.findAll();
    res.json({ users });

  } catch (error) {
    console.error('Error getting users:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;

