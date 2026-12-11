import pool from '../config/db.js';

export const requireAdmin = async (req, res, next) => {
  try {
    if (!req.user || !req.user.id) {
      return res.status(401).json({ message: 'Authentication required.' });
    }

    const [rows] = await pool.query(
      'SELECT id, email, role FROM users WHERE id = ? LIMIT 1',
      [req.user.id]
    );

    if (!rows.length || rows[0].role !== 'admin') {
      return res.status(403).json({
        message: 'Access denied. Administrator privileges are required.'
      });
    }

    req.adminUser = rows[0];
    next();
  } catch (error) {
    return res.status(500).json({
      message: 'Failed to verify admin privileges.',
      error: error.message
    });
  }
};