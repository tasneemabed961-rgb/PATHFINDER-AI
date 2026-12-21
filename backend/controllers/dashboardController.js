// ==========================================
// 1. DEPENDENCIES
// ==========================================
import pool from '../config/db.js';
import { fetchCompleteUserProfile } from './profileController.js';

// ★ Domain-specific market intelligence & dynamic multi-mission bank
const DOMAIN_BENCHMARKS = {
  'Information Technology': {
    topRole: 'Full-Stack & Cloud Engineer',
    inDemandSkills: [
      { name: 'Docker & Containers', impact: 12, tag: 'High Demand' },
      { name: 'System Design', impact: 10, tag: 'Senior Edge' },
      { name: 'SQL Optimization', impact: 9, tag: 'Core Data' },
      { name: 'REST API Security', impact: 11, tag: 'Backend' },
      { name: 'Cloud Deployment (AWS)', impact: 13, tag: 'Top Paying' }
    ],
    missions: [
      {
        topic: 'Backend & API Architecture',
        question:
          'A production endpoint slows down under 5,000 concurrent requests due to repeated identical database reads. What is the highest-impact immediate fix?',
        options: [
          'Add an in-memory caching layer (Redis) & index queried columns',
          'Increase frontend CSS animation speed',
          'Convert all POST requests into GET requests'
        ],
        correctIndex: 0,
        xpReward: 15
      },
      {
        topic: 'Database Security & SQL',
        question:
          'Which practice completely prevents SQL Injection attacks when executing user-supplied search filters in Node.js + MySQL?',
        options: [
          'Using parameterized queries / prepared statements (?)',
          'Hiding the input box with CSS opacity',
          'Concatenating strings with template literals'
        ],
        correctIndex: 0,
        xpReward: 15
      },
      {
        topic: 'Authentication & JWT',
        question:
          'Why should passwords NEVER be stored in plain text in a relational database?',
        options: [
          'One-way cryptographic hashing (like bcrypt) protects user credentials even if the DB is breached',
          'Plain text takes more storage space than hashes',
          'MySQL does not allow VARCHAR columns for passwords'
        ],
        correctIndex: 0,
        xpReward: 15
      },
      {
        topic: 'Cloud & Scalability',
        question:
          'What is the primary advantage of containerizing an application with Docker before cloud deployment?',
        options: [
          'Consistent runtime environment across development, testing, and production servers',
          'It automatically writes frontend React components',
          'It eliminates the need for a database'
        ],
        correctIndex: 0,
        xpReward: 15
      }
    ]
  },
  'Software Engineering': {
    topRole: 'Full-Stack Software Engineer',
    inDemandSkills: [
      { name: 'Docker & CI/CD', impact: 12, tag: 'High Demand' },
      { name: 'Automated Testing (Jest)', impact: 10, tag: 'Code Quality' },
      { name: 'System Architecture', impact: 11, tag: 'Core Edge' },
      { name: 'TypeScript', impact: 11, tag: 'Industry Standard' }
    ],
    missions: [
      {
        topic: 'Software Architecture',
        question:
          'Why is separating route definitions, business controllers, and database queries (MVC/Layered pattern) essential in Node.js?',
        options: [
          'It improves maintainability, unit testing, and code reuse across endpoints',
          'It forces MySQL to run without primary keys',
          'It disables CORS headers automatically'
        ],
        correctIndex: 0,
        xpReward: 15
      }
    ]
  },
  Cybersecurity: {
    topRole: 'SOC & Network Security Analyst',
    inDemandSkills: [
      { name: 'SIEM & Log Analysis', impact: 13, tag: 'High Demand' },
      { name: 'Penetration Testing', impact: 12, tag: 'Security Core' },
      { name: 'Linux Hardening', impact: 10, tag: 'Infrastructure' },
      { name: 'Zero-Trust Networking', impact: 11, tag: 'Enterprise' }
    ],
    missions: [
      {
        topic: 'Application Security',
        question:
          'Which HTTP security practice protects JWT tokens from Cross-Site Scripting (XSS) theft in web applications?',
        options: [
          'Storing session tokens in HttpOnly, Secure cookies and sanitizing user inputs',
          'Logging tokens inside console.log on every page load',
          'Sending passwords inside URL query strings'
        ],
        correctIndex: 0,
        xpReward: 15
      }
    ]
  },
  'Data Science & AI': {
    topRole: 'Applied Machine Learning Engineer',
    inDemandSkills: [
      { name: 'PyTorch / Deep Learning', impact: 14, tag: 'AI Core' },
      { name: 'Feature Engineering', impact: 11, tag: 'High Impact' },
      { name: 'MLOps & Model Deployment', impact: 12, tag: 'Production' },
      { name: 'SQL & Data Warehousing', impact: 9, tag: 'Foundation' }
    ],
    missions: [
      {
        topic: 'Model Generalization',
        question:
          'Your classification model achieves 99% training accuracy but only 64% validation accuracy. Which action directly addresses this?',
        options: [
          'Apply regularization (Dropout/L2) and gather more diverse training samples',
          'Remove the validation dataset completely',
          'Increase the number of layers without dropout'
        ],
        correctIndex: 0,
        xpReward: 15
      },
      {
        topic: 'Imbalanced Datasets',
        question:
          'In fraud detection where only 0.5% of transactions are fraudulent, why is raw accuracy misleading?',
        options: [
          'Predicting "Not Fraud" every time gives 99.5% accuracy while catching zero fraud; F1-Score / Precision-Recall is needed',
          'Accuracy cannot be calculated on binary labels',
          'Neural networks only accept balanced CSV files'
        ],
        correctIndex: 0,
        xpReward: 15
      }
    ]
  },
  DEFAULT: {
    topRole: 'Digital Product & Tech Specialist',
    inDemandSkills: [
      { name: 'Data Analytics & SQL', impact: 12, tag: 'Universal' },
      { name: 'Agile Project Delivery', impact: 9, tag: 'Leadership' },
      { name: 'AI Prompt & Workflow Automation', impact: 13, tag: '2026 Edge' },
      { name: 'Technical Communication', impact: 8, tag: 'Hiring Must' }
    ],
    missions: [
      {
        topic: 'Problem Solving & Systems',
        question:
          'When transitioning a manual team workflow into an automated digital system, what should be defined first?',
        options: [
          'Clear input/output data schemas and measurable success metrics',
          'The color palette of the footer',
          'Deleting historical records before testing'
        ],
        correctIndex: 0,
        xpReward: 15
      },
      {
        topic: 'Data-Driven Decision Making',
        question:
          'Before launching a new product feature to all users, what is the safest way to validate its real impact?',
        options: [
          'Run a controlled A/B test comparing conversion and engagement metrics',
          'Guess based on personal preference',
          'Disable analytics tracking during launch week'
        ],
        correctIndex: 0,
        xpReward: 15
      }
    ]
  }
};

// ★ Compute 100% dynamic AI Career Intelligence from actual MySQL tables
const buildAiCareerInsights = (userProfile, weeklyActivity, latestCvAudit = null) => {
  const skills = userProfile.skills || [];
  const credentials = userProfile.credentials || [];
  const educations = userProfile.educations || [];
  const field = userProfile.fieldOfStudy || 'Information Technology';
  const goal = userProfile.goal || userProfile.careerGoal || 'Improve My Skills';

  const benchmark = DOMAIN_BENCHMARKS[field] || DOMAIN_BENCHMARKS.DEFAULT;

  const levelWeights = { Beginner: 7, Intermediate: 13, Advanced: 19 };
  const skillPoints = skills.reduce((acc, s) => acc + (levelWeights[s.level] || 8), 0);
  const proofPoints = credentials.length * 9 + educations.length * 8;
  const cvBonus = latestCvAudit ? 8 : 0;
  const totalXp = weeklyActivity.reduce((sum, item) => sum + (item.xp || 0), 0);
  const totalTasksCompleted = weeklyActivity.reduce((sum, item) => sum + (item.tasks || 0), 0);
  const xpPoints = Math.min(15, Math.floor(totalXp / 10));

  const readinessScore = Math.min(100, skillPoints + proofPoints + xpPoints + cvBonus);
  const percentileBeat = Math.min(98, Math.round(readinessScore * 0.92));
  const topBracket = Math.max(2, 100 - percentileBeat);

  const credProofCount = credentials.filter((c) => Boolean(c.proofFile)).length;
  const eduProofCount = educations.filter((e) => Boolean(e.proofFile)).length;
  const totalVerifiedFiles = credProofCount + eduProofCount;
  const totalProofs = totalVerifiedFiles > 0 ? totalVerifiedFiles : credentials.length + educations.length;

  const credibilityRatio = Math.min(
    100,
    20 +
      credProofCount * 22 +
      eduProofCount * 15 +
      skills.filter((s) => s.verifiedBy).length * 8 +
      (latestCvAudit ? 12 : 0)
  );

  let trustBadge = 'Rising Talent';
  let trustAdvice =
    skills.length === 0
      ? 'Add your skills and academic/work proofs in Profile to activate your Trust Score.'
      : `You have ${skills.length} listed skills and ${totalProofs} proofs. Attach certificates in Profile to boost recruiter trust.`;

  if (credibilityRatio >= 75 && totalProofs > 0) {
    trustBadge = 'Verified Builder';
    trustAdvice = `All ${totalProofs} verified credentials strongly back your ${skills.length} tracked skills.`;
  } else if (credibilityRatio >= 40 && totalProofs > 0) {
    trustBadge = 'Rising Talent';
    trustAdvice = `${totalProofs} proof(s) verified—add 1 more certification to reach Verified Builder status.`;
  }

  const existingSkillNames = new Set(skills.map((s) => s.name.toLowerCase()));
  const simulatorSkills = benchmark.inDemandSkills
    .filter((item) => !existingSkillNames.has(item.name.toLowerCase()))
    .slice(0, 3);

  const transferableCount =
    skills.length === 0 ? 0 : Math.max(1, Math.ceil(skills.length * 0.7));
  const transferablePercent =
    skills.length > 0 ? Math.round((transferableCount / skills.length) * 100) : 0;

  let coPilot = {
    mode: goal,
    headline: 'Skill Acceleration Strategy',
    metricLabel: 'Target Role Match',
    metricValue: `${readinessScore}%`,
    matchedRole: benchmark.topRole,
    advice:
      simulatorSkills.length > 0
        ? `Add ${simulatorSkills[0].name} (+${simulatorSkills[0].impact}%) to accelerate your readiness for ${benchmark.topRole}.`
        : `You mastered all core benchmark skills for ${benchmark.topRole}!`
  };

  if (goal.toLowerCase().includes('change')) {
    coPilot = {
      mode: 'Career Pivot Radar',
      headline: 'Transferable Skills Bridge',
      metricLabel: 'Transferable Match',
      metricValue: `${transferablePercent}%`,
      matchedRole: benchmark.topRole,
      advice:
        skills.length > 0
          ? `${transferableCount} of your ${skills.length} existing skills transfer directly into ${benchmark.topRole}.`
          : `Add your current skills in Profile to calculate your transferable match into ${benchmark.topRole}.`
    };
  } else if (goal.toLowerCase().includes('intern')) {
    coPilot = {
      mode: 'Internship Sprint Plan',
      headline: 'Recruiter Readiness Focus',
      metricLabel: 'Portfolio Strength',
      metricValue: `${credibilityRatio}%`,
      matchedRole: `Junior ${benchmark.topRole}`,
      advice: `Current proof score is ${credibilityRatio}%. Complete missions and verify projects to stand out.`
    };
  }

  const missionsList = benchmark.missions;
  const missionIndex = totalTasksCompleted % missionsList.length;
  const currentMission = {
    ...missionsList[missionIndex],
    missionNumber: totalTasksCompleted + 1,
    totalInCycle: missionsList.length
  };

  return {
    readinessScore,
    percentileBeat,
    topBracket,
    totalXp,
    credibility: {
      score: credibilityRatio,
      badge: trustBadge,
      advice: trustAdvice,
      proofCount: totalProofs
    },
    simulatorSkills,
    coPilot,
    dailyMission: currentMission
  };
};

// ==========================================
// 2. GET DASHBOARD DATA (GET /api/dashboard)
// ==========================================
export const getDashboardSummary = async (req, res) => {
  const userId = req.user.id;

  try {
    const userProfile = await fetchCompleteUserProfile(userId);
    if (!userProfile) {
      return res.status(404).json({ message: 'User not found.' });
    }

    const [activityRows] = await pool.query(
      'SELECT day_name AS day, minutes_spent AS minutes, tasks_completed AS tasks, xp_earned AS xp FROM user_activity_logs WHERE user_id = ?',
      [userId]
    );

    let latestCvAudit = null;
    try {
      const [cvRows] = await pool.query(
        'SELECT id, file_name, ats_score, created_at FROM cv_audits WHERE user_id = ? ORDER BY created_at DESC LIMIT 1',
        [userId]
      );
      if (cvRows.length > 0) latestCvAudit = cvRows[0];
    } catch {
      // Safe fallback if cv_audits has no rows yet
    }

    const dayOrder = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const sortedActivity = dayOrder.map((d) => {
      const found = activityRows.find((r) => r.day === d);
      return {
        day: d,
        minutes: found ? Number(found.minutes) : 0,
        tasks: found ? Number(found.tasks) : 0,
        xp: found ? Number(found.xp) : 0
      };
    });

    const maxMinutes = Math.max(...sortedActivity.map((a) => a.minutes), 10);
    const weeklyActivity = sortedActivity.map((item) => ({
      ...item,
      height:
        item.minutes === 0
          ? 6
          : Math.min(100, Math.max(15, Math.round((item.minutes / maxMinutes) * 100)))
    }));

    const totalMinutes = weeklyActivity.reduce((sum, item) => sum + item.minutes, 0);
    const totalHours = (totalMinutes / 60).toFixed(2);
    const activeDaysCount = weeklyActivity.filter(
      (item) => item.minutes > 0 || item.tasks > 0
    ).length;
    const achievementsCount =
      (userProfile.credentials?.length || 0) + (userProfile.educations?.length || 0);

    const aiInsights = buildAiCareerInsights(userProfile, weeklyActivity, latestCvAudit);

    res.status(200).json({
      user: userProfile,
      latestCvAudit,
      stats: {
        skillProgress: aiInsights.readinessScore,
        learningStreak: activeDaysCount,
        achievementsCount,
        totalHours,
        totalMinutes,
        weeklyActivity
      },
      aiInsights
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to load dashboard data.', error: error.message });
  }
};

// ==========================================
// 3. COMPLETE MICRO-MISSION (POST /api/dashboard/mission)
// ==========================================
export const completeDailyMission = async (req, res) => {
  const userId = req.user.id;
  const { xpReward = 15 } = req.body;

  const daysMap = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const todayName = daysMap[new Date().getDay()];

  try {
    await pool.query(
      `INSERT INTO user_activity_logs (user_id, day_name, minutes_spent, tasks_completed, xp_earned)
       VALUES (?, ?, 0, 1, ?)
       ON DUPLICATE KEY UPDATE
         tasks_completed = tasks_completed + 1,
         xp_earned = xp_earned + VALUES(xp_earned)`,
      [userId, todayName, xpReward]
    );

    return getDashboardSummary(req, res);
  } catch (error) {
    res.status(500).json({ message: 'Failed to log mission progress.', error: error.message });
  }
};

// ==========================================
// 4. REAL-TIME ACTIVE STUDY TIME TRACKER (POST /api/dashboard/track-time)
// ==========================================
export const trackActiveTime = async (req, res) => {
  const userId = req.user.id;
  const { minutes = 1 } = req.body;

  const validMinutes = Math.max(1, Math.min(60, Math.round(Number(minutes) || 1)));
  const daysMap = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const todayName = daysMap[new Date().getDay()];

  try {
    await pool.query(
      `INSERT INTO user_activity_logs (user_id, day_name, minutes_spent, tasks_completed, xp_earned)
       VALUES (?, ?, ?, 0, 0)
       ON DUPLICATE KEY UPDATE
         minutes_spent = minutes_spent + VALUES(minutes_spent)`,
      [userId, todayName, validMinutes]
    );

    return getDashboardSummary(req, res);
  } catch (error) {
    res.status(500).json({ message: 'Failed to record active time.', error: error.message });
  }
};

// ==========================================
// 5. SIMULATOR: ADD SKILL TO TREE (POST /api/dashboard/simulate-skill)
// ==========================================
export const addSimulatedSkill = async (req, res) => {
  const userId = req.user.id;
  const { skillName, level = 'Intermediate' } = req.body;

  if (!skillName) {
    return res.status(400).json({ message: 'Skill name is required.' });
  }

  try {
    const [columns] = await pool.query('SHOW COLUMNS FROM user_skills');
    const colNames = columns.map((c) => c.Field);

    const nameCol = colNames.includes('skill_name') ? 'skill_name' : 'name';
    const levelCol = colNames.find((c) => ['skill_level', 'level', 'proficiency_level'].includes(c));

    const [existing] = await pool.query(
      `SELECT id FROM user_skills WHERE user_id = ? AND LOWER(${nameCol}) = LOWER(?)`,
      [userId, skillName]
    );

    if (existing.length === 0) {
      if (levelCol) {
        await pool.query(
          `INSERT INTO user_skills (user_id, ${nameCol}, ${levelCol}) VALUES (?, ?, ?)`,
          [userId, skillName, level]
        );
      } else {
        await pool.query(
          `INSERT INTO user_skills (user_id, ${nameCol}) VALUES (?, ?)`,
          [userId, skillName]
        );
      }
    }

    return getDashboardSummary(req, res);
  } catch (error) {
    console.error('addSimulatedSkill SQL Error:', error);
    res.status(500).json({ message: `DB Error: ${error.sqlMessage || error.message}` });
  }
};