import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  User,
  Target,
  Flame,
  Sparkles,
  ArrowRight,
  Award,
  CheckCircle2,
  TrendingUp,
  Compass,
  ShieldCheck,
  Zap,
  PlusCircle,
  BrainCircuit,
  Briefcase,
  Clock,
  Video
} from 'lucide-react';

import './Dashboard.css';
import {
  getDashboardApi,
  completeMissionApi,
  trackActiveTimeApi,
  simulateSkillApi,
  getJobsApi,
  getPortfolioApi,
  savePortfolioApi
} from '../../utils/api';
import { useLanguage } from '../../utils/i18n';

const PORTFOLIO_STORAGE_KEY = 'pathfinder_digital_portfolio_v2';
const JOB_TRACKER_STORAGE_KEY = 'pathfinder_job_applications_v1';
const ACTIVE_JOB_INTERVIEW_KEY = 'pathfinder_active_job_interview';

const DAY_LABELS_AR = {
  Mon: 'الإثنين',
  Tue: 'الثلاثاء',
  Wed: 'الأربعاء',
  Thu: 'الخميس',
  Fri: 'الجمعة',
  Sat: 'السبت',
  Sun: 'الأحد'
};

const LEVEL_LABELS_AR = {
  Beginner: 'مبتدئ',
  Intermediate: 'متوسط',
  Advanced: 'متقدم'
};

const FIELD_LABELS_AR = {
  'Information Technology': 'تكنولوجيا المعلومات',
  'Computer Science': 'علوم الحاسوب',
  'Software Engineering': 'هندسة البرمجيات',
  Cybersecurity: 'الأمن السيبراني',
  'Data Science & AI': 'علم البيانات والذكاء الاصطناعي',
  'Computer Engineering': 'هندسة الحاسوب',
  'Management Information Systems': 'نظم المعلومات الإدارية (MIS)'
};

const GOAL_LABELS_AR = {
  'Find an Internship': 'الحصول على تدريب عملي',
  'Find a Job': 'الحصول على وظيفة',
  'Improve My Skills': 'تطوير المهارات التقنية',
  'Change My Career': 'تغيير المسار المهني',
  'Explore Career Paths': 'استكشاف المسارات المهنية'
};

const BADGE_LABELS_AR = {
  'Rising Talent': 'موهبة صاعدة',
  'Verified Builder': 'مطوّر موثّق',
  'Elite Candidate': 'مرشح متميز',
  'Starter Profile': 'ملف تأسيسي'
};

const TAG_LABELS_AR = {
  'High Demand': 'طلب مرتفع في السوق',
  'Top Paying': 'الأعلى أجراً',
  'Core Skill': 'مهارة أساسية',
  'Trending AI': 'تقنية ذكاء اصطناعي رائجة'
};

const METRIC_LABELS_AR = {
  'Target Role Match': 'نسبة التوافق مع الوظيفة المستهدفة',
  'Internship Readiness': 'جاهزية التدريب العملي',
  'Skill Mastery Index': 'مؤشر إتقان المهارات',
  'Career Pivot Fit': 'ملاءمة التحوّل المهني',
  'Path Exploration Score': 'مؤشر استكشاف المسارات'
};

function translateDynamicTextAr(text) {
  if (!text) return '';
  if (GOAL_LABELS_AR[text]) return GOAL_LABELS_AR[text];
  if (BADGE_LABELS_AR[text]) return BADGE_LABELS_AR[text];
  if (TAG_LABELS_AR[text]) return TAG_LABELS_AR[text];
  if (METRIC_LABELS_AR[text]) return METRIC_LABELS_AR[text];

  const credMatch = text.match(/(\d+)\s*proof\(s\)\s*verified.*?add\s*(\d+)/i);
  if (credMatch) {
    return `تم توثيق ${credMatch[1]} وثيقة — أضف ${credMatch[2]} شهادة إضافية للوصول إلى رتبة مطوّر موثّق.`;
  }
  if (/verified builder status achieved|all proofs verified/i.test(text)) {
    return 'تم تحقيق مستوى الموثوقية الكاملة بوثائق إنجاز معتمدة!';
  }

  const copilotMatch = text.match(/Add\s+(.+?)\s*\(\+(\d+%)\)\s*to accelerate your readiness for\s+(.+)/i);
  if (copilotMatch) {
    return `أضف مهارة ${copilotMatch[1]} (${copilotMatch[2]}+) لتسريع جاهزيتك لوظيفة ${copilotMatch[3]}.`;
  }

  return text;
}

async function translateTextToArabic(text) {
  if (!text) return '';
  const cacheKey = `pf_ar_tr_${text}`;
  const cached = sessionStorage.getItem(cacheKey);
  if (cached) return cached;

  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=ar&dt=t&q=${encodeURIComponent(text)}`;
    const res = await fetch(url);
    const data = await res.json();
    const translated = Array.isArray(data?.[0])
      ? data[0].map((part) => part[0]).join('')
      : text;
    if (translated) {
      sessionStorage.setItem(cacheKey, translated);
      return translated;
    }
  } catch {
    // Fallback to original text if offline
  }
  return text;
}

const EMPTY_WEEKLY = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => ({
  day,
  minutes: 0,
  height: 6,
  tasks: 0,
  xp: 0
}));

function Dashboard({ onNavigate }) {
  const langCtx = useLanguage() || {};
  const isAr =
    Boolean(langCtx.isAr) ||
    langCtx.lang === 'ar' ||
    langCtx.language === 'ar' ||
    document.documentElement.dir === 'rtl' ||
    localStorage.getItem('pathfinder_lang') === 'ar';

  const [userData, setUserData] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('pathfinder_user')) || {};
    } catch {
      return {};
    }
  });

  const [portfolioPrefs, setPortfolioPrefs] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(PORTFOLIO_STORAGE_KEY)) || {};
    } catch {
      return {};
    }
  });

  const [trackedJobs, setTrackedJobs] = useState(() => {
    try {
      const parsed = JSON.parse(localStorage.getItem(JOB_TRACKER_STORAGE_KEY));
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const [activeJobInterview] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(ACTIVE_JOB_INTERVIEW_KEY)) || null;
    } catch {
      return null;
    }
  });

  const [linkedinInput, setLinkedinInput] = useState('');

  const [stats, setStats] = useState({
    skillProgress: 0,
    learningStreak: 0,
    achievementsCount: 0,
    totalHours: '0.00',
    totalMinutes: 0,
    weeklyActivity: EMPTY_WEEKLY
  });

  const [aiInsights, setAiInsights] = useState(null);
  const [translatedMission, setTranslatedMission] = useState(null);
  const [loading, setLoading] = useState(true);
  const [hoveredDay, setHoveredDay] = useState(null);
  const [sessionSeconds, setSessionSeconds] = useState(0);

  const [selectedOption, setSelectedOption] = useState(null);
  const [missionStatus, setMissionStatus] = useState('idle');
  const [addingSkillName, setAddingSkillName] = useState('');
  const [toastMsg, setToastMsg] = useState('');

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 3500);
  };

  const handleSaveLinkedinDashboard = async (e) => {
    e.preventDefault();
    if (!linkedinInput.trim()) return;
    let formattedUrl = linkedinInput.trim();
    if (!formattedUrl.startsWith('http')) {
      formattedUrl = `https://${formattedUrl}`;
    }
    const updatedPrefs = { ...portfolioPrefs, linkedinUrl: formattedUrl };
    setPortfolioPrefs(updatedPrefs);
    localStorage.setItem(PORTFOLIO_STORAGE_KEY, JSON.stringify(updatedPrefs));
    setLinkedinInput('');

    try {
      const token = localStorage.getItem('pathfinder_token');
      if (token) {
        await savePortfolioApi(updatedPrefs);
      }
    } catch (err) {
      console.error('MySQL LinkedIn sync warning:', err);
    }

    showToast(
      isAr
        ? 'تم ربط حساب LinkedIn وحفظه في MySQL ليظهر تلقائياً في السيرة الذاتية!'
        : 'LinkedIn saved to MySQL & auto-linked to your tailored CV & Portfolio!'
    );
  };

  useEffect(() => {
    const token = localStorage.getItem('pathfinder_token');
    if (!token) {
      setLoading(false);
      return;
    }

    let isMounted = true;
    Promise.allSettled([
      getDashboardApi(),
      getJobsApi(),
      getPortfolioApi()
    ])
      .then(([dashRes, jobsRes, portRes]) => {
        if (!isMounted) return;

        if (dashRes.status === 'fulfilled' && dashRes.value) {
          if (dashRes.value.user) {
            setUserData(dashRes.value.user);
            localStorage.setItem('pathfinder_user', JSON.stringify(dashRes.value.user));
          }
          if (dashRes.value.stats) setStats(dashRes.value.stats);
          if (dashRes.value.aiInsights) setAiInsights(dashRes.value.aiInsights);
        }

        if (jobsRes.status === 'fulfilled' && Array.isArray(jobsRes.value?.applications)) {
          setTrackedJobs(jobsRes.value.applications);
          localStorage.setItem(JOB_TRACKER_STORAGE_KEY, JSON.stringify(jobsRes.value.applications));
        }

        if (portRes.status === 'fulfilled' && portRes.value?.portfolio) {
          setPortfolioPrefs((prev) => {
            const merged = { ...prev, ...portRes.value.portfolio };
            localStorage.setItem(PORTFOLIO_STORAGE_KEY, JSON.stringify(merged));
            return merged;
          });
        }
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    const mission = aiInsights?.dailyMission;
    if (!isAr || !mission) {
      setTranslatedMission(null);
      return;
    }

    let cancelled = false;
    Promise.all([
      translateTextToArabic(mission.topic),
      translateTextToArabic(mission.question),
      Promise.all((mission.options || []).map((opt) => translateTextToArabic(opt)))
    ]).then(([topicAr, questionAr, optionsAr]) => {
      if (!cancelled) {
        setTranslatedMission({
          topic: topicAr,
          question: questionAr,
          options: optionsAr
        });
      }
    });

    return () => {
      cancelled = true;
    };
  }, [isAr, aiInsights?.dailyMission]);

  useEffect(() => {
    const token = localStorage.getItem('pathfinder_token');
    if (!token) return;

    const timer = setInterval(() => {
      if (document.visibilityState === 'visible') {
        setSessionSeconds((prev) => {
          const next = prev + 1;
          if (next % 60 === 0) {
            trackActiveTimeApi(1)
              .then((res) => {
                if (res.stats) setStats(res.stats);
                if (res.aiInsights) setAiInsights(res.aiInsights);
              })
              .catch(() => {});
          }
          return next;
        });
      }
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const formatTimer = (secs) => {
    const mins = Math.floor(secs / 60);
    const remSecs = secs % 60;
    return `${String(mins).padStart(2, '0')}:${String(remSecs).padStart(2, '0')}`;
  };

  const userName = userData.fullName || (isAr ? 'طالب' : 'Student');
  const userAvatar = userData.profilePicture || '';
  const rawField = userData.fieldOfStudy || 'Information Technology';
  const rawGoal = userData.goal || userData.careerGoal || 'Improve My Skills';
  const userField = isAr ? FIELD_LABELS_AR[rawField] || rawField : rawField;
  const userGoal = isAr ? GOAL_LABELS_AR[rawGoal] || rawGoal : rawGoal;
  const userSkills = userData.skills || [];

  const handleVerifyMission = async () => {
    if (selectedOption === null || !aiInsights?.dailyMission) return;
    const isCorrect = selectedOption === aiInsights.dailyMission.correctIndex;

    if (!isCorrect) {
      setMissionStatus('wrong');
      return;
    }

    setMissionStatus('saving');
    try {
      const earnedXp = aiInsights.dailyMission.xpReward;
      const res = await completeMissionApi({ xpReward: earnedXp });
      if (res.stats) setStats(res.stats);
      if (res.aiInsights) setAiInsights(res.aiInsights);

      setSelectedOption(null);
      setMissionStatus('idle');
      showToast(
        isAr
          ? `إجابة صحيحة! تم حفظ +${earnedXp} نقطة XP وتحميل المهمة التالية!`
          : `Correct! +${earnedXp} XP saved — Next AI Mission loaded!`
      );
    } catch {
      setMissionStatus('idle');
      showToast(isAr ? 'فشل حفظ تقدم المهمة.' : 'Failed to save mission progress.');
    }
  };

  const handleSimulateAddSkill = async (skill) => {
    setAddingSkillName(skill.name);
    try {
      const res = await simulateSkillApi(skill.name, 'Intermediate');
      if (res.user) {
        setUserData(res.user);
        localStorage.setItem('pathfinder_user', JSON.stringify(res.user));
      }
      if (res.stats) setStats(res.stats);
      if (res.aiInsights) setAiInsights(res.aiInsights);
      showToast(
        isAr
          ? `تمت إضافة "${skill.name}" إلى MySQL وإعادة حساب جاهزيتك!`
          : `Added "${skill.name}" to MySQL & recalculated readiness!`
      );
    } catch (err) {
      showToast(err.message || (isAr ? 'تعذرت إضافة المهارة' : 'Could not add skill'));
    } finally {
      setAddingSkillName('');
    }
  };

  if (loading || !aiInsights) {
    return (
      <div className="dashboard-page-wrapper" dir={isAr ? 'rtl' : 'ltr'}>
        <div className="dashboard-main-container">
          <p style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
            {isAr
              ? 'جارٍ مزامنة مؤشراتك المهنية الحية من قاعدة بيانات MySQL...'
              : 'Syncing live career metrics from MySQL...'}
          </p>
        </div>
      </div>
    );
  }

  const activeMissionTopic =
    isAr && translatedMission ? translatedMission.topic : aiInsights.dailyMission.topic;
  const activeMissionQuestion =
    isAr && translatedMission ? translatedMission.question : aiInsights.dailyMission.question;
  const activeMissionOptions =
    isAr && translatedMission ? translatedMission.options : aiInsights.dailyMission.options;

  return (
    <div className="dashboard-page-wrapper" dir={isAr ? 'rtl' : 'ltr'}>
      <div className="dashboard-main-container">
        {toastMsg && <div className="ai-live-toast">{toastMsg}</div>}

        <section className="dashboard-welcome-banner">
          <div className="welcome-user-info">
            {userAvatar ? (
              <img src={userAvatar} alt={userName} className="welcome-avatar-img" />
            ) : (
              <div className="welcome-avatar-placeholder">
                <User size={34} color="#475569" />
              </div>
            )}

            <div>
              <div className="ai-command-tag">
                <BrainCircuit size={13} />
                <span>{isAr ? 'مركز القيادة المهني الذكي' : 'AI CAREER COMMAND CENTER'}</span>
              </div>
              <h1 className="welcome-greeting">
                {isAr ? `أهلاً بك، ${userName}!` : `Good Morning, ${userName}!`}
              </h1>
              <p className="welcome-subtext">
                <strong>{userField}</strong> • {isAr ? 'الهدف:' : 'Goal:'} {userGoal} •{' '}
                {isAr ? (
                  <>
                    تتفوق على{' '}
                    <strong className="highlight-purple">
                      {aiInsights.percentileBeat}%
                    </strong>{' '}
                    من أقرانك في نفس المسار
                  </>
                ) : (
                  <>
                    Outperforming{' '}
                    <strong className="highlight-purple">
                      {aiInsights.percentileBeat}%
                    </strong>{' '}
                    of peers in your track
                  </>
                )}
              </p>
            </div>
          </div>

          <div className="welcome-badges-row">
            <span className="info-chip xp">
              <Zap size={15} />
              <span>{aiInsights.totalXp} XP</span>
            </span>

            <span className="info-chip">
              <Award size={15} />
              <span>
                {isAr
                  ? `${stats.achievementsCount} وثائق معتمدة`
                  : `${stats.achievementsCount} Verified Proofs`}
              </span>
            </span>

            <span className="info-chip purple">
              <TrendingUp size={15} />
              <span>
                {isAr
                  ? `ضمن أفضل ${aiInsights.topBracket}% في السوق`
                  : `Top ${aiInsights.topBracket}% Market Rank`}
              </span>
            </span>
          </div>
        </section>

        {/* Smart Application & Interview Pulse Strip */}
        {(trackedJobs.length > 0 || activeJobInterview) && (
          <section
            style={{
              background: '#FFFFFF',
              border: '1.5px solid #E2E8F0',
              borderRadius: 16,
              padding: '14px 20px',
              marginBottom: 18,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 12,
              boxShadow: '0 4px 14px rgba(15, 23, 42, 0.03)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <div
                style={{
                  background: '#F3E8FF',
                  color: '#6847F5',
                  width: 38,
                  height: 38,
                  borderRadius: 10,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <Briefcase size={19} />
              </div>
              <div>
                <strong style={{ color: '#0F172A', fontSize: '0.92rem', display: 'block' }}>
                  {isAr
                    ? `نبض التقديمات: لديك ${trackedJobs.length} طلبات وظيفية مسجّلة في MySQL`
                    : `Application Pulse: ${trackedJobs.length} Job Applications Tracked in MySQL`}
                </strong>
                <span style={{ color: '#64748B', fontSize: '0.82rem' }}>
                  {activeJobInterview
                    ? isAr
                      ? `المقابلة النشطة حالياً: ${activeJobInterview.displayTitle || activeJobInterview.title} في ${activeJobInterview.company}`
                      : `Active Tailored Interview: ${activeJobInterview.title} at ${activeJobInterview.company}`
                    : isAr
                    ? 'اختر أي وظيفة من صفحة الوظائف لتوليد CV وبدء مقابلة صوت وصورة مخصصة.'
                    : 'Pick any tracked job to generate a tailored CV and launch a live Video + Voice interview.'}
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {activeJobInterview && (
                <button
                  type="button"
                  onClick={() => onNavigate?.('interviews')}
                  style={{
                    background: '#6847F5',
                    color: '#fff',
                    border: 'none',
                    borderRadius: 10,
                    padding: '8px 14px',
                    fontSize: '0.82rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6
                  }}
                >
                  <Video size={14} />
                  <span>{isAr ? 'أكمل المقابلة بالصوت والصورة' : 'Resume Video Interview'}</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => onNavigate?.('jobs')}
                style={{
                  background: '#F8FAFC',
                  color: '#1E293B',
                  border: '1px solid #CBD5E1',
                  borderRadius: 10,
                  padding: '8px 14px',
                  fontSize: '0.82rem',
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
              >
                {isAr ? 'متابعة التقديمات والـ CV' : 'View Job Tracker & CV'}
              </button>
            </div>
          </section>
        )}

        {/* Smart LinkedIn Career Advisor Card */}
        {!portfolioPrefs.linkedinUrl && (
          <section
            style={{
              background: 'linear-gradient(135deg, #EFF6FF 0%, #F5F3FF 100%)',
              border: '1.5px solid #BFDBFE',
              borderRadius: 16,
              padding: '15px 20px',
              marginBottom: 20,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 14
            }}
          >
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, flex: 1, minWidth: 260 }}>
              <div
                style={{
                  background: '#0A66C2',
                  color: '#fff',
                  width: 38,
                  height: 38,
                  borderRadius: 10,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  fontWeight: 800,
                  fontSize: '1rem'
                }}
              >
                in
              </div>
              <div>
                <strong style={{ color: '#1E3A8A', fontSize: '0.94rem', display: 'block' }}>
                  {isAr
                    ? 'توصية المستشار المهني: أنشئ أو اربط حسابك على LinkedIn!'
                    : 'AI Career Advisor: Create or Link Your LinkedIn Profile!'}
                </strong>
                <span style={{ color: '#475569', fontSize: '0.82rem' }}>
                  {isAr
                    ? 'إضافة رابط LinkedIn ترفع فرص استدعائك للمقابلات بنسبة 87% وتُدرج تلقائياً في سيرتك الذاتية المولّدة.'
                    : 'Linking LinkedIn boosts recruiter callbacks by 87% and automatically embeds your profile URL on every tailored CV.'}
                </span>
              </div>
            </div>

            <form
              onSubmit={handleSaveLinkedinDashboard}
              style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}
            >
              <input
                type="text"
                dir="ltr"
                value={linkedinInput}
                onChange={(e) => setLinkedinInput(e.target.value)}
                placeholder="https://linkedin.com/in/your-name"
                style={{
                  padding: '9px 12px',
                  borderRadius: 10,
                  border: '1.5px solid #93C5FD',
                  fontSize: '0.84rem',
                  minWidth: 215
                }}
              />
              <button
                type="submit"
                style={{
                  background: '#0A66C2',
                  color: '#fff',
                  border: 'none',
                  borderRadius: 10,
                  padding: '9px 14px',
                  fontWeight: 700,
                  fontSize: '0.83rem',
                  cursor: 'pointer'
                }}
              >
                {isAr ? 'حفظ وربط بالـ CV' : 'Save & Link to CV'}
              </button>
              <a
                href="https://www.linkedin.com/signup"
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  color: '#0A66C2',
                  fontSize: '0.81rem',
                  fontWeight: 700,
                  textDecoration: 'underline',
                  padding: '0 6px'
                }}
              >
                {isAr ? 'إنشاء حساب LinkedIn ↗' : 'Create LinkedIn ↗'}
              </a>
            </form>
          </section>
        )}

        <section className="dashboard-stats-grid four-cols">
          <div className="stat-card">
            <div className="stat-card-top">
              <div className="stat-icon-circle purple">
                <Target size={22} />
              </div>
              <div>
                <div className="stat-big-value">{aiInsights.readinessScore}%</div>
                <div className="stat-label">
                  {isAr ? 'الجاهزية المهنية بالذكاء الاصطناعي' : 'AI Career Readiness'}
                </div>
              </div>
            </div>
            <div className="stat-progress-track">
              <div
                className="stat-progress-fill"
                style={{ width: `${aiInsights.readinessScore}%` }}
              ></div>
            </div>
          </div>

          <div
            className="stat-card clickable"
            onClick={() => onNavigate?.('profile')}
            title={isAr ? 'إدارة الوثائق في الملف الشخصي' : 'Manage credentials in Profile'}
          >
            <div className="stat-card-top">
              <div className="stat-icon-circle green">
                <ShieldCheck size={22} />
              </div>
              <div>
                <div className="stat-next-title">
                  {isAr
                    ? translateDynamicTextAr(aiInsights.credibility.badge)
                    : aiInsights.credibility.badge}
                </div>
                <div className="stat-label">
                  {isAr
                    ? `درجة الموثوقية: ${aiInsights.credibility.score}%`
                    : `Trust Score: ${aiInsights.credibility.score}%`}
                </div>
              </div>
            </div>
            <p className="stat-hint-text">
              {isAr
                ? translateDynamicTextAr(aiInsights.credibility.advice)
                : aiInsights.credibility.advice}
            </p>
          </div>

          <div className="stat-card">
            <div className="stat-card-top">
              <div className="stat-icon-circle orange">
                <Flame size={22} />
              </div>
              <div>
                <div className="stat-big-value">
                  {isAr ? `${stats.learningStreak} أيام` : `${stats.learningStreak} Days`}
                </div>
                <div className="stat-label">
                  {isAr ? 'سلسلة النشاط المتواصل' : 'Active Streak'}
                </div>
              </div>
            </div>
            <p className="stat-hint-text">
              {stats.learningStreak === 0
                ? isAr
                  ? 'ابقَ نشطاً أو أكمل مهمة لبدء اليوم الأول!'
                  : 'Stay active or complete a mission to start Day 1!'
                : isAr
                ? 'يتم تتبع أيام نشاطك ديناميكياً من سجل MySQL.'
                : 'Active days tracked dynamically from your MySQL activity log.'}
            </p>
          </div>

          <div
            className="stat-card clickable co-pilot-card"
            onClick={() => onNavigate?.('jobs')}
          >
            <div className="stat-card-top">
              <div className="stat-icon-circle indigo">
                <Briefcase size={22} />
              </div>
              <div>
                <div className="stat-next-title">{aiInsights.coPilot.metricValue}</div>
                <div className="stat-label">
                  {isAr
                    ? translateDynamicTextAr(aiInsights.coPilot.metricLabel)
                    : aiInsights.coPilot.metricLabel}
                </div>
              </div>
            </div>
            <p className="stat-hint-text">
              {isAr ? 'الوظيفة المستهدفة:' : 'Target:'}{' '}
              <strong>{aiInsights.coPilot.matchedRole}</strong>
            </p>
          </div>
        </section>

        <section className="dashboard-bottom-grid">
          <div className="journey-card">
            <div className="card-header-row">
              <div>
                <h2 className="section-card-title">
                  {isAr
                    ? `مهمة الذكاء الاصطناعي المصغّرة #${aiInsights.dailyMission.missionNumber}`
                    : `AI Micro-Mission #${aiInsights.dailyMission.missionNumber}`}
                </h2>
                <p className="chart-subtext">
                  {isAr ? 'الموضوع:' : 'Topic:'}{' '}
                  <strong>{activeMissionTopic}</strong>
                </p>
              </div>
              <span className="in-progress-badge">
                {isAr
                  ? `مكافأة +${aiInsights.dailyMission.xpReward} XP`
                  : `+${aiInsights.dailyMission.xpReward} XP Reward`}
              </span>
            </div>

            <div className="mission-question-box">
              <p className="mission-question-text">
                {activeMissionQuestion}
              </p>

              <div className="mission-options-list">
                {activeMissionOptions.map((opt, idx) => (
                  <button
                    key={idx}
                    type="button"
                    className={`mission-option-btn ${
                      selectedOption === idx ? 'selected' : ''
                    }`}
                    onClick={() => {
                      setSelectedOption(idx);
                      if (missionStatus === 'wrong') setMissionStatus('idle');
                    }}
                  >
                    <span className="opt-letter">
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span>{opt}</span>
                  </button>
                ))}
              </div>

              {missionStatus === 'wrong' && (
                <p className="mission-feedback error">
                  {isAr
                    ? 'إجابة غير دقيقة! أعد قراءة السيناريو بعناية وحاول مرة أخرى.'
                    : 'Not quite! Re-read the scenario carefully and try again.'}
                </p>
              )}
            </div>

            <div className="journey-footer-row">
              <div className="quick-shortcuts">
                <button
                  type="button"
                  className="shortcut-pill-btn"
                  onClick={() => onNavigate?.('jobs')}
                >
                  <Briefcase size={15} />
                  <span>{isAr ? 'وظائف و CV' : 'Jobs & CV'}</span>
                </button>
                <button
                  type="button"
                  className="shortcut-pill-btn"
                  onClick={() => onNavigate?.('learning')}
                >
                  <BookOpen size={15} />
                  <span>{isAr ? 'خطة التعلم' : 'Roadmap'}</span>
                </button>
                <button
                  type="button"
                  className="shortcut-pill-btn"
                  onClick={() => onNavigate?.('interviews')}
                >
                  <Sparkles size={15} />
                  <span>{isAr ? 'مقابلة AI' : 'AI Interview'}</span>
                </button>
                <button
                  type="button"
                  className="shortcut-pill-btn"
                  onClick={() => onNavigate?.('portfolio')}
                >
                  <Compass size={15} />
                  <span>{isAr ? 'ملف الإنجاز' : 'Portfolio'}</span>
                </button>
              </div>

              <button
                type="button"
                className="btn-continue-journey"
                disabled={selectedOption === null || missionStatus === 'saving'}
                onClick={handleVerifyMission}
              >
                <span>
                  {missionStatus === 'saving'
                    ? isAr
                      ? 'جارٍ الحفظ...'
                      : 'Saving...'
                    : isAr
                    ? 'تحقق وانتقل للمهمة التالية'
                    : 'Verify & Next Mission'}
                </span>
                <ArrowRight size={16} />
              </button>
            </div>
          </div>

          <div className="weekly-chart-card">
            <div className="card-header-row">
              <div>
                <h2 className="section-card-title">
                  {isAr
                    ? 'محاكي تأثير المهارات ("ماذا لو؟")'
                    : '"What-If" Skill Impact Simulator'}
                </h2>
                <p className="chart-subtext">
                  {isAr
                    ? 'اضغط على أي مهارة مطلوبة لإضافتها إلى MySQL ومحاكاة ارتفاع جاهزيتك'
                    : 'Click a missing market skill to add it to MySQL & simulate your readiness boost'}
                </p>
              </div>
              <span className="total-hours-tag">{isAr ? 'ذكاء حي' : 'Live AI'}</span>
            </div>

            <div className="simulator-skills-list">
              {aiInsights.simulatorSkills.length > 0 ? (
                aiInsights.simulatorSkills.map((skill) => (
                  <div key={skill.name} className="simulator-skill-row">
                    <div>
                      <div className="sim-skill-name">{skill.name}</div>
                      <span className="sim-skill-tag">
                        {isAr ? translateDynamicTextAr(skill.tag) : skill.tag}
                      </span>
                    </div>

                    <button
                      type="button"
                      className="sim-add-btn"
                      disabled={addingSkillName === skill.name}
                      onClick={() => handleSimulateAddSkill(skill)}
                    >
                      <PlusCircle size={15} />
                      <span>
                        {addingSkillName === skill.name
                          ? isAr
                            ? 'جارٍ الإضافة...'
                            : 'Adding...'
                          : isAr
                          ? `+${skill.impact}% تعزيز`
                          : `+${skill.impact}% Boost`}
                      </span>
                    </button>
                  </div>
                ))
              ) : (
                <div className="simulator-complete-box">
                  {isAr
                    ? `لقد أضفت جميع المهارات الأساسية الموصى بها لتخصص ${userField}!`
                    : `You have added all top recommended skills for ${userField}!`}
                </div>
              )}
            </div>

            <div className="copilot-insight-box">
              <div className="copilot-title">
                <Sparkles size={15} color="#6847F5" />
                <span>
                  {isAr
                    ? translateDynamicTextAr(aiInsights.coPilot.mode)
                    : aiInsights.coPilot.mode}
                </span>
              </div>
              <p className="copilot-text">
                {isAr
                  ? translateDynamicTextAr(aiInsights.coPilot.advice)
                  : aiInsights.coPilot.advice}
              </p>
            </div>
          </div>
        </section>

        <section className="dashboard-bottom-grid">
          <div className="weekly-chart-card">
            <div className="card-header-row">
              <div>
                <h2 className="section-card-title">
                  {isAr ? 'نشاط التعلم الأسبوعي' : 'Weekly Learning Activity'}
                </h2>
                <p className="chart-subtext">
                  {hoveredDay
                    ? isAr
                      ? `${DAY_LABELS_AR[hoveredDay.day] || hoveredDay.day}: ${hoveredDay.minutes} دقيقة فعلية • ${hoveredDay.tasks} مهام • ${hoveredDay.xp} XP`
                      : `${hoveredDay.day}: ${hoveredDay.minutes} real mins • ${hoveredDay.tasks} tasks • ${hoveredDay.xp} XP`
                    : isAr
                    ? `مؤقت الجلسة المباشر: ${formatTimer(sessionSeconds)} (يتزامن كل دقيقة مع MySQL)`
                    : `Live Session Timer: ${formatTimer(sessionSeconds)} (syncs every 1m to MySQL)`}
                </p>
              </div>
              <span
                className="total-hours-tag"
                style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}
              >
                <Clock size={13} />
                <span>
                  {isAr
                    ? `${stats.totalMinutes} دقيقة (${stats.totalHours} ساعة)`
                    : `${stats.totalMinutes} mins (${stats.totalHours}h)`}
                </span>
              </span>
            </div>

            <div className="weekly-bars-container">
              {stats.weeklyActivity.map((item) => (
                <div
                  key={item.day}
                  className="weekly-bar-column"
                  onMouseEnter={() => setHoveredDay(item)}
                  onMouseLeave={() => setHoveredDay(null)}
                >
                  <div className="bar-track-area">
                    <div
                      className={`weekly-bar-fill ${
                        hoveredDay?.day === item.day ? 'highlighted' : ''
                      }`}
                      style={{ height: `${item.height}%` }}
                    >
                      <span className="bar-tooltip">{item.minutes}m</span>
                    </div>
                  </div>
                  <span className="weekly-day-label">
                    {isAr ? DAY_LABELS_AR[item.day] || item.day : item.day}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="journey-card">
            <div className="card-header-row">
              <h2 className="section-card-title">
                {isAr ? 'شجرة مهاراتك المتتبعة' : 'Your Tracked Skill Tree'}
              </h2>
              <button
                type="button"
                className="shortcut-pill-btn"
                onClick={() => onNavigate?.('profile')}
              >
                {isAr ? 'تعديل المهارات' : 'Edit Skills'}
              </button>
            </div>

            {userSkills.length > 0 ? (
              <div className="skills-chips-list">
                {userSkills.map((skill) => (
                  <span
                    key={skill.id || skill.name}
                    className="dashboard-skill-chip"
                  >
                    <CheckCircle2 size={13} color="#16A34A" />
                    <span>{skill.name}</span> •{' '}
                    <strong>
                      {isAr ? LEVEL_LABELS_AR[skill.level] || skill.level : skill.level}
                    </strong>
                  </span>
                ))}
              </div>
            ) : (
              <p className="chart-subtext">
                {isAr
                  ? 'لا توجد مهارات مسجلة بعد. استخدم المحاكي أو صفحة الملف الشخصي لإضافة مهاراتك!'
                  : 'No skills tracked yet. Use the simulator or Profile page to add skills!'}
              </p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

export default Dashboard;