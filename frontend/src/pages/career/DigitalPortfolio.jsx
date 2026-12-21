import React, { useState, useMemo, useEffect } from 'react';
import {
  Share2,
  Download,
  Link2,
  Lock,
  Globe,
  CheckCircle2,
  Clock,
  Code2,
  Database,
  Network,
  FolderGit2,
  Award,
  Sparkles,
  Plus,
  ExternalLink,
  Copy,
  Check,
  ShieldCheck,
  FileText,
  X,
  Eye,
  Edit3,
  Briefcase,
  GraduationCap,
  Wand2,
  Target,
  Trash2,
  BarChart3,
  Mail,
  AlertCircle
} from 'lucide-react';
import { resolveUserDomain } from '../../utils/domainEngine';
import {
  getProfileApi,
  updateProfileApi,
  getAssessmentsApi,
  getInterviewsApi,
  getRoadmapApi,
  getPortfolioApi,
  savePortfolioApi
} from '../../utils/api';
import { useLanguage } from '../../utils/i18n';
import './DigitalPortfolio.css';

const PORTFOLIO_STORAGE_KEY = 'pathfinder_digital_portfolio_v2';

function DigitalPortfolio({ onNavigate }) {
  const langCtx = useLanguage() || {};
  const isAr =
    Boolean(langCtx.isAr) ||
    langCtx.lang === 'ar' ||
    langCtx.language === 'ar' ||
    document.documentElement.dir === 'rtl' ||
    localStorage.getItem('pathfinder_lang') === 'ar';

  const [userProfile, setUserProfile] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('pathfinder_user')) || {};
    } catch {
      return {};
    }
  });

  const [dbAssessments, setDbAssessments] = useState(null);
  const [dbInterviews, setDbInterviews] = useState(null);
  const [dbRoadmapTracks, setDbRoadmapTracks] = useState(null);

  const [portfolioPrefs, setPortfolioPrefs] = useState(() => {
    try {
      const raw = JSON.parse(localStorage.getItem(PORTFOLIO_STORAGE_KEY));
      if (raw && typeof raw === 'object') {
        return {
          isPublic: Boolean(raw.isPublic),
          customProjects: Array.isArray(raw.customProjects) ? raw.customProjects : [],
          linkedinUrl: raw.linkedinUrl || '',
          githubUrl: raw.githubUrl || '',
          executiveSummary: raw.executiveSummary || '',
          availability: raw.availability || 'Open to Opportunities'
        };
      }
    } catch {
      // Fallback defaults
    }
    return {
      isPublic: false,
      customProjects: [],
      linkedinUrl: '',
      githubUrl: '',
      executiveSummary: '',
      availability: 'Open to Opportunities'
    };
  });

  useEffect(() => {
    const token = localStorage.getItem('pathfinder_token');
    if (!token) return;

    Promise.allSettled([
      getProfileApi(),
      getAssessmentsApi(),
      getInterviewsApi(),
      getRoadmapApi(),
      getPortfolioApi()
    ]).then(([profRes, assessRes, intRes, roadRes, portRes]) => {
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
      if (roadRes.status === 'fulfilled' && roadRes.value?.tracks) {
        setDbRoadmapTracks(roadRes.value.tracks);
      }
      if (portRes.status === 'fulfilled' && portRes.value?.portfolio) {
        setPortfolioPrefs((prev) => {
          const merged = { ...prev, ...portRes.value.portfolio };
          localStorage.setItem(PORTFOLIO_STORAGE_KEY, JSON.stringify(merged));
          return merged;
        });
      }
    });
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(PORTFOLIO_STORAGE_KEY, JSON.stringify(portfolioPrefs));
    } catch (error) {
      console.error('Could not save digital portfolio settings:', error);
    }

    const token = localStorage.getItem('pathfinder_token');
    if (!token) return;

    const timeoutId = setTimeout(() => {
      savePortfolioApi(portfolioPrefs).catch((err) =>
        console.error('MySQL portfolio sync warning:', err)
      );
    }, 600);

    return () => clearTimeout(timeoutId);
  }, [portfolioPrefs]);

  const domain = useMemo(() => resolveUserDomain(userProfile), [userProfile]);
  const fieldLabel = domain.displayTitle || domain.title;

  const roadmapState = useMemo(() => {
    if (dbRoadmapTracks && Object.keys(dbRoadmapTracks).length > 0) {
      return { tracks: dbRoadmapTracks };
    }
    try {
      return (
        JSON.parse(localStorage.getItem('pathfinder_learning_roadmap_v5')) ||
        JSON.parse(localStorage.getItem('pathfinder_learning_roadmap_v2')) ||
        {}
      );
    } catch {
      return {};
    }
  }, [dbRoadmapTracks]);

  const [recruiterPreview, setRecruiterPreview] = useState(false);
  const [activeTab, setActiveTab] = useState('skills');
  const [copiedNotice, setCopiedNotice] = useState('');
  const [pitchCopied, setPitchCopied] = useState(false);
  const [showAddProjectModal, setShowAddProjectModal] = useState(false);
  const [showLinksModal, setShowLinksModal] = useState(false);

  const [newProject, setNewProject] = useState({
    title: '',
    tech: '',
    description: '',
    impactMetric: '',
    repoUrl: ''
  });

  const [targetRoleInput, setTargetRoleInput] = useState('');

  const displayName = userProfile.fullName || (isAr ? 'المرشح' : 'Candidate');
  const displayEmail = userProfile.email || '';
  const displayGoal =
    userProfile.goal ||
    userProfile.careerGoal ||
    (isAr ? 'التطوير المهني' : 'Career Development');
  const displayHeadline = userProfile.fieldOfStudy
    ? `${userProfile.fieldOfStudy} · ${displayGoal}`
    : `${fieldLabel} · ${displayGoal}`;

  const initials = useMemo(() => {
    return (
      displayName
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0].toUpperCase())
        .join('') || 'PF'
    );
  }, [displayName]);

  const portfolioSlug = useMemo(() => {
    return displayName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  }, [displayName]);

  const portfolioUrl = `https://pathfinder-ai.app/p/${portfolioSlug || 'candidate'}`;

  const assessmentAvg = Number(dbAssessments?.summary?.averageScore || 0);
  const totalPassedExams = Number(dbAssessments?.summary?.totalPassed || 0);
  const interviewAvg = Number(dbInterviews?.summary?.averageScore || 0);
  const interviewCount = Number(dbInterviews?.summary?.totalAnswered || 0);

  const roadmapCompletedDays = useMemo(() => {
    const tracks = roadmapState.tracks || {};
    let count = 0;
    Object.values(tracks).forEach((t) => {
      if (Array.isArray(t?.completedDays)) count += t.completedDays.length;
    });
    return count;
  }, [roadmapState]);

  const profileCompletion = Number(userProfile.completionPercentage || 0);

  const readinessIndex = useMemo(() => {
    const profilePart = profileCompletion * 0.25;
    const examPart = totalPassedExams > 0 ? assessmentAvg * 0.35 : 0;
    const interviewPart = interviewCount > 0 ? interviewAvg * 0.25 : 0;
    const roadmapPart = Math.min(15, (roadmapCompletedDays / 7) * 15);
    return Math.min(100, Math.round(profilePart + examPart + interviewPart + roadmapPart));
  }, [profileCompletion, totalPassedExams, assessmentAvg, interviewCount, interviewAvg, roadmapCompletedDays]);

  const defaultSummary = useMemo(() => {
    if (portfolioPrefs.executiveSummary) return portfolioPrefs.executiveSummary;
    if (userProfile.bio && userProfile.bio !== 'Passionate learner building real-world career skills.') {
      return userProfile.bio;
    }
    const userSkills = Array.isArray(userProfile.skills) ? userProfile.skills : [];
    const skillNames = userSkills
      .slice(0, 3)
      .map((s) => (typeof s === 'string' ? s : s.name))
      .join(isAr ? '، ' : ', ');

    if (isAr) {
      const skillText =
        userSkills.length > 0
          ? `مع التركيز على مهارات ${skillNames}`
          : `وبناء الكفاءات الأساسية في ${fieldLabel}`;
      return `مرشح متخصص في ${fieldLabel} (${displayGoal}) ${skillText}. يتتبع تقدمه المهني الموثق عبر منصة PATHFINDER AI (أتمّ ${roadmapCompletedDays} يوم من خريطة التعلم واجتاز ${totalPassedExams} اختبار مهارات).`;
    }

    const skillText =
      userSkills.length > 0
        ? `focusing on ${skillNames}`
        : `building core competencies in ${fieldLabel}`;
    return `${fieldLabel} candidate (${displayGoal}) ${skillText}. Currently tracking verified progress through PATHFINDER AI (${roadmapCompletedDays} roadmap day(s) completed, ${totalPassedExams} assessment(s) passed).`;
  }, [portfolioPrefs.executiveSummary, userProfile.bio, userProfile.skills, fieldLabel, displayGoal, roadmapCompletedDays, totalPassedExams, isAr]);

  const handlePolishExecutiveSummary = () => {
    const userSkills = Array.isArray(userProfile.skills) ? userProfile.skills : [];
    const topSkills =
      userSkills.length > 0
        ? userSkills
            .slice(0, 4)
            .map((s) => (typeof s === 'string' ? s : s.name))
            .join(isAr ? '، ' : ', ')
        : fieldLabel;

    if (isAr) {
      const examEvidenceAr =
        totalPassedExams > 0
          ? `مع اجتياز ${totalPassedExams} تقييم مهارات موثق بمتوسط ${assessmentAvg}%`
          : 'ويعمل بنشاط على بناء شهادات تقييم موثقة';
      const polishedAr = `مرشح طموح في مجال ${fieldLabel} يستهدف فرص "${displayGoal}". متمكن في ${topSkills}، ${examEvidenceAr} وأتمّ ${roadmapCompletedDays} مرحلة تعليمية عملية.`;
      setPortfolioPrefs((prev) => ({
        ...prev,
        executiveSummary: polishedAr
      }));
      return;
    }

    const examEvidence =
      totalPassedExams > 0
        ? `with ${totalPassedExams} verified assessment(s) averaging ${assessmentAvg}%`
        : `actively building verified assessment credentials`;
    const polished = `Motivated ${fieldLabel} candidate targeting "${displayGoal}" opportunities. Skilled in ${topSkills}, ${examEvidence} and ${roadmapCompletedDays} completed learning milestone(s).`;

    setPortfolioPrefs((prev) => ({
      ...prev,
      executiveSummary: polished
    }));
  };

  const verifiedSkillsList = useMemo(() => {
    const profileSkills = Array.isArray(userProfile.skills) ? userProfile.skills : [];
    const specs =
      dbAssessments?.specializations ||
      userProfile.assessmentProgress?.specializations ||
      {};

    if (profileSkills.length === 0) return [];

    return profileSkills.map((sk, idx) => {
      const name = typeof sk === 'string' ? sk : sk.name;
      const level = typeof sk === 'string' ? 'Beginner' : sk.level || 'Beginner';
      const verifiedTag = typeof sk === 'object' ? (sk.verifiedBy || sk.verified_by || '') : '';
      const lowerName = name.toLowerCase().trim();

      let matchedExamScore = null;
      if (verifiedTag) {
        const scoreMatch = String(verifiedTag).match(/(\d+)%/);
        matchedExamScore = scoreMatch ? Number(scoreMatch[1]) : 80;
      }

      Object.entries(specs).forEach(([specKey, specData]) => {
        if (Array.isArray(specData.passedLevels) && specData.passedLevels.length > 0) {
          const lowerSpec = specKey.toLowerCase().trim();
          const isDirectMatch =
            lowerSpec !== 'custom' &&
            lowerSpec !== domain.id.toLowerCase() &&
            (lowerName.includes(lowerSpec) || lowerSpec.includes(lowerName));

          if (isDirectMatch) {
            const scoresObj = specData.scoresByLevel || {};
            const best = Object.values(scoresObj).reduce(
              (m, v) => Math.max(m, Number(v) || 0),
              Number(specData.latestScore) || 0
            );
            if (best > 0) matchedExamScore = Math.max(matchedExamScore || 0, best);
          }
        }
      });

      const isVerified = matchedExamScore !== null || Boolean(verifiedTag);
      const declaredPct = level === 'Advanced' ? 85 : level === 'Intermediate' ? 60 : 35;

      const levelLabelAr =
        level === 'Advanced' ? 'متقدم' : level === 'Intermediate' ? 'متوسط' : 'مبتدئ';

      return {
        id: `skill-${idx}`,
        name,
        level,
        levelLabel: isAr ? levelLabelAr : level,
        verified: isVerified,
        score: isVerified ? (matchedExamScore || 80) : declaredPct,
        evidence: isVerified
          ? isAr
            ? `موثّق باختبار MySQL · ${verifiedTag || `الدرجة: ${matchedExamScore}%`}`
            : `MySQL Exam Verified · ${verifiedTag || `Score: ${matchedExamScore}%`}`
          : isAr
          ? `مُصرّح به ذاتياً (${levelLabelAr}) · لم يُختبر بعد`
          : `Self-Reported (${level}) · Not tested yet`
      };
    });
  }, [userProfile, dbAssessments, domain.id, isAr]);

  const verifiedSkillsCount = verifiedSkillsList.filter((s) => s.verified).length;

  const projectsList = useMemo(() => {
    const derivedProjects = [];
    const tracks = roadmapState.tracks || {};
    const activeDomainTrackKey = `domain_${domain.id}`;

    if (
      Array.isArray(tracks[activeDomainTrackKey]?.completedDays) &&
      tracks[activeDomainTrackKey].completedDays.includes(6)
    ) {
      derivedProjects.push({
        id: 'proj-domain-capstone',
        title: isAr
          ? `مشروع تطبيقي في ${fieldLabel}`
          : `${fieldLabel} Applied Portfolio Deliverable`,
        tech: domain.skills.slice(0, 3).join(' · '),
        description: isAr
          ? `إتمام دراسة الحالة العملية ومخرجات اليوم السادس في مسار ${fieldLabel}.`
          : `Completed Day 6 practical case brief and methodology deliverable in ${fieldLabel}.`,
        impactMetric: isAr ? 'موثّق · اليوم 6 من الخطة' : 'Roadmap Day 6 Verified',
        verified: true,
        isCustom: false
      });
    }

    if (Array.isArray(tracks.sql?.completedDays) && tracks.sql.completedDays.includes(6)) {
      derivedProjects.push({
        id: 'proj-sql-capstone',
        title: isAr
          ? 'قاعدة بيانات علائقية وتحليل مؤشرات الأداء SQL'
          : 'Relational E-Commerce & KPI Analytics Database',
        tech: 'SQL · Schema Design · KPI Queries',
        description: isAr
          ? 'إتمام المشروع المصغر لليوم السادس في SQL باستخدام استعلامات JOIN و GROUP BY.'
          : 'Completed Day 6 SQL mini project with JOIN, GROUP BY, and revenue reporting queries.',
        impactMetric: isAr ? 'موثّق · اليوم 6 SQL' : 'SQL Day 6 Verified',
        verified: true,
        isCustom: false
      });
    }

    if (Array.isArray(tracks.python?.completedDays) && tracks.python.completedDays.includes(6)) {
      derivedProjects.push({
        id: 'proj-py-capstone',
        title: isAr
          ? 'محلل درجات الطلاب والقيم المتطرفة بلغة Python'
          : 'Automated Student Grade & Outlier Analyzer',
        tech: 'Python · OOP · Unit Testing',
        description: isAr
          ? 'إتمام المشروع المصغر لليوم السادس بلغة Python لحساب التوزيعات الإحصائية.'
          : 'Completed Day 6 Python mini project computing statistical distributions.',
        impactMetric: isAr ? 'موثّق · اليوم 6 Python' : 'Python Day 6 Verified',
        verified: true,
        isCustom: false
      });
    }

    if (Array.isArray(tracks.career?.completedDays) && tracks.career.completedDays.includes(6)) {
      derivedProjects.push({
        id: 'proj-career-capstone',
        title: isAr
          ? 'عرض دراسة الحالة والسرد المهني (STAR)'
          : 'Career Case Pitch & Portfolio Narrative',
        tech: 'STAR Storytelling · Case Analysis',
        description: isAr
          ? 'إتمام المشروع المصغر لليوم السادس في التواصل المهني وتحضير المقابلات.'
          : 'Completed Day 6 Career Communication & STAR Prep mini project.',
        impactMetric: isAr ? 'موثّق · اليوم 6 المهني' : 'Career Day 6 Verified',
        verified: true,
        isCustom: false
      });
    }

    const userProjectCreds = (Array.isArray(userProfile.credentials) ? userProfile.credentials : [])
      .filter((c) => c.type === 'Project')
      .map((c, idx) => ({
        id: `profile-proj-${idx}`,
        title: c.title,
        tech: `${fieldLabel} · ${c.issuer || (isAr ? 'مشروع المرشح' : 'Candidate Project')}`,
        description: isAr
          ? `مشروع مضاف في الملف الشخصي (${c.year || '2026'}).`
          : `Project added in profile (${c.year || '2026'}).`,
        impactMetric: c.proofName
          ? isAr
            ? `إثبات: ${c.proofName}`
            : `Proof: ${c.proofName}`
          : isAr
          ? 'مدخل في الملف الشخصي'
          : 'Profile Entry',
        verified: Boolean(c.proofName),
        repoUrl: '',
        isCustom: false
      }));

    return [
      ...portfolioPrefs.customProjects.map((p) => ({ ...p, verified: Boolean(p.repoUrl), isCustom: true })),
      ...userProjectCreds,
      ...derivedProjects
    ];
  }, [roadmapState, portfolioPrefs.customProjects, userProfile.credentials, domain, fieldLabel, isAr]);

  const certificatesList = useMemo(() => {
    const userCreds = Array.isArray(userProfile.credentials) ? userProfile.credentials : [];
    const userEdus = Array.isArray(userProfile.educations) ? userProfile.educations : [];
    const specs =
      dbAssessments?.specializations ||
      userProfile.assessmentProgress?.specializations ||
      {};

    const items = [];

    userCreds
      .filter((c) => c.type !== 'Project')
      .forEach((cred, idx) => {
        items.push({
          id: `cred-${idx}`,
          title: cred.title,
          issuer: cred.issuer || (isAr ? 'جهة مانحة' : 'Issued Organization'),
          date: cred.year || '2026',
          verified: Boolean(cred.proofName),
          proofLabel: cred.proofName
            ? isAr
              ? `وثيقة موثقة (${cred.proofName})`
              : `Document Verified (${cred.proofName})`
            : isAr
            ? 'مدخل غير موثق (بدون مرفق إثبات)'
            : 'Unverified Entry (No proof attached)'
        });
      });

    userEdus.forEach((edu, idx) => {
      if (edu.degree || edu.institution) {
        items.push({
          id: `edu-${idx}`,
          title: edu.degree || fieldLabel,
          issuer: edu.institution || (isAr ? 'مؤسسة أكاديمية' : 'Academic Institution'),
          date: edu.year || edu.graduationYear || '2026',
          verified: Boolean(edu.proofName),
          proofLabel: edu.proofName
            ? isAr
              ? `كشف درجات موثق (${edu.proofName})`
              : `Transcript Verified (${edu.proofName})`
            : isAr
            ? 'سجل أكاديمي (غير موثق)'
            : 'Academic Record (Unverified)'
        });
      }
    });

    Object.entries(specs).forEach(([specKey, val]) => {
      if (Array.isArray(val.passedLevels) && val.passedLevels.length > 0) {
        const label =
          specKey === domain.id || specKey === 'custom'
            ? fieldLabel
            : specKey.toUpperCase();
        const scoresObj = val.scoresByLevel || {};
        const peakScore = Object.values(scoresObj).reduce(
          (max, v) => Math.max(max, Number(v) || 0),
          Number(val.latestScore) || 0
        );
        items.push({
          id: `exam-badge-${specKey}`,
          title: isAr
            ? `تقييم PATHFINDER الموثق: ${label}`
            : `PATHFINDER Verified Assessment: ${label}`,
          issuer: isAr
            ? 'محرك التقييم التشخيصي PATHFINDER AI (MySQL)'
            : 'PATHFINDER AI Diagnostic Engine (MySQL)',
          date: isAr ? `أعلى درجة: ${peakScore}%` : `Best Score: ${peakScore}%`,
          verified: true,
          proofLabel: isAr
            ? `تم اجتياز ${val.passedLevels.length} مستوى`
            : `${val.passedLevels.length} Level(s) Passed`
        });
      }
    });

    return items;
  }, [userProfile, domain.id, fieldLabel, dbAssessments, isAr]);

  const activeTargetRole = targetRoleInput.trim() || domain.roles?.[0]?.title || `${fieldLabel} Role`;

  const atsAnalysis = useMemo(() => {
    const roleWords = activeTargetRole.toLowerCase().split(/\s+/);
    const matchingSkills = verifiedSkillsList.filter((sk) => {
      const lower = sk.name.toLowerCase();
      return (
        roleWords.some((w) => w.length > 2 && lower.includes(w)) ||
        domain.skills.some((ds) => ds.toLowerCase() === lower)
      );
    });

    const verifiedBonus = verifiedSkillsCount * 10;
    const skillMatchPts = Math.min(45, matchingSkills.length * 12);
    const examPts = totalPassedExams > 0 ? Math.round(assessmentAvg * 0.25) : 0;
    const projectPts = Math.min(15, projectsList.length * 5);
    const matchPercent = Math.min(100, skillMatchPts + verifiedBonus + examPts + projectPts);

    const skillNames =
      verifiedSkillsList.length > 0
        ? verifiedSkillsList
            .slice(0, 4)
            .map((s) => s.name)
            .join(isAr ? '، ' : ', ')
        : fieldLabel;

    if (isAr) {
      const evidenceSentenceAr =
        totalPassedExams > 0 || projectsList.length > 0
          ? `يتضمن ملفي المهني ${totalPassedExams} تقييم مهارات موثق${
              assessmentAvg > 0 ? ` (بمتوسط ${assessmentAvg}%)` : ''
            } و${projectsList.length} مشروع عملي موثق.`
          : `أعمل حالياً على بناء ملفي المهني الموثق في ${fieldLabel} وقد أتممت ${roadmapCompletedDays} يوم من التدريب المنظم.`;

      const pitchAr = `السيد/ة مدير التوظيف المحترم/ة،\n\nأتقدم بطلبي هذا للتعبير عن اهتمامي بالانضمام إلى فريقكم في وظيفة ${activeTargetRole}. بفضل خلفيتي الأكاديمية في ${fieldLabel} وخبرتي العملية في ${skillNames}، أتطلع للمساهمة بفعالية في مشاريعكم.\n\n${evidenceSentenceAr}\n\nيمكنكم الاطلاع على ملفي المهني الرقمي المباشر عبر الرابط: ${portfolioUrl}\n\nمع خالص التقدير،\n${displayName}`;
      return { matchPercent, matchingSkills, pitch: pitchAr };
    }

    const evidenceSentence =
      totalPassedExams > 0 || projectsList.length > 0
        ? `My profile includes ${totalPassedExams} verified skill assessment(s)${
            assessmentAvg > 0 ? ` (${assessmentAvg}% average)` : ''
          } and ${projectsList.length} documented portfolio project(s).`
        : `I am actively building my verified portfolio in ${fieldLabel} and have completed ${roadmapCompletedDays} day(s) of structured training.`;

    const pitch = `Dear Hiring Manager,\n\nI am writing to express my interest in the ${activeTargetRole} position. With an academic focus in ${fieldLabel} and hands-on familiarity with ${skillNames}, I am eager to contribute to your team.\n\n${evidenceSentence}\n\nYou can view my live PATHFINDER AI profile here: ${portfolioUrl}\n\nSincerely,\n${displayName}`;

    return { matchPercent, matchingSkills, pitch };
  }, [
    activeTargetRole,
    verifiedSkillsList,
    domain.skills,
    verifiedSkillsCount,
    totalPassedExams,
    assessmentAvg,
    projectsList.length,
    fieldLabel,
    roadmapCompletedDays,
    portfolioUrl,
    displayName,
    isAr
  ]);

  const handleToggleVisibility = () => {
    setPortfolioPrefs((prev) => ({
      ...prev,
      isPublic: !prev.isPublic
    }));
  };

  const handleCopyLink = () => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(portfolioUrl).catch(() => {});
    }
    setCopiedNotice(isAr ? 'تم نسخ الرابط!' : 'Link Copied!');
    setTimeout(() => setCopiedNotice(''), 2500);
  };

  const handleSharePortfolio = () => {
    if (!portfolioPrefs.isPublic) {
      setPortfolioPrefs((prev) => ({ ...prev, isPublic: true }));
    }
    handleCopyLink();
  };

  const handleCopyPitch = () => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(atsAnalysis.pitch).catch(() => {});
    }
    setPitchCopied(true);
    setTimeout(() => setPitchCopied(false), 2500);
  };

  const handleDownloadPdf = () => {
    window.print();
  };

  const handleAddProjectSubmit = (e) => {
    e.preventDefault();
    if (!newProject.title.trim()) return;

    const created = {
      id: `custom-proj-${Date.now()}`,
      title: newProject.title.trim(),
      tech: newProject.tech.trim() || fieldLabel,
      description:
        newProject.description.trim() ||
        (isAr ? 'مشروع مضاف من قبل المرشح.' : 'Project added by candidate.'),
      impactMetric:
        newProject.impactMetric.trim() || (isAr ? 'مشروع المرشح' : 'Candidate Project'),
      repoUrl: newProject.repoUrl.trim()
    };

    setPortfolioPrefs((prev) => ({
      ...prev,
      customProjects: [created, ...prev.customProjects]
    }));

    setNewProject({ title: '', tech: '', description: '', impactMetric: '', repoUrl: '' });
    setShowAddProjectModal(false);
    setActiveTab('projects');
  };

  const handleDeleteCustomProject = (projId) => {
    setPortfolioPrefs((prev) => ({
      ...prev,
      customProjects: prev.customProjects.filter((p) => p.id !== projId)
    }));
  };

  const handleSaveLinksSubmit = async (e) => {
    e.preventDefault();
    setShowLinksModal(false);
    try {
      const token = localStorage.getItem('pathfinder_token');
      if (token) {
        await savePortfolioApi(portfolioPrefs);
        if (portfolioPrefs.executiveSummary) {
          const updatedUser = { ...userProfile, bio: portfolioPrefs.executiveSummary };
          const res = await updateProfileApi(updatedUser);
          if (res?.user) {
            setUserProfile(res.user);
            localStorage.setItem('pathfinder_user', JSON.stringify(res.user));
          }
        }
      }
    } catch {
      // Keep local state gracefully
    }
  };

  const getSkillIcon = (skillName) => {
    const lower = String(skillName || '').toLowerCase();
    if (lower.includes('sql') || lower.includes('data') || lower.includes('bi')) return Database;
    if (lower.includes('net') || lower.includes('cyber') || lower.includes('linux')) return Network;
    return Code2;
  };

  const avatarSrc = userProfile.profilePicture || userProfile.avatar;
  const uniName =
    userProfile.university ||
    (Array.isArray(userProfile.educations) && userProfile.educations[0]?.institution) ||
    '';

  return (
    <div className="portfolio-page-wrapper" dir={isAr ? 'rtl' : 'ltr'}>
      <div className="dp-bg-glow dp-glow-1" />
      <div className="dp-bg-glow dp-glow-2" />

      <div className="portfolio-container">
        <header className="portfolio-header-card no-print">
          <div className="dp-header-left">
            <div className="dp-eyebrow-pill">
              <Sparkles size={13} />
              <span>
                {isAr
                  ? `ملف مهني ببيانات حية · ${fieldLabel}`
                  : `LIVE DATA PORTFOLIO · ${fieldLabel.toUpperCase()}`}
              </span>
            </div>

            <div className="dp-title-row">
              <div className="dp-step-badge">
                <Award size={20} />
              </div>
              <div>
                <h1 className="dp-page-title">
                  {isAr ? (
                    <>
                      الملف المهني <span>الرقمي</span>
                    </>
                  ) : (
                    <>
                      Digital <span>Portfolio</span>
                    </>
                  )}
                </h1>
                <p className="dp-page-subtitle">
                  {isAr
                    ? 'مزامنة حية 100% مع MySQL · يعكس اختباراتك المكتملة ومقابلاتك وأيام خطة التعلم ووثائقك المرفوعة.'
                    : '100% real-time sync with MySQL · Reflects your actual completed exams, interviews, roadmap days, and uploaded proofs.'}
                </p>
              </div>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
              alignItems: isAr ? 'flex-start' : 'flex-end'
            }}
          >
            <div className="dp-visibility-pill-box">
              {recruiterPreview ? (
                <Eye size={15} color="#0284c7" />
              ) : (
                <Edit3 size={15} color="#6847F5" />
              )}
              <span>
                {isAr ? 'وضع العرض:' : 'View Mode:'}{' '}
                <strong>
                  {recruiterPreview
                    ? isAr
                      ? 'معاينة السيرة الذاتية لمسؤول التوظيف'
                      : 'Recruiter CV Preview'
                    : isAr
                    ? 'وضع تعديل المرشح'
                    : 'Candidate Edit Mode'}
                </strong>
              </span>
              <button
                type="button"
                className="dp-mini-switch-btn"
                onClick={() => setRecruiterPreview(!recruiterPreview)}
              >
                {recruiterPreview
                  ? isAr
                    ? 'العودة لوضع التعديل'
                    : 'Back to Edit Mode'
                  : isAr
                  ? 'معاينة كمسؤول توظيف'
                  : 'Preview as Recruiter'}
              </button>
            </div>

            <div className="dp-visibility-pill-box">
              <span className={`dp-status-dot ${portfolioPrefs.isPublic ? 'public' : 'private'}`} />
              <span>
                {isAr ? 'صلاحية الرابط:' : 'Link Access:'}{' '}
                <strong>
                  {portfolioPrefs.isPublic
                    ? isAr
                      ? 'عام'
                      : 'Public'
                    : isAr
                    ? 'خاص'
                    : 'Private'}
                </strong>
              </span>
              <button
                type="button"
                className="dp-mini-switch-btn"
                onClick={handleToggleVisibility}
              >
                {portfolioPrefs.isPublic
                  ? isAr
                    ? 'جعله خاصاً'
                    : 'Make Private'
                  : isAr
                  ? 'جعله عاماً'
                  : 'Make Public'}
              </button>
            </div>
          </div>
        </header>

        {recruiterPreview && (
          <div className="dp-recruiter-banner no-print">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Eye size={18} color="#38bdf8" />
              <span style={{ fontSize: '0.9rem' }}>
                <strong>
                  {isAr
                    ? 'معاينة مسؤول التوظيف مفعّلة:'
                    : 'Recruiter Public View Active:'}
                </strong>{' '}
                {isAr
                  ? 'تم إخفاء أزرار التعديل. يرى أصحاب العمل تقدمك الحقيقي والموثق فقط.'
                  : 'Edit buttons are hidden. Employers see only your real, verified progress.'}
              </span>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                className="dp-mini-switch-btn"
                onClick={handleDownloadPdf}
                style={{ background: '#6847F5', color: '#fff', border: 'none' }}
              >
                {isAr ? 'طباعة / حفظ كـ PDF' : 'Print / Save PDF CV'}
              </button>
              <button
                type="button"
                className="dp-mini-switch-btn"
                onClick={() => setRecruiterPreview(false)}
              >
                {isAr ? 'إنهاء المعاينة' : 'Exit Preview'}
              </button>
            </div>
          </div>
        )}

        <section className="dp-main-card">
          <div className="dp-profile-top-row">
            <div className="dp-candidate-identity">
              {avatarSrc ? (
                <img src={avatarSrc} alt={displayName} className="dp-avatar-img" />
              ) : (
                <div className="dp-avatar-fallback">{initials}</div>
              )}

              <div>
                <div className="dp-name-badge-row">
                  <h2 className="dp-candidate-name">{displayName}</h2>
                  {verifiedSkillsCount > 0 || certificatesList.some((c) => c.verified) ? (
                    <span className="dp-verified-profile-chip">
                      <ShieldCheck size={14} />{' '}
                      {isAr
                        ? `سجلات موثقة (${verifiedSkillsCount + certificatesList.filter((c) => c.verified).length})`
                        : `Verified Records (${verifiedSkillsCount + certificatesList.filter((c) => c.verified).length})`}
                    </span>
                  ) : (
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 5,
                        padding: '3px 10px',
                        borderRadius: 999,
                        background: '#FFFBEB',
                        border: '1px solid #FDE68A',
                        color: '#B45309',
                        fontSize: 11,
                        fontWeight: 700
                      }}
                    >
                      <Clock size={13} />{' '}
                      {isAr
                        ? 'بانتظار التوثيق (0 اختبارات مهارات مجتازة)'
                        : 'Verification Pending (0 Skill Exams Passed)'}
                    </span>
                  )}
                  <span
                    style={{
                      background: '#F2F0FF',
                      color: '#6847F5',
                      border: '1px solid #DDD6FE',
                      padding: '3px 10px',
                      borderRadius: 999,
                      fontSize: '0.75rem',
                      fontWeight: 600
                    }}
                  >
                    ●{' '}
                    {isAr && portfolioPrefs.availability === 'Open to Opportunities'
                      ? 'متاح لفرص العمل والتدريب'
                      : portfolioPrefs.availability}
                  </span>
                </div>
                <p className="dp-candidate-role">{displayHeadline}</p>
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: 12,
                    marginTop: 6,
                    fontSize: '0.82rem',
                    color: '#475569'
                  }}
                >
                  {uniName && (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                      <GraduationCap size={14} /> {uniName}
                    </span>
                  )}
                  {displayEmail && (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                      <Mail size={14} /> {displayEmail}
                    </span>
                  )}
                  {portfolioPrefs.linkedinUrl && (
                    <a
                      href={portfolioPrefs.linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                        color: '#0A66C2',
                        fontWeight: 600
                      }}
                    >
                      <Globe size={14} /> LinkedIn
                    </a>
                  )}
                  {portfolioPrefs.githubUrl && (
                    <a
                      href={portfolioPrefs.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                        color: '#101F55',
                        fontWeight: 600
                      }}
                    >
                      <Code2 size={14} /> GitHub / Work
                    </a>
                  )}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }} className="no-print">
              {!recruiterPreview && (
                <button
                  type="button"
                  className="dp-mini-switch-btn"
                  onClick={() => setShowLinksModal(true)}
                  style={{ padding: '10px 14px', fontWeight: 600 }}
                >
                  <Edit3 size={14} style={{ marginInlineEnd: 5, verticalAlign: 'middle' }} />
                  {isAr ? 'تعديل النبذة والروابط' : 'Edit CV Bio & Links'}
                </button>
              )}
              <button
                type="button"
                className="dp-share-btn"
                onClick={handleSharePortfolio}
              >
                <Share2 size={17} />
                <span>
                  {copiedNotice || (isAr ? 'مشاركة رابط الملف المهني' : 'Share Portfolio Link')}
                </span>
              </button>
            </div>
          </div>

          <div
            style={{
              background: '#F8F7FF',
              border: '1px solid #ECE9FE',
              borderRadius: 14,
              padding: '14px 18px'
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 6
              }}
            >
              <span
                style={{
                  fontSize: '0.76rem',
                  fontWeight: 700,
                  letterSpacing: '0.05em',
                  color: '#6847F5',
                  textTransform: 'uppercase'
                }}
              >
                {isAr ? 'الملخص المهني' : 'Career Summary'}
              </span>
              {!recruiterPreview && (
                <button
                  type="button"
                  onClick={handlePolishExecutiveSummary}
                  className="no-print dp-mini-switch-btn"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}
                >
                  <Wand2 size={13} />
                  <span>
                    {isAr
                      ? 'توليد ملخص من بياناتك الحقيقية'
                      : 'Generate Summary from Real Data'}
                  </span>
                </button>
              )}
            </div>
            <p style={{ margin: 0, color: '#101F55', fontSize: '0.9rem', lineHeight: 1.6 }}>
              {defaultSummary}
            </p>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: 12
            }}
          >
            <div
              style={{
                background: '#F2F0FF',
                border: '1px solid #DDD6FE',
                borderRadius: 12,
                padding: '12px 14px'
              }}
            >
              <div
                style={{
                  fontSize: '0.73rem',
                  fontWeight: 700,
                  color: '#6847F5',
                  textTransform: 'uppercase'
                }}
              >
                {isAr ? 'الجاهزية المحسوبة' : 'Calculated Readiness'}
              </div>
              <div style={{ fontSize: '1.45rem', fontWeight: 800, color: '#101F55', marginTop: 2 }}>
                {readinessIndex}%
              </div>
              <div style={{ fontSize: '0.75rem', color: '#475569' }}>
                {isAr
                  ? `الملف ${profileCompletion}% · ${roadmapCompletedDays}/7 أيام الخطة`
                  : `Profile ${profileCompletion}% · ${roadmapCompletedDays}/7 Roadmap Days`}
              </div>
            </div>

            <div
              style={{
                background: totalPassedExams > 0 ? '#F0FDF4' : '#F8FAFC',
                border: `1px solid ${totalPassedExams > 0 ? '#86EFAC' : '#E2E8F0'}`,
                borderRadius: 12,
                padding: '12px 14px'
              }}
            >
              <div
                style={{
                  fontSize: '0.73rem',
                  fontWeight: 700,
                  color: totalPassedExams > 0 ? '#15803D' : '#64748B',
                  textTransform: 'uppercase'
                }}
              >
                {isAr ? 'متوسط اختبار المهارات' : 'Skill Testing Avg'}
              </div>
              <div
                style={{
                  fontSize: '1.45rem',
                  fontWeight: 800,
                  color: totalPassedExams > 0 ? '#14532D' : '#334155',
                  marginTop: 2
                }}
              >
                {totalPassedExams > 0 ? `${assessmentAvg}%` : '0%'}
              </div>
              <div
                style={{
                  fontSize: '0.75rem',
                  color: totalPassedExams > 0 ? '#16A34A' : '#64748B'
                }}
              >
                {totalPassedExams > 0
                  ? isAr
                    ? `تم اجتياز ${totalPassedExams} اختبار`
                    : `${totalPassedExams} Exam(s) Passed`
                  : isAr
                  ? 'لم يُكمل أي اختبار بعد'
                  : '0 Exams Completed Yet'}
              </div>
            </div>

            <div
              style={{
                background: interviewCount > 0 ? '#F5F3FF' : '#F8FAFC',
                border: `1px solid ${interviewCount > 0 ? '#DDD6FE' : '#E2E8F0'}`,
                borderRadius: 12,
                padding: '12px 14px'
              }}
            >
              <div
                style={{
                  fontSize: '0.73rem',
                  fontWeight: 700,
                  color: interviewCount > 0 ? '#6D28D9' : '#64748B',
                  textTransform: 'uppercase'
                }}
              >
                {isAr ? 'متوسط المقابلة الذكية' : 'AI Interview Avg'}
              </div>
              <div
                style={{
                  fontSize: '1.45rem',
                  fontWeight: 800,
                  color: interviewCount > 0 ? '#4C1D95' : '#334155',
                  marginTop: 2
                }}
              >
                {interviewCount > 0 ? `${interviewAvg}%` : '0%'}
              </div>
              <div
                style={{
                  fontSize: '0.75rem',
                  color: interviewCount > 0 ? '#7C3AED' : '#64748B'
                }}
              >
                {interviewCount > 0
                  ? isAr
                    ? `تمت الإجابة على ${interviewCount} سؤال`
                    : `${interviewCount} Question(s) Answered`
                  : isAr
                  ? 'لم تُجرَ أي مقابلة بعد'
                  : '0 Interviews Taken Yet'}
              </div>
            </div>

            <div
              style={{
                background: '#F8FAFC',
                border: '1px solid #E2E8F0',
                borderRadius: 12,
                padding: '12px 14px'
              }}
            >
              <div
                style={{
                  fontSize: '0.73rem',
                  fontWeight: 700,
                  color: '#475569',
                  textTransform: 'uppercase'
                }}
              >
                {isAr ? 'أدلة الملف المهني' : 'Portfolio Evidence'}
              </div>
              <div style={{ fontSize: '1.45rem', fontWeight: 800, color: '#101F55', marginTop: 2 }}>
                {projectsList.length + certificatesList.length}
              </div>
              <div style={{ fontSize: '0.75rem', color: '#64748B' }}>
                {isAr
                  ? `${projectsList.length} مشاريع · ${certificatesList.length} سجلات موثقة`
                  : `${projectsList.length} Project(s) · ${certificatesList.length} Record(s)`}
              </div>
            </div>
          </div>

          {!recruiterPreview && (
            <div className="dp-tabs-bar no-print">
              <button
                type="button"
                className={`dp-tab-btn ${activeTab === 'skills' ? 'active' : ''}`}
                onClick={() => setActiveTab('skills')}
              >
                {isAr
                  ? `المهارات (${verifiedSkillsList.length})`
                  : `Skills (${verifiedSkillsList.length})`}
              </button>

              <button
                type="button"
                className={`dp-tab-btn ${activeTab === 'projects' ? 'active' : ''}`}
                onClick={() => setActiveTab('projects')}
              >
                {isAr
                  ? `المشاريع (${projectsList.length})`
                  : `Projects (${projectsList.length})`}
              </button>

              <button
                type="button"
                className={`dp-tab-btn ${activeTab === 'certificates' ? 'active' : ''}`}
                onClick={() => setActiveTab('certificates')}
              >
                {isAr
                  ? `الشهادات والتعليم (${certificatesList.length})`
                  : `Credentials & Education (${certificatesList.length})`}
              </button>

              <button
                type="button"
                className={`dp-tab-btn ${activeTab === 'pitch' ? 'active' : ''}`}
                onClick={() => setActiveTab('pitch')}
              >
                <Target size={14} style={{ marginInlineEnd: 5, verticalAlign: 'middle' }} />
                {isAr ? 'خطاب التقديم الذكي وتوافق ATS' : 'AI Job Pitch & ATS Match'}
              </button>

              <button
                type="button"
                className="dp-add-project-inline-btn"
                onClick={() => setShowAddProjectModal(true)}
              >
                <Plus size={14} />
                <span>{isAr ? 'إضافة مشروع' : 'Add Project'}</span>
              </button>
            </div>
          )}

          <div className="dp-content-split">
            <div className="dp-items-panel">
              {(recruiterPreview || activeTab === 'skills') && (
                <div className="dp-items-stack" style={{ marginBottom: recruiterPreview ? 24 : 0 }}>
                  {recruiterPreview && (
                    <h3 className="dp-cv-section-heading">
                      {isAr ? 'المهارات وحالة التوثيق' : 'Skills & Verification Status'}
                    </h3>
                  )}

                  {verifiedSkillsList.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '24px 16px', color: '#64748b' }}>
                      <AlertCircle size={26} style={{ marginBottom: 8, color: '#6847F5' }} />
                      <p style={{ margin: '0 0 10px 0', fontWeight: 600 }}>
                        {isAr
                          ? 'لم تتم إضافة أي مهارات إلى ملفك الشخصي بعد.'
                          : 'No skills added to your profile yet.'}
                      </p>
                      {onNavigate && !recruiterPreview && (
                        <button
                          type="button"
                          className="dp-mini-switch-btn"
                          onClick={() => onNavigate('profile')}
                        >
                          {isAr ? 'أضف مهاراتك في الملف الشخصي ←' : 'Add Skills in Profile →'}
                        </button>
                      )}
                    </div>
                  ) : (
                    verifiedSkillsList.map((skill) => {
                      const IconComp = getSkillIcon(skill.name);
                      return (
                        <div key={skill.id} className="dp-item-row">
                          <div className="dp-item-left" style={{ flex: 1 }}>
                            <div className="dp-item-icon-box">
                              <IconComp size={22} />
                            </div>
                            <div style={{ flex: 1 }}>
                              <div
                                style={{
                                  display: 'flex',
                                  justifyContent: 'space-between',
                                  alignItems: 'center'
                                }}
                              >
                                <h3 className="dp-item-title">{skill.name}</h3>
                                <span
                                  style={{
                                    fontSize: '0.78rem',
                                    fontWeight: 700,
                                    color: skill.verified ? '#15803D' : '#64748B'
                                  }}
                                >
                                  {skill.verified
                                    ? isAr
                                      ? `درجة الاختبار ${skill.score}%`
                                      : `${skill.score}% Exam Score`
                                    : isAr
                                    ? `مستوى ${skill.levelLabel}`
                                    : `${skill.level} Level`}
                                </span>
                              </div>
                              <p className="dp-item-sub">{skill.evidence}</p>
                              <div
                                style={{
                                  width: '100%',
                                  height: 6,
                                  background: '#E2E8F0',
                                  borderRadius: 99,
                                  marginTop: 6,
                                  overflow: 'hidden'
                                }}
                              >
                                <div
                                  style={{
                                    width: `${skill.score}%`,
                                    height: '100%',
                                    background: skill.verified ? '#16A34A' : '#94A3B8',
                                    borderRadius: 99
                                  }}
                                />
                              </div>
                            </div>
                          </div>

                          {skill.verified ? (
                            <span className="dp-verified-pill" style={{ marginInlineStart: 12 }}>
                              <CheckCircle2 size={14} />
                              <span>{isAr ? 'موثّق' : 'Verified'}</span>
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => onNavigate && onNavigate('assessments')}
                              title={
                                isAr
                                  ? 'خُض اختبار المهارات لتوثيق هذه المهارة'
                                  : 'Take Skill Test to verify this skill'
                              }
                              style={{
                                marginInlineStart: 12,
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 5,
                                padding: '6px 12px',
                                borderRadius: 999,
                                border: '1px solid #CBD5E1',
                                background: '#F8FAFC',
                                color: '#475569',
                                fontSize: '11.5px',
                                fontWeight: 700,
                                cursor: 'pointer',
                                whiteSpace: 'nowrap'
                              }}
                            >
                              <Clock size={13} />
                              <span>
                                {isAr ? 'غير موثّق · اختبر الآن' : 'Unverified · Test Now'}
                              </span>
                            </button>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              )}

              {(recruiterPreview || activeTab === 'projects') && (
                <div className="dp-items-stack" style={{ marginBottom: recruiterPreview ? 24 : 0 }}>
                  {recruiterPreview && (
                    <h3 className="dp-cv-section-heading">
                      {isAr ? 'المشاريع والمخرجات العملية' : 'Projects & Practical Deliverables'}
                    </h3>
                  )}

                  {projectsList.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '24px 16px', color: '#64748b' }}>
                      <FolderGit2 size={26} style={{ marginBottom: 8, color: '#6847F5' }} />
                      <p style={{ margin: '0 0 10px 0', fontWeight: 600 }}>
                        {isAr
                          ? 'لا توجد مشاريع مسجلة بعد. أكمل اليوم السادس في خريطة التعلم أو أضف مشروعاً حقيقياً.'
                          : 'No projects recorded yet. Complete Day 6 in your Learning Roadmap or add a real project.'}
                      </p>
                      {!recruiterPreview && (
                        <button
                          type="button"
                          className="dp-mini-switch-btn"
                          onClick={() => setShowAddProjectModal(true)}
                        >
                          {isAr ? '+ أضف مشروعك الأول' : '+ Add Your First Project'}
                        </button>
                      )}
                    </div>
                  ) : (
                    projectsList.map((proj) => (
                      <div key={proj.id} className="dp-item-row project-row">
                        <div className="dp-item-left">
                          <div className="dp-item-icon-box">
                            <FolderGit2 size={22} />
                          </div>
                          <div>
                            <div
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 8,
                                flexWrap: 'wrap'
                              }}
                            >
                              <h3 className="dp-item-title">{proj.title}</h3>
                              {proj.impactMetric && (
                                <span
                                  style={{
                                    background: '#F2F0FF',
                                    color: '#6847F5',
                                    fontSize: '0.73rem',
                                    fontWeight: 700,
                                    padding: '2px 8px',
                                    borderRadius: 6
                                  }}
                                >
                                  {proj.impactMetric}
                                </span>
                              )}
                            </div>
                            <span className="dp-project-tech">{proj.tech}</span>
                            <p className="dp-item-sub">{proj.description}</p>
                          </div>
                        </div>

                        <div className="dp-project-right">
                          {proj.verified ? (
                            <span className="dp-verified-pill">
                              <CheckCircle2 size={14} />
                              <span>{isAr ? 'موثّق' : 'Verified'}</span>
                            </span>
                          ) : (
                            <span
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 5,
                                padding: '5px 12px',
                                borderRadius: 999,
                                border: '1px solid #CBD5E1',
                                background: '#F8FAFC',
                                color: '#475569',
                                fontSize: '11.5px',
                                fontWeight: 700
                              }}
                            >
                              {isAr ? 'مضاف ذاتياً' : 'Self-Added'}
                            </span>
                          )}
                          {proj.repoUrl && (
                            <a
                              href={proj.repoUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="dp-repo-link"
                            >
                              <span>{isAr ? 'معاينة / الكود' : 'Live / Code'}</span>
                              <ExternalLink size={12} />
                            </a>
                          )}
                          {!recruiterPreview && proj.isCustom && (
                            <button
                              type="button"
                              onClick={() => handleDeleteCustomProject(proj.id)}
                              style={{
                                background: '#FEF2F2',
                                color: '#DC2626',
                                border: '1px solid #FECACA',
                                borderRadius: 6,
                                padding: '4px 8px',
                                fontSize: '0.74rem',
                                cursor: 'pointer',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 4
                              }}
                            >
                              <Trash2 size={12} /> {isAr ? 'حذف' : 'Remove'}
                            </button>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {(recruiterPreview || activeTab === 'certificates') && (
                <div className="dp-items-stack">
                  {recruiterPreview && (
                    <h3 className="dp-cv-section-heading">
                      {isAr ? 'التعليم والشهادات الموثقة' : 'Education & Verified Credentials'}
                    </h3>
                  )}

                  {certificatesList.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '24px 16px', color: '#64748b' }}>
                      <Award size={26} style={{ marginBottom: 8, color: '#6847F5' }} />
                      <p style={{ margin: '0 0 10px 0', fontWeight: 600 }}>
                        {isAr
                          ? 'لم تُسجّل أي شهادات أو درجات علمية أو اختبارات مجتازة بعد.'
                          : 'No certificates, degrees, or passed exam badges recorded yet.'}
                      </p>
                      {onNavigate && !recruiterPreview && (
                        <div style={{ display: 'flex', justifyContent: 'center', gap: 8 }}>
                          <button
                            type="button"
                            className="dp-mini-switch-btn"
                            onClick={() => onNavigate('assessments')}
                          >
                            {isAr ? 'خُض اختبار المهارات ←' : 'Take Skill Test →'}
                          </button>
                          <button
                            type="button"
                            className="dp-mini-switch-btn"
                            onClick={() => onNavigate('profile')}
                          >
                            {isAr ? 'ارفع الإثبات في الملف الشخصي ←' : 'Upload Proof in Profile →'}
                          </button>
                        </div>
                      )}
                    </div>
                  ) : (
                    certificatesList.map((cert) => (
                      <div key={cert.id} className="dp-item-row">
                        <div className="dp-item-left">
                          <div className="dp-item-icon-box">
                            <Award size={22} />
                          </div>
                          <div>
                            <h3 className="dp-item-title">{cert.title}</h3>
                            <p className="dp-item-sub">
                              {cert.issuer} · {cert.date} ({cert.proofLabel})
                            </p>
                          </div>
                        </div>

                        {cert.verified ? (
                          <span className="dp-verified-pill">
                            <FileText size={14} />
                            <span>{isAr ? 'موثّق' : 'Verified'}</span>
                          </span>
                        ) : (
                          <span
                            style={{
                              padding: '5px 12px',
                              borderRadius: 999,
                              border: '1px solid #CBD5E1',
                              background: '#F8FAFC',
                              color: '#64748B',
                              fontSize: '11.5px',
                              fontWeight: 700
                            }}
                          >
                            {isAr ? 'بدون مرفق إثبات' : 'No Proof Attached'}
                          </span>
                        )}
                      </div>
                    ))
                  )}
                </div>
              )}

              {!recruiterPreview && activeTab === 'pitch' && (
                <div
                  style={{
                    background: '#F8F7FF',
                    border: '1px solid #ECE9FE',
                    borderRadius: 16,
                    padding: 20
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                    <BarChart3 size={20} color="#6847F5" />
                    <h3 style={{ margin: 0, fontSize: '1.05rem', color: '#101F55' }}>
                      {isAr
                        ? 'توافق ATS وخطاب التقديم المبني على بياناتك الحقيقية'
                        : 'Real-Data ATS Match & Cover Pitch'}
                    </h3>
                  </div>

                  <p style={{ fontSize: '0.86rem', color: '#475569', marginBottom: 14 }}>
                    {isAr
                      ? `محسوب بدقة من مهارات ملفك في MySQL والاختبارات المجتازة (${totalPassedExams}) والمشاريع المنجزة (${projectsList.length}).`
                      : `Calculated strictly from your current MySQL profile skills, passed exams (${totalPassedExams}), and projects (${projectsList.length}).`}
                  </p>

                  <div style={{ display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap' }}>
                    <input
                      type="text"
                      value={targetRoleInput}
                      onChange={(e) => setTargetRoleInput(e.target.value)}
                      placeholder={
                        isAr
                          ? `المسمى الوظيفي المستهدف (الافتراضي: ${domain.roles?.[0]?.title || fieldLabel})`
                          : `Target Job Title (default: ${domain.roles?.[0]?.title || fieldLabel})`
                      }
                      style={{
                        flex: 1,
                        minWidth: 220,
                        padding: '10px 14px',
                        borderRadius: 10,
                        border: '1.5px solid #DDD6FE',
                        fontSize: '0.9rem'
                      }}
                    />
                    <div
                      style={{
                        background: atsAnalysis.matchPercent >= 60 ? '#F0FDF4' : '#FFFBEB',
                        border: `1px solid ${atsAnalysis.matchPercent >= 60 ? '#86EFAC' : '#FDE68A'}`,
                        color: atsAnalysis.matchPercent >= 60 ? '#15803D' : '#B45309',
                        padding: '10px 16px',
                        borderRadius: 10,
                        fontWeight: 700,
                        fontSize: '0.9rem',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6
                      }}
                    >
                      <CheckCircle2 size={16} />
                      <span>
                        {isAr
                          ? `الملاءمة الفعلية للدور: ${atsAnalysis.matchPercent}%`
                          : `Actual Role Fit: ${atsAnalysis.matchPercent}%`}
                      </span>
                    </div>
                  </div>

                  <div
                    style={{
                      marginBottom: 10,
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center'
                    }}
                  >
                    <strong style={{ fontSize: '0.84rem', color: '#101F55' }}>
                      {isAr ? 'خطاب التقديم المخصص:' : 'Tailored Cover Pitch:'}
                    </strong>
                    <button
                      type="button"
                      onClick={handleCopyPitch}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                        background: '#6847F5',
                        color: '#fff',
                        border: 'none',
                        borderRadius: 8,
                        padding: '6px 12px',
                        fontSize: '0.8rem',
                        fontWeight: 600,
                        cursor: 'pointer'
                      }}
                    >
                      {pitchCopied ? <Check size={14} /> : <Copy size={14} />}
                      <span>
                        {pitchCopied
                          ? isAr
                            ? 'تم النسخ!'
                            : 'Copied!'
                          : isAr
                          ? 'نسخ خطاب التقديم'
                          : 'Copy Cover Pitch'}
                      </span>
                    </button>
                  </div>

                  <pre
                    style={{
                      whiteSpace: 'pre-wrap',
                      fontFamily: 'inherit',
                      background: '#fff',
                      border: '1px solid #DDD6FE',
                      borderRadius: 12,
                      padding: 14,
                      fontSize: '0.86rem',
                      lineHeight: 1.6,
                      color: '#101F55',
                      margin: 0
                    }}
                  >
                    {atsAnalysis.pitch}
                  </pre>
                </div>
              )}
            </div>

            <aside className="dp-actions-sidebar no-print">
              <button
                type="button"
                className="dp-action-card-btn"
                onClick={() => {
                  setRecruiterPreview(true);
                  setTimeout(() => handleDownloadPdf(), 150);
                }}
              >
                <div className="dp-action-icon">
                  <Download size={20} />
                </div>
                <div className="dp-action-text">
                  <strong>{isAr ? 'تصدير سيرة ذاتية رسمية PDF' : 'Export Official PDF CV'}</strong>
                  <span>
                    {isAr ? 'طباعة الملف المهني الموثق' : 'Print real verified portfolio'}
                  </span>
                </div>
              </button>

              <div
                style={{
                  background: 'linear-gradient(135deg, #EFF6FF 0%, #F8FAFC 100%)',
                  border: '1.5px solid #BFDBFE',
                  borderRadius: 14,
                  padding: 14,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div
                    style={{
                      background: '#0A66C2',
                      color: '#fff',
                      width: 34,
                      height: 34,
                      borderRadius: 9,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 800,
                      fontSize: '0.95rem',
                      flexShrink: 0
                    }}
                  >
                    in
                  </div>
                  <div>
                    <strong style={{ fontSize: '0.88rem', color: '#1E3A8A', display: 'block' }}>
                      {isAr ? 'تكامل LinkedIn المهني' : 'LinkedIn Career Sync'}
                    </strong>
                    <span style={{ fontSize: '0.75rem', color: '#475569' }}>
                      {isAr
                        ? 'أضف شهاداتك الموثقة أو شارك ملفك للشركات'
                        : 'Add verified credentials or share with recruiters'}
                    </span>
                  </div>
                </div>

                <a
                  href={`https://www.linkedin.com/profile/add?startTask=CERTIFICATION_NAME&name=${encodeURIComponent(
                    `${fieldLabel} Verified Readiness (${readinessIndex}%)`
                  )}&organizationName=${encodeURIComponent('PATHFINDER AI')}&issueYear=${new Date().getFullYear()}&issueMonth=${
                    new Date().getMonth() + 1
                  }&certUrl=${encodeURIComponent(portfolioUrl)}&certId=${encodeURIComponent(
                    `PF-${portfolioSlug.toUpperCase() || 'VERIFIED'}`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    background: '#0A66C2',
                    color: '#fff',
                    textDecoration: 'none',
                    borderRadius: 10,
                    padding: '9px 12px',
                    fontSize: '0.81rem',
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 6
                  }}
                >
                  <Award size={15} />
                  <span>
                    {isAr ? 'أضف كشهادة موثقة إلى LinkedIn' : 'Add Certification to LinkedIn'}
                  </span>
                </a>

                <a
                  href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
                    portfolioUrl
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    if (!portfolioPrefs.isPublic) {
                      setPortfolioPrefs((prev) => ({ ...prev, isPublic: true }));
                    }
                  }}
                  style={{
                    background: '#FFFFFF',
                    color: '#0A66C2',
                    border: '1px solid #93C5FD',
                    textDecoration: 'none',
                    borderRadius: 10,
                    padding: '8px 12px',
                    fontSize: '0.8rem',
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 6
                  }}
                >
                  <Share2 size={14} />
                  <span>
                    {isAr ? 'شارك إنجازاتك للشركات على LinkedIn' : 'Share Portfolio on LinkedIn'}
                  </span>
                </a>

                {!portfolioPrefs.linkedinUrl && (
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      paddingTop: 4,
                      borderTop: '1px dashed #CBD5E1',
                      fontSize: '0.75rem'
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => setShowLinksModal(true)}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: '#0A66C2',
                        fontWeight: 700,
                        cursor: 'pointer',
                        padding: 0
                      }}
                    >
                      {isAr ? '+ ربط رابط حسابك' : '+ Link Your Profile URL'}
                    </button>
                    <a
                      href="https://www.linkedin.com/signup"
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ color: '#475569', fontWeight: 600 }}
                    >
                      {isAr ? 'إنشاء حساب جديد ↗' : 'Create Account ↗'}
                    </a>
                  </div>
                )}
              </div>

              <button
                type="button"
                className="dp-action-card-btn"
                onClick={() => setRecruiterPreview(!recruiterPreview)}
              >
                <div className="dp-action-icon">
                  <Eye size={20} />
                </div>
                <div className="dp-action-text">
                  <strong>
                    {recruiterPreview
                      ? isAr
                        ? 'العودة لوضع التعديل'
                        : 'Switch to Edit Mode'
                      : isAr
                      ? 'معاينة مسؤولي التوظيف'
                      : 'Recruiter Public View'}
                  </strong>
                  <span>
                    {recruiterPreview
                      ? isAr
                        ? 'إظهار أدوات التعديل'
                        : 'Restore editing controls'
                      : isAr
                      ? 'معاينة نظيفة لأصحاب العمل'
                      : 'Preview clean employer CV'}
                  </span>
                </div>
              </button>

              <div className="dp-link-control-card">
                <button
                  type="button"
                  className="dp-link-main-btn"
                  onClick={handleToggleVisibility}
                >
                  <div className="dp-action-icon">
                    <Link2 size={20} />
                  </div>
                  <div className="dp-action-text">
                    <strong>{isAr ? 'رابط الملف المهني' : 'Portfolio Link'}</strong>
                    <span>
                      {portfolioPrefs.isPublic
                        ? isAr
                          ? 'عام — رابط المشاركة مفعّل'
                          : 'Public — Shareable link active'
                        : isAr
                        ? 'خاص — انقر لتفعيل المشاركة'
                        : 'Private — Click to enable sharing'}
                    </span>
                  </div>
                </button>

                <div className="dp-link-footer-bar">
                  <span className="dp-privacy-tag">
                    {portfolioPrefs.isPublic ? (
                      <>
                        <Globe size={12} /> {isAr ? 'عام' : 'Public'}
                      </>
                    ) : (
                      <>
                        <Lock size={12} /> {isAr ? 'خاص' : 'Private'}
                      </>
                    )}
                  </span>

                  <button
                    type="button"
                    className="dp-copy-url-btn"
                    onClick={handleCopyLink}
                  >
                    {copiedNotice ? <Check size={13} /> : <Copy size={13} />}
                    <span>
                      {copiedNotice ? (isAr ? 'تم النسخ' : 'Copied') : isAr ? 'نسخ الرابط' : 'Copy URL'}
                    </span>
                  </button>
                </div>
              </div>

              {onNavigate && (
                <button
                  type="button"
                  className="dp-back-jobs-btn"
                  onClick={() => onNavigate('jobs')}
                >
                  <Briefcase size={15} style={{ marginInlineEnd: 6, verticalAlign: 'middle' }} />
                  <span>
                    {isAr
                      ? 'قدّم عبر مطابقة الوظائف الذكية ←'
                      : 'Apply in Smart Job Matching →'}
                  </span>
                </button>
              )}
            </aside>
          </div>
        </section>
      </div>

      {showAddProjectModal && (
        <div
          className="dp-modal-backdrop no-print"
          onClick={() => setShowAddProjectModal(false)}
        >
          <div className="dp-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="dp-modal-top">
              <h3>{isAr ? 'إضافة مشروع إلى الملف المهني' : 'Add Project to Portfolio'}</h3>
              <button
                type="button"
                className="dp-modal-close"
                onClick={() => setShowAddProjectModal(false)}
              >
                <X size={17} />
              </button>
            </div>

            <form onSubmit={handleAddProjectSubmit} className="dp-project-form">
              <div className="dp-form-group">
                <label>{isAr ? 'عنوان المشروع *' : 'Project Title *'}</label>
                <input
                  type="text"
                  required
                  placeholder={
                    isAr
                      ? `مثال: مشروع تخرج في ${fieldLabel}`
                      : `e.g., ${fieldLabel} Capstone System`
                  }
                  value={newProject.title}
                  onChange={(e) =>
                    setNewProject({ ...newProject, title: e.target.value })
                  }
                />
              </div>

              <div className="dp-form-group">
                <label>
                  {isAr ? 'الأدوات والتقنيات المستخدمة' : 'Tools / Technologies Used'}
                </label>
                <input
                  type="text"
                  placeholder={
                    isAr
                      ? `مثال: ${domain.skills.slice(0, 3).join('، ')}`
                      : `e.g., ${domain.skills.slice(0, 3).join(', ')}`
                  }
                  value={newProject.tech}
                  onChange={(e) =>
                    setNewProject({ ...newProject, tech: e.target.value })
                  }
                />
              </div>

              <div className="dp-form-group">
                <label>
                  {isAr ? 'النتيجة أو المقياس (اختياري)' : 'Outcome / Metric (Optional)'}
                </label>
                <input
                  type="text"
                  placeholder={isAr ? 'مثال: مشروع مقرر التخرج' : 'e.g., Completed for CSCI490'}
                  value={newProject.impactMetric}
                  onChange={(e) =>
                    setNewProject({ ...newProject, impactMetric: e.target.value })
                  }
                />
              </div>

              <div className="dp-form-group">
                <label>{isAr ? 'وصف المشروع' : 'Description'}</label>
                <textarea
                  rows={3}
                  placeholder={isAr ? 'اشرح ما قمت ببنائه وتنفيذه...' : 'Describe what you built...'}
                  value={newProject.description}
                  onChange={(e) =>
                    setNewProject({ ...newProject, description: e.target.value })
                  }
                />
              </div>

              <div className="dp-form-group">
                <label>
                  {isAr
                    ? 'رابط GitHub أو المعاينة الحية (يمنح شارة رابط موثق)'
                    : 'GitHub / Live Demo URL (Adds Verified Link Badge)'}
                </label>
                <input
                  type="url"
                  dir="ltr"
                  placeholder="https://github.com/..."
                  value={newProject.repoUrl}
                  onChange={(e) =>
                    setNewProject({ ...newProject, repoUrl: e.target.value })
                  }
                />
              </div>

              <div className="dp-modal-footer">
                <button
                  type="button"
                  className="dp-cancel-btn"
                  onClick={() => setShowAddProjectModal(false)}
                >
                  {isAr ? 'إلغاء' : 'Cancel'}
                </button>
                <button type="submit" className="dp-save-project-btn">
                  {isAr ? 'حفظ المشروع' : 'Save Project'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showLinksModal && (
        <div
          className="dp-modal-backdrop no-print"
          onClick={() => setShowLinksModal(false)}
        >
          <div className="dp-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="dp-modal-top">
              <h3>
                {isAr
                  ? 'تعديل الملخص المهني والروابط'
                  : 'Edit CV Summary & Professional Links'}
              </h3>
              <button
                type="button"
                className="dp-modal-close"
                onClick={() => setShowLinksModal(false)}
              >
                <X size={17} />
              </button>
            </div>

            <form onSubmit={handleSaveLinksSubmit} className="dp-project-form">
              <div className="dp-form-group">
                <label>{isAr ? 'حالة التوفر للعمل' : 'Availability Status'}</label>
                <input
                  type="text"
                  value={portfolioPrefs.availability}
                  onChange={(e) =>
                    setPortfolioPrefs({ ...portfolioPrefs, availability: e.target.value })
                  }
                />
              </div>

              <div className="dp-form-group">
                <label>{isAr ? 'رابط ملف LinkedIn' : 'LinkedIn Profile URL'}</label>
                <input
                  type="url"
                  dir="ltr"
                  value={portfolioPrefs.linkedinUrl}
                  onChange={(e) =>
                    setPortfolioPrefs({ ...portfolioPrefs, linkedinUrl: e.target.value })
                  }
                  placeholder="https://linkedin.com/in/..."
                />
              </div>

              <div className="dp-form-group">
                <label>{isAr ? 'رابط GitHub أو الموقع الشخصي' : 'GitHub / Website URL'}</label>
                <input
                  type="url"
                  dir="ltr"
                  value={portfolioPrefs.githubUrl}
                  onChange={(e) =>
                    setPortfolioPrefs({ ...portfolioPrefs, githubUrl: e.target.value })
                  }
                  placeholder="https://github.com/..."
                />
              </div>

              <div className="dp-form-group">
                <label>{isAr ? 'الملخص المهني' : 'Career Summary'}</label>
                <textarea
                  rows={4}
                  value={portfolioPrefs.executiveSummary || defaultSummary}
                  onChange={(e) =>
                    setPortfolioPrefs({ ...portfolioPrefs, executiveSummary: e.target.value })
                  }
                />
              </div>

              <div className="dp-modal-footer">
                <button
                  type="button"
                  className="dp-cancel-btn"
                  onClick={() => setShowLinksModal(false)}
                >
                  {isAr ? 'إلغاء' : 'Cancel'}
                </button>
                <button type="submit" className="dp-save-project-btn">
                  {isAr ? 'حفظ تفاصيل السيرة الذاتية' : 'Save CV Details'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default DigitalPortfolio;