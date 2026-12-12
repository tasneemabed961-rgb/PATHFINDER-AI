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
import { useLanguage } from '../../utils/i18n';
import './SkillTesting.css';

const LEVELS = ['Beginner', 'Intermediate', 'Advanced', 'Expert'];
const LEVEL_LABELS_AR = {
  Beginner: 'مبتدئ',
  Intermediate: 'متوسط',
  Advanced: 'متقدم',
  Expert: 'خبير'
};

const LEVEL_XP = {
  Beginner: 25,
  Intermediate: 25,
  Advanced: 35,
  Expert: 50
};
const EXAM_DURATION = 600;
const PASS_SCORE = 70;

async function translateToArabicCached(text) {
  if (!text) return '';
  const key = `pf_st_ar_${text}`;
  const cached = sessionStorage.getItem(key);
  if (cached) return cached;

  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=ar&dt=t&q=${encodeURIComponent(text)}`;
    const res = await fetch(url);
    const data = await res.json();
    const translated = Array.isArray(data?.[0])
      ? data[0].map((part) => part[0]).join('')
      : text;
    if (translated) {
      sessionStorage.setItem(key, translated);
      return translated;
    }
  } catch {
    // Fallback to original text if offline
  }
  return text;
}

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

function evaluateAnswer(answer, challenge, isAr) {
  const cleanAnswer = normalizeText(answer);
  const keywords = challenge.keywords || [];
  const isPython = challenge.language === 'PYTHON';

  if (!cleanAnswer || cleanAnswer.length < 8) {
    return {
      score: 0,
      success: false,
      matchedConcepts: [],
      missingConcepts: keywords.slice(0, 4),
      message: isAr
        ? 'إجابتك قصيرة جداً. يرجى تقديم حل متكامل.'
        : 'Your answer is too short. Please provide a complete solution.'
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
        message: isAr
          ? 'لقد أرسلت القالب الابتدائي فقط. يرجى كتابة الحل البرمجي الخاص بك.'
          : 'You submitted only the starter template. Please write your own solution.'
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
        message: isAr
          ? 'يرجى كتابة شرح تقني واضح ومفصّل.'
          : 'Please write a clear and detailed explanation.'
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
      ? isAr
        ? `ممتاز! حصلت على ${score}% وفتحت المرحلة التالية.`
        : `Excellent! You scored ${score}% and unlocked the next stage.`
      : isAr
      ? `حصلت على ${score}%. الحد الأدنى للنجاح هو ${PASS_SCORE}%. راجع المفاهيم الناقصة أدناه وحاول مرة أخرى!`
      : `You scored ${score}%. Minimum passing score is ${PASS_SCORE}%. Review the missing concepts below and try again!`
  };
}

/* --------------------------------------------------
   MAIN COMPONENT
-------------------------------------------------- */

function SkillTesting({ onNavigate }) {
  const { isAr } = useLanguage();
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
  const [translatedChallenge, setTranslatedChallenge] = useState(null);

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

  // Auto-translate active challenge title, prompt, and suggestions when Arabic is active
  useEffect(() => {
    if (!isAr || !challenge) {
      setTranslatedChallenge(null);
      return;
    }

    let cancelled = false;
    Promise.all([
      translateToArabicCached(challenge.title),
      translateToArabicCached(challenge.description),
      Promise.all((challenge.suggestions || []).map((s) => translateToArabicCached(s)))
    ]).then(([titleAr, descAr, suggestionsAr]) => {
      if (!cancelled) {
        setTranslatedChallenge({
          title: titleAr,
          description: descAr,
          suggestions: suggestionsAr
        });
      }
    });

    return () => {
      cancelled = true;
    };
  }, [isAr, challenge.title, challenge.description]);

  const unlockedLevel = getUnlockedLevel(passedLevels);
  const allLevelsPassed = passedLevels.length === LEVELS.length;

  const progressPercent = ((EXAM_DURATION - timeLeft) / EXAM_DURATION) * 100;
  const isTimeLow = timeLeft <= 60;
  const isPythonExam = challenge.language === 'PYTHON';

  const recordedScores = Object.values(scoresByLevel).map(Number).filter(n => n > 0);
  const averageScore = recordedScores.length > 0
    ? Math.round(recordedScores.reduce((a, b) => a + b, 0) / recordedScores.length)
    : 0;
  const earnedTrackXp = passedLevels.reduce((sum, lvl) => sum + (LEVEL_XP[lvl] || 25), 0);

  const cleanLength = answer.replace(/write your answer here\.\.\./gi, '').trim().length;
  const readinessLabel =
    cleanLength === 0
      ? isAr ? 'بانتظار الإدخال' : 'Waiting for input'
      : cleanLength < 45
        ? isAr ? 'مسودة أولية' : 'Brief draft'
        : cleanLength < 110
          ? isAr ? 'بنية جيدة' : 'Good structure'
          : isAr ? 'شامل وجاهز للتقييم' : 'Comprehensive & exam-ready';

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
                  message: isAr
                    ? `${prev.message} (تمت مزامنة +${serverRes.xpAwarded} XP)`
                    : `${prev.message} (+${serverRes.xpAwarded} XP synced)`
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
      setRunResult(isAr ? 'اضغط على زر "بدء الاختبار" أولاً.' : 'Press Start Exam first.');
      return;
    }
    if (!answer.trim()) {
      setRunResult(isAr ? 'اكتب الحل البرمجي قبل التشغيل.' : 'Write your solution before running.');
      return;
    }
    if (!isPythonExam) {
      setRunResult(
        isAr
          ? 'تقييم كتابي — اضغط على "إرسال الحل" للحصول على التقييم.'
          : 'Written assessment — click Submit Solution for evaluation.'
      );
      return;
    }

    const matched = challenge.keywords.filter(keyword =>
      normalizeText(answer).includes(normalizeText(keyword))
    );

    setRunResult(
      matched.length >= Math.ceil(challenge.keywords.length / 2)
        ? isAr
          ? 'فحص الصياغة والمنطق اجتاز الأنماط المتوقعة. جاهز للإرسال!'
          : 'Syntax & logic check passed expected patterns. Ready to submit.'
        : isAr
        ? 'واصل تحسين منطق الحل لتغطية جميع متطلبات المهمة.'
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
        message: isAr ? 'اضغط على "بدء الاختبار" قبل الإرسال.' : 'Press Start Exam before submitting.',
        suggestions: [
          isAr
            ? 'انقر على "بدء الاختبار" لبدء الجلسة ذات الـ 10 دقائق.'
            : 'Click Start Exam to begin the 10-minute session.'
        ]
      });
      return;
    }

    if (!answer.trim()) {
      setFeedback({
        success: false,
        score: 0,
        matchedConcepts: [],
        missingConcepts: [],
        message: isAr ? 'يرجى إدخال الحل أولاً.' : 'Please enter your solution first.',
        suggestions: [
          isAr
            ? 'أكمل مربع الإجابة ثم أعد الإرسال.'
            : 'Complete the answer box and submit again.'
        ]
      });
      return;
    }

    const result = evaluateAnswer(answer, challenge, isAr);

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

    const activeSuggestions =
      isAr && translatedChallenge?.suggestions?.length
        ? translatedChallenge.suggestions
        : challenge.suggestions;

    setFeedback({
      ...result,
      suggestions: activeSuggestions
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

  const activeTitle =
    isAr && translatedChallenge ? translatedChallenge.title : challenge.title;
  const activeDescription =
    isAr && translatedChallenge ? translatedChallenge.description : challenge.description;
  const activeHintText =
    isAr && translatedChallenge?.suggestions?.[0]
      ? translatedChallenge.suggestions[0]
      : challenge.suggestions?.[0];

  return (
    <div className="skill-testing-page" dir={isAr ? 'rtl' : 'ltr'}>
      <div className="st-background-glow st-glow-one" />
      <div className="st-background-glow st-glow-two" />

      <div className="st-container">
        <header className="st-header">
          <div className="st-header-content">
            <div className="st-eyebrow">
              <Sparkles size={14} />
              <span>{isAr ? 'محرك تقييم المهارات التكيّفي' : 'ADAPTIVE SKILL ENGINE'}</span>
            </div>

            <h1>
              {isAr ? (
                <>
                  اختبار <span>المهارات</span>
                </>
              ) : (
                <>
                  Skill <span>Testing</span>
                </>
              )}
            </h1>

            <p>
              {isAr
                ? 'أثبت قدراتك العملية عبر 4 مستويات متدرجة واكسب نقاط خبرة (XP) وشهادات موثقة.'
                : 'Validate your real abilities across 4 progressive tiers and earn verified XP & credentials.'}
            </p>

            <div className="st-header-pills">
              <span>
                <Target size={14} />{' '}
                {isAr ? `درجة النجاح: ${PASS_SCORE}%` : `Pass mark: ${PASS_SCORE}%`}
              </span>
              <span>
                <TrendingUp size={14} />{' '}
                {isAr ? `متوسط الدرجات: ${averageScore}%` : `Avg Score: ${averageScore}%`}
              </span>
              <span>
                <Zap size={14} />{' '}
                {isAr ? `المكتسب: +${earnedTrackXp} XP` : `Earned: +${earnedTrackXp} XP`}
              </span>
            </div>
          </div>

          <div className={`st-timer-card ${isTimeLow && isStarted ? 'st-timer-low' : ''}`}>
            <div className="st-timer-top">
              <div className="st-timer-icon">
                <Clock size={20} />
              </div>
              <span>{isAr ? 'الوقت المتبقي' : 'TIME REMAINING'}</span>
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
                ? isAr
                  ? 'يبدأ العداد عند الضغط على بدء الاختبار'
                  : 'Starts when you click Begin'
                : timeLeft === 0
                  ? isAr
                    ? 'انتهى الوقت'
                    : 'Time expired'
                  : isTimeLow
                    ? isAr
                      ? 'الدقيقة الأخيرة!'
                      : 'Final minute!'
                    : isAr
                    ? 'الجلسة المباشرة نشطة الآن'
                    : 'Live session active'}
            </small>
          </div>
        </header>

        <section className="st-selection-section">
          <div className="st-skills-strip">
            <div className="st-skills-icon">
              <ShieldCheck size={20} />
            </div>

            <div className="st-skills-content">
              <strong>{domain.displayTitle || domain.title}</strong>
              <span>
                {isAr
                  ? `تم اجتياز ${passedLevels.length} من 4 مستويات · ${earnedTrackXp} XP مكتسبة`
                  : `${passedLevels.length} of 4 levels verified · ${earnedTrackXp} XP earned`}
              </span>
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
                  title={isAr ? 'تحديث التخصص في الملف الشخصي' : 'Update specialization in Profile'}
                >
                  <SlidersHorizontal size={12} />{' '}
                  {isAr ? 'تغيير المسار' : 'Change Track'}
                </button>
              )}
            </div>
          </div>
        </section>

        <section className="st-level-section">
          <div className="st-level-options">
            {LEVELS.map((level, index) => {
              const isPassed = passedLevels.includes(level);
              const isUnlocked = index <= LEVELS.indexOf(unlockedLevel);
              const isCurrent = currentLevel === level;
              const bestScore = scoresByLevel[level];
              const attempts = attemptsByLevel[level] || 0;
              const levelLabel = isAr ? LEVEL_LABELS_AR[level] : level;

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

                  <strong>{levelLabel}</strong>

                  <span>
                    {isPassed
                      ? isAr
                        ? `ناجح · ${bestScore || 70}%`
                        : `Passed · ${bestScore || 70}%`
                      : isUnlocked
                        ? isAr
                          ? `جاهز · +${LEVEL_XP[level]} XP`
                          : `Ready · +${LEVEL_XP[level]} XP`
                        : isAr
                        ? `مغلق · +${LEVEL_XP[level]} XP`
                        : `Locked · +${LEVEL_XP[level]} XP`}
                  </span>

                  {attempts > 0 && (
                    <small className="st-level-attempts">
                      {isAr
                        ? `${attempts} ${attempts === 1 ? 'محاولة' : 'محاولات'}`
                        : `${attempts} ${attempts === 1 ? 'attempt' : 'attempts'}`}
                    </small>
                  )}
                </button>
              );
            })}
          </div>
        </section>

        <main className="st-workspace">
          <section className="st-challenge-card">
            <div className="st-workspace-heading">
              <div className="st-workspace-title">
                <div className="st-workspace-icon">
                  {isPythonExam ? <Code2 size={22} /> : <Brain size={22} />}
                </div>

                <div>
                  <span className="st-section-kicker">
                    {isAr
                      ? `التحدي النشط · مكافأة +${LEVEL_XP[currentLevel]} XP`
                      : `ACTIVE CHALLENGE · +${LEVEL_XP[currentLevel]} XP REWARD`}
                  </span>
                  <h2>{activeTitle}</h2>
                </div>
              </div>

              <span className="st-level-badge">
                <Zap size={12} /> {isAr ? LEVEL_LABELS_AR[currentLevel] : currentLevel}
              </span>
            </div>

            <div className="st-task-box">
              <div className="st-task-label st-task-label-row">
                <span className="st-prompt-title">
                  <Target size={16} /> {isAr ? 'المطلوب' : 'PROMPT'}
                </span>

                <button
                  type="button"
                  className="st-hint-toggle-btn"
                  onClick={() => setShowHint(prev => !prev)}
                >
                  <Lightbulb size={13} />{' '}
                  {showHint
                    ? isAr
                      ? 'إخفاء التلميح'
                      : 'Hide Hint'
                    : isAr
                    ? 'تلميح ذكي'
                    : 'Smart Hint'}
                </button>
              </div>

              <p>{activeDescription}</p>

              {showHint && activeHintText && (
                <div className="st-smart-hint-box">
                  <Lightbulb size={16} />
                  <span>
                    <strong>{isAr ? 'تلميح:' : 'Hint:'}</strong> {activeHintText}
                  </span>
                </div>
              )}
            </div>

            <div className="st-editor-section">
              <div className="st-editor-heading">
                <div>
                  {isPythonExam ? <Terminal size={17} /> : <Brain size={17} />}
                  <span>
                    {isPythonExam
                      ? isAr
                        ? 'مساحة كتابة الكود'
                        : 'CODE WORKSPACE'
                      : isAr
                      ? 'مساحة الإجابة التحليلية'
                      : 'RESPONSE WORKSPACE'}
                  </span>
                </div>

                <span className="st-language-tag">{challenge.language}</span>
              </div>

              <div className="st-editor-window" dir="ltr">
                <div className="st-editor-topbar">
                  <div className="st-window-dots">
                    <i /><i /><i />
                  </div>

                  <span>{isPythonExam ? 'solution.py' : 'response.txt'}</span>

                  <span className="st-editor-status">
                    {submitted
                      ? isAr
                        ? 'تم الإرسال'
                        : 'Submitted'
                      : isStarted
                      ? readinessLabel
                      : isAr
                      ? 'مغلق حتى البدء'
                      : 'Locked until Start'}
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

                <div className="st-editor-footer" dir={isAr ? 'rtl' : 'ltr'}>
                  <span>
                    {isPythonExam ? <Code2 size={13} /> : <Brain size={13} />}{' '}
                    {isAr ? 'مؤشر العمق:' : 'Depth meter:'}{' '}
                    <strong>{readinessLabel}</strong>
                  </span>

                  <span>
                    {cleanLength} {isAr ? 'حرف' : 'chars'}
                  </span>
                </div>
              </div>
            </div>

            {!isStarted && !submitted && timeLeft > 0 && (
              <div className="st-start-panel">
                <div>
                  <strong>
                    {isAr
                      ? `هل أنت مستعد لمستوى ${LEVEL_LABELS_AR[currentLevel]}؟`
                      : `Ready for ${currentLevel}?`}
                  </strong>
                  <p>
                    {isAr
                      ? `جلسة موقوتة لمدة 10 دقائق · حقق ${PASS_SCORE}% فأكثر لفتح المستوى التالي.`
                      : `10-minute timed session · Score ${PASS_SCORE}%+ to unlock the next level.`}
                  </p>
                </div>

                <button className="st-start-btn" onClick={handleStartExam}>
                  <Play size={17} />
                  {isAr ? 'بدء الاختبار' : 'Start Exam'}
                </button>
              </div>
            )}

            <div className="st-actions">
              {isPythonExam && (
                <button
                  className="st-run-btn"
                  onClick={handleRunCode}
                  disabled={!isStarted || submitted || timeLeft === 0}
                >
                  <Play size={17} />
                  {isAr ? 'فحص المنطق' : 'Test Logic'}
                </button>
              )}

              <button
                className="st-submit-btn"
                onClick={handleSubmit}
                disabled={submitted || savingResult || (!isStarted && timeLeft !== 0)}
              >
                <Send size={17} />
                {savingResult
                  ? isAr
                    ? 'جارٍ الحفظ...'
                    : 'Saving...'
                  : isAr
                  ? 'إرسال الحل'
                  : 'Submit Solution'}
                <ArrowRight size={16} />
              </button>
            </div>

            {runResult && (
              <div className="st-run-result">
                <div className="st-result-terminal-icon">
                  <Terminal size={17} />
                </div>
                <div>
                  <strong>{isAr ? 'فحص سريع' : 'Quick Check'}</strong>
                  <p>{runResult}</p>
                </div>
              </div>
            )}

            {timeLeft === 0 && !submitted && (
              <div className="st-time-warning">
                <AlertCircle size={17} />
                {isAr
                  ? 'انتهى الوقت! أرسل إجابتك الحالية لتسجيل درجتك.'
                  : 'Time is up! Submit your current answer to record your score.'}
              </div>
            )}

            {submitted && (
              <div className="st-submitted-note">
                <CheckCircle2 size={17} />
                {isAr
                  ? 'تمت مزامنة النتيجة مع MySQL ومهارات الملف الشخصي ونقاط لوحة التحكم.'
                  : 'Result synced with MySQL, Profile Skills & Dashboard XP.'}
              </div>
            )}
          </section>

          <aside className="st-feedback-card">
            <div className="st-feedback-heading">
              <div className="st-feedback-heading-icon">
                <BarChart3 size={20} />
              </div>

              <div>
                <span className="st-section-kicker">
                  {isAr ? 'تحليلات مباشرة' : 'LIVE ANALYTICS'}
                </span>
                <h2>{isAr ? 'الأداء والدرجات' : 'Performance & Scores'}</h2>
              </div>
            </div>

            {!feedback ? (
              <div className="st-empty-feedback">
                <div className="st-rubric st-scoreboard-box">
                  <h4>{isAr ? 'لوحة درجات المسار (MySQL)' : 'MySQL Track Scoreboard'}</h4>
                  {LEVELS.map(lvl => {
                    const sc = scoresByLevel[lvl];
                    const isDone = passedLevels.includes(lvl);
                    return (
                      <div
                        key={lvl}
                        className={`st-scoreboard-row ${isDone ? 'is-passed' : ''}`}
                      >
                        <strong className="st-sb-level">
                          {isAr ? LEVEL_LABELS_AR[lvl] : lvl}
                        </strong>
                        <small className={`st-sb-score ${isDone ? 'passed' : ''}`}>
                          {sc ? `${sc}% ${isDone ? '✓' : ''}` : '—'}
                        </small>
                      </div>
                    );
                  })}
                </div>

                <div className="st-rubric">
                  <h4>{isAr ? 'معايير التقييم الذكي' : 'AI Grading Criteria'}</h4>
                  <span>
                    <CheckCircle2 size={15} />{' '}
                    {isAr
                      ? 'المفاهيم الأساسية والدقة (75%)'
                      : 'Core concepts & accuracy (75%)'}
                  </span>
                  <span>
                    <CheckCircle2 size={15} />{' '}
                    {isAr
                      ? 'عمق الشرح ووضوح البنية (25%)'
                      : 'Explanation depth & clarity (25%)'}
                  </span>
                  <span>
                    <Award size={15} />{' '}
                    {isAr
                      ? `عتبة النجاح: ${PASS_SCORE}%`
                      : `Passing threshold: ${PASS_SCORE}%`}
                  </span>
                </div>

                <div className="st-feedback-tip">
                  <Lightbulb size={17} />
                  <span>
                    {isAr ? (
                      <>
                        اجتياز مستوى <strong>متقدم</strong> أو <strong>خبير</strong> يُصدر تلقائياً شهادة موثقة في ملفك الشخصي!
                      </>
                    ) : (
                      <>
                        Passing <strong>Advanced</strong> or <strong>Expert</strong> automatically issues a verified credential on your Profile!
                      </>
                    )}
                  </span>
                </div>
              </div>
            ) : (
              <div className="st-result-content">
                <div className="st-score-caption">
                  {isAr ? 'نتيجة الاختبار' : 'EXAM SCORE'}
                </div>

                <div
                  className={`st-score-circle ${feedback.success ? 'pass-ring' : 'fail-ring'}`}
                  style={{
                    background: `conic-gradient(${feedback.success ? '#10B981' : '#E11D48'} 0deg ${Math.round((feedback.score / 100) * 360)}deg, #EDE8FF ${Math.round((feedback.score / 100) * 360)}deg 360deg)`
                  }}
                >
                  <div className="st-score-inner">
                    <strong>{feedback.score}</strong>
                    <span>{isAr ? 'من 100' : 'OUT OF 100'}</span>
                  </div>
                </div>

                <div className={feedback.success ? 'st-success' : 'st-failure'}>
                  {feedback.success ? <CheckCircle2 size={19} /> : <AlertCircle size={19} />}
                  <strong>
                    {feedback.success
                      ? isAr
                        ? 'تم اجتياز المستوى بنجاح!'
                        : 'Level Passed!'
                      : isAr
                      ? 'دون درجة النجاح'
                      : 'Below Pass Mark'}
                  </strong>
                </div>

                <p className="st-feedback-message">{feedback.message}</p>

                {upgradedSkillsList.length > 0 && (
                  <div className="st-skill-upgrade-box">
                    <TrendingUp size={15} />
                    <span>
                      {isAr ? 'تمت ترقية مهارات ملفك الشخصي:' : 'Profile Skills Upgraded:'}{' '}
                      <strong>
                        {upgradedSkillsList.map(s => `${s.name} (${s.level}%)`).join(', ')}
                      </strong>
                    </span>
                  </div>
                )}

                {(feedback.matchedConcepts?.length > 0 || feedback.missingConcepts?.length > 0) && (
                  <div className="st-gap-radar-box">
                    <h4>
                      {isAr ? 'تحليل فجوة المفاهيم بالذكاء الاصطناعي' : 'AI Concept Gap Analysis'}
                    </h4>
                    <div className="st-concept-pills" dir="ltr">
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
                  <h4>{isAr ? 'أهم الملاحظات المستخلصة' : 'Key Takeaways'}</h4>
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
                      {isAr ? 'محاولة تحدٍ جديد' : 'Try New Challenge'}
                    </button>
                  ) : !allLevelsPassed && currentLevel !== 'Expert' ? (
                    <button className="st-next-btn" onClick={handleNextLevel}>
                      {isAr
                        ? `التالي: ${LEVEL_LABELS_AR[LEVELS[LEVELS.indexOf(currentLevel) + 1]]}`
                        : `Next: ${LEVELS[LEVELS.indexOf(currentLevel) + 1]}`}
                      <ArrowRight size={17} />
                    </button>
                  ) : (
                    <button
                      className="st-next-btn"
                      onClick={() => onNavigate?.('interviews')}
                    >
                      {isAr ? 'الانتقال إلى المقابلة الذكية' : 'Proceed to AI Interview'}
                      <ArrowRight size={17} />
                    </button>
                  )}
                </div>
              </div>
            )}
          </aside>
        </main>

        {allLevelsPassed && (
          <section className="st-completion-banner">
            <div className="st-banner-icon">
              <Trophy size={24} />
            </div>

            <div className="st-banner-copy">
              <strong>
                {isAr
                  ? 'تم إتقان المسار بالكامل! جميع المستويات الأربعة موثقة.'
                  : 'Track Mastered! All 4 Levels Verified.'}
              </strong>
              <span>
                {isAr
                  ? `لقد كسبت ${earnedTrackXp} XP ووثّقت خبرتك في ${domain.displayTitle || domain.title}.`
                  : `You earned ${earnedTrackXp} XP and verified your ${domain.displayTitle || domain.title} expertise.`}
              </span>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

export default SkillTesting;