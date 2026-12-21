import express from 'express';
import pool from '../config/db.js';
import { protect } from '../middleware/authMiddleware.js';
import { requireAdmin } from '../middleware/adminMiddleware.js';
import { ensureNotificationTables } from './notificationRoutes.js';

const router = express.Router();
const AUTHORIZED_ADMIN_EMAIL = 'mariamzmoussa2003@gmail.com';

router.use(protect, requireAdmin);

// 1. Admin overview (users, catalog, and platform metrics)
router.get('/overview', async (req, res) => {
  try {
    await ensureNotificationTables();

    const [users] = await pool.query(
      `SELECT id, full_name AS fullName, email, role, field_of_study AS fieldOfStudy, career_goal AS goal, created_at AS createdAt
       FROM users ORDER BY created_at DESC`
    );

    const [catalog] = await pool.query(
      `SELECT * FROM platform_catalog ORDER BY created_at DESC`
    );

    const [assessmentCountRows] = await pool.query(
      `SELECT COUNT(*) AS total FROM user_assessments`
    ).catch(() => [[{ total: 0 }]]);

    const [interviewCountRows] = await pool.query(
      `SELECT COUNT(*) AS total FROM user_interviews`
    ).catch(() => [[{ total: 0 }]]);

    res.json({
      users,
      catalog,
      metrics: {
        totalUsers: users.length,
        totalStudents: users.filter((u) => u.role === 'student').length,
        totalEmployers: users.filter((u) => u.role === 'employer').length,
        totalAssessmentsTaken: assessmentCountRows[0]?.total || 0,
        totalInterviewsTaken: interviewCountRows[0]?.total || 0,
        activeJobs: catalog.filter((c) => c.item_type === 'job').length,
        activeCourses: catalog.filter((c) => c.item_type === 'course').length
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to load admin overview', error: error.message });
  }
});

// 2. Update user role (student / employer / admin)
router.patch('/users/:id/role', async (req, res) => {
  try {
    const { role } = req.body;
    if (!['student', 'employer', 'admin'].includes(role)) {
      return res.status(400).json({ message: 'Invalid role' });
    }

    const [targetRows] = await pool.query('SELECT email FROM users WHERE id = ?', [req.params.id]);
    if (
      targetRows.length > 0 &&
      (targetRows[0].email || '').trim().toLowerCase() === AUTHORIZED_ADMIN_EMAIL
    ) {
      return res.status(403).json({ message: 'Primary admin account role cannot be modified.' });
    }

    await pool.query('UPDATE users SET role = ? WHERE id = ?', [role, req.params.id]);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update role', error: error.message });
  }
});

// 3. Publish catalog item and notify matching users
router.post('/catalog', async (req, res) => {
  try {
    await ensureNotificationTables();
    const { item_type, title, subtitle, domain_tag, meta_info } = req.body;

    if (!item_type || !title) {
      return res.status(400).json({ message: 'item_type and title are required' });
    }

    const [insertRes] = await pool.query(
      `INSERT INTO platform_catalog (item_type, title, subtitle, domain_tag, meta_info)
       VALUES (?, ?, ?, ?, ?)`,
      [item_type, title.trim(), subtitle || '', domain_tag || 'General', meta_info || '']
    );

    const [allUsers] = await pool.query(
      "SELECT id, field_of_study FROM users WHERE role = 'student'"
    );

    let notifiedCount = 0;
    const tagLower = (domain_tag || 'General').toLowerCase();

    for (const u of allUsers) {
      const [userSkills] = await pool.query('SELECT name FROM user_skills WHERE user_id = ?', [u.id]);
      const userField = (u.field_of_study || '').toLowerCase();
      const skillMatch = userSkills.some(
        (s) => s.name.toLowerCase().includes(tagLower) || tagLower.includes(s.name.toLowerCase())
      );

      const matchesUser =
        tagLower === 'general' ||
        userField.includes(tagLower) ||
        tagLower.includes(userField) ||
        skillMatch;

      if (matchesUser) {
        const isJob = item_type === 'job';
        const isCourse = item_type === 'course' || item_type === 'challenge';

        const titleEn = isJob
          ? `New Job Match: ${title}`
          : isCourse
          ? `Recommended Course: ${title}`
          : `New Platform Update: ${title}`;

        const titleAr = isJob
          ? `فرصة عمل جديدة تناسبك: ${title}`
          : isCourse
          ? `كورس جديد مقترح لك: ${title}`
          : `تحديث جديد على المنصة: ${title}`;

        const msgEn = `${title}${subtitle ? ` at ${subtitle}` : ''} matches your profile (${domain_tag || 'General'}).`;
        const msgAr = `${title}${subtitle ? ` لدى ${subtitle}` : ''} يتطابق مع تخصصك ومهاراتك (${domain_tag || 'General'}).`;
        const targetScreen = isJob ? 'jobs' : isCourse ? 'learning' : 'assessments';

        await pool.query(
          `INSERT INTO notifications (user_id, type, title_en, title_ar, message_en, message_ar, target_screen)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [u.id, item_type, titleEn, titleAr, msgEn, msgAr, targetScreen]
        );
        notifiedCount++;
      }
    }

    res.status(201).json({
      id: insertRes.insertId,
      notifiedUsersCount: notifiedCount,
      message: `Published successfully and notified ${notifiedCount} matching user(s)!`
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to publish item', error: error.message });
  }
});

// 4. Delete catalog item
router.delete('/catalog/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM platform_catalog WHERE id = ?', [req.params.id]);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete item', error: error.message });
  }
});

export default router;