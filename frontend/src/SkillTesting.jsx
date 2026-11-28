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
  Award
} from 'lucide-react';
import { resolveUserDomain } from './utils/domainEngine';
import './SkillTesting.css';

const LEVELS = ['Beginner', 'Intermediate', 'Advanced', 'Expert'];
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
    attemptsByLevel: specializationProgress.attemptsByLevel || {}
  };
}

function getUnlockedLevel(passedLevels) {
  const nextLevel = LEVELS.find(level => !passedLevels.includes(level));
  return nextLevel || 'Expert';
}

/* --------------------------------------------------
   ANSWER EVALUATION
-------------------------------------------------- */

function evaluateAnswer(answer, challenge) {
  const cleanAnswer = normalizeText(answer);
  const keywords = challenge.keywords || [];
  const isPython = challenge.language === 'PYTHON';

  if (!cleanAnswer || cleanAnswer.length < 8) {
    return {
      score: 0,
      success: false,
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
        message: 'Please write a clear and detailed explanation.'
      };
    }
  }

  const matchedKeywords = keywords.filter(keyword =>
    answerToEvaluate.includes(normalizeText(keyword))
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
    message: success
      ? `Great job! You scored ${score}% and unlocked the next stage.`
      : `You scored ${score}%. You need at least ${PASS_SCORE}% to pass this level. Try a new challenge at the same level!`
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

  const [passedLevels, setPassedLevels] = useState(
    savedProgress.passedLevels
  );

  const [attemptsByLevel, setAttemptsByLevel] = useState(
    savedProgress.attemptsByLevel
  );

  const [currentLevel, setCurrentLevel] = useState(initialLevel);
  const [challengeIndex, setChallengeIndex] = useState(initialAttempt);
  const [answer, setAnswer] = useState(initialChallenge.starterCode);
  const [timeLeft, setTimeLeft] = useState(EXAM_DURATION);
  const [isStarted, setIsStarted] = useState(false);
  const [runResult, setRunResult] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [submitted, setSubmitted] = useState(false);

  const levelChallenges = domain.levels[currentLevel];

  const challenge = {
    ...levelChallenges[challengeIndex % levelChallenges.length]
  };

  const unlockedLevel = getUnlockedLevel(passedLevels);
  const allLevelsPassed = passedLevels.length === LEVELS.length;

  const progressPercent =
    ((EXAM_DURATION - timeLeft) / EXAM_DURATION) * 100;

  const isTimeLow = timeLeft <= 60;
  const isPythonExam = challenge.language === 'PYTHON';

  useEffect(() => {
    if (!isStarted || timeLeft <= 0 || submitted) return;

    const timer = setInterval(() => {
      setTimeLeft(previous => {
        if (previous <= 1) return 0;
        return previous - 1;
      });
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

    return `${String(minutes).padStart(2, '0')}:${String(
      remainingSeconds
    ).padStart(2, '0')}`;
  };

  const saveProgress = (newPassedLevels, newAttempts, result) => {
    const latestUser = getUserData();
    const previousProgress = latestUser.assessmentProgress || {};

    const previousSpecializations =
      previousProgress.specializations &&
      typeof previousProgress.specializations === 'object'
        ? previousProgress.specializations
        : {};

    const updatedSpecializationProgress = {
      passedLevels: newPassedLevels,
      attemptsByLevel: newAttempts,
      latestScore: result.score,
      latestLevel: currentLevel,
      latestSkill: domain.displayTitle || domain.skill,
      latestSuccess: result.success,
      submittedAt: new Date().toISOString()
    };

    const updatedProgress = {
      ...previousProgress,
      completed: newPassedLevels.length === LEVELS.length,
      latestScore: result.score,
      challengeType: specialization,
      skill: domain.displayTitle || domain.skill,
      specializations: {
        ...previousSpecializations,
        [specialization]: updatedSpecializationProgress
      }
    };

    try {
      localStorage.setItem(
        'pathfinder_user',
        JSON.stringify({
          ...latestUser,
          assessmentProgress: updatedProgress
        })
      );
    } catch (error) {
      console.error('Could not save assessment progress:', error);
    }
  };

  const resetExamState = (newLevel, newIndex) => {
    const nextChallenges = domain.levels[newLevel];
    const nextChallenge =
      nextChallenges[newIndex % nextChallenges.length];

    setCurrentLevel(newLevel);
    setChallengeIndex(newIndex);
    setAnswer(nextChallenge.starterCode);
    setTimeLeft(EXAM_DURATION);
    setIsStarted(false);
    setRunResult('');
    setFeedback(null);
    setSubmitted(false);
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
      setRunResult('Press Start Exam before running your solution.');
      return;
    }

    if (!answer.trim()) {
      setRunResult('Please write your solution before running it.');
      return;
    }

    if (!isPythonExam) {
      setRunResult(
        'This is a written assessment. Submit your answer to receive feedback.'
      );
      return;
    }

    const matched = challenge.keywords.filter(keyword =>
      normalizeText(answer).includes(normalizeText(keyword))
    );

    setRunResult(
      matched.length >= Math.ceil(challenge.keywords.length / 2)
        ? 'Your solution contains several expected elements. Example preview only.'
        : 'Review your solution and make sure it addresses the task requirements.'
    );
  };

  const handleSubmit = () => {
    if (!isStarted && timeLeft !== 0) {
      setFeedback({
        success: false,
        score: 0,
        message: 'Please press Start Exam before submitting your answer.',
        suggestions: ['Start the exam first, then complete your solution.']
      });
      return;
    }

    if (!answer.trim()) {
      setFeedback({
        success: false,
        score: 0,
        message: 'Please enter your answer before submitting.',
        suggestions: ['Write your solution and try again.']
      });
      return;
    }

    const result = evaluateAnswer(answer, challenge);

    const updatedAttempts = {
      ...attemptsByLevel,
      [currentLevel]: (attemptsByLevel[currentLevel] || 0) + 1
    };

    const updatedPassedLevels = result.success
      ? Array.from(new Set([...passedLevels, currentLevel]))
      : passedLevels;

    const finalResult = {
      ...result,
      suggestions: challenge.suggestions
    };

    setFeedback(finalResult);
    setSubmitted(true);
    setIsStarted(false);

    setAttemptsByLevel(updatedAttempts);
    setPassedLevels(updatedPassedLevels);

    saveProgress(updatedPassedLevels, updatedAttempts, result);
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
      resetExamState(
        nextLevel,
        attemptsByLevel[nextLevel] || 0
      );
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
              <span>YOUR SKILLS, YOUR FUTURE</span>
            </div>

            <h1>
              Skill <span>Testing</span>
            </h1>

            <p>
              Challenge yourself, explore your abilities, and take the next
              step toward your career goals.
            </p>

            <div className="st-header-pills">
              <span><Target size={14} /> Adaptive assessments</span>
              <span><Brain size={14} /> Level-based learning</span>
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
                ? 'Timer starts when you begin'
                : timeLeft === 0
                  ? 'Time is up'
                  : isTimeLow
                    ? 'Almost out of time!'
                    : 'Make every minute count'}
            </small>
          </div>
        </header>

        {/* WELCOME */}
        <section className="st-welcome-banner">
          <div className="st-banner-icon">
            <Zap size={23} />
          </div>

          <div className="st-banner-copy">
            <strong>Your adaptive assessment is ready!</strong>
            <span>
              Your exam is selected automatically according to your profile specialization.
            </span>
          </div>

          <div className="st-banner-decoration">
            <Sparkles size={25} />
          </div>
        </section>

        {/* SPECIALIZATION */}
        <section className="st-selection-section">
          <div className="st-section-heading">
            <div>
              <span className="st-section-kicker">STEP 01</span>
              <h2>Your Specialization</h2>
              <p>Your assessment is based on your saved profile information.</p>
            </div>

            <span className="st-choice-count">
              {(domain.displayTitle || domain.skill).toUpperCase()}
            </span>
          </div>

          <div className="st-skills-strip">
            <div className="st-skills-icon">
              <ShieldCheck size={19} />
            </div>

            <div className="st-skills-content">
              <strong>{domain.displayTitle || domain.title}</strong>
              <span>Automatically selected from your profile</span>
            </div>

            <div className="st-skills-tags">
              {userSkills.slice(0, 5).map((skill, index) => (
                <span className="st-skill-tag" key={index}>
                  {skill}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* LEVELS */}
        <section className="st-level-section">
          <div className="st-section-heading">
            <div>
              <span className="st-section-kicker">STEP 02</span>
              <h2>Your Learning Levels</h2>
              <p>Pass each level to unlock the next one.</p>
            </div>

            <span className="st-choice-count">
              {passedLevels.length} / 4 PASSED
            </span>
          </div>

          <div className="st-level-options">
            {LEVELS.map((level, index) => {
              const isPassed = passedLevels.includes(level);
              const isUnlocked = index <= LEVELS.indexOf(unlockedLevel);
              const isCurrent = currentLevel === level;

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
                      ? 'Completed'
                      : isUnlocked
                        ? 'Unlocked'
                        : 'Locked'}
                  </span>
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
                  {isPythonExam
                    ? <Code2 size={22} />
                    : <Brain size={22} />}
                </div>

                <div>
                  <span className="st-section-kicker">STEP 03 · YOUR EXAM</span>
                  <h2>{challenge.title}</h2>
                </div>
              </div>

              <span className="st-level-badge">
                <Zap size={12} /> {currentLevel}
              </span>
            </div>

            <div className="st-task-box">
              <div className="st-task-label">
                <Target size={16} />
                <span>CHALLENGE DESCRIPTION</span>
              </div>

              <p>{challenge.description}</p>
            </div>

            {/* ANSWER EDITOR */}
            <div className="st-editor-section">
              <div className="st-editor-heading">
                <div>
                  {isPythonExam
                    ? <Terminal size={17} />
                    : <Brain size={17} />}

                  <span>
                    {isPythonExam ? 'YOUR SOLUTION' : 'YOUR ANSWER'}
                  </span>
                </div>

                <span className="st-language-tag">
                  {challenge.language}
                </span>
              </div>

              <div className="st-editor-window">
                <div className="st-editor-topbar">
                  <div className="st-window-dots">
                    <i /><i /><i />
                  </div>

                  <span>
                    {isPythonExam ? 'solution.py' : 'assessment-answer'}
                  </span>

                  <span className="st-editor-status">
                    {submitted
                      ? 'Submitted'
                      : isStarted
                        ? 'In progress'
                        : 'Not started'}
                  </span>
                </div>

                <textarea
                  className="st-code-editor"
                  value={answer}
                  onChange={event => setAnswer(event.target.value)}
                  placeholder={
                    isPythonExam
                      ? 'Write your Python solution here...'
                      : 'Write your answer here...'
                  }
                  spellCheck="false"
                  disabled={!isStarted || submitted || timeLeft === 0}
                />

                <div className="st-editor-footer">
                  <span>
                    {isPythonExam
                      ? <Code2 size={13} />
                      : <Brain size={13} />}

                    {isPythonExam
                      ? 'Python editor'
                      : 'Written assessment'}
                  </span>

                  <span>{answer.length} characters</span>
                </div>
              </div>
            </div>

            {/* START EXAM */}
            {!isStarted && !submitted && timeLeft > 0 && (
              <div className="st-start-panel">
                <div>
                  <strong>Ready to begin?</strong>
                  <p>
                    You have 10 minutes to complete this exam. The timer starts only when you press Start Exam.
                  </p>
                </div>

                <button
                  className="st-start-btn"
                  onClick={handleStartExam}
                >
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
                  Run Code
                </button>
              )}

              <button
                className="st-submit-btn"
                onClick={handleSubmit}
                disabled={submitted || (!isStarted && timeLeft !== 0)}
              >
                <Send size={17} />
                Submit Solution
                <ArrowRight size={16} />
              </button>
            </div>

            {runResult && (
              <div className="st-run-result">
                <div className="st-result-terminal-icon">
                  <Terminal size={17} />
                </div>

                <div>
                  <strong>Execution Preview</strong>
                  <p>{runResult}</p>
                  <small>
                    Demo preview · This does not execute code in a Python runtime.
                  </small>
                </div>
              </div>
            )}

            {timeLeft === 0 && !submitted && (
              <div className="st-time-warning">
                <AlertCircle size={17} />
                Time is up! Your answer can no longer be edited. Submit your current answer to receive your result.
              </div>
            )}

            {submitted && (
              <div className="st-submitted-note">
                <CheckCircle2 size={17} />
                Your exam has been submitted successfully.
              </div>
            )}
          </section>

          {/* FEEDBACK PANEL */}
          <aside className="st-feedback-card">
            <div className="st-feedback-heading">
              <div className="st-feedback-heading-icon">
                <Sparkles size={20} />
              </div>

              <div>
                <span className="st-section-kicker">YOUR PERFORMANCE</span>
                <h2>Assessment Feedback</h2>
              </div>
            </div>

            {!feedback ? (
              <div className="st-empty-feedback">
                <div className="st-feedback-art">
                  <div className="st-art-orbit st-orbit-one" />
                  <div className="st-art-orbit st-orbit-two" />

                  <div className="st-art-center">
                    <Brain size={36} />
                  </div>

                  <Sparkles
                    className="st-art-spark st-spark-one"
                    size={18}
                  />

                  <Sparkles
                    className="st-art-spark st-spark-two"
                    size={14}
                  />
                </div>

                <h3>Your feedback is waiting!</h3>

                <p>
                  Start your exam, complete the challenge, and submit your answer to see your score and suggestions.
                </p>

                <div className="st-rubric">
                  <h4>What we'll look at</h4>
                  <span><CheckCircle2 size={15} /> Task requirements</span>
                  <span><CheckCircle2 size={15} /> Relevant concepts</span>
                  <span><CheckCircle2 size={15} /> Answer quality</span>
                </div>

                <div className="st-feedback-tip">
                  <Lightbulb size={17} />
                  <span>
                    Tip: Read the task carefully and explain your solution clearly.
                  </span>
                </div>
              </div>
            ) : (
              <div className="st-result-content">
                <div className="st-score-caption">
                  YOUR CHALLENGE SCORE
                </div>

                <div className="st-score-circle">
                  <div className="st-score-inner">
                    <strong>{feedback.score}</strong>
                    <span>OUT OF 100</span>
                  </div>
                </div>

                <div className={feedback.success ? 'st-success' : 'st-failure'}>
                  {feedback.success ? (
                    <CheckCircle2 size={19} />
                  ) : (
                    <AlertCircle size={19} />
                  )}

                  <strong>
                    {feedback.success ? 'Level passed!' : 'Try again!'}
                  </strong>
                </div>

                <p className="st-feedback-message">
                  {feedback.message}
                </p>

                <div className="st-suggestions-heading">
                  <Lightbulb size={17} />
                  <h4>Suggestions for you</h4>
                </div>

                {feedback.suggestions.map((suggestion, index) => (
                  <div className="st-suggestion" key={index}>
                    <span className="st-suggestion-number">
                      {index + 1}
                    </span>

                    <span>{suggestion}</span>
                  </div>
                ))}

                <div className="st-result-actions">
                  {!feedback.success ? (
                    <button
                      className="st-reset-btn"
                      onClick={handleTryAgain}
                    >
                      <RotateCcw size={16} />
                      New Exam
                    </button>
                  ) : !allLevelsPassed && currentLevel !== 'Expert' ? (
                    <button
                      className="st-next-btn"
                      onClick={handleNextLevel}
                    >
                      Next Level
                      <ArrowRight size={17} />
                    </button>
                  ) : (
                    <button
                      className="st-next-btn"
                      onClick={() => onNavigate?.('interviews')}
                    >
                      Next: AI Interview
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
              <strong>
                Congratulations! All levels completed.
              </strong>

              <span>
                You have successfully passed all four levels in {domain.displayTitle || domain.title}.
              </span>
            </div>
          </section>
        )}

        {/* FOOTER */}
        <footer className="st-footer">
          <div className="st-footer-icon">
            <Trophy size={20} />
          </div>

          <div>
            <strong>Every challenge is a step forward.</strong>

            <p>
              Practice your skills, learn from feedback, and keep building
              your future with PATHFINDER AI.
            </p>
          </div>

          <Sparkles
            className="st-footer-sparkle"
            size={24}
          />
        </footer>

      </div>
    </div>
  );
}

export default SkillTesting;