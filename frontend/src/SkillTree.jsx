import React, { useState, useMemo } from 'react';
import {
  Award,
  Flame,
  Target,
  TrendingUp,
  Sparkles,
  CheckCircle2,
  Lock,
  ArrowRight,
  SlidersHorizontal,
  Layers,
  AlertTriangle,
  Zap,
  Compass,
  Play,
  RotateCcw,
  Brain,
  Mic,
  Trophy,
  ShieldCheck,
  Lightbulb
} from 'lucide-react';
import { resolveUserDomain } from './utils/domainEngine';
import './SkillTree.css';

function buildDomainAxes(domain, savedUser) {
  const fieldLabel = domain.displayTitle || domain.title;
  const userSkills = Array.isArray(savedUser.skills)
    ? savedUser.skills.map((s) => (typeof s === 'string' ? s : s.name || ''))
    : [];

  const isTechDomain = [
    'softwareEngineering',
    'data',
    'cybersecurity',
    'informationTechnology'
  ].includes(domain.id);

  if (isTechDomain) {
    return [
      {
        id: 'programming',
        label: domain.id === 'cybersecurity' ? 'Security Ops' : 'Programming',
        baseScore: 65,
        target: 88,
        keywords: ['python', 'java', 'c++', 'react', 'node.js', 'typescript', 'javascript', 'embedded c', 'linux', 'bash', 'computer science', 'software engineering', 'cybersecurity'],
        tip: `Complete ${fieldLabel} challenges in Skill Testing to strengthen your core implementation score.`
      },
      {
        id: 'database',
        label: domain.id === 'cybersecurity' ? 'Network Defense' : 'Database & Data',
        baseScore: 60,
        target: 82,
        keywords: ['sql', 'database', 'pandas', 'power bi', 'data analysis', 'network security', 'wireshark', 'networking'],
        tip: `Master ${domain.skills[1] || 'core data/system structures'} to close this competency gap.`
      },
      {
        id: 'problemSolving',
        label: 'Problem Solving',
        baseScore: 64,
        target: 85,
        keywords: ['algorithms', 'data structures', 'problem solving', 'machine learning', 'statistics', 'threat analysis'],
        tip: 'Pass Intermediate & Advanced levels in Skill Testing and Technical Interview scenarios.'
      },
      {
        id: 'communication',
        label: 'Communication',
        baseScore: 64,
        target: 85,
        keywords: ['communication', 'agile', 'project management', 'business analysis', 'technical support'],
        tip: 'Practice HR and Internship sessions in the Interview Simulator (especially Voice mode) to boost clarity.'
      },
      {
        id: 'technicalKnowledge',
        label: 'Domain Mastery',
        baseScore: 62,
        target: 84,
        keywords: domain.skills.map((s) => s.toLowerCase()),
        tip: `Verify ${fieldLabel} credentials in your Profile and pass Technical Interview concept checks.`
      },
      {
        id: 'adaptability',
        label: 'Adaptability',
        baseScore: 58,
        target: 78,
        keywords: ['git', 'iot', 'devops', 'rest apis', 'ui/ux', 'cloud'],
        tip: 'Explore multiple interview formats (Written & Voice) and categories to prove versatility.'
      }
    ];
  }

  // Dynamic axes for ANY non-coding or custom specialization (e.g. English Language, Arabic, Business, MIS, Design, etc.)
  const skill1 = userSkills[0] || domain.skills[0] || `${fieldLabel} Core`;
  const skill2 = userSkills[1] || domain.skills[1] || 'Applied Methods';
  const skill3 = userSkills[2] || domain.skills[2] || 'Critical Analysis';

  return [
    {
      id: 'coreSkill1',
      label: skill1.length > 20 ? `${skill1.slice(0, 18)}…` : skill1,
      baseScore: 65,
      target: 88,
      keywords: [skill1.toLowerCase(), ...domain.skills.map((s) => s.toLowerCase())],
      tip: `Complete ${fieldLabel} assessments in Skill Testing to strengthen your mastery in ${skill1}.`
    },
    {
      id: 'coreSkill2',
      label: skill2.length > 20 ? `${skill2.slice(0, 18)}…` : skill2,
      baseScore: 60,
      target: 84,
      keywords: [skill2.toLowerCase(), ...domain.skills.map((s) => s.toLowerCase())],
      tip: `Practice applied tasks and case scenarios in ${skill2} to close this skill gap.`
    },
    {
      id: 'problemSolving',
      label: 'Critical Analysis',
      baseScore: 64,
      target: 85,
      keywords: ['analysis', 'research', 'problem solving', 'strategy', 'criticism', skill3.toLowerCase()],
      tip: `Pass Intermediate & Advanced levels in ${fieldLabel} Skill Testing and Interview scenarios.`
    },
    {
      id: 'communication',
      label: 'Communication',
      baseScore: 64,
      target: 86,
      keywords: ['communication', 'writing', 'rhetoric', 'speaking', 'presentation', 'translation'],
      tip: 'Practice Written and Voice sessions in the Interview Simulator to boost clarity and persuasion.'
    },
    {
      id: 'technicalKnowledge',
      label: 'Domain Knowledge',
      baseScore: 62,
      target: 84,
      keywords: [fieldLabel.toLowerCase(), ...domain.skills.map((s) => s.toLowerCase())],
      tip: `Verify ${fieldLabel} credentials in your Profile and pass domain concept checks.`
    },
    {
      id: 'adaptability',
      label: 'Adaptability',
      baseScore: 58,
      target: 78,
      keywords: ['project', 'management', 'team', 'leadership', 'localization'],
      tip: 'Explore multiple interview formats (Written & Voice) and categories to prove versatility.'
    }
  ];
}

function buildDomainTreeNodes(domain, axes) {
  const fieldLabel = domain.displayTitle || domain.title;
  return [
    {
      id: 'node-profile',
      tier: 'STAGE 01 · FOUNDATION',
      title: `${fieldLabel} Profile Calibration`,
      axisId: 'technicalKnowledge',
      source: 'profile',
      boost: 6
    },
    {
      id: 'node-assess-beg',
      tier: 'STAGE 02 · DIAGNOSTIC',
      title: `Beginner & Intermediate ${fieldLabel} Exam`,
      axisId: axes[0].id,
      source: 'assessment',
      boost: 9
    },
    {
      id: 'node-db',
      tier: 'STAGE 03 · APPLIED CORE',
      title: `${domain.skills[1] || fieldLabel} Mastery`,
      axisId: axes[1].id,
      source: 'manual',
      boost: 8
    },
    {
      id: 'node-interview-tech',
      tier: 'STAGE 04 · AI INTERVIEW',
      title: `${fieldLabel} & HR Mock Simulation`,
      axisId: 'communication',
      source: 'interview',
      boost: 10
    },
    {
      id: 'node-assess-adv',
      tier: 'STAGE 05 · MASTERY',
      title: `Advanced & Expert ${fieldLabel} Levels`,
      axisId: 'problemSolving',
      source: 'assessment-adv',
      boost: 9
    },
    {
      id: 'node-adapt',
      tier: 'STAGE 06 · CAREER READY',
      title: `Professional ${fieldLabel} Readiness`,
      axisId: 'adaptability',
      source: 'manual',
      boost: 10
    }
  ];
}

function SkillTree({ onNavigate }) {
  const savedUser = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem('pathfinder_user')) || {};
    } catch {
      return {};
    }
  }, []);

  const domain = useMemo(() => resolveUserDomain(savedUser), [savedUser]);
  const fieldLabel = domain.displayTitle || domain.title;

  const baseAxes = useMemo(
    () => buildDomainAxes(domain, savedUser),
    [domain, savedUser]
  );

  const initialTreeNodes = useMemo(
    () => buildDomainTreeNodes(domain, baseAxes),
    [domain, baseAxes]
  );

  const interviewSessionsData = useMemo(() => {
    try {
      return (
        JSON.parse(localStorage.getItem('pathfinder_interview_sessions_v4')) ||
        JSON.parse(localStorage.getItem('pathfinder_interview_sessions_v3')) ||
        { sessions: {} }
      );
    } catch {
      return { sessions: {} };
    }
  }, []);

  const liveMetrics = useMemo(() => {
    const assessmentProgress = savedUser.assessmentProgress || {};
    const specializations = assessmentProgress.specializations || {};

    let totalPassedLevels = 0;
    let highestExamScore = assessmentProgress.latestScore || 0;

    Object.values(specializations).forEach((spec) => {
      if (Array.isArray(spec.passedLevels)) {
        totalPassedLevels += spec.passedLevels.length;
      }
      if (typeof spec.latestScore === 'number' && spec.latestScore > highestExamScore) {
        highestExamScore = spec.latestScore;
      }
    });

    const interviewResults = Array.isArray(savedUser.interviewResults)
      ? savedUser.interviewResults
      : [];

    const sessionsObj = interviewSessionsData.sessions || {};
    let sessionScoresList = [];
    let sessionFormats = new Set();

    Object.entries(sessionsObj).forEach(([key, sess]) => {
      const scores = Array.isArray(sess.sessionScores)
        ? sess.sessionScores.filter((s) => typeof s === 'number')
        : [];
      if (scores.length > 0) {
        sessionFormats.add(key);
        sessionScoresList = sessionScoresList.concat(scores);
      }
    });

    const totalInterviewAttempts = Math.max(interviewResults.length, sessionScoresList.length);
    const passedInterviewsCount = interviewResults.filter(
      (r) => r.status === 'correct' || r.status === 'strong'
    ).length;

    let avgInterviewOverall = 0;
    let avgClarity = 0;
    let avgStructure = 0;

    if (interviewResults.length > 0) {
      avgInterviewOverall = Math.round(
        interviewResults.reduce((acc, r) => acc + (r.overall || 0), 0) / interviewResults.length
      );
      avgClarity = Math.round(
        interviewResults.reduce((acc, r) => acc + (r.clarity || 0), 0) / interviewResults.length
      );
      avgStructure = Math.round(
        interviewResults.reduce((acc, r) => acc + (r.structure || 0), 0) / interviewResults.length
      );
    } else if (sessionScoresList.length > 0) {
      avgInterviewOverall = Math.round(
        sessionScoresList.reduce((acc, sc) => acc + sc, 0) / sessionScoresList.length
      );
      avgClarity = avgInterviewOverall;
      avgStructure = avgInterviewOverall;
    }

    const userSkills = Array.isArray(savedUser.skills) ? savedUser.skills : [];
    const verifiedProofs =
      (Array.isArray(savedUser.educations)
        ? savedUser.educations.filter((e) => Boolean(e.proofName)).length
        : 0) +
      (Array.isArray(savedUser.credentials)
        ? savedUser.credentials.filter((c) => Boolean(c.proofName)).length
        : 0);

    return {
      totalPassedLevels,
      highestExamScore,
      totalInterviewAttempts,
      passedInterviewsCount,
      avgInterviewOverall,
      avgClarity,
      avgStructure,
      sessionFormatsCount: sessionFormats.size,
      userSkillsCount: userSkills.length,
      verifiedProofs
    };
  }, [savedUser, interviewSessionsData]);

  const [selectedAxisId, setSelectedAxisId] = useState(baseAxes[0].id);
  const [showTargetOverlay, setShowTargetOverlay] = useState(true);
  const [manualNodeOverrides, setManualNodeOverrides] = useState({});
  const [selectedBadgeId, setSelectedBadgeId] = useState('first-assessment');
  const [simulatedBoosts, setSimulatedBoosts] = useState({});

  const treeNodes = useMemo(() => {
    return initialTreeNodes.map((node) => {
      if (manualNodeOverrides[node.id]) {
        return { ...node, status: manualNodeOverrides[node.id] };
      }

      if (node.source === 'profile') {
        return {
          ...node,
          status: liveMetrics.userSkillsCount >= 3 ? 'completed' : 'in-progress'
        };
      }
      if (node.source === 'assessment') {
        return {
          ...node,
          status: liveMetrics.totalPassedLevels >= 1 ? 'completed' : 'in-progress'
        };
      }
      if (node.source === 'assessment-adv') {
        return {
          ...node,
          status:
            liveMetrics.totalPassedLevels >= 3
              ? 'completed'
              : liveMetrics.totalPassedLevels >= 1
              ? 'in-progress'
              : 'locked'
        };
      }
      if (node.source === 'interview') {
        return {
          ...node,
          status:
            liveMetrics.passedInterviewsCount >= 2 || liveMetrics.totalInterviewAttempts >= 3
              ? 'completed'
              : liveMetrics.totalInterviewAttempts >= 1
              ? 'in-progress'
              : 'locked'
        };
      }

      return { ...node, status: 'in-progress' };
    });
  }, [initialTreeNodes, liveMetrics, manualNodeOverrides]);

  const computedAxes = useMemo(() => {
    const userSkills = Array.isArray(savedUser.skills) ? savedUser.skills : [];
    const fieldLower = String(savedUser.fieldOfStudy || '').toLowerCase();

    return baseAxes.map((axis, idx) => {
      let profileBonus = 0;

      userSkills.forEach((sk) => {
        const name = (typeof sk === 'string' ? sk : sk.name || '').toLowerCase();
        const level = typeof sk === 'string' ? 'Intermediate' : sk.level || 'Beginner';
        if (axis.keywords.some((kw) => name.includes(kw) || kw.includes(name))) {
          profileBonus += level === 'Advanced' ? 5 : level === 'Intermediate' ? 3 : 2;
        }
      });

      if (axis.keywords.some((kw) => fieldLower.includes(kw))) {
        profileBonus += 4;
      }

      let assessmentBonus = 0;
      if (idx === 0 || axis.id === 'problemSolving' || axis.id === 'technicalKnowledge') {
        assessmentBonus += Math.min(12, liveMetrics.totalPassedLevels * 3);
        if (liveMetrics.highestExamScore >= 70) {
          assessmentBonus += 4;
        }
      }

      let interviewBonus = 0;
      if (axis.id === 'communication') {
        if (liveMetrics.avgClarity > 0) {
          interviewBonus += Math.round((liveMetrics.avgClarity / 100) * 14);
        }
      }
      if (axis.id === 'adaptability') {
        interviewBonus += Math.min(12, liveMetrics.sessionFormatsCount * 4 + liveMetrics.totalInterviewAttempts * 2);
      }

      const nodeBonus = treeNodes
        .filter((n) => n.axisId === axis.id && n.status === 'completed')
        .reduce((acc, n) => acc + n.boost, 0);

      const simBonus = simulatedBoosts[axis.id] || 0;

      const finalScore = Math.min(
        99,
        axis.baseScore +
          profileBonus +
          assessmentBonus +
          interviewBonus +
          nodeBonus +
          simBonus
      );
      const gap = Math.max(0, axis.target - finalScore);

      return {
        ...axis,
        score: finalScore,
        gap
      };
    });
  }, [baseAxes, savedUser, liveMetrics, treeNodes, simulatedBoosts]);

  const badgesList = useMemo(() => {
    const hasAssessment = liveMetrics.totalPassedLevels > 0 || liveMetrics.highestExamScore >= 70;
    const hasInterview = liveMetrics.totalInterviewAttempts > 0;
    const hasStreak =
      liveMetrics.userSkillsCount >= 3 ||
      hasAssessment ||
      hasInterview;
    const hasImprovement =
      liveMetrics.totalPassedLevels >= 2 ||
      liveMetrics.passedInterviewsCount >= 2 ||
      liveMetrics.verifiedProofs >= 1;

    return [
      {
        id: 'first-assessment',
        title: 'First Assessment Completed',
        subtitle: hasAssessment
          ? `Passed ${liveMetrics.totalPassedLevels} level(s) • Best Score: ${liveMetrics.highestExamScore}%`
          : `Pass your first ${fieldLabel} exam level in Skill Testing to unlock`,
        xp: '+150 XP',
        icon: Award,
        tone: 'gold',
        unlocked: hasAssessment,
        statusText: hasAssessment ? 'Unlocked via Skill Testing' : 'Complete 1 exam in Skill Testing'
      },
      {
        id: 'streak-4',
        title: '4-Day Streak',
        subtitle: 'Active career preparation momentum',
        xp: '+120 XP',
        icon: Flame,
        tone: 'orange',
        unlocked: hasStreak,
        statusText: hasStreak ? 'Active Streak' : 'Start practicing to ignite streak'
      },
      {
        id: 'interview-done',
        title: 'Interview Practice Completed',
        subtitle: hasInterview
          ? `${liveMetrics.totalInterviewAttempts} attempt(s) • Avg Score: ${liveMetrics.avgInterviewOverall}%`
          : `Complete a ${fieldLabel} answer in AI Interview Simulator to unlock`,
        xp: '+200 XP',
        icon: Target,
        tone: 'purple',
        unlocked: hasInterview,
        statusText: hasInterview ? 'Unlocked via Interview Simulator' : 'Practice 1 interview question'
      },
      {
        id: 'skill-boost',
        title: 'Skill Improvement (+20%)',
        subtitle: hasImprovement
          ? `Verified competency growth in ${fieldLabel}`
          : 'Pass 2+ levels or verify profile credentials to unlock',
        xp: '+300 XP',
        icon: TrendingUp,
        tone: 'green',
        unlocked: hasImprovement,
        statusText: hasImprovement ? 'Milestone Reached' : 'In Progress'
      }
    ];
  }, [liveMetrics, fieldLabel]);

  const unlockedBadgesCount = badgesList.filter((b) => b.unlocked).length;
  const totalXP =
    unlockedBadgesCount * 180 +
    liveMetrics.totalPassedLevels * 90 +
    liveMetrics.totalInterviewAttempts * 45;

  const averageReadiness = Math.round(
    computedAxes.reduce((sum, item) => sum + item.score, 0) / computedAxes.length
  );

  const prioritizedGaps = useMemo(() => {
    return [...computedAxes]
      .filter((a) => a.gap > 0)
      .sort((a, b) => b.gap - a.gap);
  }, [computedAxes]);

  const selectedAxis =
    computedAxes.find((a) => a.id === selectedAxisId) || computedAxes[0];

  const selectedBadge =
    badgesList.find((b) => b.id === selectedBadgeId) || badgesList[0];

  const handleToggleNodeStatus = (node) => {
    const nextStatus =
      node.status === 'locked'
        ? 'in-progress'
        : node.status === 'in-progress'
        ? 'completed'
        : 'in-progress';
    setManualNodeOverrides((prev) => ({
      ...prev,
      [node.id]: nextStatus
    }));
  };

  const handlePracticeBoost = (axisId) => {
    setSimulatedBoosts((prev) => ({
      ...prev,
      [axisId]: Math.min(18, (prev[axisId] || 0) + 5)
    }));
  };

  const handleResetSimulation = () => {
    setSimulatedBoosts({});
    setManualNodeOverrides({});
  };

  const size = 340;
  const center = size / 2;
  const maxRadius = 104;
  const levels = [25, 50, 75, 100];

  const getPoint = (index, value, total) => {
    const angle = (Math.PI * 2 * index) / total - Math.PI / 2;
    const r = (value / 100) * maxRadius;
    return {
      x: center + r * Math.cos(angle),
      y: center + r * Math.sin(angle)
    };
  };

  const getLabelCoords = (index, total) => {
    const angle = (Math.PI * 2 * index) / total - Math.PI / 2;
    const r = maxRadius + 38;
    return {
      x: center + r * Math.cos(angle),
      y: center + r * Math.sin(angle)
    };
  };

  const currentPolygonPoints = computedAxes
    .map((axis, idx) => {
      const pt = getPoint(idx, axis.score, computedAxes.length);
      return `${pt.x},${pt.y}`;
    })
    .join(' ');

  const targetPolygonPoints = computedAxes
    .map((axis, idx) => {
      const pt = getPoint(idx, axis.target, computedAxes.length);
      return `${pt.x},${pt.y}`;
    })
    .join(' ');

  return (
    <div className="skilltree-page-wrapper">
      <div className="st-bg-glow st-bg-glow-1" />
      <div className="st-bg-glow st-bg-glow-2" />

      <div className="skilltree-container">
        <header className="skilltree-header-card">
          <div className="st-header-left">
            <div className="st-eyebrow-pill">
              <Sparkles size={13} />
              <span>COMPETENCY ANALYTICS · {fieldLabel.toUpperCase()}</span>
            </div>

            <div className="st-title-row">
              <div className="st-step-badge">7</div>
              <div>
                <h1 className="st-page-title">
                  Skill Tree & <span>Progress</span>
                </h1>
                <p className="st-page-subtitle">
                  Explore your live {fieldLabel} skill radar, analyze gaps against your target career role, and track earned achievements.
                </p>
              </div>
            </div>
          </div>

          <div className="st-header-metrics">
            <div className="st-kpi-pill">
              <Sparkles size={16} />
              <div>
                <span>AI READINESS</span>
                <strong>{averageReadiness}%</strong>
              </div>
            </div>

            <div className="st-kpi-pill">
              <Trophy size={16} />
              <div>
                <span>BADGES EARNED</span>
                <strong>{unlockedBadgesCount} / {badgesList.length}</strong>
              </div>
            </div>

            {onNavigate && (
              <button
                type="button"
                className="st-action-primary-btn"
                onClick={() => onNavigate('assessments')}
              >
                <Play size={14} />
                <span>Boost Skills</span>
              </button>
            )}
          </div>
        </header>

        <div className="st-sync-strip">
          <div className="st-sync-item">
            <Brain size={15} />
            <span>
              <strong>Skill Testing:</strong>{' '}
              {liveMetrics.totalPassedLevels > 0
                ? `${liveMetrics.totalPassedLevels} Level(s) Passed (Best: ${liveMetrics.highestExamScore}%)`
                : `Ready to start your first ${fieldLabel} level`}
            </span>
          </div>

          <div className="st-sync-item">
            <Mic size={15} />
            <span>
              <strong>AI Interview:</strong>{' '}
              {liveMetrics.totalInterviewAttempts > 0
                ? `${liveMetrics.totalInterviewAttempts} Attempt(s) • Avg ${liveMetrics.avgInterviewOverall}%`
                : 'Ready to practice Written or Voice'}
            </span>
          </div>

          <div className="st-sync-item">
            <ShieldCheck size={15} />
            <span>
              <strong>Profile Calibration:</strong> {liveMetrics.userSkillsCount} Skills • {liveMetrics.verifiedProofs} Verified Proofs
            </span>
          </div>
        </div>

        <div className="skilltree-main-grid">
          <section className="st-card st-radar-card">
            <div className="st-card-top-row">
              <div>
                <span className="st-kicker">COMPETENCY RADAR</span>
                <h2 className="st-card-title">{fieldLabel} Skills (Radar Chart)</h2>
                <p className="st-card-hint">
                  Click any skill node on the chart to inspect gap diagnostics and recommended actions.
                </p>
              </div>

              <div className="st-radar-controls">
                <button
                  type="button"
                  className={`st-toggle-target-btn ${showTargetOverlay ? 'active' : ''}`}
                  onClick={() => setShowTargetOverlay(!showTargetOverlay)}
                >
                  <SlidersHorizontal size={13} />
                  <span>{showTargetOverlay ? 'Hide Role Target' : 'Compare Role Target'}</span>
                </button>

                {(Object.keys(simulatedBoosts).length > 0 ||
                  Object.keys(manualNodeOverrides).length > 0) && (
                  <button
                    type="button"
                    className="st-reset-btn"
                    onClick={handleResetSimulation}
                    title="Reset simulated progress"
                  >
                    <RotateCcw size={13} />
                  </button>
                )}
              </div>
            </div>

            <div className="st-radar-stage">
              <svg
                viewBox={`0 0 ${size} ${size}`}
                className="st-radar-svg"
                role="img"
                aria-label="Skill Radar Chart"
              >
                <defs>
                  <linearGradient id="radarPurpleFill" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#6847F5" stopOpacity="0.34" />
                    <stop offset="100%" stopColor="#8B6CFF" stopOpacity="0.18" />
                  </linearGradient>
                </defs>

                {levels.map((lvl) => {
                  const ringPts = computedAxes
                    .map((_, idx) => {
                      const p = getPoint(idx, lvl, computedAxes.length);
                      return `${p.x},${p.y}`;
                    })
                    .join(' ');
                  return (
                    <polygon
                      key={lvl}
                      points={ringPts}
                      className="st-radar-grid-ring"
                    />
                  );
                })}

                {computedAxes.map((axis, idx) => {
                  const outerPt = getPoint(idx, 100, computedAxes.length);
                  return (
                    <line
                      key={axis.id}
                      x1={center}
                      y1={center}
                      x2={outerPt.x}
                      y2={outerPt.y}
                      className="st-radar-axis-line"
                    />
                  );
                })}

                {showTargetOverlay && (
                  <polygon
                    points={targetPolygonPoints}
                    className="st-radar-target-poly"
                  />
                )}

                <polygon
                  points={currentPolygonPoints}
                  className="st-radar-current-poly"
                />

                {computedAxes.map((axis, idx) => {
                  const pt = getPoint(idx, axis.score, computedAxes.length);
                  const lbl = getLabelCoords(idx, computedAxes.length);
                  const isSelected = axis.id === selectedAxis.id;

                  return (
                    <g
                      key={axis.id}
                      className="st-radar-node-group"
                      onClick={() => setSelectedAxisId(axis.id)}
                    >
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={isSelected ? 7.5 : 5.5}
                        className={`st-radar-dot ${isSelected ? 'selected' : ''}`}
                      />

                      <text
                        x={lbl.x}
                        y={lbl.y - 6}
                        textAnchor="middle"
                        className={`st-radar-label ${isSelected ? 'selected' : ''}`}
                      >
                        {axis.label}
                      </text>
                      <text
                        x={lbl.x}
                        y={lbl.y + 11}
                        textAnchor="middle"
                        className="st-radar-score-text"
                      >
                        {axis.score}
                      </text>
                    </g>
                  );
                })}
              </svg>

              <div className="st-radar-legend">
                <span className="legend-item">
                  <i className="dot-current"></i> Current Proficiency
                </span>
                {showTargetOverlay && (
                  <span className="legend-item">
                    <i className="dot-target"></i> Role Benchmark
                  </span>
                )}
              </div>
            </div>

            <div className="st-axis-inspector">
              <div className="st-inspector-top">
                <div>
                  <span className="st-inspector-tag">SELECTED COMPETENCY</span>
                  <h3>{selectedAxis.label}</h3>
                </div>
                <div className="st-inspector-scores">
                  <span className="curr-pill">Current: {selectedAxis.score}%</span>
                  <span className="targ-pill">Target: {selectedAxis.target}%</span>
                </div>
              </div>

              <p className="st-inspector-tip">
                <Lightbulb size={14} style={{ verticalAlign: 'middle', marginRight: 5, color: '#6847F5' }} />
                {selectedAxis.tip}
              </p>

              <div className="st-inspector-actions">
                <button
                  type="button"
                  className="st-sim-boost-btn"
                  onClick={() => handlePracticeBoost(selectedAxis.id)}
                >
                  <Zap size={14} />
                  <span>Simulate +5% Gain</span>
                </button>

                {onNavigate && (
                  <>
                    <button
                      type="button"
                      className="st-link-test-btn"
                      onClick={() => onNavigate('assessments')}
                    >
                      <span>Skill Testing</span>
                      <ArrowRight size={14} />
                    </button>

                    <button
                      type="button"
                      className="st-link-test-btn"
                      onClick={() => onNavigate('interviews')}
                    >
                      <span>Interview Simulator</span>
                      <ArrowRight size={14} />
                    </button>
                  </>
                )}
              </div>
            </div>
          </section>

          <aside className="st-right-column">
            <div className="st-card st-achievements-card">
              <div className="st-card-top-row">
                <div>
                  <span className="st-kicker">REWARDS & MILESTONES</span>
                  <h2 className="st-card-title">Achievements</h2>
                </div>
                <span className="st-xp-total">{totalXP} XP</span>
              </div>

              <div className="st-badges-list">
                {badgesList.map((badge) => {
                  const IconComp = badge.icon;
                  const isActive = badge.id === selectedBadgeId;
                  return (
                    <div
                      key={badge.id}
                      className={`st-badge-row ${isActive ? 'active' : ''} ${
                        !badge.unlocked ? 'is-locked' : ''
                      }`}
                      onClick={() => setSelectedBadgeId(badge.id)}
                    >
                      <div className={`st-badge-icon tone-${badge.tone}`}>
                        <IconComp size={20} />
                      </div>
                      <div className="st-badge-info">
                        <strong>{badge.title}</strong>
                        <span>{badge.subtitle}</span>
                      </div>
                      <span className="st-badge-xp">
                        {badge.unlocked ? badge.xp : 'Locked'}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="st-badge-detail-strip">
                {selectedBadge.unlocked ? (
                  <CheckCircle2 size={15} />
                ) : (
                  <Lock size={15} />
                )}
                <span>
                  <strong>{selectedBadge.title}:</strong> {selectedBadge.statusText}
                </span>
              </div>
            </div>

            <div className="st-card st-gap-card">
              <div className="st-card-top-row">
                <div className="st-gap-heading">
                  <AlertTriangle size={16} />
                  <h2 className="st-card-title">Skill Gap Analysis</h2>
                </div>
                <span className="st-gap-count">{prioritizedGaps.length} Focus Areas</span>
              </div>

              <div className="st-gaps-list">
                {prioritizedGaps.slice(0, 3).map((item) => (
                  <div
                    key={item.id}
                    className="st-gap-item"
                    onClick={() => setSelectedAxisId(item.id)}
                  >
                    <div className="st-gap-item-top">
                      <strong>{item.label}</strong>
                      <span className="st-gap-delta">-{item.gap}% to target</span>
                    </div>
                    <div className="st-gap-progress-track">
                      <div
                        className="st-gap-progress-fill"
                        style={{ width: `${item.score}%` }}
                      ></div>
                      <div
                        className="st-gap-target-marker"
                        style={{ left: `${item.target}%` }}
                        title={`Target: ${item.target}%`}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </div>

        <section className="st-card st-tree-section">
          <div className="st-card-top-row">
            <div>
              <div className="st-tree-title-row">
                <Layers size={18} />
                <h2 className="st-card-title">Interactive Skill Progression Tree</h2>
              </div>
              <p className="st-card-hint">
                Synced with your {fieldLabel} exams and interviews — click any milestone node to unlock or complete it live.
              </p>
            </div>

            <div className="st-tree-nav-btns">
              {onNavigate && (
                <>
                  <button
                    type="button"
                    className="st-nav-outline-btn"
                    onClick={() => onNavigate('assessments')}
                  >
                    <Brain size={15} />
                    <span>Skill Testing</span>
                  </button>
                  <button
                    type="button"
                    className="st-nav-outline-btn"
                    onClick={() => onNavigate('interviews')}
                  >
                    <Compass size={15} />
                    <span>Interview Simulator</span>
                  </button>
                  <button
                    type="button"
                    className="st-nav-outline-btn"
                    onClick={() => onNavigate('dashboard')}
                  >
                    <span>Back to Dashboard</span>
                    <ArrowRight size={15} />
                  </button>
                </>
              )}
            </div>
          </div>

          <div className="st-tree-nodes-grid">
            {treeNodes.map((node) => {
              const isCompleted = node.status === 'completed';
              const isInProgress = node.status === 'in-progress';
              return (
                <div
                  key={node.id}
                  className={`st-tree-node-card status-${node.status}`}
                  onClick={() => handleToggleNodeStatus(node)}
                >
                  <div className="st-node-top">
                    <span className="st-node-tier">{node.tier}</span>
                    <span className="st-node-xp">+{node.boost}% Radar</span>
                  </div>

                  <h3 className="st-node-title">{node.title}</h3>

                  <div className="st-node-footer">
                    <span className="st-node-status-pill">
                      {isCompleted ? (
                        <>
                          <CheckCircle2 size={13} /> Completed
                        </>
                      ) : isInProgress ? (
                        <>
                          <Zap size={13} /> In Progress (Click to Complete)
                        </>
                      ) : (
                        <>
                          <Lock size={13} /> Locked (Click to Unlock)
                        </>
                      )}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}

export default SkillTree;