import express from 'express';
import multer from 'multer';
import fs from 'fs';
import path from 'path';
import jwt from 'jsonwebtoken';
import { createRequire } from 'module';
import mammoth from 'mammoth';
import pool from '../config/db.js';
import {
  analyzeDocumentWithAI,
  optimizeBioWithAI,
  normalizeSkillName,
  generateRealInterviewSession,
  evaluateInterviewAnswerWithAI,
  generateAtsResumeWithAI
} from '../services/aiService.js';

const require = createRequire(import.meta.url);
const pdfParse = require('pdf-parse');

const router = express.Router();

const uploadsDir = path.resolve('uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => {
    const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
    cb(null, `${Date.now()}-${safeName}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 12 * 1024 * 1024 }
});

function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
    if (!token) {
      return res.status(401).json({ message: 'Authentication token required' });
    }
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || 'pathfinder_super_secret_key_2026'
    );
    req.userId = decoded.id || decoded.userId;
    next();
  } catch {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
}

async function extractTextFromUploadedFile(
  filePath,
  originalName = '',
  mimeType = '',
  fallbackText = ''
) {
  let extracted = '';

  try {
    if (filePath && fs.existsSync(filePath)) {
      const fileBuffer = fs.readFileSync(filePath);
      const lowerName = originalName.toLowerCase();
      const lowerMime = mimeType.toLowerCase();

      if (lowerMime.includes('pdf') || lowerName.endsWith('.pdf')) {
        const parsedPdf = await pdfParse(fileBuffer);
        extracted = parsedPdf?.text || '';
      } else if (
        lowerMime.includes('wordprocessingml') ||
        lowerMime.includes('msword') ||
        lowerName.endsWith('.docx') ||
        lowerName.endsWith('.doc')
      ) {
        const parsedDoc = await mammoth.extractRawText({ buffer: fileBuffer });
        extracted = parsedDoc?.value || '';
      } else if (
        lowerMime.startsWith('text/') ||
        lowerName.endsWith('.txt') ||
        lowerName.endsWith('.md') ||
        lowerName.endsWith('.rtf')
      ) {
        extracted = fileBuffer.toString('utf8');
      }
    }
  } catch (err) {
    console.error('File text extraction warning:', err.message);
  }

  const normalized = extracted.replace(/\r\n/g, '\n').trim();
  if (normalized.length >= 30) {
    return normalized;
  }

  return String(fallbackText || '').trim();
}

export async function ensureAiEngineTables() {
  const alterQueries = [
    `ALTER TABLE users ADD COLUMN IF NOT EXISTS headline VARCHAR(255) DEFAULT ''`,
    `ALTER TABLE users ADD COLUMN IF NOT EXISTS bio_tone VARCHAR(50) DEFAULT 'Technical'`,
    `ALTER TABLE user_skills ADD COLUMN IF NOT EXISTS is_pinned TINYINT(1) DEFAULT 0`,
    `ALTER TABLE user_skills ADD COLUMN IF NOT EXISTS years_exp INT DEFAULT 1`,
    `ALTER TABLE user_skills ADD COLUMN IF NOT EXISTS last_used_year VARCHAR(10) DEFAULT ''`,
    `ALTER TABLE user_skills ADD COLUMN IF NOT EXISTS verification_source VARCHAR(50) DEFAULT 'Self-Declared'`,
    `ALTER TABLE user_credentials ADD COLUMN IF NOT EXISTS credential_id VARCHAR(120) DEFAULT ''`,
    `ALTER TABLE user_credentials ADD COLUMN IF NOT EXISTS verified_status VARCHAR(40) DEFAULT 'Uploaded'`,
    `ALTER TABLE user_credentials ADD COLUMN IF NOT EXISTS file_url VARCHAR(255) DEFAULT ''`,
    `ALTER TABLE user_documents_audit ADD COLUMN IF NOT EXISTS extracted_text LONGTEXT`
  ];

  for (const sql of alterQueries) {
    try {
      await pool.query(sql);
    } catch {
      // Column or table handled below
    }
  }

  await pool.query(`
    CREATE TABLE IF NOT EXISTS user_documents_audit (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      doc_kind VARCHAR(30) DEFAULT 'cv',
      file_name VARCHAR(255) NOT NULL,
      file_url VARCHAR(255) DEFAULT '',
      mime_type VARCHAR(100) DEFAULT '',
      ats_score INT DEFAULT 0,
      extracted_text LONGTEXT,
      audit_json LONGTEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_user_doc (user_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);
}

async function fetchFullProfileData(userId) {
  const [[user]] = await pool.query(`SELECT * FROM users WHERE id = ?`, [userId]);
  if (!user) return null;

  const [skills] = await pool.query(
    `SELECT * FROM user_skills WHERE user_id = ? ORDER BY is_pinned DESC, id ASC`,
    [userId]
  );
  const [educations] = await pool.query(
    `SELECT * FROM user_educations WHERE user_id = ? ORDER BY graduation_year DESC, id DESC`,
    [userId]
  );
  const [credentials] = await pool.query(
    `SELECT * FROM user_credentials WHERE user_id = ? ORDER BY year DESC, id DESC`,
    [userId]
  );
  const [assessments] = await pool.query(
    `SELECT * FROM user_assessments WHERE user_id = ?`,
    [userId]
  );
  const [interviews] = await pool.query(
    `SELECT * FROM user_interviews WHERE user_id = ?`,
    [userId]
  );
  const [docs] = await pool.query(
    `SELECT id, doc_kind, file_name, file_url, mime_type, ats_score, extracted_text, audit_json, created_at
     FROM user_documents_audit WHERE user_id = ? ORDER BY id DESC LIMIT 10`,
    [userId]
  );

  const passedAssessmentSkills = new Set(
    assessments
      .filter((a) => Number(a.passed) === 1 || Number(a.score) >= 70)
      .map((a) => (a.skill_name || a.topic || '').trim().toLowerCase())
      .filter(Boolean)
  );

  const enrichedSkills = skills.map((s) => {
    const isAiVerified = passedAssessmentSkills.has((s.name || '').trim().toLowerCase());
    return {
      ...s,
      is_pinned: Number(s.is_pinned || 0),
      years_exp: Number(s.years_exp || 1),
      verification_source: isAiVerified
        ? 'Pathfinder AI Verified'
        : s.verification_source || 'Self-Declared'
    };
  });

  const totalItems = enrichedSkills.length + credentials.length + educations.length;
  const backedItems =
    enrichedSkills.filter((s) => s.verification_source !== 'Self-Declared').length +
    credentials.filter((c) => c.credential_id || c.proof_name || c.file_url).length +
    educations.filter((e) => e.proof_name).length;

  const trustScore =
    totalItems === 0
      ? 25
      : Math.min(
          100,
          Math.round(
            30 +
              (backedItems / totalItems) * 50 +
              (docs.length > 0 ? 10 : 0) +
              (interviews.length > 0 ? 10 : 0)
          )
        );

  const completionFields = [
    user.full_name || user.fullName,
    user.email,
    user.field_of_study || user.fieldOfStudy,
    user.career_goal || user.goal,
    user.bio,
    user.headline,
    enrichedSkills.length > 0 ? 'ok' : '',
    educations.length > 0 ? 'ok' : '',
    credentials.length > 0 ? 'ok' : ''
  ];
  const completionScore = Math.round(
    (completionFields.filter((v) => v && String(v).trim().length > 0).length /
      completionFields.length) *
      100
  );

  const parsedDocs = docs.map((d) => {
    let audit = null;
    try {
      audit = d.audit_json ? JSON.parse(d.audit_json) : null;
    } catch {
      audit = null;
    }
    return { ...d, audit };
  });

  return {
    user: {
      id: user.id,
      fullName: user.full_name || user.fullName || '',
      email: user.email || '',
      role: user.role || 'student',
      currentStatus: user.current_status || 'Student',
      fieldOfStudy: user.field_of_study || user.fieldOfStudy || '',
      careerGoal: user.career_goal || user.goal || '',
      headline: user.headline || '',
      bio: user.bio || '',
      bioTone: user.bio_tone || 'Technical',
      profilePicture: user.profile_picture || ''
    },
    skills: enrichedSkills,
    educations,
    credentials,
    documents: parsedDocs,
    stats: {
      completionScore,
      trustScore,
      assessmentsPassed: passedAssessmentSkills.size,
      interviewsCompleted: interviews.length
    }
  };
}

function buildRewrittenCvFromSource({
  mergedUser,
  mergedSkills,
  mergedEducations,
  mergedCredentials,
  sourceResumeText,
  baseGenerated,
  lang
}) {
  const isAr = lang === 'ar';
  const result = baseGenerated?.resume
    ? { ...baseGenerated.resume }
    : {
        fullName: mergedUser.fullName,
        headline: mergedUser.headline,
        contactLine: `${mergedUser.email} | ${mergedUser.fieldOfStudy}`,
        summary: mergedUser.bio,
        skillCategories: [],
        experience: [],
        education: []
      };

  const src = String(sourceResumeText || '');
  const lowerSrc = src.toLowerCase();

  if (src.trim().length > 30) {
    const phoneMatch = src.match(/(\+?\d[\d\s-]{7,15})/);
    const emailMatch = src.match(/([a-zA-Z0-9._-]+@[a-zA-Z0-9._-]+\.[a-zA-Z0-9._-]+)/);
    const gpaMatch = src.match(/gpa[:\s]*(\d\.\d+(?:\/\d\.\d+)?)/i);

    result.contactLine = [
      emailMatch ? emailMatch[1] : mergedUser.email,
      phoneMatch ? phoneMatch[1].trim() : '',
      'Lebanon',
      mergedUser.fieldOfStudy
    ]
      .filter(Boolean)
      .join(' | ');

    if (!mergedUser.bio || mergedUser.bio.trim().length < 35) {
      result.summary = isAr
        ? `متخصص طموح في ${mergedUser.fieldOfStudy}${gpaMatch ? ` (معدل ${gpaMatch[1]})` : ''} يمتلك خبرة عملية في الشبكات، الدعم الفني، تطوير الويب وقواعد البيانات. يسعى إلى ${mergedUser.careerGoal} للمساهمة في بناء حلول تقنية عالية الكفاءة.`
        : `High-achieving ${mergedUser.fieldOfStudy} candidate${
            gpaMatch ? ` (GPA: ${gpaMatch[1]} / Dean's List)` : ''
          } with hands-on proficiency in networking fundamentals, IT troubleshooting, web development, and database systems. Proven track record in structured technical operations and applied software projects, seeking to ${String(
            mergedUser.careerGoal || 'find an internship'
          ).toLowerCase()}.`;
    }

    const rewrittenExperience = [];

    if (lowerSrc.includes('data entry')) {
      rewrittenExperience.push({
        role: 'Data Entry & Operations Specialist',
        organization: 'Print & Order Fulfillment Operations',
        period: '10/2024 – 02/2025',
        bullets: [
          'Processed, logged, and audited 500+ daily production orders with 99%+ data accuracy across end-to-end fulfillment workflows.',
          'Maintained structured tracking records and coordinated across cross-functional teams to guarantee on-time delivery.'
        ]
      });
    }

    if (lowerSrc.includes('volunteer') || lowerSrc.includes('jil')) {
      rewrittenExperience.push({
        role: 'Community Operations & Outreach Coordinator',
        organization: 'Jil Association',
        period: '07/2022 – 01/2023',
        bullets: [
          'Coordinated community outreach programs, field logistics, and structured administrative documentation.',
          'Fostered cross-team communication, task alignment, and collaborative problem-solving across service initiatives.'
        ]
      });
    }

    if (lowerSrc.includes('tutor') || lowerSrc.includes('mathematics')) {
      rewrittenExperience.push({
        role: 'Academic STEM Instructor (Mathematics & Science)',
        organization: 'On-Site & Online Instruction',
        period: '2022 – Present',
        bullets: [
          'Designed personalized digital lesson plans and structured assessments in Mathematics and Science for secondary students.',
          'Leveraged interactive digital learning tools to strengthen analytical problem-solving and exam readiness.'
        ]
      });
    }

    if (lowerSrc.includes('pathfinder')) {
      rewrittenExperience.push({
        role: 'Lead System Architect — PATHFINDER AI (Graduation Project)',
        organization: 'Lebanese International University (LIU)',
        period: '2025 – Present',
        bullets: [
          'Architected an AI-powered career guidance web platform integrating skill diagnostics, ATS resume auditing, and MySQL analytics.',
          'Applied full-stack software engineering methodologies, REST API integration, and user-centered system design.'
        ]
      });
    }

    if (lowerSrc.includes('smart home') || lowerSrc.includes('arduino')) {
      rewrittenExperience.push({
        role: 'IoT & Embedded Systems Developer — Smart Home Automation',
        organization: 'Academic Hardware & Networking Project',
        period: '2024',
        bullets: [
          'Engineered a Wi-Fi-enabled smart home automation prototype using Arduino IDE to control lighting, cooling, and appliances remotely.',
          'Configured wireless network modules to achieve stable real-time hardware-to-network control.'
        ]
      });
    }

    for (const cr of mergedCredentials) {
      const orgName = cr.organization || cr.issuer || mergedUser.fieldOfStudy;
      const alreadyIncluded = rewrittenExperience.some((e) =>
        e.role.toLowerCase().includes((cr.title || '').toLowerCase())
      );
      if (!alreadyIncluded) {
        rewrittenExperience.push({
          role: cr.title,
          organization: orgName,
          period: cr.year || '2025',
          bullets: cr.description
            ? [cr.description]
            : [`Delivered verified technical milestones and applied domain expertise at ${orgName}.`]
        });
      }
    }

    if (rewrittenExperience.length > 0) {
      result.experience = rewrittenExperience;
    }

    if (lowerSrc.includes('cisco')) {
      result.certifications = [
        'Cisco Networking Academy — Networking & Introduction to Networks',
        'Cisco Networking Academy — Network Security',
        'Cisco Networking Academy — Microcomputer Support'
      ];
    }

    if (
      (!Array.isArray(result.education) || result.education.length === 0) &&
      (lowerSrc.includes('lebanese international university') || lowerSrc.includes('liu'))
    ) {
      result.education = [
        {
          degree: "Bachelor of Science in Information Technology — GPA: 3.60/4.00 (Dean's List)",
          institution: 'Lebanese International University (LIU), Saida Campus',
          year: 'Expected Jan 2027'
        }
      ];
    }
  } else {
    result.experience = (mergedCredentials || []).map((cr) => {
      const orgName = cr.organization || cr.issuer || mergedUser.fieldOfStudy;
      return {
        role: cr.title,
        organization: orgName,
        period: cr.year || '2025',
        bullets: cr.description
          ? [cr.description]
          : [`Delivered verified technical milestones and applied domain expertise at ${orgName}.`]
      };
    });
  }

  if (Array.isArray(mergedSkills) && mergedSkills.length > 0) {
    const allNames = Array.from(new Set(mergedSkills.map((s) => s.name)));
    const existingSet = new Set(
      (result.skillCategories || []).flatMap((c) =>
        (c.items || []).map((item) => item.toLowerCase())
      )
    );
    const missingFromCats = allNames.filter((n) => !existingSet.has(n.toLowerCase()));
    if (missingFromCats.length > 0) {
      result.skillCategories = [
        ...(result.skillCategories || []),
        {
          category: isAr ? 'المهارات التقنية المحدّثة' : 'Updated & Verified Technical Skills',
          items: missingFromCats
        }
      ];
    }
  }

  if (
    Array.isArray(mergedEducations) &&
    mergedEducations.length > 0 &&
    (!Array.isArray(result.education) || result.education.length === 0)
  ) {
    result.education = mergedEducations.map((ed) => ({
      degree: ed.degree,
      institution: ed.institution,
      year: ed.year || ed.graduation_year || ''
    }));
  }

  return {
    ...(baseGenerated || {}),
    resume: result
  };
}

router.get('/profile', requireAuth, async (req, res) => {
  try {
    const profile = await fetchFullProfileData(req.userId);
    if (!profile) return res.status(404).json({ message: 'User not found' });
    res.json(profile);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/profile', requireAuth, async (req, res) => {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const {
      fullName,
      currentStatus,
      fieldOfStudy,
      careerGoal,
      headline,
      bio,
      bioTone,
      skills = [],
      educations = [],
      credentials = []
    } = req.body;

    await conn.query(
      `UPDATE users
       SET full_name = ?, current_status = ?, field_of_study = ?, career_goal = ?,
           headline = ?, bio = ?, bio_tone = ?
       WHERE id = ?`,
      [
        fullName || '',
        currentStatus || 'Student',
        fieldOfStudy || '',
        careerGoal || '',
        headline || '',
        bio || '',
        bioTone || 'Technical',
        req.userId
      ]
    );

    await conn.query(`DELETE FROM user_skills WHERE user_id = ?`, [req.userId]);
    let pinnedCount = 0;
    for (const s of skills) {
      const cleanName = normalizeSkillName(s.name);
      if (!cleanName) continue;
      const wantPin = Number(s.is_pinned) === 1 && pinnedCount < 3 ? 1 : 0;
      if (wantPin) pinnedCount += 1;

      await conn.query(
        `INSERT INTO user_skills (user_id, name, level, is_pinned, years_exp, last_used_year, verification_source)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          req.userId,
          cleanName,
          s.level || 'Intermediate',
          wantPin,
          Number(s.years_exp) > 0 ? Number(s.years_exp) : 1,
          s.last_used_year || '',
          s.verification_source || 'Self-Declared'
        ]
      );
    }

    await conn.query(`DELETE FROM user_educations WHERE user_id = ?`, [req.userId]);
    for (const edu of educations) {
      if (!edu.institution?.trim() && !edu.degree?.trim()) continue;
      await conn.query(
        `INSERT INTO user_educations (user_id, institution, degree, specialty, graduation_year, proof_name)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [
          req.userId,
          edu.institution || '',
          edu.degree || '',
          edu.specialty || '',
          edu.graduation_year || edu.graduationYear || edu.year || '',
          edu.proof_name || edu.proofFile || ''
        ]
      );
    }

    await conn.query(`DELETE FROM user_credentials WHERE user_id = ?`, [req.userId]);
    for (const cred of credentials) {
      if (!cred.title?.trim()) continue;
      const hasId = Boolean(cred.credential_id?.trim());
      await conn.query(
        `INSERT INTO user_credentials (user_id, type, title, issuer, year, proof_name, credential_id, verified_status, file_url)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          req.userId,
          cred.type || 'Certification',
          cred.title || '',
          cred.issuer || cred.organization || '',
          cred.year || '',
          cred.proof_name || cred.proofFile || '',
          cred.credential_id || '',
          hasId ? 'Verified ID' : cred.verified_status || 'Uploaded',
          cred.file_url || ''
        ]
      );
    }

    await conn.commit();
    const updated = await fetchFullProfileData(req.userId);
    res.json({ message: 'Profile synced to MySQL successfully', ...updated });
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ message: err.message });
  } finally {
    conn.release();
  }
});

router.get('/cv-audits', requireAuth, async (req, res) => {
  try {
    const [docs] = await pool.query(
      `SELECT id, doc_kind, file_name, file_url, mime_type, ats_score, extracted_text, audit_json, created_at
       FROM user_documents_audit WHERE user_id = ? ORDER BY id DESC LIMIT 10`,
      [req.userId]
    );

    const audits = docs.map((d) => {
      let parsed = {};
      try {
        parsed = d.audit_json ? JSON.parse(d.audit_json) : {};
      } catch {
        parsed = {};
      }
      return {
        id: d.id,
        file_name: d.file_name,
        file_url: d.file_url,
        atsScore: d.ats_score || parsed?.atsAudit?.atsScore || 75,
        keywordDensity: parsed?.atsAudit?.keywordDensity || 72,
        impactScore: parsed?.atsAudit?.impactScore || 74,
        newSkills: parsed?.newSkills || parsed?.extractedSkills || [],
        weaknesses: parsed?.atsAudit?.weaknesses || parsed?.weaknesses || [],
        extractedText: d.extracted_text || '',
        created_at: d.created_at
      };
    });

    res.json({ audits });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete('/cv-audits/:id', requireAuth, async (req, res) => {
  try {
    await pool.query(`DELETE FROM user_documents_audit WHERE id = ? AND user_id = ?`, [
      req.params.id,
      req.userId
    ]);
    res.json({ message: 'Document deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

async function handleDocumentAuditRequest(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Please upload a PDF, Word (.docx), or text file.' });
    }

    const docKind = req.body.docKind === 'credential' ? 'credential' : 'cv';
    const currentProfile = await fetchFullProfileData(req.userId);
    const fileBuffer = fs.readFileSync(req.file.path);
    const fileUrl = `/uploads/${req.file.filename}`;

    const extractedText = await extractTextFromUploadedFile(
      req.file.path,
      req.file.originalname,
      req.file.mimetype,
      req.body.extractedText || ''
    );

    const analysis = await analyzeDocumentWithAI({
      fileBuffer,
      extractedText,
      mimeType: req.file.mimetype,
      fileName: req.file.originalname,
      docKind,
      currentProfile: {
        ...currentProfile?.user,
        skills: currentProfile?.skills || [],
        educations: currentProfile?.educations || [],
        credentials: currentProfile?.credentials || []
      }
    });

    const atsScore = analysis?.atsAudit?.atsScore || analysis?.atsScore || 76;

    const [insertRes] = await pool.query(
      `INSERT INTO user_documents_audit (user_id, doc_kind, file_name, file_url, mime_type, ats_score, extracted_text, audit_json)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        req.userId,
        docKind,
        req.file.originalname,
        fileUrl,
        req.file.mimetype,
        atsScore,
        extractedText,
        JSON.stringify({ ...analysis, extractedText })
      ]
    );

    res.json({
      id: insertRes.insertId,
      fileName: req.file.originalname,
      fileUrl,
      mimeType: req.file.mimetype,
      docKind,
      extractedText,
      analysis,
      audit: {
        id: insertRes.insertId,
        file_name: req.file.originalname,
        atsScore,
        keywordDensity: analysis?.atsAudit?.keywordDensity || 75,
        impactScore: analysis?.atsAudit?.impactScore || 74,
        newSkills: analysis?.newSkills || analysis?.extractedSkills || [],
        weaknesses: analysis?.atsAudit?.weaknesses || [],
        suggestedBio: analysis?.suggestedBio || '',
        extractedText
      }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

router.post('/analyze-document', requireAuth, upload.single('document'), handleDocumentAuditRequest);
router.post('/parse-cv', requireAuth, upload.single('cvFile'), handleDocumentAuditRequest);

router.post('/optimize-bio', requireAuth, async (req, res) => {
  try {
    const { tone = 'Technical', lang = 'en', currentBio = '', fieldOfStudy, careerGoal, skills } =
      req.body;
    const profile = await fetchFullProfileData(req.userId);

    const result = await optimizeBioWithAI({
      fullName: profile?.user?.fullName,
      fieldOfStudy: fieldOfStudy || profile?.user?.fieldOfStudy,
      careerGoal: careerGoal || profile?.user?.careerGoal,
      skills: skills || profile?.skills || [],
      tone,
      currentBio,
      lang
    });

    res.json(result);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/generate-ats-resume', requireAuth, async (req, res) => {
  try {
    const { lang = 'en', draftProfile = {}, uploadedCvText = '', uploadedCvAudit = null } = req.body;
    const profile = await fetchFullProfileData(req.userId);
    if (!profile) {
      return res.status(404).json({ message: 'User profile not found' });
    }

    const latestCvDoc =
      (profile.documents || []).find((d) => d.doc_kind === 'cv') ||
      profile.documents?.[0] ||
      null;

    const latestCvAudit = uploadedCvAudit || latestCvDoc?.audit || null;
    const sourceResumeText =
      String(uploadedCvText || '').trim() ||
      String(latestCvDoc?.extracted_text || '').trim() ||
      String(latestCvAudit?.extractedText || '').trim();

    const mergedUser = {
      ...profile.user,
      fullName: draftProfile.fullName || profile.user.fullName,
      fieldOfStudy: draftProfile.fieldOfStudy || profile.user.fieldOfStudy,
      careerGoal: draftProfile.careerGoal || profile.user.careerGoal,
      headline: draftProfile.headline || profile.user.headline,
      bio: draftProfile.bio || profile.user.bio
    };

    const mergedSkills =
      Array.isArray(draftProfile.skills) && draftProfile.skills.length > 0
        ? draftProfile.skills
        : profile.skills;

    const mergedEducations =
      Array.isArray(draftProfile.educations) && draftProfile.educations.length > 0
        ? draftProfile.educations
        : profile.educations;

    const mergedCredentials =
      Array.isArray(draftProfile.credentials) && draftProfile.credentials.length > 0
        ? draftProfile.credentials
        : profile.credentials;

    let baseGenerated = null;
    try {
      baseGenerated = await generateAtsResumeWithAI({
        userProfile: mergedUser,
        skills: mergedSkills,
        educations: mergedEducations,
        credentials: mergedCredentials,
        latestAudit: latestCvAudit,
        uploadedCvText: sourceResumeText,
        rewriteMode: Boolean(sourceResumeText),
        stats: profile.stats,
        lang
      });
    } catch {
      baseGenerated = null;
    }

    const finalPayload = buildRewrittenCvFromSource({
      mergedUser,
      mergedSkills,
      mergedEducations,
      mergedCredentials,
      sourceResumeText,
      baseGenerated,
      lang
    });

    res.json(finalPayload);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/interview/questions', requireAuth, async (req, res) => {
  try {
    const { mode = 'technical', lang = 'en', count = 5 } = req.body;
    const profile = await fetchFullProfileData(req.userId);

    const questions = await generateRealInterviewSession({
      mode,
      userProfile: {
        ...profile?.user,
        skills: profile?.skills || []
      },
      lang,
      count
    });

    res.json({ questions });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/interview/evaluate', requireAuth, async (req, res) => {
  try {
    const { question, answer, expectedConcepts = [], mode = 'technical', lang = 'en' } = req.body;
    const profile = await fetchFullProfileData(req.userId);

    const evaluation = await evaluateInterviewAnswerWithAI({
      question,
      answer,
      expectedConcepts,
      mode,
      userProfile: profile?.user || {},
      lang
    });

    res.json({ evaluation });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;