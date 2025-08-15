const db = require('../config/database');

class User {
  static async create({ name, email, role = 'user' }) {
    const query = `
      INSERT INTO users (name, email, role)
      VALUES ($1, $2, $3)
      RETURNING *
    `;
    const result = await db.query(query, [name, email, role]);
    return result.rows[0];
  }

  static async findById(id) {
    const query = 'SELECT * FROM users WHERE id = $1';
    const result = await db.query(query, [id]);
    return result.rows[0];
  }

  static async findByEmail(email) {
    const query = 'SELECT * FROM users WHERE email = $1';
    const result = await db.query(query, [email]);
    return result.rows[0];
  }

  static async updateStripeAccountId(id, stripeAccountId) {
    const query = `
      UPDATE users 
      SET stripe_account_id = $1, updated_at = CURRENT_TIMESTAMP
      WHERE id = $2
      RETURNING *
    `;
    const result = await db.query(query, [stripeAccountId, id]);
    return result.rows[0];
  }

  static async updateStripeCustomerId(id, stripeCustomerId) {
    const query = `
      UPDATE users 
      SET stripe_customer_id = $1, updated_at = CURRENT_TIMESTAMP
      WHERE id = $2
      RETURNING *
    `;
    const result = await db.query(query, [stripeCustomerId, id]);
    return result.rows[0];
  }

  static async findAll() {
    const query = 'SELECT * FROM users ORDER BY created_at DESC';
    const result = await db.query(query);
    return result.rows;
  }
}

module.exports = User;

