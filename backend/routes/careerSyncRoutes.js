import express from 'express';
import jwt from 'jsonwebtoken';
import pool from '../config/db.js';

const router = express.Router();

function verifyUser(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : '';
    if (!token) {
      return res.status(401).json({ message: 'Unauthorized: Missing token' });
    }
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'pathfinder_secret_key');
    req.userId = decoded.id || decoded.userId;
    if (!req.userId) {
      return res.status(401).json({ message: 'Invalid token payload' });
    }
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
}

export async function ensureCareerSyncTables() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS job_applications (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      job_id VARCHAR(100) NOT NULL,
      title VARCHAR(255) NOT NULL,
      company VARCHAR(255) NOT NULL,
      location VARCHAR(255) DEFAULT '',
      match_score INT DEFAULT 0,
      status VARCHAR(50) DEFAULT 'Applied',
      applied_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      UNIQUE KEY unique_user_job (user_id, job_id)
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS digital_portfolios (
      user_id INT PRIMARY KEY,
      is_public TINYINT(1) DEFAULT 0,
      linkedin_url VARCHAR(500) DEFAULT '',
      github_url VARCHAR(500) DEFAULT '',
      executive_summary TEXT,
      availability VARCHAR(150) DEFAULT 'Open to Opportunities',
      custom_projects LONGTEXT,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);
}

// GET /api/jobs -> Fetch user's tracked job applications from MySQL
router.get('/jobs', verifyUser, async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT job_id AS id, title, company, location, match_score AS matchScore, status, applied_at AS appliedDate FROM job_applications WHERE user_id = ? ORDER BY updated_at DESC',
      [req.userId]
    );
    res.json({ applications: rows });
  } catch (err) {
    res.status(500).json({ message: 'Failed to load job applications', error: err.message });
  }
});

// POST /api/jobs/apply -> Save or update job application status in MySQL
router.post('/jobs/apply', verifyUser, async (req, res) => {
  try {
    const { jobId, id, title, company, location, matchScore, status, remove } = req.body;
    const targetJobId = String(jobId || id || '');
    if (!targetJobId) {
      return res.status(400).json({ message: 'jobId is required' });
    }

    if (remove) {
      await pool.query('DELETE FROM job_applications WHERE user_id = ? AND job_id = ?', [
        req.userId,
        targetJobId
      ]);
      return res.json({ success: true, removed: true });
    }

    await pool.query(
      `INSERT INTO job_applications (user_id, job_id, title, company, location, match_score, status)
       VALUES (?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         title = VALUES(title),
         company = VALUES(company),
         location = VALUES(location),
         match_score = VALUES(match_score),
         status = VALUES(status)`,
      [
        req.userId,
        targetJobId,
        title || 'Role',
        company || 'Company',
        location || '',
        Number(matchScore) || 0,
        status || 'Applied'
      ]
    );

    const [rows] = await pool.query(
      'SELECT job_id AS id, title, company, location, match_score AS matchScore, status, applied_at AS appliedDate FROM job_applications WHERE user_id = ? ORDER BY updated_at DESC',
      [req.userId]
    );
    res.json({ success: true, applications: rows });
  } catch (err) {
    res.status(500).json({ message: 'Failed to save job application', error: err.message });
  }
});

// GET /api/portfolio -> Fetch LinkedIn, GitHub & Digital Portfolio settings from MySQL
router.get('/portfolio', verifyUser, async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM digital_portfolios WHERE user_id = ?',
      [req.userId]
    );
    if (rows.length === 0) {
      return res.json({
        portfolio: {
          isPublic: false,
          linkedinUrl: '',
          githubUrl: '',
          executiveSummary: '',
          availability: 'Open to Opportunities',
          customProjects: []
        }
      });
    }
    const row = rows[0];
    let parsedProjects = [];
    try {
      parsedProjects = row.custom_projects ? JSON.parse(row.custom_projects) : [];
    } catch {
      parsedProjects = [];
    }
    res.json({
      portfolio: {
        isPublic: Boolean(row.is_public),
        linkedinUrl: row.linkedin_url || '',
        githubUrl: row.github_url || '',
        executiveSummary: row.executive_summary || '',
        availability: row.availability || 'Open to Opportunities',
        customProjects: Array.isArray(parsedProjects) ? parsedProjects : []
      }
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch portfolio', error: err.message });
  }
});

// PUT /api/portfolio -> Save LinkedIn, GitHub & Digital Portfolio settings to MySQL
router.put('/portfolio', verifyUser, async (req, res) => {
  try {
    const {
      isPublic = false,
      linkedinUrl = '',
      githubUrl = '',
      executiveSummary = '',
      availability = 'Open to Opportunities',
      customProjects = []
    } = req.body;

    await pool.query(
      `INSERT INTO digital_portfolios (user_id, is_public, linkedin_url, github_url, executive_summary, availability, custom_projects)
       VALUES (?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         is_public = VALUES(is_public),
         linkedin_url = VALUES(linkedin_url),
         github_url = VALUES(github_url),
         executive_summary = VALUES(executive_summary),
         availability = VALUES(availability),
         custom_projects = VALUES(custom_projects)`,
      [
        req.userId,
        isPublic ? 1 : 0,
        linkedinUrl,
        githubUrl,
        executiveSummary,
        availability,
        JSON.stringify(Array.isArray(customProjects) ? customProjects : [])
      ]
    );

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ message: 'Failed to save portfolio', error: err.message });
  }
});

export default router;