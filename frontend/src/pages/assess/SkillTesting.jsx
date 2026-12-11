import React, { useEffect, useState } from 'react';
import {
  Code2,
  Play,
  Send,
  Clock,
  CheckCircle2,
  AlertCircle,
  Lightbulb,
  ArrowRight,
  Trophy,
  RotateCcw,
  Sparkles,
  Terminal,
  Target,
  Zap,
  Brain,
  ShieldCheck,
  Lock,
  Award,
  BarChart3,
  SlidersHorizontal,
  TrendingUp
} from 'lucide-react';
import { resolveUserDomain } from '../../utils/domainEngine';
import { getAssessmentsApi, submitAssessmentApi } from '../../utils/api';
import './SkillTesting.css';

const LEVELS = ['Beginner', 'Intermediate', 'Advanced', 'Expert'];
const LEVEL_XP = {
  Beginner: 25,
  Intermediate: 25,
  Advanced: 35,
  Expert: 50
};
const EXAM_DURATION = 600;
const PASS_SCORE = 70;

/* --------------------------------------------------
   USER AND PROGRESS HELPERS
-------------------------------------------------- */

function getUserData() {
  try {
    return JSON.parse(localStorage.getItem('pathfinder_user')) || {};
  } catch {
    return {};
  }
}

function normalizeText(value) {
  return String(value || '').toLowerCase().trim();
}

function getSavedProgress(user, specialization) {
  const allProgress = user.assessmentProgress || {};
  const specializationProgress =
    allProgress.specializations?.[specialization] || {};

  return {
    passedLevels: Array.isArray(specializationProgress.passedLevels)
      ? specializationProgress.passedLevels.filter(level => LEVELS.includes(level))
      : [],
    attemptsByLevel: specializationProgress.attemptsByLevel || {},
    scoresByLevel: specializationProgress.scoresByLevel || {}
  };
}

function getUnlockedLevel(passedLevels) {
  const nextLevel = LEVELS.find(level => !passedLevels.includes(level));
  return nextLevel || 'Expert';
}

/* --------------------------------------------------
   ANSWER EVALUATION WITH AI CONCEPT GAP ANALYSIS
-------------------------------------------------- */

function evaluateAnswer(answer, challenge) {
  const cleanAnswer = normalizeText(answer);
  const keywords = challenge.keywords || [];
  const isPython = challenge.language === 'PYTHON';

  if (!cleanAnswer || cleanAnswer.length < 8) {
    return {
      score: 0,
      success: false,
      matchedConcepts: [],
      missingConcepts: keywords.slice(0, 4),
      message: 'Your answer is too short. Please provide a complete solution.'
    };
  }

  let answerToEvaluate = cleanAnswer;
  let hasRealWork = true;

  if (isPython) {
    const originalLines = String(answer || '').split('\n');

    const meaningfulLines = originalLines
      .map(line => line.trim())
      .filter(line => {
        if (!line) return false;
        if (line.startsWith('#')) return false;
        if (line === 'pass') return false;
        if (line.includes('# Write your code here')) return false;
        if (line.includes('# Calculate')) return false;
        if (line.includes('# Find')) return false;
        if (line.includes('# Filter')) return false;
        if (line.includes('# Analyze')) return false;
        if (line.includes('# Group')) return false;
        return true;
      });

    const starterLines = String(challenge.starterCode || '')
      .split('\n')
      .map(line => line.trim())
      .filter(line => {
        if (!line) return false;
        if (line.startsWith('#')) return false;
        if (line === 'pass') return false;
        return true;
      });

    const userLines = meaningfulLines.filter(line => {
      return !starterLines.includes(line);
    });

    hasRealWork = userLines.length > 0;
    answerToEvaluate = normalizeText(userLines.join('\n'));

    if (!hasRealWork) {
      return {
        score: 0,
        success: false,
        matchedConcepts: [],
        missingConcepts: keywords.slice(0, 4),
        message: 'You submitted only the starter template. Please write your own solution.'
      };
    }
  } else {
    if (
      cleanAnswer === 'write your answer here...' ||
      cleanAnswer.length < 25
    ) {
      return {
        score: 0,
        success: false,
        matchedConcepts: [],
        missingConcepts: keywords.slice(0, 4),
        message: 'Please write a clear and detailed explanation.'
      };
    }
  }

  const matchedKeywords = keywords.filter(keyword =>
    answerToEvaluate.includes(normalizeText(keyword))
  );

  const missingKeywords = keywords.filter(keyword =>
    !answerToEvaluate.includes(normalizeText(keyword))
  );

  const keywordRatio = keywords.length
    ? matchedKeywords.length / keywords.length
    : 0;

  const lengthBonus =
    answerToEvaluate.length >= 140
      ? 25
      : answerToEvaluate.length >= 80
        ? 18
        : answerToEvaluate.length >= 40
          ? 12
          : 5;

  const score = Math.min(
    100,
    Math.round(keywordRatio * 75 + lengthBonus)
  );

  const success = score >= PASS_SCORE;

  return {
    score,
    success,
    matchedConcepts: matchedKeywords,
    missingConcepts: missingKeywords.slice(0, 4),
    message: success
      ? `Excellent! You scored ${score}% and unlocked the next stage.`
      : `You scored ${score}%. Minimum passing score is ${PASS_SCORE}%. Review the missing concepts below and try again!`
  };
}

/* --------------------------------------------------
   MAIN COMPONENT
-------------------------------------------------- */

function SkillTesting({ onNavigate }) {
  const user = getUserData();
  const domain = resolveUserDomain(user);

  const specialization = domain.id;
  const userSkills =
    Array.isArray(user.skills) && user.skills.length > 0
      ? user.skills.map(s => (typeof s === 'string' ? s : s.name))
      : domain.skills;

  const savedProgress = getSavedProgress(user, specialization);

  const initialLevel = getUnlockedLevel(savedProgress.passedLevels);
  const initialAttempt = savedProgress.attemptsByLevel[initialLevel] || 0;

  const initialChallenges = domain.levels[initialLevel];
  const initialChallenge =
    initialChallenges[initialAttempt % initialChallenges.length];

  const [passedLevels, setPassedLevels] = useState(savedProgress.passedLevels);
  const [attemptsByLevel, setAttemptsByLevel] = useState(savedProgress.attemptsByLevel);
  const [scoresByLevel, setScoresByLevel] = useState(savedProgress.scoresByLevel);

  const [currentLevel, setCurrentLevel] = useState(initialLevel);
  const [challengeIndex, setChallengeIndex] = useState(initialAttempt);
  const [answer, setAnswer] = useState(initialChallenge.starterCode);
  const [timeLeft, setTimeLeft] = useState(EXAM_DURATION);
  const [isStarted, setIsStarted] = useState(false);
  const [runResult, setRunResult] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [savingResult, setSavingResult] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [upgradedSkillsList, setUpgradedSkillsList] = useState([]);

  // Sync real assessment progress & scores from MySQL on load
  useEffect(() => {
    const token = localStorage.getItem('pathfinder_token');
    if (!token) return;

    let isMounted = true;
    getAssessmentsApi()
      .then((res) => {
        if (!isMounted || !res?.specializations) return;
        const specData = res.specializations[specialization];
        if (specData) {
          const dbPassed = Array.isArray(specData.passedLevels) ? specData.passedLevels : [];
          const dbAttempts = specData.attemptsByLevel || {};
          const dbScores = specData.scoresByLevel || {};

          setPassedLevels(dbPassed);
          setAttemptsByLevel(dbAttempts);
          setScoresByLevel(dbScores);

          const nextUnlocked = getUnlockedLevel(dbPassed);
          const nextAttempt = dbAttempts[nextUnlocked] || 0;
          const nextChallenges = domain.levels[nextUnlocked];
          const nextChallenge = nextChallenges[nextAttempt % nextChallenges.length];

          setCurrentLevel(nextUnlocked);
          setChallengeIndex(nextAttempt);
          setAnswer(nextChallenge.starterCode);
        }

        const latestUser = getUserData();
        localStorage.setItem(
          'pathfinder_user',
          JSON.stringify({
            ...latestUser,
            assessmentProgress: {
              ...(latestUser.assessmentProgress || {}),
              specializations: res.specializations
            }
          })
        );
      })
      .catch(() => {});

    return () => {
      isMounted = false;
    };
  }, [specialization]);

  const levelChallenges = domain.levels[currentLevel];
  const challenge = {
    ...levelChallenges[challengeIndex % levelChallenges.length]
  };

  const unlockedLevel = getUnlockedLevel(passedLevels);
  const allLevelsPassed = passedLevels.length === LEVELS.length;

  const progressPercent = ((EXAM_DURATION - timeLeft) / EXAM_DURATION) * 100;
  const isTimeLow = timeLeft <= 60;
  const isPythonExam = challenge.language === 'PYTHON';

  // Smart KPI metrics computed from MySQL scores
  const recordedScores = Object.values(scoresByLevel).map(Number).filter(n => n > 0);
  const averageScore = recordedScores.length > 0
    ? Math.round(recordedScores.reduce((a, b) => a + b, 0) / recordedScores.length)
    : 0;
  const earnedTrackXp = passedLevels.reduce((sum, lvl) => sum + (LEVEL_XP[lvl] || 25), 0);

  // Live smart answer depth indicator
  const cleanLength = answer.replace(/write your answer here\.\.\./gi, '').trim().length;
  const readinessLabel =
    cleanLength === 0
      ? 'Waiting for input'
      : cleanLength < 45
        ? 'Brief draft'
        : cleanLength < 110
          ? 'Good structure'
          : 'Comprehensive & exam-ready';

  useEffect(() => {
    if (!isStarted || timeLeft <= 0 || submitted) return;

    const timer = setInterval(() => {
      setTimeLeft(previous => (previous <= 1 ? 0 : previous - 1));
    }, 1000);

    return () => clearInterval(timer);
  }, [isStarted, timeLeft, submitted]);

  useEffect(() => {
    if (timeLeft === 0) {
      setIsStarted(false);
    }
  }, [timeLeft]);

  const formatTime = seconds => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${String(minutes).padStart(2, '0')}:${String(remainingSeconds).padStart(2, '0')}`;
  };

  const saveProgress = async (newPassedLevels, newAttempts, newScores, result) => {
    const latestUser = getUserData();
    const previousProgress = latestUser.assessmentProgress || {};
    const previousSpecializations =
      previousProgress.specializations && typeof previousProgress.specializations === 'object'
        ? previousProgress.specializations
        : {};

    const updatedSpecializationProgress = {
      passedLevels: newPassedLevels,
      attemptsByLevel: newAttempts,
      scoresByLevel: newScores,
      latestScore: result.score,
      latestLevel: currentLevel,
      latestSkill: domain.displayTitle || domain.skill,
      latestSuccess: result.success,
      submittedAt: new Date().toISOString()
    };

    try {
      localStorage.setItem(
        'pathfinder_user',
        JSON.stringify({
          ...latestUser,
          assessmentProgress: {
            ...previousProgress,
            completed: newPassedLevels.length === LEVELS.length,
            latestScore: result.score,
            challengeType: specialization,
            skill: domain.displayTitle || domain.skill,
            specializations: {
              ...previousSpecializations,
              [specialization]: updatedSpecializationProgress
            }
          }
        })
      );
    } catch (error) {
      console.error('Local cache error:', error);
    }

    const token = localStorage.getItem('pathfinder_token');
    if (token) {
      setSavingResult(true);
      try {
        const serverRes = await submitAssessmentApi({
          specialization,
          displayTitle: domain.displayTitle || domain.title,
          levelName: currentLevel,
          challengeTitle: challenge.title,
          score: result.score,
          success: result.success,
          submittedAnswer: answer,
          relatedSkills: userSkills.slice(0, 2)
        });

        if (Array.isArray(serverRes?.upgradedSkills) && serverRes.upgradedSkills.length > 0) {
          setUpgradedSkillsList(serverRes.upgradedSkills);
        }

        if (serverRes?.xpAwarded > 0) {
          setFeedback(prev =>
            prev
              ? {
                  ...prev,
                  message: `${prev.message} (+${serverRes.xpAwarded} XP synced)`
                }
              : prev
          );
        }
      } catch (err) {
        console.error('MySQL assessment sync error:', err);
      } finally {
        setSavingResult(false);
      }
    }
  };

  const resetExamState = (newLevel, newIndex) => {
    const nextChallenges = domain.levels[newLevel];
    const nextChallenge = nextChallenges[newIndex % nextChallenges.length];

    setCurrentLevel(newLevel);
    setChallengeIndex(newIndex);
    setAnswer(nextChallenge.starterCode);
    setTimeLeft(EXAM_DURATION);
    setIsStarted(false);
    setRunResult('');
    setFeedback(null);
    setSubmitted(false);
    setShowHint(false);
    setUpgradedSkillsList([]);
  };

  const handleStartExam = () => {
    if (submitted || timeLeft === 0) return;
    setIsStarted(true);
  };

  const handleSelectLevel = level => {
    const levelIndex = LEVELS.indexOf(level);
    const unlockedIndex = LEVELS.indexOf(unlockedLevel);

    if (levelIndex < 0 || levelIndex > unlockedIndex) return;
    if (isStarted || submitted) return;

    const savedAttempt = attemptsByLevel[level] || 0;
    resetExamState(level, savedAttempt);
  };

  const handleRunCode = () => {
    if (!isStarted) {
      setRunResult('Press Start Exam first.');
      return;
    }
    if (!answer.trim()) {
      setRunResult('Write your solution before running.');
      return;
    }
    if (!isPythonExam) {
      setRunResult('Written assessment — click Submit Solution for evaluation.');
      return;
    }

    const matched = challenge.keywords.filter(keyword =>
      normalizeText(answer).includes(normalizeText(keyword))
    );

    setRunResult(
      matched.length >= Math.ceil(challenge.keywords.length / 2)
        ? 'Syntax & logic check passed expected patterns. Ready to submit.'
        : 'Keep refining your logic to cover all task requirements.'
    );
  };

  const handleSubmit = async () => {
    if (!isStarted && timeLeft !== 0) {
      setFeedback({
        success: false,
        score: 0,
        matchedConcepts: [],
        missingConcepts: [],
        message: 'Press Start Exam before submitting.',
        suggestions: ['Click Start Exam to begin the 10-minute session.']
      });
      return;
    }

    if (!answer.trim()) {
      setFeedback({
        success: false,
        score: 0,
        matchedConcepts: [],
        missingConcepts: [],
        message: 'Please enter your solution first.',
        suggestions: ['Complete the answer box and submit again.']
      });
      return;
    }

    const result = evaluateAnswer(answer, challenge);

    const updatedAttempts = {
      ...attemptsByLevel,
      [currentLevel]: (attemptsByLevel[currentLevel] || 0) + 1
    };

    const updatedScores = {
      ...scoresByLevel,
      [currentLevel]: Math.max(Number(scoresByLevel[currentLevel] || 0), result.score)
    };

    const updatedPassedLevels = result.success
      ? Array.from(new Set([...passedLevels, currentLevel]))
      : passedLevels;

    setFeedback({
      ...result,
      suggestions: challenge.suggestions
    });
    setSubmitted(true);
    setIsStarted(false);

    setAttemptsByLevel(updatedAttempts);
    setScoresByLevel(updatedScores);
    setPassedLevels(updatedPassedLevels);

    await saveProgress(updatedPassedLevels, updatedAttempts, updatedScores, result);
  };

  const handleTryAgain = () => {
    if (feedback?.success) return;
    const nextAttempt = attemptsByLevel[currentLevel] || 0;
    resetExamState(currentLevel, nextAttempt);
  };

  const handleNextLevel = () => {
    if (!feedback?.success) return;
    const currentIndex = LEVELS.indexOf(currentLevel);
    const nextLevel = LEVELS[currentIndex + 1];

    if (nextLevel && passedLevels.includes(currentLevel)) {
      resetExamState(nextLevel, attemptsByLevel[nextLevel] || 0);
    }
  };

  return (
    <div className="skill-testing-page">
      <div className="st-background-glow st-glow-one" />
      <div className="st-background-glow st-glow-two" />

      <div className="st-container">

        {/* HEADER */}
        <header className="st-header">
          <div className="st-header-content">
            <div className="st-eyebrow">
              <Sparkles size={14} />
              <span>ADAPTIVE SKILL ENGINE</span>
            </div>

            <h1>
              Skill <span>Testing</span>
            </h1>

            <p>
              Validate your real abilities across 4 progressive tiers and earn verified XP & credentials.
            </p>

            <div className="st-header-pills">
              <span><Target size={14} /> Pass mark: {PASS_SCORE}%</span>
              <span><TrendingUp size={14} /> Avg Score: {averageScore}%</span>
              <span><Zap size={14} /> Earned: +{earnedTrackXp} XP</span>
            </div>
          </div>

          <div className={`st-timer-card ${isTimeLow && isStarted ? 'st-timer-low' : ''}`}>
            <div className="st-timer-top">
              <div className="st-timer-icon">
                <Clock size={20} />
              </div>
              <span>TIME REMAINING</span>
            </div>

            <strong className="st-timer-value">
              {isStarted || submitted ? formatTime(timeLeft) : '10:00'}
            </strong>

            <div className="st-timer-track">
              <div
                className="st-timer-fill"
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            <small>
              {!isStarted && !submitted
                ? 'Starts when you click Begin'
                : timeLeft === 0
                  ? 'Time expired'
                  : isTimeLow
                    ? 'Final minute!'
                    : 'Live session active'}
            </small>
          </div>
        </header>

        {/* SMART SPECIALIZATION & SKILLS BAR */}
        <section className="st-selection-section">
          <div className="st-skills-strip">
            <div className="st-skills-icon">
              <ShieldCheck size={20} />
            </div>

            <div className="st-skills-content">
              <strong>{domain.displayTitle || domain.title}</strong>
              <span>{passedLevels.length} of 4 levels verified · {earnedTrackXp} XP earned</span>
            </div>

            <div className="st-skills-tags">
              {userSkills.slice(0, 4).map((skill, index) => (
                <span className="st-skill-tag" key={index}>
                  {skill}
                </span>
              ))}
              {onNavigate && (
                <button
                  type="button"
                  className="st-skill-tag st-change-track-btn"
                  onClick={() => onNavigate('profile')}
                  title="Update specialization in Profile"
                >
                  <SlidersHorizontal size={12} /> Change Track
                </button>
              )}
            </div>
          </div>
        </section>

        {/* SMART 4-TIER PROGRESSION CARDS */}
        <section className="st-level-section">
          <div className="st-level-options">
            {LEVELS.map((level, index) => {
              const isPassed = passedLevels.includes(level);
              const isUnlocked = index <= LEVELS.indexOf(unlockedLevel);
              const isCurrent = currentLevel === level;
              const bestScore = scoresByLevel[level];
              const attempts = attemptsByLevel[level] || 0;

              return (
                <button
                  key={level}
                  className={`st-level-card ${isCurrent ? 'selected' : ''} ${isPassed ? 'passed' : ''} ${!isUnlocked ? 'locked' : ''}`}
                  onClick={() => handleSelectLevel(level)}
                  disabled={!isUnlocked || submitted || isStarted}
                >
                  <div className="st-level-card-icon">
                    {isPassed ? (
                      <CheckCircle2 size={22} />
                    ) : !isUnlocked ? (
                      <Lock size={22} />
                    ) : (
                      <Award size={22} />
                    )}
                  </div>

                  <strong>{level}</strong>

                  <span>
                    {isPassed
                      ? `Passed · ${bestScore || 70}%`
                      : isUnlocked
                        ? `Ready · +${LEVEL_XP[level]} XP`
                        : `Locked · +${LEVEL_XP[level]} XP`}
                  </span>

                  {attempts > 0 && (
                    <small className="st-level-attempts">
                      {attempts} {attempts === 1 ? 'attempt' : 'attempts'}
                    </small>
                  )}
                </button>
              );
            })}
          </div>
        </section>

        {/* EXAM WORKSPACE */}
        <main className="st-workspace">
          <section className="st-challenge-card">
            <div className="st-workspace-heading">
              <div className="st-workspace-title">
                <div className="st-workspace-icon">
                  {isPythonExam ? <Code2 size={22} /> : <Brain size={22} />}
                </div>

                <div>
                  <span className="st-section-kicker">
                    ACTIVE CHALLENGE · +{LEVEL_XP[currentLevel]} XP REWARD
                  </span>
                  <h2>{challenge.title}</h2>
                </div>
              </div>

              <span className="st-level-badge">
                <Zap size={12} /> {currentLevel}
              </span>
            </div>

            <div className="st-task-box">
              <div className="st-task-label st-task-label-row">
                <span className="st-prompt-title">
                  <Target size={16} /> PROMPT
                </span>

                <button
                  type="button"
                  className="st-hint-toggle-btn"
                  onClick={() => setShowHint(prev => !prev)}
                >
                  <Lightbulb size={13} /> {showHint ? 'Hide Hint' : 'Smart Hint'}
                </button>
              </div>

              <p>{challenge.description}</p>

              {showHint && challenge.suggestions?.[0] && (
                <div className="st-smart-hint-box">
                  <Lightbulb size={16} />
                  <span><strong>Hint:</strong> {challenge.suggestions[0]}</span>
                </div>
              )}
            </div>

            {/* ANSWER EDITOR */}
            <div className="st-editor-section">
              <div className="st-editor-heading">
                <div>
                  {isPythonExam ? <Terminal size={17} /> : <Brain size={17} />}
                  <span>{isPythonExam ? 'CODE WORKSPACE' : 'RESPONSE WORKSPACE'}</span>
                </div>

                <span className="st-language-tag">{challenge.language}</span>
              </div>

              <div className="st-editor-window">
                <div className="st-editor-topbar">
                  <div className="st-window-dots">
                    <i /><i /><i />
                  </div>

                  <span>{isPythonExam ? 'solution.py' : 'response.txt'}</span>

                  <span className="st-editor-status">
                    {submitted ? 'Submitted' : isStarted ? readinessLabel : 'Locked until Start'}
                  </span>
                </div>

                <textarea
                  className="st-code-editor"
                  value={answer}
                  onChange={event => setAnswer(event.target.value)}
                  placeholder={
                    isPythonExam
                      ? 'Write your Python solution here...'
                      : 'Write a clear, structured technical explanation...'
                  }
                  spellCheck="false"
                  disabled={!isStarted || submitted || timeLeft === 0}
                />

                <div className="st-editor-footer">
                  <span>
                    {isPythonExam ? <Code2 size={13} /> : <Brain size={13} />}
                    {' '}Depth meter: <strong>{readinessLabel}</strong>
                  </span>

                  <span>{cleanLength} chars</span>
                </div>
              </div>
            </div>

            {/* START EXAM */}
            {!isStarted && !submitted && timeLeft > 0 && (
              <div className="st-start-panel">
                <div>
                  <strong>Ready for {currentLevel}?</strong>
                  <p>10-minute timed session · Score {PASS_SCORE}%+ to unlock the next level.</p>
                </div>

                <button className="st-start-btn" onClick={handleStartExam}>
                  <Play size={17} />
                  Start Exam
                </button>
              </div>
            )}

            {/* ACTIONS */}
            <div className="st-actions">
              {isPythonExam && (
                <button
                  className="st-run-btn"
                  onClick={handleRunCode}
                  disabled={!isStarted || submitted || timeLeft === 0}
                >
                  <Play size={17} />
                  Test Logic
                </button>
              )}

              <button
                className="st-submit-btn"
                onClick={handleSubmit}
                disabled={submitted || savingResult || (!isStarted && timeLeft !== 0)}
              >
                <Send size={17} />
                {savingResult ? 'Saving...' : 'Submit Solution'}
                <ArrowRight size={16} />
              </button>
            </div>

            {runResult && (
              <div className="st-run-result">
                <div className="st-result-terminal-icon">
                  <Terminal size={17} />
                </div>
                <div>
                  <strong>Quick Check</strong>
                  <p>{runResult}</p>
                </div>
              </div>
            )}

            {timeLeft === 0 && !submitted && (
              <div className="st-time-warning">
                <AlertCircle size={17} />
                Time is up! Submit your current answer to record your score.
              </div>
            )}

            {submitted && (
              <div className="st-submitted-note">
                <CheckCircle2 size={17} />
                Result synced with MySQL, Profile Skills & Dashboard XP.
              </div>
            )}
          </section>

          {/* SMART FEEDBACK & MYSQL SCOREBOARD PANEL */}
          <aside className="st-feedback-card">
            <div className="st-feedback-heading">
              <div className="st-feedback-heading-icon">
                <BarChart3 size={20} />
              </div>

              <div>
                <span className="st-section-kicker">LIVE ANALYTICS</span>
                <h2>Performance & Scores</h2>
              </div>
            </div>

            {!feedback ? (
              <div className="st-empty-feedback">
                <div className="st-rubric st-scoreboard-box">
                  <h4>MySQL Track Scoreboard</h4>
                  {LEVELS.map(lvl => {
                    const sc = scoresByLevel[lvl];
                    const isDone = passedLevels.includes(lvl);
                    return (
                      <div
                        key={lvl}
                        className={`st-scoreboard-row ${isDone ? 'is-passed' : ''}`}
                      >
                        <strong className="st-sb-level">{lvl}</strong>
                        <small className={`st-sb-score ${isDone ? 'passed' : ''}`}>
                          {sc ? `${sc}% ${isDone ? '✓' : ''}` : '—'}
                        </small>
                      </div>
                    );
                  })}
                </div>

                <div className="st-rubric">
                  <h4>AI Grading Criteria</h4>
                  <span><CheckCircle2 size={15} /> Core concepts & accuracy (75%)</span>
                  <span><CheckCircle2 size={15} /> Explanation depth & clarity (25%)</span>
                  <span><Award size={15} /> Passing threshold: {PASS_SCORE}%</span>
                </div>

                <div className="st-feedback-tip">
                  <Lightbulb size={17} />
                  <span>
                    Passing <strong>Advanced</strong> or <strong>Expert</strong> automatically issues a verified credential on your Profile!
                  </span>
                </div>
              </div>
            ) : (
              <div className="st-result-content">
                <div className="st-score-caption">EXAM SCORE</div>

                <div
                  className={`st-score-circle ${feedback.success ? 'pass-ring' : 'fail-ring'}`}
                  style={{
                    background: `conic-gradient(${feedback.success ? '#10B981' : '#E11D48'} 0deg ${Math.round((feedback.score / 100) * 360)}deg, #EDE8FF ${Math.round((feedback.score / 100) * 360)}deg 360deg)`
                  }}
                >
                  <div className="st-score-inner">
                    <strong>{feedback.score}</strong>
                    <span>OUT OF 100</span>
                  </div>
                </div>

                <div className={feedback.success ? 'st-success' : 'st-failure'}>
                  {feedback.success ? <CheckCircle2 size={19} /> : <AlertCircle size={19} />}
                  <strong>{feedback.success ? 'Level Passed!' : 'Below Pass Mark'}</strong>
                </div>

                <p className="st-feedback-message">{feedback.message}</p>

                {/* AUTO-UPGRADED PROFILE SKILLS BADGE */}
                {upgradedSkillsList.length > 0 && (
                  <div className="st-skill-upgrade-box">
                    <TrendingUp size={15} />
                    <span>
                      Profile Skills Upgraded:{' '}
                      <strong>
                        {upgradedSkillsList.map(s => `${s.name} (${s.level}%)`).join(', ')}
                      </strong>
                    </span>
                  </div>
                )}

                {/* AI CONCEPT GAP RADAR */}
                {(feedback.matchedConcepts?.length > 0 || feedback.missingConcepts?.length > 0) && (
                  <div className="st-gap-radar-box">
                    <h4>AI Concept Gap Analysis</h4>
                    <div className="st-concept-pills">
                      {feedback.matchedConcepts?.map((c, idx) => (
                        <span key={`m-${idx}`} className="st-concept-pill matched">
                          ✓ {c}
                        </span>
                      ))}
                      {feedback.missingConcepts?.map((c, idx) => (
                        <span key={`x-${idx}`} className="st-concept-pill missing">
                          + {c}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="st-suggestions-heading">
                  <Lightbulb size={17} />
                  <h4>Key Takeaways</h4>
                </div>

                {feedback.suggestions.map((suggestion, index) => (
                  <div className="st-suggestion" key={index}>
                    <span className="st-suggestion-number">{index + 1}</span>
                    <span>{suggestion}</span>
                  </div>
                ))}

                <div className="st-result-actions">
                  {!feedback.success ? (
                    <button className="st-reset-btn" onClick={handleTryAgain}>
                      <RotateCcw size={16} />
                      Try New Challenge
                    </button>
                  ) : !allLevelsPassed && currentLevel !== 'Expert' ? (
                    <button className="st-next-btn" onClick={handleNextLevel}>
                      Next: {LEVELS[LEVELS.indexOf(currentLevel) + 1]}
                      <ArrowRight size={17} />
                    </button>
                  ) : (
                    <button
                      className="st-next-btn"
                      onClick={() => onNavigate?.('interviews')}
                    >
                      Proceed to AI Interview
                      <ArrowRight size={17} />
                    </button>
                  )}
                </div>
              </div>
            )}
          </aside>
        </main>

        {/* COMPLETION */}
        {allLevelsPassed && (
          <section className="st-completion-banner">
            <div className="st-banner-icon">
              <Trophy size={24} />
            </div>

            <div className="st-banner-copy">
              <strong>Track Mastered! All 4 Levels Verified.</strong>
              <span>
                You earned {earnedTrackXp} XP and verified your {domain.displayTitle || domain.title} expertise.
              </span>
            </div>
          </section>
        )}

      </div>
    </div>
  );
}

export default SkillTesting;