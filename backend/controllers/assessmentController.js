// ==========================================
// 1. DEPENDENCIES
// ==========================================
import pool from '../config/db.js';

const LEVELS = ['Beginner', 'Intermediate', 'Advanced', 'Expert'];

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
// 3. SUBMIT EXAM RESULT & VERIFY SPECIFIC SKILL (POST /api/assessments/submit)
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
    targetSkillName,
    relatedSkills
  } = req.body;

  if (!specialization || !levelName || !LEVELS.includes(levelName)) {
    return res.status(400).json({ message: 'Valid specialization and level are required.' });
  }

  const numericScore = Math.max(0, Math.min(100, Math.round(Number(score) || 0)));
  const passedFlag = success ? 1 : 0;

  try {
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
    let issuedBadge = null;

    if (success) {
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

      const [skillCols] = await pool.query('SHOW COLUMNS FROM user_skills');
      const skillColNames = skillCols.map((c) => c.Field);
      const nameCol = skillColNames.includes('skill_name') ? 'skill_name' : 'name';
      const levelCol = skillColNames.find((c) => ['level', 'skill_level'].includes(c));
      const verifiedCol = skillColNames.includes('verified_by') ? 'verified_by' : null;

      const targetTier =
        levelName === 'Expert' || levelName === 'Advanced'
          ? 'Advanced'
          : levelName === 'Intermediate'
            ? 'Intermediate'
            : 'Beginner';

      const tierRank = { Beginner: 1, Intermediate: 2, Advanced: 3 };

      const targetSkills = targetSkillName
        ? [targetSkillName]
        : Array.isArray(relatedSkills) && relatedSkills.length > 0
          ? relatedSkills.slice(0, 2)
          : [displayTitle || specialization];

      for (const skillName of targetSkills) {
        if (!skillName) continue;
        const [existingSkill] = await pool.query(
          `SELECT id${levelCol ? `, ${levelCol} AS currentLevel` : ''} FROM user_skills WHERE user_id = ? AND LOWER(${nameCol}) = LOWER(?)`,
          [userId, skillName]
        );

        if (existingSkill.length > 0) {
          const currentTier = existingSkill[0].currentLevel || 'Beginner';
          const nextTier =
            (tierRank[targetTier] || 1) > (tierRank[currentTier] || 1) ? targetTier : currentTier;

          if (levelCol && verifiedCol) {
            await pool.query(
              `UPDATE user_skills SET ${levelCol} = ?, ${verifiedCol} = 'PATHFINDER Assessment' WHERE id = ?`,
              [nextTier, existingSkill[0].id]
            );
          } else if (levelCol) {
            await pool.query(
              `UPDATE user_skills SET ${levelCol} = ? WHERE id = ?`,
              [nextTier, existingSkill[0].id]
            );
          }
          upgradedSkills.push({ name: skillName, level: nextTier, verified: true });
        } else {
          if (levelCol && verifiedCol) {
            await pool.query(
              `INSERT INTO user_skills (user_id, ${nameCol}, ${levelCol}, ${verifiedCol}) VALUES (?, ?, ?, 'PATHFINDER Assessment')`,
              [userId, skillName, targetTier]
            );
          } else if (levelCol) {
            await pool.query(
              `INSERT INTO user_skills (user_id, ${nameCol}, ${levelCol}) VALUES (?, ?, ?)`,
              [userId, skillName, targetTier]
            );
          } else {
            await pool.query(
              `INSERT INTO user_skills (user_id, ${nameCol}) VALUES (?, ?)`,
              [userId, skillName]
            );
          }
          upgradedSkills.push({ name: skillName, level: targetTier, verified: true });
        }
      }

      if (levelName === 'Advanced' || levelName === 'Expert') {
        const subjectLabel = targetSkillName || displayTitle || specialization;
        const badgeTitle = `${subjectLabel} — ${levelName} Verified`;
        const [credCols] = await pool.query('SHOW COLUMNS FROM user_credentials');
        const credColNames = credCols.map((c) => c.Field);
        const typeCol = credColNames.includes('credential_type') ? 'credential_type' : 'type';
        const dateCol = credColNames.includes('issue_date') ? 'issue_date' : 'date';
        const proofCol = credColNames.includes('proof_file') ? 'proof_file' : null;

        const [existingCred] = await pool.query(
          'SELECT id FROM user_credentials WHERE user_id = ? AND title = ?',
          [userId, badgeTitle]
        );

        if (existingCred.length === 0) {
          if (proofCol) {
            await pool.query(
              `INSERT INTO user_credentials (user_id, title, issuer, ${typeCol}, ${dateCol}, ${proofCol})
               VALUES (?, ?, 'PATHFINDER AI Assessment Engine', 'Certification', CURDATE(), 'verified://assessment-badge')`,
              [userId, badgeTitle]
            );
          } else {
            await pool.query(
              `INSERT INTO user_credentials (user_id, title, issuer, ${typeCol}, ${dateCol})
               VALUES (?, ?, 'PATHFINDER AI Assessment Engine', 'Certification', CURDATE())`,
              [userId, badgeTitle]
            );
          }
          issuedBadge = badgeTitle;
        }
      }
    }

    const updatedProgress = await fetchUserAssessments(userId);

    res.status(200).json({
      ...updatedProgress,
      xpAwarded,
      upgradedSkills,
      issuedBadge
    });
  } catch (error) {
    res.status(500).json({
      message: 'Failed to save assessment result.',
      error: error.message
    });
  }
};