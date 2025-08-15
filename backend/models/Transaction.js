const db = require('../config/database');

class Transaction {
  static async create({ codeId, stripeChargeId, status = 'pending', feeAmount, stripeFeeAmount }) {
    const query = `
      INSERT INTO transactions (code_id, stripe_charge_id, status, fee_amount, stripe_fee_amount)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
    `;
    const result = await db.query(query, [codeId, stripeChargeId, status, feeAmount, stripeFeeAmount]);
    return result.rows[0];
  }

  static async findById(id) {
    const query = 'SELECT * FROM transactions WHERE id = $1';
    const result = await db.query(query, [id]);
    return result.rows[0];
  }

  static async findByCodeId(codeId) {
    const query = 'SELECT * FROM transactions WHERE code_id = $1';
    const result = await db.query(query, [codeId]);
    return result.rows[0];
  }

  static async updateStatus(id, status) {
    const query = `
      UPDATE transactions 
      SET status = $1
      WHERE id = $2
      RETURNING *
    `;
    const result = await db.query(query, [status, id]);
    return result.rows[0];
  }

  static async findAll() {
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
    `;
    const result = await db.query(query);
    return result.rows;
  }

  static async getStats() {
    const query = `
      SELECT 
        COUNT(*) as total_transactions,
        SUM(CASE WHEN status = 'succeeded' THEN 1 ELSE 0 END) as successful_transactions,
        SUM(CASE WHEN status = 'succeeded' THEN fee_amount ELSE 0 END) as total_platform_fees,
        SUM(CASE WHEN status = 'succeeded' THEN stripe_fee_amount ELSE 0 END) as total_stripe_fees
      FROM transactions
    `;
    const result = await db.query(query);
    return result.rows[0];
  }
}

module.exports = Transaction;

