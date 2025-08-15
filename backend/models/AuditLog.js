const db = require('../config/database');

class AuditLog {
  static async create({ event, userId = null, metadata = {}, ipAddress = null }) {
    const query = `
      INSERT INTO audit_log (event, user_id, metadata, ip_address)
      VALUES ($1, $2, $3, $4)
      RETURNING *
    `;
    const result = await db.query(query, [event, userId, JSON.stringify(metadata), ipAddress]);
    return result.rows[0];
  }

  static async findByEvent(event, limit = 100) {
    const query = `
      SELECT * FROM audit_log 
      WHERE event = $1 
      ORDER BY created_at DESC 
      LIMIT $2
    `;
    const result = await db.query(query, [event, limit]);
    return result.rows;
  }

  static async findByUserId(userId, limit = 100) {
    const query = `
      SELECT * FROM audit_log 
      WHERE user_id = $1 
      ORDER BY created_at DESC 
      LIMIT $2
    `;
    const result = await db.query(query, [userId, limit]);
    return result.rows;
  }

  static async findAll(limit = 100) {
    const query = `
      SELECT 
        al.*,
        u.name as user_name,
        u.email as user_email
      FROM audit_log al
      LEFT JOIN users u ON al.user_id = u.id
      ORDER BY al.created_at DESC 
      LIMIT $1
    `;
    const result = await db.query(query, [limit]);
    return result.rows;
  }
}

module.exports = AuditLog;

