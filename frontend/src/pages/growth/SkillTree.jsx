import React, { useState, useMemo, useEffect } from 'react';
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
import { resolveUserDomain } from '../../utils/domainEngine';
import {
  getProfileApi,
  updateProfileApi,
  getAssessmentsApi,
  getInterviewsApi,
  getDashboardApi
} from '../../utils/api';
import { useLanguage } from '../../utils/i18n';
import './SkillTree.css';

function buildDomainAxes(domain, userSkillsList, isAr) {
  const fieldLabel = domain.displayTitle || domain.title;
  const skillNames = userSkillsList.map((s) =>
    typeof s === 'string' ? s : s.name || s.skill_name || ''
  );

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
        label:
          domain.id === 'cybersecurity'
            ? isAr
              ? 'العمليات الأمنية'
              : 'Security Ops'
            : isAr
            ? 'البرمجة'
            : 'Programming',
        baseScore: 62,
        target: 88,
        keywords: ['python', 'java', 'c++', 'react', 'node.js', 'typescript', 'javascript', 'embedded c', 'linux', 'bash', 'computer science', 'software engineering', 'cybersecurity'],
        tip: isAr
          ? `أكمل تحديات ${fieldLabel} في صفحة اختبار المهارات لتعزيز درجة التنفيذ البرمجي الأساسية.`
          : `Complete ${fieldLabel} challenges in Skill Testing to strengthen your core implementation score.`
      },
      {
        id: 'database',
        label:
          domain.id === 'cybersecurity'
            ? isAr
              ? 'دفاع الشبكات'
              : 'Network Defense'
            : isAr
            ? 'قواعد البيانات'
            : 'Database & Data',
        baseScore: 58,
        target: 84,
        keywords: ['sql', 'database', 'pandas', 'power bi', 'data analysis', 'network security', 'wireshark', 'networking', 'cloud'],
        tip: isAr
          ? `أتقن ${domain.skills[1] || 'هندسة البيانات والأنظمة'} لسد هذه الفجوة المعرفية.`
          : `Master ${domain.skills[1] || 'core data & system architectures'} to close this competency gap.`
      },
      {
        id: 'problemSolving',
        label: isAr ? 'حل المشكلات' : 'Problem Solving',
        baseScore: 62,
        target: 86,
        keywords: ['algorithms', 'data structures', 'problem solving', 'machine learning', 'statistics', 'threat analysis', 'docker'],
        tip: isAr
          ? 'اجتز المستويين المتوسط والمتقدم في اختبار المهارات وسيناريوهات المقابلة التقنية.'
          : 'Pass Intermediate & Advanced levels in Skill Testing and Technical Interview scenarios.'
      },
      {
        id: 'communication',
        label: isAr ? 'التواصل' : 'Communication',
        baseScore: 60,
        target: 85,
        keywords: ['communication', 'agile', 'project management', 'business analysis', 'technical support'],
        tip: isAr
          ? 'تدرّب على مقابلات HR والتدريب العملي في المقابلة الذكية (خصوصاً الوضع الصوتي) لرفع الوضوح.'
          : 'Practice HR and Internship sessions in AI Interview (especially Voice mode) to boost clarity.'
      },
      {
        id: 'technicalKnowledge',
        label: isAr ? 'إتقان التخصص' : 'Domain Mastery',
        baseScore: 60,
        target: 85,
        keywords: domain.skills.map((s) => s.toLowerCase()),
        tip: isAr
          ? `وثّق شهادات ${fieldLabel} في ملفك الشخصي واجتز فحص المفاهيم في المقابلة التقنية.`
          : `Verify ${fieldLabel} credentials in your Profile and pass Technical Interview concept checks.`
      },
      {
        id: 'adaptability',
        label: isAr ? 'التكيّف والمرونة' : 'Adaptability',
        baseScore: 56,
        target: 80,
        keywords: ['git', 'iot', 'devops', 'rest apis', 'ui/ux', 'cloud', 'linux'],
        tip: isAr
          ? 'جرّب مساري المقابلة الكتابية والصوتية معاً لإثبات مرونتك المهنية.'
          : 'Practice both Written & Voice interview tracks to prove cross-functional adaptability.'
      }
    ];
  }

  const skill1 = skillNames[0] || domain.skills[0] || (isAr ? `أساسيات ${fieldLabel}` : `${fieldLabel} Core`);
  const skill2 = skillNames[1] || domain.skills[1] || (isAr ? 'الأساليب التطبيقية' : 'Applied Methods');
  const skill3 = skillNames[2] || domain.skills[2] || (isAr ? 'التحليل النقدي' : 'Critical Analysis');

  return [
    {
      id: 'coreSkill1',
      label: skill1.length > 20 ? `${skill1.slice(0, 18)}…` : skill1,
      baseScore: 62,
      target: 88,
      keywords: [skill1.toLowerCase(), ...domain.skills.map((s) => s.toLowerCase())],
      tip: isAr
        ? `أكمل تقييمات ${fieldLabel} في اختبار المهارات لتعزيز إتقانك في ${skill1}.`
        : `Complete ${fieldLabel} assessments in Skill Testing to strengthen your mastery in ${skill1}.`
    },
    {
      id: 'coreSkill2',
      label: skill2.length > 20 ? `${skill2.slice(0, 18)}…` : skill2,
      baseScore: 58,
      target: 84,
      keywords: [skill2.toLowerCase(), ...domain.skills.map((s) => s.toLowerCase())],
      tip: isAr
        ? `تدرّب على المهام التطبيقية ودراسات الحالة في ${skill2} لسد فجوة المهارة.`
        : `Practice applied tasks and case scenarios in ${skill2} to close this skill gap.`
    },
    {
      id: 'problemSolving',
      label: isAr ? 'التحليل النقدي' : 'Critical Analysis',
      baseScore: 62,
      target: 85,
      keywords: ['analysis', 'research', 'problem solving', 'strategy', 'criticism', skill3.toLowerCase()],
      tip: isAr
        ? `اجتز المستويين المتوسط والمتقدم في اختبار المهارات وسيناريوهات مقابلة ${fieldLabel}.`
        : `Pass Intermediate & Advanced levels in ${fieldLabel} Skill Testing and Interview scenarios.`
    },
    {
      id: 'communication',
      label: isAr ? 'التواصل' : 'Communication',
      baseScore: 60,
      target: 86,
      keywords: ['communication', 'writing', 'rhetoric', 'speaking', 'presentation', 'translation'],
      tip: isAr
        ? 'تدرّب على الجلسات الكتابية والصوتية في المقابلة الذكية لرفع الوضوح والإقناع.'
        : 'Practice Written and Voice sessions in AI Interview to boost clarity and persuasion.'
    },
    {
      id: 'technicalKnowledge',
      label: isAr ? 'المعرفة التخصصية' : 'Domain Knowledge',
      baseScore: 60,
      target: 84,
      keywords: [fieldLabel.toLowerCase(), ...domain.skills.map((s) => s.toLowerCase())],
      tip: isAr
        ? `وثّق شهادات ${fieldLabel} في ملفك الشخصي واجتز فحوصات المفاهيم التخصصية.`
        : `Verify ${fieldLabel} credentials in your Profile and pass domain concept checks.`
    },
    {
      id: 'adaptability',
      label: isAr ? 'التكيّف والمرونة' : 'Adaptability',
      baseScore: 56,
      target: 80,
      keywords: ['project', 'management', 'team', 'leadership', 'localization'],
      tip: isAr
        ? 'تدرّب على مسارات وصيغ مقابلات متعددة لإثبات تنوّع قدراتك المهنية.'
        : 'Practice multiple interview tracks and formats to prove career versatility.'
    }
  ];
}

function buildDomainTreeNodes(domain, axes, isAr) {
  const fieldLabel = domain.displayTitle || domain.title;
  return [
    {
      id: 'node-profile',
      tier: isAr ? 'المرحلة 01 · التأسيس' : 'STAGE 01 · FOUNDATION',
      title: isAr ? `معايرة الملف الشخصي لتخصص ${fieldLabel}` : `${fieldLabel} Profile Calibration`,
      axisId: 'technicalKnowledge',
      source: 'profile',
      boost: 6
    },
    {
      id: 'node-assess-beg',
      tier: isAr ? 'المرحلة 02 · التشخيص' : 'STAGE 02 · DIAGNOSTIC',
      title: isAr ? `اختبار ${fieldLabel} (مبتدئ ومتوسط)` : `Beginner & Intermediate ${fieldLabel} Exam`,
      axisId: axes[0].id,
      source: 'assessment',
      boost: 9
    },
    {
      id: 'node-db',
      tier: isAr ? 'المرحلة 03 · التطبيق العملي' : 'STAGE 03 · APPLIED CORE',
      title: isAr ? `إتقان ${domain.skills[1] || fieldLabel}` : `${domain.skills[1] || fieldLabel} Mastery`,
      axisId: axes[1].id,
      source: 'manual',
      boost: 8
    },
    {
      id: 'node-interview-tech',
      tier: isAr ? 'المرحلة 04 · المقابلة الذكية' : 'STAGE 04 · AI INTERVIEW',
      title: isAr ? `محاكاة مقابلة ${fieldLabel} و HR` : `${fieldLabel} & HR Mock Simulation`,
      axisId: 'communication',
      source: 'interview',
      boost: 10
    },
    {
      id: 'node-assess-adv',
      tier: isAr ? 'المرحلة 05 · الاحتراف' : 'STAGE 05 · MASTERY',
      title: isAr ? `مستويات ${fieldLabel} المتقدمة والخبيرة` : `Advanced & Expert ${fieldLabel} Levels`,
      axisId: 'problemSolving',
      source: 'assessment-adv',
      boost: 9
    },
    {
      id: 'node-adapt',
      tier: isAr ? 'المرحلة 06 · الجاهزية المهنية' : 'STAGE 06 · CAREER READY',
      title: isAr ? `الجاهزية المهنية الكاملة في ${fieldLabel}` : `Professional ${fieldLabel} Readiness`,
      axisId: 'adaptability',
      source: 'manual',
      boost: 10
    }
  ];
}

function SkillTree({ onNavigate }) {
  const { isAr } = useLanguage();

  const [userProfile, setUserProfile] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('pathfinder_user')) || {};
    } catch {
      return {};
    }
  });

  const [dbAssessments, setDbAssessments] = useState(null);
  const [dbInterviews, setDbInterviews] = useState(null);
  const [dbXp, setDbXp] = useState(null);
  const [syncingSkill, setSyncingSkill] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('pathfinder_token');
    if (!token) return;

    let isMounted = true;
    Promise.allSettled([
      getProfileApi(),
      getAssessmentsApi(),
      getInterviewsApi(),
      getDashboardApi()
    ]).then(([profRes, assessRes, intRes, dashRes]) => {
      if (!isMounted) return;

      if (profRes.status === 'fulfilled' && profRes.value?.user) {
        setUserProfile(profRes.value.user);
        localStorage.setItem('pathfinder_user', JSON.stringify(profRes.value.user));
      }
      if (assessRes.status === 'fulfilled' && assessRes.value) {
        setDbAssessments(assessRes.value);
      }
      if (intRes.status === 'fulfilled' && intRes.value) {
        setDbInterviews(intRes.value);
      }
      if (dashRes.status === 'fulfilled' && dashRes.value?.stats) {
        setDbXp(Number(dashRes.value.stats.xp || 0));
      }
    });

    return () => {
      isMounted = false;
    };
  }, []);

  const domain = useMemo(() => resolveUserDomain(userProfile), [userProfile]);
  const fieldLabel = domain.displayTitle || domain.title;

  const userSkillsArray = useMemo(
    () => (Array.isArray(userProfile.skills) ? userProfile.skills : []),
    [userProfile]
  );

  const baseAxes = useMemo(
    () => buildDomainAxes(domain, userSkillsArray, isAr),
    [domain, userSkillsArray, isAr]
  );

  const initialTreeNodes = useMemo(
    () => buildDomainTreeNodes(domain, baseAxes, isAr),
    [domain, baseAxes, isAr]
  );

  const liveMetrics = useMemo(() => {
    let totalPassedLevels = 0;
    let highestExamScore = 0;

    if (dbAssessments?.summary) {
      totalPassedLevels = Number(dbAssessments.summary.totalPassed || 0);
      const allSpecs = Object.values(dbAssessments.specializations || {});
      allSpecs.forEach((sp) => {
        Object.values(sp.scoresByLevel || {}).forEach((sc) => {
          if (Number(sc) > highestExamScore) highestExamScore = Number(sc);
        });
      });
    } else {
      const specializations = userProfile.assessmentProgress?.specializations || {};
      Object.values(specializations).forEach((spec) => {
        if (Array.isArray(spec.passedLevels)) {
          totalPassedLevels += spec.passedLevels.length;
        }
        if (typeof spec.latestScore === 'number' && spec.latestScore > highestExamScore) {
          highestExamScore = spec.latestScore;
        }
      });
    }

    let totalInterviewAttempts = 0;
    let passedInterviewsCount = 0;
    let avgInterviewOverall = 0;
    let sessionFormatsCount = 0;

    if (dbInterviews?.summary) {
      totalInterviewAttempts = Number(dbInterviews.summary.totalAnswered || 0);
      passedInterviewsCount = Number(dbInterviews.summary.totalPassed || 0);
      avgInterviewOverall = Number(dbInterviews.summary.averageScore || 0);
      sessionFormatsCount = Object.keys(dbInterviews.sessions || {}).length;
    } else {
      const interviewResults = Array.isArray(userProfile.interviewResults)
        ? userProfile.interviewResults
        : [];
      totalInterviewAttempts = interviewResults.length;
      passedInterviewsCount = interviewResults.filter(
        (r) => r.status === 'correct' || r.status === 'strong'
      ).length;
      if (interviewResults.length > 0) {
        avgInterviewOverall = Math.round(
          interviewResults.reduce((acc, r) => acc + (r.overall || 0), 0) / interviewResults.length
        );
      }
    }

    const verifiedSkillsCount = userSkillsArray.filter(
      (sk) => typeof sk === 'object' && Boolean(sk.verifiedBy || sk.verified_by)
    ).length;

    const verifiedProofs =
      (Array.isArray(userProfile.educations)
        ? userProfile.educations.filter((e) => Boolean(e.proofName)).length
        : 0) +
      (Array.isArray(userProfile.credentials) ? userProfile.credentials.length : 0);

    return {
      totalPassedLevels,
      highestExamScore,
      totalInterviewAttempts,
      passedInterviewsCount,
      avgInterviewOverall,
      sessionFormatsCount,
      userSkillsCount: userSkillsArray.length,
      verifiedSkillsCount,
      verifiedProofs
    };
  }, [dbAssessments, dbInterviews, userProfile, userSkillsArray]);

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
    const fieldLower = String(userProfile.fieldOfStudy || '').toLowerCase();

    return baseAxes.map((axis, idx) => {
      let profileBonus = 0;

      userSkillsArray.forEach((sk) => {
        const name = (typeof sk === 'string' ? sk : sk.name || '').toLowerCase();
        const tier = typeof sk === 'object' ? String(sk.level || 'Beginner') : 'Beginner';
        const isVerified = typeof sk === 'object' && Boolean(sk.verifiedBy || sk.verified_by);
        if (axis.keywords.some((kw) => name.includes(kw) || kw.includes(name))) {
          const tierPts = tier === 'Advanced' ? 8 : tier === 'Intermediate' ? 6 : 4;
          profileBonus += tierPts + (isVerified ? 3 : 0);
        }
      });

      if (axis.keywords.some((kw) => fieldLower.includes(kw))) {
        profileBonus += 4;
      }

      let assessmentBonus = 0;
      if (idx === 0 || axis.id === 'problemSolving' || axis.id === 'technicalKnowledge') {
        assessmentBonus += Math.min(14, liveMetrics.totalPassedLevels * 4);
        if (liveMetrics.highestExamScore >= 70) {
          assessmentBonus += 4;
        }
      }

      let interviewBonus = 0;
      if (axis.id === 'communication' && liveMetrics.avgInterviewOverall > 0) {
        interviewBonus += Math.round((liveMetrics.avgInterviewOverall / 100) * 15);
      }
      if (axis.id === 'adaptability') {
        interviewBonus += Math.min(14, liveMetrics.sessionFormatsCount * 5 + liveMetrics.passedInterviewsCount * 2);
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
  }, [baseAxes, userProfile, userSkillsArray, liveMetrics, treeNodes, simulatedBoosts]);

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
        title: isAr ? 'توثيق أول اختبار مهارات' : 'First Assessment Verified',
        subtitle: hasAssessment
          ? isAr
            ? `تم اجتياز ${liveMetrics.totalPassedLevels} مستوى · أعلى درجة: ${liveMetrics.highestExamScore}%`
            : `${liveMetrics.totalPassedLevels} level(s) passed · Peak: ${liveMetrics.highestExamScore}%`
          : isAr
          ? `اجتز أول مستوى في ${fieldLabel} داخل اختبار المهارات`
          : `Pass your first ${fieldLabel} level in Skill Testing`,
        xp: '+150 XP',
        icon: Award,
        tone: 'gold',
        unlocked: hasAssessment,
        statusText: hasAssessment
          ? isAr
            ? 'متزامن مع اختبارات MySQL'
            : 'Synced with MySQL Assessments'
          : isAr
          ? 'أكمل اختباراً واحداً في اختبار المهارات'
          : 'Complete 1 exam in Skill Testing'
      },
      {
        id: 'streak-4',
        title: isAr ? 'زخم مهني مستمر' : 'Active Career Momentum',
        subtitle: isAr
          ? 'نشاط متواصل في الملف الشخصي والتقييمات'
          : 'Consistent profile & assessment activity',
        xp: '+120 XP',
        icon: Flame,
        tone: 'orange',
        unlocked: hasStreak,
        statusText: hasStreak
          ? isAr
            ? 'سلسلة نشاط فعّالة'
            : 'Active Streak'
          : isAr
          ? 'ابدأ التدريب لتفعيل السلسلة'
          : 'Start practicing to ignite streak'
      },
      {
        id: 'interview-done',
        title: isAr ? 'جاهز للمقابلات الذكية' : 'AI Interview Ready',
        subtitle: hasInterview
          ? isAr
            ? `${liveMetrics.totalInterviewAttempts} إجابة · المتوسط: ${liveMetrics.avgInterviewOverall}%`
            : `${liveMetrics.totalInterviewAttempts} response(s) · Avg: ${liveMetrics.avgInterviewOverall}%`
          : isAr
          ? `أكمل إجابة في ${fieldLabel} داخل المقابلة الذكية`
          : `Complete a ${fieldLabel} answer in AI Interview`,
        xp: '+200 XP',
        icon: Target,
        tone: 'purple',
        unlocked: hasInterview,
        statusText: hasInterview
          ? isAr
            ? 'متزامن مع مقابلات MySQL'
            : 'Synced with MySQL Interviews'
          : isAr
          ? 'تدرّب على سؤال مقابلة واحد'
          : 'Practice 1 interview question'
      },
      {
        id: 'skill-boost',
        title: isAr ? 'نمو الكفاءة (+20%)' : 'Competency Growth (+20%)',
        subtitle: hasImprovement
          ? isAr
            ? `تقدم موثق في مهارات ${fieldLabel}`
            : `Verified skill progression in ${fieldLabel}`
          : isAr
          ? 'اجتز مستويين أو وثّق شهاداتك في الملف الشخصي'
          : 'Pass 2+ levels or verify profile credentials',
        xp: '+300 XP',
        icon: TrendingUp,
        tone: 'green',
        unlocked: hasImprovement,
        statusText: hasImprovement
          ? isAr
            ? 'تم تحقيق الإنجاز'
            : 'Milestone Reached'
          : isAr
          ? 'قيد التنفيذ'
          : 'In Progress'
      }
    ];
  }, [liveMetrics, fieldLabel, isAr]);

  const unlockedBadgesCount = badgesList.filter((b) => b.unlocked).length;
  const computedXp =
    unlockedBadgesCount * 150 +
    liveMetrics.totalPassedLevels * 50 +
    liveMetrics.passedInterviewsCount * 20;
  const displayXp = dbXp !== null ? Math.max(dbXp, computedXp) : computedXp;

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

  const handlePracticeBoost = async (axis) => {
    setSimulatedBoosts((prev) => ({
      ...prev,
      [axis.id]: Math.min(18, (prev[axis.id] || 0) + 5)
    }));

    const token = localStorage.getItem('pathfinder_token');
    if (!token || userSkillsArray.length === 0) return;

    const updatedSkills = userSkillsArray.map((sk) => {
      const name = typeof sk === 'string' ? sk : sk.name;
      const currentTier = typeof sk === 'object' ? String(sk.level || 'Beginner') : 'Beginner';
      const matchesAxis = axis.keywords.some((kw) =>
        String(name).toLowerCase().includes(kw) || kw.includes(String(name).toLowerCase())
      );
      if (matchesAxis) {
        const nextTier =
          currentTier === 'Beginner'
            ? 'Intermediate'
            : 'Advanced';
        return {
          ...(typeof sk === 'object' ? sk : { name }),
          name,
          level: nextTier
        };
      }
      return typeof sk === 'string' ? { name: sk, level: 'Beginner' } : sk;
    });

    setSyncingSkill(true);
    try {
      const res = await updateProfileApi({
        fullName: userProfile.fullName,
        headline: userProfile.headline,
        location: userProfile.location,
        fieldOfStudy: userProfile.fieldOfStudy,
        skills: updatedSkills
      });
      if (res?.user) {
        setUserProfile(res.user);
        localStorage.setItem('pathfinder_user', JSON.stringify(res.user));
      }
    } catch {
      // silent fallback
    } finally {
      setSyncingSkill(false);
    }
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
    <div className="skilltree-page-wrapper" dir={isAr ? 'rtl' : 'ltr'}>
      <div className="st-bg-glow st-bg-glow-1" />
      <div className="st-bg-glow st-bg-glow-2" />

      <div className="skilltree-container">
        <header className="skilltree-header-card">
          <div className="st-header-left">
            <div className="st-eyebrow-pill">
              <Sparkles size={13} />
              <span>
                {isAr
                  ? `تحليلات الكفاءات · ${fieldLabel}`
                  : `COMPETENCY ANALYTICS · ${fieldLabel.toUpperCase()}`}
              </span>
            </div>

            <div className="st-title-row">
              <div className="st-step-badge">
                <Layers size={20} />
              </div>
              <div>
                <h1 className="st-page-title">
                  {isAr ? (
                    <>
                      شجرة المهارات <span>والتقدم</span>
                    </>
                  ) : (
                    <>
                      Skill Tree & <span>Progress</span>
                    </>
                  )}
                </h1>
                <p className="st-page-subtitle">
                  {isAr
                    ? `رادار كفاءات ${fieldLabel} المباشر، تشخيص الفجوات من MySQL، وتتبع الإنجازات.`
                    : `Live ${fieldLabel} competency radar, MySQL gap diagnostics, and milestone progression.`}
                </p>
              </div>
            </div>
          </div>

          <div className="st-header-metrics">
            <div className="st-kpi-pill">
              <Sparkles size={16} />
              <div>
                <span>{isAr ? 'جاهزية الذكاء الاصطناعي' : 'AI READINESS'}</span>
                <strong>{averageReadiness}%</strong>
              </div>
            </div>

            <div className="st-kpi-pill">
              <Trophy size={16} />
              <div>
                <span>{isAr ? 'الأوسمة المكتسبة' : 'BADGES EARNED'}</span>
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
                <span>{isAr ? 'طوّر مهاراتك' : 'Boost Skills'}</span>
              </button>
            )}
          </div>
        </header>

        <div className="st-sync-strip">
          <div className="st-sync-item">
            <Brain size={15} />
            <span>
              <strong>{isAr ? 'اختبار المهارات:' : 'Skill Testing:'}</strong>{' '}
              {liveMetrics.totalPassedLevels > 0
                ? isAr
                  ? `تم اجتياز ${liveMetrics.totalPassedLevels} مستوى (الأعلى: ${liveMetrics.highestExamScore}%)`
                  : `${liveMetrics.totalPassedLevels} Level(s) Passed (Best: ${liveMetrics.highestExamScore}%)`
                : isAr
                ? `جاهز لبدء مستويات ${fieldLabel}`
                : `Ready to start ${fieldLabel} levels`}
            </span>
          </div>

          <div className="st-sync-item">
            <Mic size={15} />
            <span>
              <strong>{isAr ? 'المقابلة الذكية:' : 'AI Interview:'}</strong>{' '}
              {liveMetrics.totalInterviewAttempts > 0
                ? isAr
                  ? `${liveMetrics.totalInterviewAttempts} إجابة · المتوسط ${liveMetrics.avgInterviewOverall}%`
                  : `${liveMetrics.totalInterviewAttempts} Answer(s) · Avg ${liveMetrics.avgInterviewOverall}%`
                : isAr
                ? 'جاهز للتدريب الكتابي أو الصوتي'
                : 'Ready to practice Written or Voice'}
            </span>
          </div>

          <div className="st-sync-item">
            <ShieldCheck size={15} />
            <span>
              <strong>{isAr ? 'ملف MySQL:' : 'MySQL Profile:'}</strong>{' '}
              {isAr
                ? `${liveMetrics.userSkillsCount} مهارات (${liveMetrics.verifiedSkillsCount} موثّقة) · ${liveMetrics.verifiedProofs} شهادات`
                : `${liveMetrics.userSkillsCount} Skills (${liveMetrics.verifiedSkillsCount} Verified) · ${liveMetrics.verifiedProofs} Credentials`}
            </span>
          </div>
        </div>

        <div className="skilltree-main-grid">
          <section className="st-card st-radar-card">
            <div className="st-card-top-row">
              <div>
                <span className="st-kicker">{isAr ? 'رادار الكفاءات' : 'COMPETENCY RADAR'}</span>
                <h2 className="st-card-title">
                  {isAr ? `رادار مهارات ${fieldLabel}` : `${fieldLabel} Skills Radar`}
                </h2>
                <p className="st-card-hint">
                  {isAr
                    ? 'انقر على أي نقطة مهارة لفحص تحليل الفجوة والإجراءات الموصى بها.'
                    : 'Click any skill node to inspect gap diagnostics and recommended actions.'}
                </p>
              </div>

              <div className="st-radar-controls">
                <button
                  type="button"
                  className={`st-toggle-target-btn ${showTargetOverlay ? 'active' : ''}`}
                  onClick={() => setShowTargetOverlay(!showTargetOverlay)}
                >
                  <SlidersHorizontal size={13} />
                  <span>
                    {showTargetOverlay
                      ? isAr
                        ? 'إخفاء معيار الدور'
                        : 'Hide Role Target'
                      : isAr
                      ? 'مقارنة بمعيار الدور'
                      : 'Compare Role Target'}
                  </span>
                </button>

                {(Object.keys(simulatedBoosts).length > 0 ||
                  Object.keys(manualNodeOverrides).length > 0) && (
                  <button
                    type="button"
                    className="st-reset-btn"
                    onClick={handleResetSimulation}
                    title={isAr ? 'إعادة ضبط المحاكاة' : 'Reset simulated progress'}
                  >
                    <RotateCcw size={13} />
                  </button>
                )}
              </div>
            </div>

            <div className="st-radar-stage" dir="ltr">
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

              <div className="st-radar-legend" dir={isAr ? 'rtl' : 'ltr'}>
                <span className="legend-item">
                  <i className="dot-current"></i>{' '}
                  {isAr ? 'مستوى الإتقان الحالي' : 'Current Proficiency'}
                </span>
                {showTargetOverlay && (
                  <span className="legend-item">
                    <i className="dot-target"></i>{' '}
                    {isAr ? 'المعيار المستهدف للوظيفة' : 'Role Benchmark'}
                  </span>
                )}
              </div>
            </div>

            <div className="st-axis-inspector">
              <div className="st-inspector-top">
                <div>
                  <span className="st-inspector-tag">
                    {isAr ? 'الكفاءة المحددة' : 'SELECTED COMPETENCY'}
                  </span>
                  <h3>{selectedAxis.label}</h3>
                </div>
                <div className="st-inspector-scores">
                  <span className="curr-pill">
                    {isAr ? `الحالي: ${selectedAxis.score}%` : `Current: ${selectedAxis.score}%`}
                  </span>
                  <span className="targ-pill">
                    {isAr ? `المستهدف: ${selectedAxis.target}%` : `Target: ${selectedAxis.target}%`}
                  </span>
                </div>
              </div>

              <p className="st-inspector-tip">
                <Lightbulb
                  size={14}
                  style={{
                    verticalAlign: 'middle',
                    marginInlineEnd: 5,
                    color: '#6847F5'
                  }}
                />
                {selectedAxis.tip}
              </p>

              <div className="st-inspector-actions">
                <button
                  type="button"
                  className="st-sim-boost-btn"
                  onClick={() => handlePracticeBoost(selectedAxis)}
                  disabled={syncingSkill}
                >
                  <Zap size={14} />
                  <span>
                    {syncingSkill
                      ? isAr
                        ? 'جارٍ المزامنة...'
                        : 'Syncing...'
                      : isAr
                      ? '+5% تعزيز المهارة (MySQL)'
                      : '+5% Skill Boost (MySQL)'}
                  </span>
                </button>

                {onNavigate && (
                  <>
                    <button
                      type="button"
                      className="st-link-test-btn"
                      onClick={() => onNavigate('assessments')}
                    >
                      <span>{isAr ? 'اختبار المهارات' : 'Skill Testing'}</span>
                      <ArrowRight size={14} />
                    </button>

                    <button
                      type="button"
                      className="st-link-test-btn"
                      onClick={() => onNavigate('interviews')}
                    >
                      <span>{isAr ? 'المقابلة الذكية' : 'AI Interview'}</span>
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
                  <span className="st-kicker">
                    {isAr ? 'المكافآت والإنجازات' : 'REWARDS & MILESTONES'}
                  </span>
                  <h2 className="st-card-title">{isAr ? 'الأوسمة' : 'Achievements'}</h2>
                </div>
                <span className="st-xp-total">{displayXp} XP</span>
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
                        {badge.unlocked ? badge.xp : isAr ? 'مغلق' : 'Locked'}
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
                  <h2 className="st-card-title">
                    {isAr ? 'تحليل فجوات المهارات' : 'Skill Gap Analysis'}
                  </h2>
                </div>
                <span className="st-gap-count">
                  {isAr
                    ? `${prioritizedGaps.length} مجالات للتركيز`
                    : `${prioritizedGaps.length} Focus Areas`}
                </span>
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
                      <span className="st-gap-delta">
                        {isAr ? `-${item.gap}% للوصول للهدف` : `-${item.gap}% to target`}
                      </span>
                    </div>
                    <div className="st-gap-progress-track">
                      <div
                        className="st-gap-progress-fill"
                        style={{ width: `${item.score}%` }}
                      ></div>
                      <div
                        className="st-gap-target-marker"
                        style={{ left: `${item.target}%` }}
                        title={isAr ? `الهدف: ${item.target}%` : `Target: ${item.target}%`}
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
                <h2 className="st-card-title">
                  {isAr
                    ? 'شجرة التقدم التفاعلية للمهارات'
                    : 'Interactive Skill Progression Tree'}
                </h2>
              </div>
              <p className="st-card-hint">
                {isAr
                  ? 'متزامنة مع اختبارات ومقابلات MySQL — انقر على أي مرحلة لتبديل حالتها.'
                  : 'Synced with MySQL exams and interviews — click any milestone node to toggle status.'}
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
                    <span>{isAr ? 'اختبار المهارات' : 'Skill Testing'}</span>
                  </button>
                  <button
                    type="button"
                    className="st-nav-outline-btn"
                    onClick={() => onNavigate('interviews')}
                  >
                    <Compass size={15} />
                    <span>{isAr ? 'المقابلة الذكية' : 'AI Interview'}</span>
                  </button>
                  <button
                    type="button"
                    className="st-nav-outline-btn"
                    onClick={() => onNavigate('dashboard')}
                  >
                    <span>{isAr ? 'لوحة التحكم' : 'Dashboard'}</span>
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
                    <span className="st-node-xp">
                      {isAr ? `+${node.boost}% رادار` : `+${node.boost}% Radar`}
                    </span>
                  </div>

                  <h3 className="st-node-title">{node.title}</h3>

                  <div className="st-node-footer">
                    <span className="st-node-status-pill">
                      {isCompleted ? (
                        <>
                          <CheckCircle2 size={13} /> {isAr ? 'مكتمل' : 'Completed'}
                        </>
                      ) : isInProgress ? (
                        <>
                          <Zap size={13} />{' '}
                          {isAr ? 'قيد التنفيذ (انقر للإتمام)' : 'In Progress (Click to Complete)'}
                        </>
                      ) : (
                        <>
                          <Lock size={13} />{' '}
                          {isAr ? 'مغلق (انقر للفتح)' : 'Locked (Click to Unlock)'}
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