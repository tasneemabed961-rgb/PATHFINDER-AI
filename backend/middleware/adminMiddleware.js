import pool from '../config/db.js';

const AUTHORIZED_ADMIN_EMAIL = 'mariamzmoussa2003@gmail.com';

export const requireAdmin = async (req, res, next) => {
  try {
    if (!req.user || !req.user.id) {
      return res.status(401).json({ message: 'Authentication required.' });
    }

    const [rows] = await pool.query(
      'SELECT id, email, role FROM users WHERE id = ? LIMIT 1',
      [req.user.id]
    );

    const dbEmail = (rows[0]?.email || '').trim().toLowerCase();

    if (
      !rows.length ||
      rows[0].role !== 'admin' ||
      dbEmail !== AUTHORIZED_ADMIN_EMAIL
    ) {
      return res.status(403).json({
        message: 'Access denied. Administrator privileges are restricted to the authorized admin account.'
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