// ==========================================
// 1. DEPENDENCIES
// ==========================================
import pool from '../config/db.js';

const LEVELS = ['Beginner', 'Intermediate', 'Advanced', 'Expert'];

// Helper: Fetch structured assessment progress from MySQL
const fetchUserAssessments = async (userId) => {
  const [rows] = await pool.query(
    `SELECT specialization, level_name, challenge_title, score, passed, attempts, updated_at
     FROM user_assessments
     WHERE user_id = ?
     ORDER BY updated_at DESC`,
    [userId]
  );

  const specializations = {};

  for (const row of rows) {
    const spec = row.specialization;
    if (!specializations[spec]) {
      specializations[spec] = {
        passedLevels: [],
        attemptsByLevel: {},
        scoresByLevel: {},
        latestScore: row.score,
        latestLevel: row.level_name,
        latestSuccess: Boolean(row.passed),
        submittedAt: row.updated_at
      };
    }

    specializations[spec].attemptsByLevel[row.level_name] = Number(row.attempts);
    specializations[spec].scoresByLevel[row.level_name] = Number(row.score);

    if (row.passed && !specializations[spec].passedLevels.includes(row.level_name)) {
      specializations[spec].passedLevels.push(row.level_name);
    }
  }

  Object.values(specializations).forEach((specObj) => {
    specObj.passedLevels.sort((a, b) => LEVELS.indexOf(a) - LEVELS.indexOf(b));
  });

  const totalPassed = rows.filter((r) => r.passed).length;
  const averageScore =
    rows.length > 0
      ? Math.round(rows.reduce((sum, r) => sum + Number(r.score), 0) / rows.length)
      : 0;

  return {
    specializations,
    summary: {
      totalAttempts: rows.reduce((sum, r) => sum + Number(r.attempts), 0),
      totalPassed,
      averageScore
    }
  };
};

// ==========================================
// 2. GET ASSESSMENT PROGRESS (GET /api/assessments)
// ==========================================
export const getAssessmentProgress = async (req, res) => {
  const userId = req.user.id;

  try {
    const progress = await fetchUserAssessments(userId);
    res.status(200).json(progress);
  } catch (error) {
    res.status(500).json({
      message: 'Failed to load assessment progress.',
      error: error.message
    });
  }
};

// ==========================================
// 3. SUBMIT EXAM RESULT & AUTO-UPGRADE SKILLS (POST /api/assessments/submit)
// ==========================================
export const submitAssessmentResult = async (req, res) => {
  const userId = req.user.id;
  const {
    specialization,
    displayTitle,
    levelName,
    challengeTitle,
    score,
    success,
    submittedAnswer,
    relatedSkills
  } = req.body;

  if (!specialization || !levelName || !LEVELS.includes(levelName)) {
    return res.status(400).json({ message: 'Valid specialization and level are required.' });
  }

  const numericScore = Math.max(0, Math.min(100, Math.round(Number(score) || 0)));
  const passedFlag = success ? 1 : 0;

  try {
    // 1. Save or update level attempt & keep highest score in MySQL
    await pool.query(
      `INSERT INTO user_assessments
         (user_id, specialization, level_name, challenge_title, score, passed, attempts, submitted_answer)
       VALUES (?, ?, ?, ?, ?, ?, 1, ?)
       ON DUPLICATE KEY UPDATE
         challenge_title = VALUES(challenge_title),
         score = GREATEST(score, VALUES(score)),
         passed = GREATEST(passed, VALUES(passed)),
         attempts = attempts + 1,
         submitted_answer = VALUES(submitted_answer)`,
      [
        userId,
        specialization,
        levelName,
        challengeTitle || `${levelName} Assessment`,
        numericScore,
        passedFlag,
        submittedAnswer || ''
      ]
    );

    let xpAwarded = 0;
    let upgradedSkills = [];

    if (success) {
      // 2. Reward XP & log completed task in Dashboard activity log
      xpAwarded = levelName === 'Expert' ? 50 : levelName === 'Advanced' ? 35 : 25;
      const daysMap = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      const todayName = daysMap[new Date().getDay()];

      await pool.query(
        `INSERT INTO user_activity_logs (user_id, day_name, minutes_spent, tasks_completed, xp_earned)
         VALUES (?, ?, 0, 1, ?)
         ON DUPLICATE KEY UPDATE
           tasks_completed = tasks_completed + 1,
           xp_earned = xp_earned + VALUES(xp_earned)`,
        [userId, todayName, xpAwarded]
      );

      // 3. Auto-upgrade user's skill proficiency in MySQL user_skills table
      const boostAmount = levelName === 'Expert' ? 15 : levelName === 'Advanced' ? 12 : 8;
      const targetSkills = Array.isArray(relatedSkills) && relatedSkills.length > 0
        ? relatedSkills.slice(0, 2)
        : [displayTitle || specialization];

      for (const skillName of targetSkills) {
        if (!skillName) continue;
        const [existingSkill] = await pool.query(
          'SELECT id, proficiency_level FROM user_skills WHERE user_id = ? AND LOWER(skill_name) = LOWER(?)',
          [userId, skillName]
        );

        if (existingSkill.length > 0) {
          const newLevel = Math.min(100, Number(existingSkill[0].proficiency_level || 50) + boostAmount);
          await pool.query(
            'UPDATE user_skills SET proficiency_level = ? WHERE id = ?',
            [newLevel, existingSkill[0].id]
          );
          upgradedSkills.push({ name: skillName, level: newLevel });
        } else {
          const initialProficiency = Math.min(100, Math.max(65, numericScore));
          await pool.query(
            'INSERT INTO user_skills (user_id, skill_name, proficiency_level) VALUES (?, ?, ?)',
            [userId, skillName, initialProficiency]
          );
          upgradedSkills.push({ name: skillName, level: initialProficiency });
        }
      }

      // 4. Auto-issue verified credential badge when passing Advanced or Expert
      if (levelName === 'Advanced' || levelName === 'Expert') {
        const badgeTitle = `${displayTitle || specialization} — ${levelName} Verified`;
        const [existingCred] = await pool.query(
          'SELECT id FROM user_credentials WHERE user_id = ? AND title = ?',
          [userId, badgeTitle]
        );

        if (existingCred.length === 0) {
          await pool.query(
            `INSERT INTO user_credentials (user_id, title, issuer, credential_type, issue_date)
             VALUES (?, ?, 'PATHFINDER AI Assessment Engine', 'Certification', CURDATE())`,
            [userId, badgeTitle]
          );
        }
      }
    }

    const updatedProgress = await fetchUserAssessments(userId);

    res.status(200).json({
      ...updatedProgress,
      xpAwarded,
      upgradedSkills
    });
  } catch (error) {
    res.status(500).json({
      message: 'Failed to save assessment result.',
      error: error.message
    });
  }
};