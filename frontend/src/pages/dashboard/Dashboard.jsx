import React, { useState, useEffect, useMemo } from 'react';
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
  Video,
  FileText,
  Pin,
  GraduationCap,
  Layers
} from 'lucide-react';

import './Dashboard.css';
import {
  getDashboardApi,
  getProfileApi,
  completeMissionApi,
  simulateSkillApi,
  getJobsApi
} from '../../utils/api';
import { useLanguage } from '../../utils/i18n';

const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/api\/?$/, '');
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

const ROLE_BENCHMARKS_BY_FIELD = {
  'Information Technology': [
    {
      title: 'IT Support & Systems Specialist',
      titleAr: 'أخصائي دعم فني وأنظمة',
      required: ['Networking', 'IT Support', 'Troubleshooting', 'Windows', 'Linux', 'Microcomputer Support']
    },
    {
      title: 'Junior Network & Security Engineer',
      titleAr: 'مهندس شبكات وأمن معلومات مبتدئ',
      required: ['Networking', 'Cisco Packet Tracer', 'Network Security', 'Linux', 'Python']
    },
    {
      title: 'Junior Full-Stack Web Developer',
      titleAr: 'مطوّر ويب متكامل مبتدئ',
      required: ['HTML', 'CSS', 'JavaScript', 'React', 'Node.js', 'MySQL', 'SQL']
    }
  ],
  'Computer Science': [
    {
      title: 'Software Engineer Intern',
      titleAr: 'متدرب هندسة برمجيات',
      required: ['Python', 'Java', 'Git', 'SQL', 'Data Structures', 'Algorithms']
    },
    {
      title: 'Junior Backend Developer',
      titleAr: 'مطوّر أنظمة خلفية مبتدئ',
      required: ['Node.js', 'Python', 'SQL', 'MySQL', 'REST APIs', 'Docker']
    },
    {
      title: 'Full-Stack Web Developer',
      titleAr: 'مطوّر ويب متكامل',
      required: ['JavaScript', 'React', 'Node.js', 'HTML', 'CSS', 'Git']
    }
  ],
  'Software Engineering': [
    {
      title: 'Junior Full-Stack Developer',
      titleAr: 'مطوّر ويب متكامل مبتدئ',
      required: ['React', 'Node.js', 'JavaScript', 'HTML', 'CSS', 'MySQL', 'Git']
    },
    {
      title: 'Frontend Software Engineer',
      titleAr: 'مهندس واجهات أمامية',
      required: ['React', 'JavaScript', 'HTML', 'CSS', 'Git', 'Testing']
    },
    {
      title: 'Backend & API Engineer',
      titleAr: 'مهندس خوادم وواجهات برمجية',
      required: ['Node.js', 'Python', 'SQL', 'Docker', 'REST APIs']
    }
  ],
  Cybersecurity: [
    {
      title: 'Junior SOC Analyst',
      titleAr: 'محلل مركز عمليات أمنية مبتدئ',
      required: ['Network Security', 'Linux', 'Networking', 'Python', 'SIEM']
    },
    {
      title: 'Network Security Specialist',
      titleAr: 'أخصائي أمن الشبكات',
      required: ['Network Security', 'Cisco Packet Tracer', 'Networking', 'Troubleshooting']
    },
    {
      title: 'Cybersecurity Intern',
      titleAr: 'متدرب أمن سيبراني',
      required: ['Network Security', 'Linux', 'Python', 'Windows']
    }
  ],
  default: [
    {
      title: 'Junior Technical & Operations Analyst',
      titleAr: 'محلل تقني وعمليات مبتدئ',
      required: ['SQL', 'Excel', 'Python', 'Data Entry', 'Microsoft Office']
    },
    {
      title: 'Associate Digital Systems Specialist',
      titleAr: 'أخصائي أنظمة رقمية مشارك',
      required: ['HTML', 'JavaScript', 'MySQL', 'IT Support']
    },
    {
      title: 'IT & Data Coordinator',
      titleAr: 'منسق تكنولوجيا معلومات وبيانات',
      required: ['Microsoft Office', 'Excel', 'Database Management', 'SQL']
    }
  ]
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

  const copilotMatch = text.match(
    /Add\s+(.+?)\s*\(\+(\d+%)\)\s*to accelerate your readiness for\s+(.+)/i
  );
  if (copilotMatch) {
    return `أضف مهارة ${copilotMatch[1]} (${copilotMatch[2]}+) لتسريع جاهزيتك لوظيفة ${copilotMatch[3]}.`;
  }

  return text;
}

// Smart, time-aware greeting phrasing instead of a generic "Good Morning"
function getSmartGreeting(name, isAr) {
  const hour = new Date().getHours();
  if (isAr) {
    if (hour < 12) return `بداية جديدة اليوم، ${name} — خطوتك نحو مستقبلك تبدأ هنا.`;
    if (hour < 18) return `واصل الزخم، ${name} — كل خطوة تقرّبك من فرصتك المثالية.`;
    return `ختامها إنجاز، ${name} — خطوة سريعة اليوم تضعك في المقدمة.`;
  }
  if (hour < 12) return `Fresh start, ${name} — let's make today count.`;
  if (hour < 18) return `Keep the momentum going, ${name}. Your path is taking shape.`;
  return `One focused step tonight puts you ahead tomorrow, ${name}.`;
}

// Deterministic shuffle per mission so option A is not always correct
function shuffleMissionOptions(mission) {
  if (!mission || !Array.isArray(mission.options) || mission.options.length === 0) {
    return { options: [], correctIndex: 0 };
  }

  const items = mission.options.map((text, idx) => ({
    text,
    isCorrect: idx === Number(mission.correctIndex ?? 0)
  }));

  // Simple seeded Fisher-Yates shuffle based on missionNumber + question length
  let seed = (Number(mission.missionNumber) || 1) * 9301 + (mission.question?.length || 17) * 49297;
  const random = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }

  return {
    options: items.map((item) => item.text),
    correctIndex: items.findIndex((item) => item.isCorrect)
  };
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

  const [latestCvAudit, setLatestCvAudit] = useState(null);

  const [stats, setStats] = useState({
    skillProgress: 0,
    learningStreak: 0,
    achievementsCount: 0,
    totalHours: '0.00',
    totalMinutes: 0,
    weeklyActivity: EMPTY_WEEKLY
  });

  const [aiInsights, setAiInsights] = useState(null);
  const [loading, setLoading] = useState(true);
  const [hoveredDay, setHoveredDay] = useState(null);
  const [sessionSeconds, setSessionSeconds] = useState(() =>
    Number(localStorage.getItem('pathfinder_global_secs') || 0)
  );

  const [selectedOption, setSelectedOption] = useState(null);
  const [missionStatus, setMissionStatus] = useState('idle');
  const [addingSkillName, setAddingSkillName] = useState('');
  const [toastMsg, setToastMsg] = useState('');

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 3500);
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
      getProfileApi(),
      getJobsApi(),
      fetch(`${API_BASE}/api/ai/cv-audits`, {
        headers: { Authorization: `Bearer ${token}` }
      }).then((r) => (r.ok ? r.json() : null))
    ])
      .then(([dashRes, profRes, jobsRes, cvRes]) => {
        if (!isMounted) return;

        let mergedUser = {};
        if (dashRes.status === 'fulfilled' && dashRes.value) {
          if (dashRes.value.user) mergedUser = { ...mergedUser, ...dashRes.value.user };
          if (dashRes.value.stats) setStats(dashRes.value.stats);
          if (dashRes.value.aiInsights) setAiInsights(dashRes.value.aiInsights);
        }

        if (profRes.status === 'fulfilled' && profRes.value?.user) {
          mergedUser = { ...mergedUser, ...profRes.value.user };
        }

        if (Object.keys(mergedUser).length > 0) {
          setUserData(mergedUser);
          localStorage.setItem('pathfinder_user', JSON.stringify(mergedUser));
        }

        if (jobsRes.status === 'fulfilled' && Array.isArray(jobsRes.value?.applications)) {
          setTrackedJobs(jobsRes.value.applications);
          localStorage.setItem(JOB_TRACKER_STORAGE_KEY, JSON.stringify(jobsRes.value.applications));
        }

        if (cvRes.status === 'fulfilled' && Array.isArray(cvRes.value?.audits) && cvRes.value.audits[0]) {
          setLatestCvAudit(cvRes.value.audits[0]);
        }
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  // Live session timer synced every 60 seconds with MySQL
  useEffect(() => {
    const token = localStorage.getItem('pathfinder_token');
    if (!token) return;

    const syncTimer = setInterval(() => {
      setSessionSeconds((prev) => {
        const next = prev + 1;
        localStorage.setItem('pathfinder_global_secs', String(next));

        if (next % 60 === 0) {
          fetch(`${API_BASE}/api/dashboard/track-time`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({ minutes: 1 })
          })
            .then((r) => (r.ok ? r.json() : null))
            .then((res) => {
              if (res?.stats) setStats(res.stats);
              if (res?.aiInsights) setAiInsights(res.aiInsights);
            })
            .catch(() => {});
        }

        return next;
      });
    }, 1000);

    return () => clearInterval(syncTimer);
  }, []);

  // Shuffled daily mission options (prevents answer from always being A)
  const shuffledMission = useMemo(
    () => shuffleMissionOptions(aiInsights?.dailyMission),
    [aiInsights?.dailyMission?.missionNumber, aiInsights?.dailyMission?.question]
  );

  const formatTimer = (secs) => {
    const mins = Math.floor(secs / 60);
    const remSecs = secs % 60;
    return `${String(mins).padStart(2, '0')}:${String(remSecs).padStart(2, '0')}`;
  };

  const userName = userData.fullName || (isAr ? 'طالب' : 'Student');
  const userAvatar = userData.profilePicture || '';
  const rawField = userData.fieldOfStudy || 'Information Technology';
  const rawGoal = userData.goal || userData.careerGoal || 'Find an Internship';
  const userField = isAr ? FIELD_LABELS_AR[rawField] || rawField : rawField;
  const userGoal = isAr ? GOAL_LABELS_AR[rawGoal] || rawGoal : rawGoal;
  const userSkills = Array.isArray(userData.skills) ? userData.skills : [];
  const userEducations = Array.isArray(userData.educations) ? userData.educations : [];
  const userCredentials = Array.isArray(userData.credentials) ? userData.credentials : [];
  const userInterests = Array.isArray(userData.interests) ? userData.interests : [];

  const advSkillsCount = userSkills.filter((s) => s.level === 'Advanced').length;
  const credProofCount = userCredentials.filter((c) => Boolean(c.proofFile)).length;
  const eduProofCount = userEducations.filter((e) => Boolean(e.proofFile)).length;
  const totalVerifiedProofs = credProofCount + eduProofCount;

  const ptsBasic =
    (rawField ? 8 : 0) +
    (rawGoal ? 8 : 0) +
    ((userData.bio || '').trim().length >= 25 ? 8 : (userData.bio || '').trim().length > 0 ? 4 : 0);
  const ptsSkills = Math.min(24, userSkills.length * 4 + advSkillsCount * 2);
  const ptsEdu = Math.min(16, userEducations.length * 7 + eduProofCount * 5);
  const ptsCreds = Math.min(16, userCredentials.length * 4 + credProofCount * 6);
  const ptsInterests = Math.min(10, userInterests.length * 3);
  const ptsAvatar = userAvatar ? 10 : 0;

  const unifiedProfileStrength = Math.min(
    100,
    ptsBasic + ptsSkills + ptsEdu + ptsCreds + ptsInterests + ptsAvatar
  );

  const unifiedTrustIndex = Math.min(
    100,
    20 +
      credProofCount * 22 +
      eduProofCount * 15 +
      userSkills.filter((s) => s.verifiedBy).length * 8 +
      (latestCvAudit ? 12 : 0)
  );

  const liveReadinessScore = Math.max(
    Number(aiInsights?.readinessScore || 0),
    unifiedProfileStrength
  );

  const sortedTrackedSkills = [...userSkills].sort(
    (a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned))
  );

  const userSkillLowerSet = new Set(userSkills.map((s) => s.name.toLowerCase()));
  const roleBenchmarks = ROLE_BENCHMARKS_BY_FIELD[rawField] || ROLE_BENCHMARKS_BY_FIELD.default;
  const liveRoleMatches = roleBenchmarks.map((role) => {
    const matched = role.required.filter((req) =>
      Array.from(userSkillLowerSet).some(
        (uSk) => uSk.includes(req.toLowerCase()) || req.toLowerCase().includes(uSk)
      )
    );
    const missing = role.required.filter((req) => !matched.includes(req));
    const baseRatio = Math.round((matched.length / role.required.length) * 85);
    const bonus = Math.min(14, advSkillsCount * 2 + totalVerifiedProofs * 3);
    const matchPct = Math.min(99, Math.max(42, baseRatio + bonus));
    return {
      title: isAr ? role.titleAr : role.title,
      matchPct,
      matched,
      missing
    };
  });

  const getSmartNextAction = () => {
    if (!latestCvAudit) {
      return {
        title: isAr ? 'ارفع سيرتك الذاتية للتدقيق الذكي' : 'Audit Your Resume with AI',
        desc: isAr
          ? 'رفع ملف PDF يستخرج مهاراتك تلقائياً ويرفع مؤشر الموثوقية +12%.'
          : 'Uploading your PDF extracts skills automatically and boosts Trust Index by +12%.',
        btnLabel: isAr ? 'انتقل لتدقيق الـ CV' : 'Go to CV Audit',
        target: 'profile'
      };
    }
    if (totalVerifiedProofs === 0) {
      return {
        title: isAr ? 'وثّق شهاداتك ومشاريعك بملفات إثبات' : 'Attach Verification Proofs',
        desc: isAr
          ? 'إرفاق إفادة جامعية أو شهادة يرفع مؤشر الموثوقية لدى مسؤولي التوظيف.'
          : 'Attaching a transcript or certificate elevates your Evidence Trust Index.',
        btnLabel: isAr ? 'إضافة وثائق في البروفايل' : 'Add Proofs in Profile',
        target: 'profile'
      };
    }
    if (advSkillsCount < 2 && userSkills.length > 0) {
      return {
        title: isAr ? 'حدّث مستوى مهاراتك المتقنة إلى Advanced' : 'Upgrade Top Skills to Advanced',
        desc: isAr
          ? 'تحديد مهاراتك الأقوى بمستوى متقدم يعزز ترتيبك في مطابقة الوظائف.'
          : 'Marking your strongest skills as Advanced boosts your Job Match ranking.',
        btnLabel: isAr ? 'تحديث مستويات المهارات' : 'Update Skill Levels',
        target: 'profile'
      };
    }
    return {
      title: isAr ? 'استكشف الوظائف المطابقة وابدأ مقابلة AI' : 'Explore Matched Jobs & AI Interview',
      desc: isAr
        ? `ملفك جاهز بنسبة ${liveReadinessScore}%! تصفح الوظائف المطابقة لمهاراتك الـ ${userSkills.length}.`
        : `Your profile is ${liveReadinessScore}% ready! Browse roles matched to your ${userSkills.length} skills.`,
      btnLabel: isAr ? 'عرض الوظائف المطابقة' : 'View Matched Jobs',
      target: 'jobs'
    };
  };

  const smartAction = getSmartNextAction();

  const handleVerifyMission = async () => {
    if (selectedOption === null || !aiInsights?.dailyMission) return;
    const isCorrect = selectedOption === shuffledMission.correctIndex;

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
          ? `إجابة صحيحة! تم حفظ +${earnedXp} نقطة XP في MySQL وتحميل المهمة التالية!`
          : `Correct! +${earnedXp} XP saved to MySQL — Next AI Mission loaded!`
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
          ? `تمت إضافة "${skill.name}" إلى MySQL ومزامنتها مع ملفك الشخصي!`
          : `Added "${skill.name}" to MySQL & synced with your Profile!`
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
          <p className="dashboard-loading-text">
            {isAr
              ? 'جارٍ مزامنة مؤشراتك المهنية الحية من قاعدة بيانات MySQL...'
              : 'Syncing live career metrics from MySQL...'}
          </p>
        </div>
      </div>
    );
  }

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
                {getSmartGreeting(userName, isAr)}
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
                  ? `${totalVerifiedProofs || stats.achievementsCount} وثائق معتمدة`
                  : `${totalVerifiedProofs || stats.achievementsCount} Verified Proofs`}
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

        {/* Live ATS Resume & Profile Sync Strip */}
        <section className="dashboard-pulse-strip">
          <div className="pulse-strip-left">
            <div className="pulse-icon-box">
              <FileText size={19} />
            </div>
            <div>
              <strong className="pulse-title">
                {latestCvAudit
                  ? isAr
                    ? `حالة السيرة الذاتية (ATS): ${latestCvAudit.ats_score || latestCvAudit.atsScore || 85}/100 • ${latestCvAudit.file_name}`
                    : `Live ATS Resume Status: ${latestCvAudit.ats_score || latestCvAudit.atsScore || 85}/100 • ${latestCvAudit.file_name}`
                  : isAr
                  ? `اكتمال الملف المهني: ${unifiedProfileStrength}% • لم يتم تدقيق CV بعد`
                  : `Profile Strength: ${unifiedProfileStrength}% • No CV Audited Yet`}
              </strong>
              <span className="pulse-sub">
                {latestCvAudit
                  ? isAr
                    ? 'متزامن لحظياً مع مهاراتك ونبذتك المهنية في صفحة Profile.'
                    : 'Synced in real-time with your verified skills and AI Bio in Profile.'
                  : isAr
                  ? 'ارفع سيرتك الذاتية في صفحة Profile لاستخراج مهاراتك وإعادة صياغتها بمعايير ATS.'
                  : 'Upload your resume in Profile to extract skills and generate a clean ATS CV.'}
              </span>
            </div>
          </div>

          <div className="pulse-strip-actions">
            {activeJobInterview && (
              <button
                type="button"
                className="pulse-btn-primary"
                onClick={() => onNavigate?.('interviews')}
              >
                <Video size={14} />
                <span>{isAr ? 'أكمل المقابلة النشطة' : 'Resume Video Interview'}</span>
              </button>
            )}
            <button
              type="button"
              className="pulse-btn-outline"
              onClick={() => onNavigate?.('profile')}
            >
              <span>
                {latestCvAudit
                  ? isAr
                    ? 'تحديث أو إعادة صياغة الـ CV'
                    : 'Enhance / Rewrite ATS CV'
                  : isAr
                  ? 'تدقيق الـ CV الآن'
                  : 'Audit CV in Profile'}
              </span>
            </button>
          </div>
        </section>

        <section className="dashboard-stats-grid four-cols">
          <div className="stat-card">
            <div className="stat-card-top">
              <div className="stat-icon-circle purple">
                <Target size={22} />
              </div>
              <div>
                <div className="stat-big-value">{liveReadinessScore}%</div>
                <div className="stat-label">
                  {isAr ? 'الجاهزية المهنية بالذكاء الاصطناعي' : 'AI Career Readiness'}
                </div>
              </div>
            </div>
            <div className="stat-progress-track">
              <div
                className="stat-progress-fill"
                style={{ width: `${liveReadinessScore}%` }}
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
                    ? `مؤشر الموثوقية: ${unifiedTrustIndex}%`
                    : `Evidence Trust Index: ${unifiedTrustIndex}%`}
                </div>
              </div>
            </div>
            <p className="stat-hint-text">
              {isAr
                ? `${totalVerifiedProofs} وثائق إثبات مرفقة • اضغط لإضافة المزيد في البروفايل`
                : `${totalVerifiedProofs} verified proof(s) attached • Click to manage in Profile`}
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
                <div className="stat-next-title">
                  {liveRoleMatches[0]?.matchPct || aiInsights.coPilot.metricValue}%
                </div>
                <div className="stat-label">
                  {isAr ? 'أعلى تطابق وظيفي لملفك' : 'Top Live Role Match'}
                </div>
              </div>
            </div>
            <p className="stat-hint-text">
              {isAr ? 'المسار:' : 'Role:'}{' '}
              <strong>{liveRoleMatches[0]?.title || aiInsights.coPilot.matchedRole}</strong>
              {trackedJobs.length > 0 ? ` (${trackedJobs.length})` : ''}
            </p>
          </div>
        </section>

        {/* Live Role Match Radar & AI Next-Best-Action */}
        <section className="dashboard-bottom-grid">
          <div className="journey-card">
            <div className="card-header-row">
              <div>
                <h2 className="section-card-title">
                  {isAr
                    ? 'رادار تطابق المسارات المهنية (Live Role Match)'
                    : 'Live Career Role Match Radar'}
                </h2>
                <p className="chart-subtext">
                  {isAr
                    ? `محسوب مباشرة من مهاراتك الـ ${userSkills.length} المخزّنة في MySQL`
                    : `Computed directly from your ${userSkills.length} verified skills in MySQL`}
                </p>
              </div>
              <span className="in-progress-badge">
                <Layers size={12} style={{ marginInlineEnd: 4 }} />
                {isAr ? 'تحليل فوري' : 'Real-Time'}
              </span>
            </div>

            <div className="role-radar-list">
              {liveRoleMatches.map((role, idx) => (
                <div key={idx} className="role-radar-card">
                  <div className="role-radar-top">
                    <strong>{role.title}</strong>
                    <span className="role-radar-pct">{role.matchPct}%</span>
                  </div>
                  <div className="stat-progress-track">
                    <div
                      className="stat-progress-fill"
                      style={{ width: `${role.matchPct}%` }}
                    />
                  </div>
                  <div className="role-radar-meta">
                    <span className="matched-pill">
                      {isAr
                        ? `مطابق (${role.matched.length}): ${role.matched.slice(0, 3).join('، ') || 'أساسي'}`
                        : `Matched (${role.matched.length}): ${role.matched.slice(0, 3).join(', ') || 'Core'}`}
                    </span>
                    {role.missing.length > 0 && (
                      <span className="missing-pill">
                        {isAr
                          ? `ينقصك: ${role.missing.slice(0, 2).join('، ')}`
                          : `Gap: ${role.missing.slice(0, 2).join(', ')}`}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="weekly-chart-card">
            <div className="card-header-row">
              <div>
                <h2 className="section-card-title">
                  {isAr ? 'الخطوة الذكية التالية وسجل الموثوقية' : 'AI Next-Best-Action & Proofs'}
                </h2>
                <p className="chart-subtext">
                  {isAr
                    ? 'توصية مخصصة لرفع جاهزيتك بناءً على حالة قاعدة البيانات'
                    : 'Personalized recommendation based on your live database state'}
                </p>
              </div>
              <span className="total-hours-tag">
                {isAr ? `اكتمال ${unifiedProfileStrength}%` : `${unifiedProfileStrength}% Complete`}
              </span>
            </div>

            <div className="next-action-highlight-box">
              <div className="next-action-head">
                <Sparkles size={17} color="#6847F5" />
                <strong>{smartAction.title}</strong>
              </div>
              <p>{smartAction.desc}</p>
              <button
                type="button"
                className="btn-continue-journey"
                onClick={() => onNavigate?.(smartAction.target)}
              >
                <span>{smartAction.btnLabel}</span>
                <ArrowRight size={15} />
              </button>
            </div>

            <div className="credentials-mini-summary">
              <div className="cred-mini-item">
                <GraduationCap size={16} color="#6847F5" />
                <span>
                  {isAr
                    ? `${userEducations.length} مؤهلات جامعية مسجّلة`
                    : `${userEducations.length} Academic Degree(s)`}
                </span>
              </div>
              <div className="cred-mini-item">
                <Award size={16} color="#16A34A" />
                <span>
                  {isAr
                    ? `${userCredentials.length} شهادات ومشاريع (${totalVerifiedProofs} موثقة)`
                    : `${userCredentials.length} Credentials (${totalVerifiedProofs} Verified)`}
                </span>
              </div>
            </div>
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
                  <strong>{aiInsights.dailyMission.topic}</strong>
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
                {aiInsights.dailyMission.question}
              </p>

              <div className="mission-options-list">
                {shuffledMission.options.map((opt, idx) => (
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
              <span className="total-hours-tag inline-clock-tag">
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
              <div>
                <h2 className="section-card-title">
                  {isAr ? 'شجرة مهاراتك المتتبعة' : 'Your Tracked Skill Tree'}
                </h2>
                <p className="chart-subtext">
                  {isAr
                    ? `${userSkills.length} مهارة مسجّلة في MySQL (${advSkillsCount} متقدم)`
                    : `${userSkills.length} skills synced from MySQL (${advSkillsCount} Advanced)`}
                </p>
              </div>
              <button
                type="button"
                className="shortcut-pill-btn"
                onClick={() => onNavigate?.('profile')}
              >
                {isAr ? 'تعديل المهارات' : 'Edit Skills'}
              </button>
            </div>

            {sortedTrackedSkills.length > 0 ? (
              <div className="skills-chips-list">
                {sortedTrackedSkills.map((skill) => (
                  <span
                    key={skill.id || skill.name}
                    className={`dashboard-skill-chip ${skill.pinned ? 'is-pinned' : ''}`}
                  >
                    {skill.pinned ? (
                      <Pin size={12} color="#6847F5" />
                    ) : (
                      <CheckCircle2 size={13} color="#16A34A" />
                    )}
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