const db = require('../config/database');
const bcrypt = require('bcrypt');

class Code {
  static async create({ hash, amount, currency = 'USD', senderId, setupIntentId }) {
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour from now
    
    const query = `
      INSERT INTO codes (hash, amount, currency, sender_id, setup_intent_id, expires_at)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `;
    const result = await db.query(query, [hash, amount, currency, senderId, setupIntentId, expiresAt]);
    return result.rows[0];
  }

  static async findByHash(hash) {
    const query = 'SELECT * FROM codes WHERE hash = $1';
    const result = await db.query(query, [hash]);
    return result.rows[0];
  }

  static async findById(id) {
    const query = 'SELECT * FROM codes WHERE id = $1';
    const result = await db.query(query, [id]);
    return result.rows[0];
  }

  static async updateStatus(id, status, recipientId = null, paymentIntentId = null) {
    let query, params;
    
    if (status === 'redeemed') {
      query = `
        UPDATE codes 
        SET status = $1, recipient_id = $2, payment_intent_id = $3, redeemed_at = CURRENT_TIMESTAMP
        WHERE id = $4
        RETURNING *
      `;
      params = [status, recipientId, paymentIntentId, id];
    } else {
      query = `
        UPDATE codes 
        SET status = $1
        WHERE id = $2
        RETURNING *
      `;
      params = [status, id];
    }
    
    const result = await db.query(query, params);
    return result.rows[0];
  }

  static async findExpiredCodes() {
    const query = `
      SELECT * FROM codes 
      WHERE status = 'pending' AND expires_at < CURRENT_TIMESTAMP
    `;
    const result = await db.query(query);
    return result.rows;
  }

  static async markExpired(id) {
    const query = `
      UPDATE codes 
      SET status = 'expired'
      WHERE id = $1
      RETURNING *
    `;
    const result = await db.query(query, [id]);
    return result.rows[0];
  }

  static async findAllWithUsers() {
    const query = `
      SELECT 
        c.*,
        s.name as sender_name,
        s.email as sender_email,
        r.name as recipient_name,
        r.email as recipient_email
      FROM codes c
      LEFT JOIN users s ON c.sender_id = s.id
      LEFT JOIN users r ON c.recipient_id = r.id
      ORDER BY c.created_at DESC
    `;
    const result = await db.query(query);
    return result.rows;
  }

  static async hashCode(code) {
    const saltRounds = 12;
    return await bcrypt.hash(code, saltRounds);
  }

  static async verifyCode(code, hash) {
    return await bcrypt.compare(code, hash);
  }
}

module.exports = Code;

