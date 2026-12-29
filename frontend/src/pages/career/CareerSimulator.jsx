import React, { useState, useMemo, useEffect } from 'react';
import {
  Laptop,
  Shield,
  Database,
  Code2,
  Cpu,
  BarChart3,
  Megaphone,
  Briefcase,
  CheckCircle2,
  GraduationCap,
  Sparkles,
  ArrowRight,
  SlidersHorizontal,
  TrendingUp,
  Award,
  Target,
  RotateCcw,
  BookOpen,
  FileCheck2,
  Brain,
  Mic,
  Info
} from 'lucide-react';
import { resolveUserDomain } from '../../utils/domainEngine';
import {
  getProfileApi,
  getAssessmentsApi,
  getInterviewsApi
} from '../../utils/api';
import { useLanguage } from '../../utils/i18n';
import './CareerSimulator.css';

const ROADMAP_STORAGE_KEY = 'pathfinder_learning_roadmap_v5';

const MASTER_CAREER_CATALOG = [
  {
    id: 'network-admin',
    title: 'Network & Systems Administrator',
    titleAr: 'مدير شبكات وأنظمة',
    icon: Laptop,
    domain: 'informationTechnology',
    category: 'IT Infrastructure & Cloud',
    categoryAr: 'البنية التحتية لتقنية المعلومات والسحابة',
    salaryRange: '$58,000 – $84,000 / yr',
    demandLabel: 'High Demand',
    demandLabelAr: 'طلب مرتفع',
    requiredSkills: ['networking', 'linux', 'cloud', 'cloud computing', 'troubleshooting', 'tcp/ip', 'windows server', 'technical support'],
    preferredExamTrack: 'informationTechnology',
    preferredInterviewMode: 'technical',
    recommendedCert: 'Cisco CCNA / CompTIA Network+',
    certBoost: 9,
    roadmapTrack: 'interview',
    coreFocus: ['Network Routing & DNS', 'Cloud Infrastructure', 'Incident Troubleshooting']
  },
  {
    id: 'cloud-architect',
    title: 'Cloud & DevOps Engineer',
    titleAr: 'مهندس سحابة و DevOps',
    icon: Cpu,
    domain: 'informationTechnology',
    category: 'Cloud & Automation',
    categoryAr: 'الحوسبة السحابية والأتمتة',
    salaryRange: '$76,000 – $115,000 / yr',
    demandLabel: 'High Growth',
    demandLabelAr: 'نمو سريع',
    requiredSkills: ['cloud', 'cloud computing', 'linux', 'docker', 'git', 'devops', 'python', 'networking', 'ci/cd'],
    preferredExamTrack: 'informationTechnology',
    preferredInterviewMode: 'technical',
    recommendedCert: 'AWS Solutions Architect / Azure Administrator',
    certBoost: 10,
    roadmapTrack: 'interview',
    coreFocus: ['Containerization (Docker)', 'Cloud Security & IAM', 'Automated Pipelines']
  },
  {
    id: 'cybersecurity-analyst',
    title: 'Cybersecurity & SOC Analyst',
    titleAr: 'محلل أمن سيبراني ومركز عمليات الأمن (SOC)',
    icon: Shield,
    domain: 'cybersecurity',
    category: 'Security & Risk Defense',
    categoryAr: 'الأمن السيبراني وإدارة المخاطر',
    salaryRange: '$68,000 – $102,000 / yr',
    demandLabel: 'Fastest Growing',
    demandLabelAr: 'الأسرع نمواً',
    requiredSkills: ['cybersecurity', 'network security', 'linux', 'wireshark', 'threat analysis', 'risk assessment', 'firewall', 'security'],
    preferredExamTrack: 'cybersecurity',
    preferredInterviewMode: 'technical',
    recommendedCert: 'Cisco CyberOps Associate / CompTIA Security+',
    certBoost: 11,
    roadmapTrack: 'interview',
    coreFocus: ['Threat Modeling & SIEM', 'Access Control (RBAC)', 'Incident Containment']
  },
  {
    id: 'data-analyst',
    title: 'Data & Business Intelligence Analyst',
    titleAr: 'محلل بيانات وذكاء أعمال (BI)',
    icon: Database,
    domain: 'data',
    category: 'Data & Analytics',
    categoryAr: 'البيانات والتحليلات',
    salaryRange: '$62,000 – $90,000 / yr',
    demandLabel: 'Strong Demand',
    demandLabelAr: 'طلب قوي',
    requiredSkills: ['sql', 'database', 'python', 'pandas', 'power bi', 'data analysis', 'statistics', 'excel', 'tableau'],
    preferredExamTrack: 'data',
    preferredInterviewMode: 'technical',
    recommendedCert: 'Google Data Analytics / Microsoft Power BI Analyst',
    certBoost: 10,
    roadmapTrack: 'sql',
    coreFocus: ['SQL Aggregations & Joins', 'KPI Dashboarding', 'Statistical Storytelling']
  },
  {
    id: 'ai-ml-engineer',
    title: 'Machine Learning & AI Specialist',
    titleAr: 'أخصائي تعلم الآلة والذكاء الاصطناعي',
    icon: Brain,
    domain: 'data',
    category: 'Artificial Intelligence',
    categoryAr: 'الذكاء الاصطناعي',
    salaryRange: '$82,000 – $128,000 / yr',
    demandLabel: 'Top Emerging Role',
    demandLabelAr: 'وظيفة ناشئة رائدة',
    requiredSkills: ['python', 'machine learning', 'artificial intelligence', 'statistics', 'data science', 'algorithms', 'pandas', 'deep learning'],
    preferredExamTrack: 'data',
    preferredInterviewMode: 'technical',
    recommendedCert: 'IBM AI Engineering / DeepLearning.AI Specialization',
    certBoost: 11,
    roadmapTrack: 'python',
    coreFocus: ['Predictive Modeling', 'Feature Engineering & Normalization', 'Model Evaluation']
  },
  {
    id: 'fullstack-developer',
    title: 'Full-Stack Software Engineer',
    titleAr: 'مهندس برمجيات متكامل (Full-Stack)',
    icon: Code2,
    domain: 'softwareEngineering',
    category: 'Software Engineering',
    categoryAr: 'هندسة البرمجيات',
    salaryRange: '$72,000 – $112,000 / yr',
    demandLabel: 'Top Hiring Role',
    demandLabelAr: 'الأكثر توظيفاً',
    requiredSkills: ['react', 'javascript', 'typescript', 'node.js', 'python', 'java', 'git', 'rest apis', 'sql', 'software design', 'testing'],
    preferredExamTrack: 'softwareEngineering',
    preferredInterviewMode: 'technical',
    recommendedCert: 'IBM Full-Stack Cloud Developer / Meta Front-End',
    certBoost: 10,
    roadmapTrack: 'python',
    coreFocus: ['Component Architecture', 'RESTful APIs & Databases', 'Automated Unit Testing']
  },
  {
    id: 'algorithms-engineer',
    title: 'Backend & Systems Software Developer',
    titleAr: 'مطور أنظمة وخوادم خلفية (Backend)',
    icon: Code2,
    domain: 'computerScience',
    category: 'Computer Science Core',
    categoryAr: 'علوم الحاسوب الأساسية',
    salaryRange: '$75,000 – $116,000 / yr',
    demandLabel: 'High Demand',
    demandLabelAr: 'طلب مرتفع',
    requiredSkills: ['algorithms', 'data structures', 'python', 'c++', 'java', 'programming', 'database', 'git', 'problem solving'],
    preferredExamTrack: 'computerScience',
    preferredInterviewMode: 'technical',
    recommendedCert: 'Stanford Algorithms / AWS Developer Associate',
    certBoost: 10,
    roadmapTrack: 'python',
    coreFocus: ['Algorithm Optimization', 'Database Indexing & Queries', 'Clean OOP Architecture']
  },
  {
    id: 'embedded-engineer',
    title: 'Embedded Systems & IoT Engineer',
    titleAr: 'مهندس أنظمة مدمجة وإنترنت الأشياء (IoT)',
    icon: Cpu,
    domain: 'computerEngineering',
    category: 'Computer & Hardware Engineering',
    categoryAr: 'هندسة الحاسوب والعتاد',
    salaryRange: '$70,000 – $104,000 / yr',
    demandLabel: 'Specialized Demand',
    demandLabelAr: 'طلب تخصصي',
    requiredSkills: ['embedded systems', 'embedded c', 'c++', 'hardware', 'iot', 'computer systems', 'python', 'microcontrollers'],
    preferredExamTrack: 'computerEngineering',
    preferredInterviewMode: 'technical',
    recommendedCert: 'ARM Accredited Engineer / Cisco IoT Fundamentals',
    certBoost: 10,
    roadmapTrack: 'python',
    coreFocus: ['Sensor Telemetry & Thresholds', 'Digital Logic & Registers', 'Hardware-Software Protocols']
  },
  {
    id: 'mis-analyst',
    title: 'Business Systems & ERP Analyst',
    titleAr: 'محلل نظم أعمال وتخطيط موارد المؤسسات (ERP)',
    icon: BarChart3,
    domain: 'managementInformationSystems',
    category: 'Management Information Systems',
    categoryAr: 'نظم المعلومات الإدارية',
    salaryRange: '$64,000 – $94,000 / yr',
    demandLabel: 'Steady Growth',
    demandLabelAr: 'نمو مستقر',
    requiredSkills: ['business analysis', 'database systems', 'project management', 'data analysis', 'sql', 'erp', 'agile', 'communication'],
    preferredExamTrack: 'managementInformationSystems',
    preferredInterviewMode: 'hr',
    recommendedCert: 'CBAP / SAP & Enterprise Systems Certification',
    certBoost: 10,
    roadmapTrack: 'sql',
    coreFocus: ['Workflow Automation', 'Relational Database Modeling', 'BI Executive Reporting']
  },
  {
    id: 'digital-strategist',
    title: 'Digital Marketing & Growth Analyst',
    titleAr: 'محلل تسويق رقمي ونمو الأعمال',
    icon: Megaphone,
    domain: 'marketing',
    category: 'Digital Marketing & Analytics',
    categoryAr: 'التسويق الرقمي والتحليلات',
    salaryRange: '$54,000 – $82,000 / yr',
    demandLabel: 'High Demand',
    demandLabelAr: 'طلب مرتفع',
    requiredSkills: ['seo', 'social media', 'analytics', 'content strategy', 'google analytics', 'communication', 'data analysis'],
    preferredExamTrack: 'marketing',
    preferredInterviewMode: 'hr',
    recommendedCert: 'Google Digital Marketing & E-Commerce Certificate',
    certBoost: 10,
    roadmapTrack: 'interview',
    coreFocus: ['Conversion Funnel Analytics', 'SEO & Campaign Optimization', 'Audience Segmentation']
  },
  {
    id: 'product-project-lead',
    title: 'Associate Product & Project Coordinator',
    titleAr: 'منسق منتجات ومشاريع تقنية',
    icon: Briefcase,
    domain: 'business',
    category: 'Business & Tech Leadership',
    categoryAr: 'إدارة الأعمال والقيادة التقنية',
    salaryRange: '$62,000 – $96,000 / yr',
    demandLabel: 'Leadership Track',
    demandLabelAr: 'مسار قيادي',
    requiredSkills: ['management', 'leadership', 'strategy', 'decision making', 'agile', 'project management', 'communication'],
    preferredExamTrack: 'business',
    preferredInterviewMode: 'hr',
    recommendedCert: 'Google Project Management / Certified ScrumMaster',
    certBoost: 10,
    roadmapTrack: 'interview',
    coreFocus: ['Agile Sprint Delivery', 'Stakeholder Alignment', 'Data-Driven Prioritization']
  }
];

function buildDynamicDomainRoles(domain, isAr) {
  const fieldLabel = domain.displayTitle || domain.title;
  const domainSkillsLower = domain.skills.map((s) => s.toLowerCase());
  const roleTitles =
    Array.isArray(domain.roles) && domain.roles.length > 0
      ? domain.roles.map((r) => (typeof r === 'string' ? r : r.title))
      : [
          `${fieldLabel} Specialist`,
          `Junior ${fieldLabel} Analyst`,
          `${fieldLabel} Consultant`,
          `${fieldLabel} Coordinator`
        ];

  const extras = [
    `${fieldLabel} Research & Strategy Associate`,
    `${fieldLabel} Operations & Quality Specialist`
  ];
  while (roleTitles.length < 4) {
    roleTitles.push(extras[roleTitles.length % extras.length]);
  }

  const icons = [Briefcase, GraduationCap, BarChart3, Sparkles];

  return roleTitles.slice(0, 4).map((roleTitle, idx) => ({
    id: `custom-domain-${domain.id}-${idx}`,
    title: roleTitle,
    titleAr: roleTitle,
    icon: icons[idx % icons.length],
    domain: domain.id,
    category: fieldLabel,
    categoryAr: fieldLabel,
    salaryRange: '$52,000 – $86,000 / yr',
    demandLabel: idx === 0 ? 'Top Domain Fit' : idx === 1 ? 'High Demand' : 'Strong Growth',
    demandLabelAr: idx === 0 ? 'أفضل توافق للتخصص' : idx === 1 ? 'طلب مرتفع' : 'نمو قوي',
    requiredSkills: [
      ...domainSkillsLower,
      fieldLabel.toLowerCase(),
      'communication',
      'research',
      'analysis'
    ],
    preferredExamTrack: domain.id,
    preferredInterviewMode: 'technical',
    recommendedCert: isAr
      ? `شهادة احترافية معتمدة في ${fieldLabel}`
      : `Certified ${fieldLabel} Professional Credential`,
    certBoost: 10,
    roadmapTrack: `domain_${domain.id}`,
    coreFocus: domain.skills.slice(0, 3)
  }));
}

function analyzeUserCareerEvidence(user, dbAssessments, dbInterviews, simulatedCerts, simulateRoadmapDone, isAr) {
  const userSkills = Array.isArray(user.skills) ? user.skills : [];
  const educations = Array.isArray(user.educations) ? user.educations : [];
  const credentials = Array.isArray(user.credentials) ? user.credentials : [];
  const resolvedDomain = resolveUserDomain(user);
  const userDomain = resolvedDomain.id;

  const dynamicRoles = buildDynamicDomainRoles(resolvedDomain, isAr);
  const existingTitlesLower = new Set(
    MASTER_CAREER_CATALOG.map((c) => c.title.toLowerCase())
  );
  const mergedCatalog = [
    ...dynamicRoles.filter((r) => !existingTitlesLower.has(r.title.toLowerCase())),
    ...MASTER_CAREER_CATALOG
  ];

  const verifiedDocsCount =
    educations.filter((e) => Boolean(e.proofName)).length +
    credentials.length;

  const specProgressMap =
    dbAssessments?.specializations ||
    user.assessmentProgress?.specializations ||
    {};

  let totalPassedFromDb = dbAssessments?.summary
    ? Number(dbAssessments.summary.totalPassed || 0)
    : 0;

  if (!dbAssessments?.summary) {
    Object.values(specProgressMap).forEach((sp) => {
      if (Array.isArray(sp.passedLevels)) totalPassedFromDb += sp.passedLevels.length;
    });
  }

  const totalInterviewsDb = dbInterviews?.summary
    ? Number(dbInterviews.summary.totalAnswered || 0)
    : Array.isArray(user.interviewResults)
    ? user.interviewResults.length
    : 0;

  const avgInterviewDb = dbInterviews?.summary
    ? Number(dbInterviews.summary.averageScore || 0)
    : 0;

  const evaluated = mergedCatalog.map((career) => {
    const matchedSkills = [];
    const missingSkills = [];
    let skillPoints = 0;

    career.requiredSkills.forEach((reqSkill) => {
      const found = userSkills.find((sk) => {
        const skName = (typeof sk === 'string' ? sk : sk.name || '').toLowerCase();
        return skName && (skName.includes(reqSkill) || reqSkill.includes(skName));
      });

      if (found) {
        const level = typeof found === 'string' ? 'Intermediate' : found.level || 'Beginner';
        const isVerified = typeof found === 'object' && Boolean(found.verifiedBy || found.verified_by);
        const displayName = typeof found === 'string' ? found : found.name;
        if (!matchedSkills.some((m) => m.name.toLowerCase() === displayName.toLowerCase())) {
          matchedSkills.push({ name: displayName, level, isVerified });
        }
        skillPoints += (level === 'Advanced' ? 7 : level === 'Intermediate' ? 5 : 3) + (isVerified ? 2 : 0);
      } else {
        missingSkills.push(reqSkill);
      }
    });

    const cappedSkillPoints = Math.min(34, skillPoints);

    const domainMatch =
      userDomain === career.domain
        ? 22
        : userDomain === 'general'
        ? 8
        : 2;

    const trackSpec = specProgressMap[career.preferredExamTrack] || {};
    const passedLevels = Array.isArray(trackSpec.passedLevels) ? trackSpec.passedLevels : [];
    const scoresObj = trackSpec.scoresByLevel || {};
    const highestTrackScore = Object.values(scoresObj).reduce(
      (max, v) => Math.max(max, Number(v) || 0),
      typeof trackSpec.latestScore === 'number' ? trackSpec.latestScore : 0
    );

    const examPoints = Math.min(
      20,
      passedLevels.length * 4 + (highestTrackScore >= 70 ? 4 : 0) + Math.min(4, totalPassedFromDb)
    );

    const interviewPoints =
      totalInterviewsDb > 0
        ? Math.min(14, Math.round((avgInterviewDb / 100) * 14) + 2)
        : 0;

    const proofPoints = Math.min(6, verifiedDocsCount * 3);
    const baseBaseline = 26;

    const certBonus = simulatedCerts[career.id] ? career.certBoost : 0;
    const roadmapBonus = simulateRoadmapDone ? 5 : 0;

    const rawFit =
      baseBaseline +
      cappedSkillPoints +
      domainMatch +
      examPoints +
      interviewPoints +
      proofPoints +
      certBonus +
      roadmapBonus;

    const fitScore = Math.max(32, Math.min(98, rawFit));

    const evidenceReasons = [];
    const displayCat = isAr ? career.categoryAr || career.category : career.category;

    if (matchedSkills.length > 0) {
      const topSkillNames = matchedSkills
        .slice(0, 3)
        .map((s) => `${s.name} (${s.level}${s.isVerified ? ' ✓' : ''})`)
        .join(', ');
      evidenceReasons.push(
        isAr
          ? `تطابق موثق مع مهارات ملفك الشخصي في MySQL: ${topSkillNames}.`
          : `Verified MySQL profile skill match: ${topSkillNames}.`
      );
    } else {
      evidenceReasons.push(
        isAr
          ? `يتوافق مع الأساسيات الجوهرية في ${displayCat}؛ إضافة مهارات مطابقة في ملفك الشخصي سترفع هذه النسبة.`
          : `Aligns with core foundations in ${career.category}; adding matching skills in Profile will refine this score.`
      );
    }

    if (passedLevels.length > 0 || highestTrackScore > 0) {
      evidenceReasons.push(
        isAr
          ? `أداء مثبت في التقييمات: تم اجتياز ${passedLevels.length} مستوى بأعلى درجة ${highestTrackScore}%.`
          : `Demonstrated assessment performance: ${passedLevels.length} level(s) passed with a peak score of ${highestTrackScore}%.`
      );
    } else if (totalPassedFromDb > 0) {
      evidenceReasons.push(
        isAr
          ? `جاهزية تحليلية مثبتة باجتياز ${totalPassedFromDb} مستوى في صفحة اختبار المهارات.`
          : `Cross-domain analytical readiness proven by passing ${totalPassedFromDb} exam level(s) in Skill Testing.`
      );
    } else {
      evidenceReasons.push(
        isAr
          ? `لم يُسجّل اختبار بعد في ${displayCat} — خوض اختبار المهارات سيوثق جاهزيتك.`
          : `No exam recorded yet in ${career.category} — taking Skill Testing will validate your readiness.`
      );
    }

    if (totalInterviewsDb > 0) {
      evidenceReasons.push(
        isAr
          ? `أدلة المقابلات الذكية: ${totalInterviewsDb} إجابة مقيّمة بمتوسط ${avgInterviewDb}%.`
          : `AI Interview evidence: ${totalInterviewsDb} evaluated response(s) averaging ${avgInterviewDb}%.`
      );
    } else if (userDomain === career.domain && (user.fieldOfStudy || resolvedDomain.displayTitle)) {
      evidenceReasons.push(
        isAr
          ? `توافق أكاديمي مباشر مع تخصصك الجامعي (${user.fieldOfStudy || resolvedDomain.displayTitle}).`
          : `Direct academic alignment with your specialization (${user.fieldOfStudy || resolvedDomain.displayTitle}).`
      );
    } else {
      evidenceReasons.push(
        isAr
          ? `إكمال مقابلة تدريبية في ${displayCat} سيُفعّل مؤشرات جاهزية التواصل.`
          : `Completing a mock interview in ${career.category} will unlock communication fit metrics.`
      );
    }

    let dynamicNextStep = '';
    if (matchedSkills.length === 0) {
      dynamicNextStep = isAr
        ? `أضف المهارات الأساسية (${career.requiredSkills.slice(0, 2).join('، ')}) إلى ملفك الشخصي وابدأ اليوم الأول من خريطة التعلم.`
        : `Add foundational skills (${career.requiredSkills.slice(0, 2).join(', ')}) to your Profile and start Day 1 of the Learning Roadmap.`;
    } else if (passedLevels.length === 0 && totalPassedFromDb === 0) {
      dynamicNextStep = isAr
        ? 'أكمل مستويي المبتدئ والمتوسط في صفحة اختبار المهارات لإثبات إتقانك العملي.'
        : 'Complete the Beginner & Intermediate exams in Skill Testing to prove practical mastery.';
    } else if (totalInterviewsDb === 0) {
      dynamicNextStep = isAr
        ? 'تدرّب على جلسة في محاكي المقابلات الذكي (AI Interview) لتوثيق جاهزيتك للدور.'
        : 'Practice a session in the AI Interview Simulator to validate role readiness.';
    } else if (missingSkills.length > 0) {
      dynamicNextStep = isAr
        ? `سد فجوات المهارات المتبقية في (${missingSkills.slice(0, 2).join(' و ')}) عبر خطة التعلم ذات الـ 7 أيام.`
        : `Close remaining skill gaps in ${missingSkills.slice(0, 2).join(' & ')} via the 7-Day Learning Roadmap.`;
    } else {
      dynamicNextStep = isAr
        ? `أنت تستوفي المعايير الأساسية — احصل على شهادة ${career.recommendedCert} للتميز أمام أصحاب العمل.`
        : `You meet core benchmarks — pursue ${career.recommendedCert} to stand out to employers.`;
    }

    return {
      ...career,
      displayTitle: isAr ? career.titleAr || career.title : career.title,
      displayCategory: displayCat,
      displayDemand: isAr ? career.demandLabelAr || career.demandLabel : career.demandLabel,
      fitScore,
      matchedSkills,
      missingSkills: missingSkills.slice(0, 3),
      evidenceReasons,
      dynamicNextStep,
      evidenceBreakdown: {
        skillsScore: cappedSkillPoints,
        domainScore: domainMatch,
        examScore: examPoints,
        interviewScore: interviewPoints
      }
    };
  });

  return evaluated.sort((a, b) => b.fitScore - a.fitScore);
}

function CareerSimulator({ onNavigate }) {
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

  useEffect(() => {
    const token = localStorage.getItem('pathfinder_token');
    if (!token) return;

    Promise.allSettled([
      getProfileApi(),
      getAssessmentsApi(),
      getInterviewsApi()
    ]).then(([profRes, assessRes, intRes]) => {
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
    });
  }, []);

  const [simulatedCerts, setSimulatedCerts] = useState({});
  const [simulateRoadmapDone, setSimulateRoadmapDone] = useState(false);
  const [compareAllMode, setCompareAllMode] = useState(false);
  const [simToast, setSimToast] = useState('');

  const showToast = (msg) => {
    setSimToast(msg);
    setTimeout(() => {
      setSimToast((prev) => (prev === msg ? '' : prev));
    }, 3000);
  };

  const rankedCareers = useMemo(() => {
    return analyzeUserCareerEvidence(
      userProfile,
      dbAssessments,
      dbInterviews,
      simulatedCerts,
      simulateRoadmapDone,
      isAr
    );
  }, [userProfile, dbAssessments, dbInterviews, simulatedCerts, simulateRoadmapDone, isAr]);

  const topRecommendedCareers = useMemo(() => {
    return rankedCareers.slice(0, 4);
  }, [rankedCareers]);

  const [selectedCareerId, setSelectedCareerId] = useState(null);

  const selectedCareer = useMemo(() => {
    if (selectedCareerId) {
      const found = rankedCareers.find((c) => c.id === selectedCareerId);
      if (found) return found;
    }
    return topRecommendedCareers[0];
  }, [selectedCareerId, rankedCareers, topRecommendedCareers]);

  const handleToggleCertSim = (career) => {
    const isNowOn = !simulatedCerts[career.id];
    setSimulatedCerts((prev) => ({
      ...prev,
      [career.id]: isNowOn
    }));
    showToast(
      isNowOn
        ? isAr
          ? `تمت محاكاة شهادة ${career.recommendedCert} (+${career.certBoost}% ملاءمة).`
          : `Simulated ${career.recommendedCert} (+${career.certBoost}% fit boost).`
        : isAr
        ? 'تم إلغاء محاكاة الشهادة.'
        : 'Credential simulation removed.'
    );
  };

  const handleToggleRoadmapSim = () => {
    const isNowOn = !simulateRoadmapDone;
    setSimulateRoadmapDone(isNowOn);
    showToast(
      isNowOn
        ? isAr
          ? 'تم تطبيق محاكاة خطة التعلم لـ 7 أيام (+5% ملاءمة).'
          : 'Simulated 7-Day Roadmap completion (+5% fit boost).'
        : isAr
        ? 'تم إلغاء محاكاة خطة الـ 7 أيام.'
        : '7-Day Roadmap simulation removed.'
    );
  };

  const handleResetSimulations = () => {
    setSimulatedCerts({});
    setSimulateRoadmapDone(false);
    showToast(
      isAr
        ? 'تمت إعادة ضبط جميع النسب للأرقام الحقيقية من MySQL.'
        : 'Reset all scores back to your live MySQL evidence.'
    );
  };

  const handleOpenTargetedRoadmap = (career) => {
    if (career?.roadmapTrack) {
      try {
        const existing = JSON.parse(localStorage.getItem(ROADMAP_STORAGE_KEY) || '{}');
        localStorage.setItem(
          ROADMAP_STORAGE_KEY,
          JSON.stringify({
            ...existing,
            activeTrack: career.roadmapTrack
          })
        );
      } catch {
        // silent fallback
      }
    }
    if (onNavigate) onNavigate('learning');
  };

  const hasActiveSimulations =
    Object.values(simulatedCerts).some(Boolean) || simulateRoadmapDone;

  const userSkillsCount = Array.isArray(userProfile.skills) ? userProfile.skills.length : 0;

  return (
    <div className="career-page-wrapper" dir={isAr ? 'rtl' : 'ltr'}>
      <div className="cs-bg-glow cs-glow-1" />
      <div className="cs-bg-glow cs-glow-2" />

      <div className="career-container">
        <header className="career-header-card">
          <div className="cs-header-left">
            <div className="cs-eyebrow-pill">
              <Sparkles size={13} />
              <span>
                {isAr
                  ? `محرك المسارات المبني على الأدلة · ${userProfile.fieldOfStudy || 'جميع التخصصات'}`
                  : `EVIDENCE-BASED CAREER ENGINE · ${(userProfile.fieldOfStudy || 'ALL DOMAINS').toUpperCase()}`}
              </span>
            </div>

            <div className="cs-title-row">
              <div className="cs-step-badge">
                <Briefcase size={20} />
              </div>
              <div>
                <h1 className="cs-page-title">
                  {isAr ? (
                    <>
                      محاكي <span>المسار المهني</span>
                    </>
                  ) : (
                    <>
                      Career Path <span>Simulator</span>
                    </>
                  )}
                </h1>
                <p className="cs-page-subtitle">
                  {isAr
                    ? `مُرتّبة ديناميكياً بناءً على ملفك في MySQL (${userSkillsCount} مهارات)، ونتائج اختبار المهارات، وأداء المقابلات الذكية.`
                    : `Dynamically ranked from your MySQL Profile (${userSkillsCount} skills), Skill Testing results, and AI Interview performance.`}
                </p>
              </div>
            </div>
          </div>

          <div className="cs-header-actions">
            <button
              type="button"
              className={`cs-compare-toggle-btn ${compareAllMode ? 'active' : ''}`}
              onClick={() => setCompareAllMode(!compareAllMode)}
            >
              <SlidersHorizontal size={14} />
              <span>
                {compareAllMode
                  ? isAr
                    ? 'عرض أفضل المطابقات'
                    : 'Top Matches View'
                  : isAr
                  ? `مقارنة جميع الوظائف (${rankedCareers.length})`
                  : `Compare All ${rankedCareers.length} Roles`}
              </span>
            </button>

            {hasActiveSimulations && (
              <button
                type="button"
                className="cs-reset-btn"
                onClick={handleResetSimulations}
                title={isAr ? 'إعادة ضبط المحاكاة' : 'Reset simulated boosts'}
              >
                <RotateCcw size={14} />
              </button>
            )}
          </div>
        </header>

        {hasActiveSimulations && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '10px',
              background: '#F5F3FF',
              border: '1.5px solid #C4B5FD',
              borderRadius: '14px',
              padding: '11px 16px',
              fontSize: '12px',
              color: '#4C1D95',
              fontWeight: 600
            }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
              <Info size={16} color="#6847F5" />
              {isAr
                ? 'أنت الآن في وضع المحاكاة المؤقت (What-If) — النسب المعروضة تقديرية ولا تعدّل بياناتك الحقيقية في MySQL.'
                : 'What-If Simulation Active — Displayed fit scores are temporary previews and do not modify your real MySQL records.'}
            </span>
            <button
              type="button"
              onClick={handleResetSimulations}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                border: '1px solid #A78BFA',
                background: '#FFFFFF',
                color: '#5B21B6',
                padding: '5px 12px',
                borderRadius: '8px',
                fontFamily: 'inherit',
                fontSize: '11.5px',
                fontWeight: 700,
                cursor: 'pointer'
              }}
            >
              <RotateCcw size={13} />
              {isAr ? 'العودة للأرقام الحقيقية' : 'Reset to Live Data'}
            </button>
          </div>
        )}

        {simToast && (
          <div
            style={{
              background: '#ECFDF5',
              border: '1px solid #6EE7B7',
              color: '#065F46',
              padding: '9px 14px',
              borderRadius: '10px',
              fontSize: '12px',
              fontWeight: 700
            }}
          >
            ✓ {simToast}
          </div>
        )}

        <section className="cs-main-shell">
          <div className="cs-section-top">
            <div>
              <h2 className="cs-section-title">
                {compareAllMode
                  ? isAr
                    ? 'جميع المسارات المهنية المُقيّمة'
                    : 'All Evaluated Career Paths'
                  : isAr
                  ? 'أفضل المسارات المهنية المخصصة لك'
                  : 'Top Personalized Career Matches'}
              </h2>
              <p className="cs-section-subtitle">
                {isAr
                  ? 'محسوبة من أدلة مهاراتك الحية في MySQL ودرجات الاختبارات والمقابلات. انقر على أي وظيفة لاستعراض التفاصيل.'
                  : 'Calculated from your live MySQL skill evidence, exam scores, and interview feedback. Click any role to inspect full evidence.'}
              </p>
            </div>

            <div className="cs-sim-controls-strip">
              <button
                type="button"
                className={`cs-whatif-pill ${simulateRoadmapDone ? 'active' : ''}`}
                onClick={handleToggleRoadmapSim}
              >
                <TrendingUp size={13} />
                <span>
                  {simulateRoadmapDone
                    ? isAr
                      ? 'تم تطبيق خطة الـ 7 أيام (+5%)'
                      : '7-Day Roadmap Applied (+5%)'
                    : isAr
                    ? 'محاكاة إتمام خطة الـ 7 أيام (+5%)'
                    : 'Simulate 7-Day Roadmap (+5%)'}
                </span>
              </button>
            </div>
          </div>

          <div className="cs-paths-grid">
            {topRecommendedCareers.map((career, index) => {
              const IconComp = career.icon;
              const isSelected = career.id === selectedCareer.id;
              const isHighFit = career.fitScore >= 70;

              return (
                <div
                  key={career.id}
                  className={`cs-path-card ${isSelected ? 'selected' : ''}`}
                  onClick={() => setSelectedCareerId(career.id)}
                >
                  <div className="cs-path-card-top">
                    <div className="cs-path-icon-box">
                      <IconComp size={24} />
                    </div>
                    <span className="cs-demand-tag">
                      {index === 0 ? (isAr ? 'أفضل تطابق' : 'Best Match') : career.displayDemand}
                    </span>
                  </div>

                  <h3 className="cs-path-title">{career.displayTitle}</h3>
                  <span className="cs-path-category">{career.displayCategory}</span>

                  <div className="cs-fit-row">
                    <span className={`cs-fit-score ${isHighFit ? 'high' : 'mid'}`}>
                      {isAr ? `الملاءمة: ${career.fitScore}%` : `Fit: ${career.fitScore}%`}
                    </span>
                    <div className="cs-fit-mini-bar">
                      <div
                        className={`cs-fit-mini-fill ${isHighFit ? 'high' : 'mid'}`}
                        style={{ width: `${career.fitScore}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {!compareAllMode ? (
            <div className="cs-details-split-grid">
              <div className="cs-why-card">
                <div className="cs-why-header">
                  <div>
                    <span className="cs-kicker">
                      {isAr ? 'أدلة مبنية على البيانات' : 'DATA-DRIVEN EVIDENCE'}
                    </span>
                    <h3>
                      {isAr
                        ? `لماذا يناسبك مسار ${selectedCareer.displayTitle}؟`
                        : `Why ${selectedCareer.title}?`}
                    </h3>
                  </div>
                  <span className="cs-salary-badge" dir="ltr">
                    <Briefcase size={13} /> {selectedCareer.salaryRange}
                  </span>
                </div>

                <ul className="cs-reasons-list">
                  {selectedCareer.evidenceReasons.map((reason, idx) => (
                    <li key={idx}>
                      <CheckCircle2 size={18} className="cs-reason-check" />
                      <span>{reason}</span>
                    </li>
                  ))}
                </ul>

                {/* Evidence Score Breakdown Pills */}
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
                    gap: '8px',
                    marginTop: '14px',
                    marginBottom: '14px'
                  }}
                >
                  {[
                    {
                      label: isAr ? 'المهارات' : 'Skills',
                      val: `+${selectedCareer.evidenceBreakdown.skillsScore}`,
                      max: '34'
                    },
                    {
                      label: isAr ? 'التخصص' : 'Domain',
                      val: `+${selectedCareer.evidenceBreakdown.domainScore}`,
                      max: '22'
                    },
                    {
                      label: isAr ? 'الاختبارات' : 'Exams',
                      val: `+${selectedCareer.evidenceBreakdown.examScore}`,
                      max: '20'
                    },
                    {
                      label: isAr ? 'المقابلات' : 'Interviews',
                      val: `+${selectedCareer.evidenceBreakdown.interviewScore}`,
                      max: '14'
                    }
                  ].map((item, idx) => (
                    <div
                      key={idx}
                      style={{
                        background: '#F8F7FF',
                        border: '1px solid #E9E5FF',
                        borderRadius: '10px',
                        padding: '8px 10px',
                        textAlign: 'center'
                      }}
                    >
                      <div style={{ fontSize: '10px', fontWeight: 700, color: '#64748b' }}>
                        {item.label}
                      </div>
                      <div style={{ fontSize: '13.5px', fontWeight: 800, color: '#6847F5' }}>
                        {item.val}
                        <span style={{ fontSize: '10px', color: '#94a3b8' }}>/{item.max}</span>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="cs-gaps-chips-row">
                  <span className="cs-gaps-label">
                    <FileCheck2 size={13} style={{ verticalAlign: 'middle', marginInlineEnd: 4 }} />
                    {isAr ? 'مهارات يُنصح بتعزيزها:' : 'Skills to Strengthen:'}
                  </span>
                  {(selectedCareer.missingSkills.length > 0
                    ? selectedCareer.missingSkills
                    : selectedCareer.coreFocus
                  ).map((skillItem, i) => (
                    <span key={i} className="cs-gap-chip" dir="ltr">
                      {skillItem}
                    </span>
                  ))}
                </div>
              </div>

              <div className="cs-next-step-card">
                <div className="cs-next-top">
                  <span className="cs-kicker">
                    {isAr ? 'الإجراء الموصى به' : 'RECOMMENDED ACTION'}
                  </span>
                  <h3>{isAr ? 'الخطوة التالية' : 'Next Step'}</h3>
                </div>

                <div className="cs-next-highlight">
                  <div className="cs-grad-icon">
                    <GraduationCap size={24} />
                  </div>
                  <p>{selectedCareer.dynamicNextStep}</p>
                </div>

                <div className="cs-cert-simulator-box">
                  <div className="cs-cert-info">
                    <Award size={16} />
                    <div>
                      <span>
                        {isAr ? 'الشهادة المهنية المستهدفة' : 'Target Industry Credential'}
                      </span>
                      <strong>{selectedCareer.recommendedCert}</strong>
                    </div>
                  </div>

                  <button
                    type="button"
                    className={`cs-sim-cert-btn ${
                      simulatedCerts[selectedCareer.id] ? 'active' : ''
                    }`}
                    onClick={() => handleToggleCertSim(selectedCareer)}
                  >
                    {simulatedCerts[selectedCareer.id]
                      ? isAr
                        ? `تمت محاكاة الشهادة (+${selectedCareer.certBoost}% ملاءمة)`
                        : `Credential Simulated (+${selectedCareer.certBoost}% Fit)`
                      : isAr
                      ? `محاكاة الحصول على الشهادة (+${selectedCareer.certBoost}%)`
                      : `Simulate Credential (+${selectedCareer.certBoost}%)`}
                  </button>
                </div>

                {onNavigate && (
                  <div className="cs-next-actions">
                    <button
                      type="button"
                      className="cs-primary-action-btn"
                      onClick={() => handleOpenTargetedRoadmap(selectedCareer)}
                    >
                      <BookOpen size={15} />
                      <span>
                        {isAr ? 'افتح خطة التعلم لـ 7 أيام' : 'Open 7-Day Learning Plan'}
                      </span>
                      <ArrowRight size={15} />
                    </button>

                    <div className="cs-secondary-actions-row">
                      <button
                        type="button"
                        className="cs-outline-action-btn"
                        onClick={() => onNavigate('assessments')}
                      >
                        <Target size={14} />
                        <span>{isAr ? 'اختبار المهارات' : 'Skill Testing'}</span>
                      </button>

                      <button
                        type="button"
                        className="cs-outline-action-btn"
                        onClick={() => onNavigate('interviews')}
                      >
                        <Mic size={14} />
                        <span>{isAr ? 'المقابلة الذكية' : 'AI Interview'}</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="cs-matrix-wrapper">
              <table className="cs-matrix-table">
                <thead>
                  <tr>
                    <th>{isAr ? 'المسار المهني' : 'Career Path'}</th>
                    <th>{isAr ? 'نسبة الملاءمة' : 'Evidence Fit'}</th>
                    <th>{isAr ? 'المهارات المتطابقة' : 'Matched Skills'}</th>
                    <th>{isAr ? 'متوسط الراتب التقديري' : 'Est. Salary'}</th>
                    <th>{isAr ? 'الخطوة التالية المخصصة' : 'Personalized Next Step'}</th>
                    <th>{isAr ? 'الإجراء' : 'Action'}</th>
                  </tr>
                </thead>
                <tbody>
                  {rankedCareers.map((item) => (
                    <tr
                      key={item.id}
                      className={item.id === selectedCareer.id ? 'selected-row' : ''}
                      onClick={() => setSelectedCareerId(item.id)}
                    >
                      <td>
                        <strong>{item.displayTitle}</strong>
                        <small>{item.displayCategory}</small>
                      </td>
                      <td>
                        <span className={`cs-table-fit ${item.fitScore >= 70 ? 'high' : 'mid'}`}>
                          {item.fitScore}%
                        </span>
                      </td>
                      <td>
                        {item.matchedSkills.length > 0
                          ? item.matchedSkills.map((s) => s.name).join(', ')
                          : isAr
                          ? 'تطابق أساسي مع التخصص'
                          : 'Domain / Baseline Match'}
                      </td>
                      <td dir="ltr">{item.salaryRange}</td>
                      <td>{item.dynamicNextStep}</td>
                      <td>
                        {onNavigate && (
                          <button
                            type="button"
                            className="cs-table-btn"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleOpenTargetedRoadmap(item);
                            }}
                          >
                            {isAr ? 'تدرّب' : 'Train'} <ArrowRight size={13} />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default CareerSimulator;