// ==========================================
// 1. DEPENDENCIES
// ==========================================
import pool from '../config/db.js';

const fetchUserInterviews = async (userId) => {
  const [rows] = await pool.query(
    `SELECT specialization, interview_type, mode, question_index, question_text,
            user_answer, overall_score, relevance_score, clarity_score,
            structure_score, detail_score, status_label, passed, attempts, updated_at
     FROM user_interviews
     WHERE user_id = ?
     ORDER BY question_index ASC`,
    [userId]
  );

  const sessions = {};

  for (const row of rows) {
    const key = `${row.specialization}_${row.interview_type}_${row.mode}`;
    if (!sessions[key]) {
      sessions[key] = {
        sessionScores: [],
        attemptsByQuestion: {},
        feedbackByQuestion: {},
        passedQuestions: []
      };
    }

    const qIdx = Number(row.question_index);
    sessions[key].sessionScores[qIdx] = Number(row.overall_score);
    sessions[key].attemptsByQuestion[qIdx] = Number(row.attempts);

    if (row.passed && !sessions[key].passedQuestions.includes(qIdx)) {
      sessions[key].passedQuestions.push(qIdx);
    }

    sessions[key].feedbackByQuestion[qIdx] = {
      question: row.question_text,
      answer: row.user_answer,
      mode: row.mode,
      overall: Number(row.overall_score),
      relevance: Number(row.relevance_score),
      clarity: Number(row.clarity_score),
      structure: Number(row.structure_score),
      detail: Number(row.detail_score),
      statusLabel: row.status_label,
      status: row.passed ? (row.mode === 'technical' ? 'correct' : 'strong') : 'developing',
      submittedAt: row.updated_at
    };
  }

  const totalAnswered = rows.length;
  const totalPassed = rows.filter((r) => r.passed).length;
  const averageScore =
    totalAnswered > 0
      ? Math.round(rows.reduce((sum, r) => sum + Number(r.overall_score), 0) / totalAnswered)
      : 0;

  return {
    sessions,
    summary: {
      totalAnswered,
      totalPassed,
      averageScore
    }
  };
};

// ==========================================
// 2. GET INTERVIEW PROGRESS (GET /api/interviews)
// ==========================================
export const getInterviewProgress = async (req, res) => {
  const userId = req.user.id;

  try {
    const data = await fetchUserInterviews(userId);
    res.status(200).json(data);
  } catch (error) {
    res.status(500).json({
      message: 'Failed to fetch interview progress.',
      error: error.message
    });
  }
};

// ==========================================
// 3. SUBMIT INTERVIEW ANSWER (POST /api/interviews/submit)
// ==========================================
export const submitInterviewAnswer = async (req, res) => {
  const userId = req.user.id;
  const {
    specialization,
    interviewType,
    isVideoMode,
    mode,
    questionIndex,
    questionText,
    userAnswer,
    overall,
    relevance,
    clarity,
    structure,
    detail,
    statusLabel,
    passed
  } = req.body;

  if (!specialization || !interviewType || !mode || questionIndex === undefined) {
    return res.status(400).json({ message: 'Missing required interview fields.' });
  }

  const dbInterviewType = interviewType === 'video' ? 'voice' : interviewType;
  const passedFlag = passed ? 1 : 0;

  try {
    await pool.query(
      `INSERT INTO user_interviews
         (user_id, specialization, interview_type, mode, question_index, question_text,
          user_answer, overall_score, relevance_score, clarity_score, structure_score,
          detail_score, status_label, passed, attempts)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
       ON DUPLICATE KEY UPDATE
         user_answer = VALUES(user_answer),
         overall_score = GREATEST(overall_score, VALUES(overall_score)),
         relevance_score = GREATEST(relevance_score, VALUES(relevance_score)),
         clarity_score = GREATEST(clarity_score, VALUES(clarity_score)),
         structure_score = GREATEST(structure_score, VALUES(structure_score)),
         detail_score = GREATEST(detail_score, VALUES(detail_score)),
         status_label = IF(VALUES(passed) >= passed, VALUES(status_label), status_label),
         passed = GREATEST(passed, VALUES(passed)),
         attempts = attempts + 1`,
      [
        userId,
        specialization,
        dbInterviewType,
        mode,
        Number(questionIndex),
        questionText || '',
        userAnswer || '',
        Math.round(Number(overall) || 0),
        Math.round(Number(relevance) || 0),
        Math.round(Number(clarity) || 0),
        Math.round(Number(structure) || 0),
        Math.round(Number(detail) || 0),
        statusLabel || 'Evaluated',
        passedFlag
      ]
    );

    let xpAwarded = 0;

    if (passed) {
      xpAwarded = isVideoMode || interviewType === 'video' ? 25 : dbInterviewType === 'voice' ? 20 : 15;
      const daysMap = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      const todayName = daysMap[new Date().getDay()];

      await pool.query(
        `INSERT INTO user_activity_logs (user_id, day_name, minutes_spent, tasks_completed, xp_earned)
         VALUES (?, ?, 5, 1, ?)
         ON DUPLICATE KEY UPDATE
           minutes_spent = minutes_spent + 5,
           tasks_completed = tasks_completed + 1,
           xp_earned = xp_earned + VALUES(xp_earned)`,
        [userId, todayName, xpAwarded]
      );
    }

    const updatedData = await fetchUserInterviews(userId);

    res.status(200).json({
      ...updatedData,
      xpAwarded
    });
  } catch (error) {
    res.status(500).json({
      message: 'Failed to save interview evaluation.',
      error: error.message
    });
  }
};