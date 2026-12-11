import express from 'express';
import pool from '../config/db.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

export async function ensureNotificationTables() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS notifications (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      type VARCHAR(40) DEFAULT 'info',
      title_en VARCHAR(255) NOT NULL,
      title_ar VARCHAR(255) NOT NULL,
      message_en TEXT NOT NULL,
      message_ar TEXT NOT NULL,
      target_screen VARCHAR(60) DEFAULT 'dashboard',
      is_read TINYINT(1) DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_user_read (user_id, is_read)
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS platform_catalog (
      id INT AUTO_INCREMENT PRIMARY KEY,
      item_type ENUM('skill', 'assessment', 'challenge', 'job', 'course') NOT NULL,
      title VARCHAR(255) NOT NULL,
      subtitle VARCHAR(255) DEFAULT '',
      domain_tag VARCHAR(120) DEFAULT 'General',
      meta_info VARCHAR(255) DEFAULT '',
      is_active TINYINT(1) DEFAULT 1,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);
}

async function generateSmartUserNudges(userId) {
  const [userRows] = await pool.query('SELECT * FROM users WHERE id = ? LIMIT 1', [userId]);
  if (!userRows.length) return;
  const user = userRows[0];

  const [skillRows] = await pool.query('SELECT name, level FROM user_skills WHERE user_id = ?', [userId]);
  const field = user.field_of_study || 'Information Technology';

  const [recentNudges] = await pool.query(
    `SELECT title_en FROM notifications 
     WHERE user_id = ? AND created_at > DATE_SUB(NOW(), INTERVAL 3 DAY)`,
    [userId]
  );
  const recentTitles = new Set(recentNudges.map((n) => n.title_en));

  if (skillRows.length > 0) {
    const firstSkill = skillRows[0].name;
    const nudgeTitle = `Verify your ${firstSkill} skill`;
    if (firstSkill && !recentTitles.has(nudgeTitle)) {
      await pool.query(
        `INSERT INTO notifications (user_id, type, title_en, title_ar, message_en, message_ar, target_screen)
         VALUES (?, 'exam', ?, ?, ?, ?, 'assessments')`,
        [
          userId,
          nudgeTitle,
          `وثّق مهارتك في ${firstSkill}`,
          `Take a quick adaptive test in ${firstSkill} to earn a Verified badge on your Digital Portfolio.`,
          `اجتز اختباراً قصيراً في ${firstSkill} للحصول على شارة التوثيق الخضراء في ملفك الرقمي.`
        ]
      );
    }
  }

  const [catalogItems] = await pool.query(
    `SELECT * FROM platform_catalog 
     WHERE is_active = 1 AND item_type IN ('job', 'course')
     ORDER BY created_at DESC LIMIT 6`
  );

  for (const item of catalogItems) {
    const tagLower = (item.domain_tag || 'General').toLowerCase();
    const skillMatch = skillRows.some(
      (s) => s.name.toLowerCase().includes(tagLower) || tagLower.includes(s.name.toLowerCase())
    );
    const isMatch =
      tagLower === 'general' ||
      field.toLowerCase().includes(tagLower) ||
      tagLower.includes(field.toLowerCase()) ||
      skillMatch;

    if (isMatch) {
      const titleEn =
        item.item_type === 'job'
          ? `New Job Match: ${item.title}`
          : `New Course Available: ${item.title}`;
      const titleAr =
        item.item_type === 'job'
          ? `وظيفة جديدة تناسبك: ${item.title}`
          : `كورس جديد مهم لك: ${item.title}`;

      if (!recentTitles.has(titleEn)) {
        await pool.query(
          `INSERT INTO notifications (user_id, type, title_en, title_ar, message_en, message_ar, target_screen)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [
            userId,
            item.item_type,
            titleEn,
            titleAr,
            `${item.title} (${item.subtitle || item.domain_tag}) matches your ${field} profile.`,
            `${item.title} (${item.subtitle || item.domain_tag}) يتناسب مع تخصصك ومهاراتك في ${field}.`,
            item.item_type === 'job' ? 'jobs' : 'learning'
          ]
        );
      }
    }
  }
}

router.get('/', protect, async (req, res) => {
  try {
    await ensureNotificationTables();
    await generateSmartUserNudges(req.user.id);

    const [rows] = await pool.query(
      `SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 20`,
      [req.user.id]
    );

    const unreadCount = rows.filter((n) => !n.is_read).length;
    res.json({ notifications: rows, unreadCount });
  } catch (error) {
    res.status(500).json({ message: 'Failed to load notifications', error: error.message });
  }
});

router.put('/:id/read', protect, async (req, res) => {
  try {
    await pool.query(
      'UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?',
      [req.params.id, req.user.id]
    );
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update notification', error: error.message });
  }
});

router.put('/read-all', protect, async (req, res) => {
  try {
    await pool.query('UPDATE notifications SET is_read = 1 WHERE user_id = ?', [req.user.id]);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ message: 'Failed to mark all as read', error: error.message });
  }
});

export default router;