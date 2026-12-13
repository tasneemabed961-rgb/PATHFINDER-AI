import React, { useState, useEffect, useRef } from 'react';
import {
  Globe,
  ArrowRight,
  Sparkles,
  UserCheck,
  Play,
  Pause,
  X,
  ScanSearch,
  Mic,
  Video,
  CheckCircle2,
  FileText,
  UserRound,
  BrainCircuit,
  Compass,
  ShieldCheck,
  BarChart3,
  Code,
  Lightbulb,
  Target,
  MessageCircle,
  ListChecks,
  GitBranch,
  Cpu
} from 'lucide-react';
import logoImg from '../../assets/logo.jpg';
import heroBgImg from '../../assets/hero-bg.jpg';
import { getProfileApi } from '../../utils/api';
import { useLanguage } from '../../utils/i18n';
import './Welcome.css';

const DEMO_SLIDES = [
  {
    step: '01',
    titleEn: 'AI Skill Radar & Domain Diagnostics',
    titleAr: 'رادار المهارات وتشخيص التخصص الذكي',
    descEn: 'Map your academic field, projects, and technical stack to uncover exact skill gaps before applying to any company.',
    descAr: 'تحليل تخصصك الأكاديمي ومشاريعك ومهاراتك لاكتشاف الفجوات التقنية بدقة قبل التقديم لأي شركة.',
    metricLabelEn: 'Diagnostic Precision',
    metricLabelAr: 'دقة التشخيص المهاري',
    metricValueEn: '96% Accuracy',
    metricValueAr: 'دقة 96%',
    tagEn: '01 · Skill & Domain Engine',
    tagAr: '01 · محرك تحليل المهارات'
  },
  {
    step: '02',
    titleEn: 'Hands-On Coding, Data & System Labs',
    titleAr: 'مختبرات وتحديات تطبيقية حية',
    descEn: 'Prove what you know in practical labs that validate real execution and attach verified badges directly to your profile.',
    descAr: 'أثبت قدراتك في مختبرات عملية للبرمجة والبيانات والشبكات واحصل على نتائج موثقة تُضاف تلقائياً لملفك.',
    metricLabelEn: 'Execution Score',
    metricLabelAr: 'درجة التنفيذ العملي',
    metricValueEn: '94 / 100',
    metricValueAr: '94 / 100',
    tagEn: '02 · Verified Skill Testing',
    tagAr: '02 · التقييم العملي الموثق'
  },
  {
    step: '03',
    titleEn: 'Live Jobs + 1-Click Tailored CV & Cover Letter',
    titleAr: 'وظائف حقيقية + توليد CV و Cover Letter بضغطة زر',
    descEn: 'Match with real jobs & internships and auto-generate an ATS-optimized CV & personalized Cover Letter tailored to each employer.',
    descAr: 'تطابق مع وظائف وتدريبات حقيقية، وولّد سيرة ذاتية كاملة متوافقة مع ATS وخطاب تقديم مخصص لكل شركة فوراً.',
    metricLabelEn: 'ATS Keyword Match Boost',
    metricLabelAr: 'توافق السيرة مع ATS',
    metricValueEn: '+42% Higher Fit',
    metricValueAr: '+42% تطابق أعلى',
    tagEn: '03 · Smart CV & Job Studio',
    tagAr: '03 · استوديو الوظائف والسيرة الذاتية'
  },
  {
    step: '04',
    titleEn: 'Company-Tailored Camera & Voice AI Interviews',
    titleAr: 'مقابلات ذكية بالصوت والصورة مخصصة للشركة',
    descEn: 'Click "Apply & Start Interview" on any job to launch a live video & voice session customized to that exact role and company.',
    descAr: 'اضغط على "قدّم وانتقل للمقابلة" لبدء جلسة حية بالصوت والصورة بأسئلة مخصصة لتلك الشركة مع تقييم فوري للأداء.',
    metricLabelEn: 'Interview Readiness',
    metricLabelAr: 'مؤشر جاهزية المقابلة',
    metricValueEn: '91% Hired-Ready',
    metricValueAr: '91% جاهز للتوظيف',
    tagEn: '04 · Live AI Interviewer',
    tagAr: '04 · المقابلات بالصوت والصورة'
  },
  {
    step: '05',
    titleEn: '7-Day Gap Sprint & Verified Digital Portfolio',
    titleAr: 'خطة 7 أيام لسد الفجوات وملف إنجازات رقمي',
    descEn: 'Close missing role requirements with an AI 7-day learning plan and share a verified Digital Portfolio link with recruiters.',
    descAr: 'أغلق فجواتك المهنية عبر خطة تدريب ذكية لمدة 7 أيام، وشارك رابط ملف إنجازاتك الرقمي الموثق مع أصحاب العمل.',
    metricLabelEn: 'Recruiter Trust & Proof',
    metricLabelAr: 'موثوقية ملف الإنجاز',
    metricValueEn: '100% Verified',
    metricValueAr: '100% موثق رقمياً',
    tagEn: '05 · Roadmap & Portfolio',
    tagAr: '05 · خطة التطوير والبورتفوليو'
  }
];

const HERO_MORPH_WORDS = {
  EN: ['Your Edge.', 'Your Tailored CV.', 'Your Dream Role.', 'Your Future.'],
  AR: ['تميّزك المهني.', 'سيرتك الذكية.', 'وظيفتك المثالية.', 'مستقبلك.']
};

const SKILL_POSSIBILITIES = {
  EN: {
    'Problem Solving': [
      {
        name: 'Cybersecurity',
        tag: 'High Demand',
        description: 'Investigate vulnerabilities and protect critical systems.',
        icon: ShieldCheck
      },
      {
        name: 'Data Analysis',
        tag: 'Analytical Track',
        description: 'Discover hidden patterns and solve complex data problems.',
        icon: BarChart3
      },
      {
        name: 'Software Development',
        tag: 'Builder Track',
        description: 'Architect, debug, and build scalable technical solutions.',
        icon: Code
      }
    ],
    Communication: [
      {
        name: 'Human Resources',
        tag: 'People & Culture',
        description: 'Connect talent with opportunities and build strong teams.',
        icon: UserRound
      },
      {
        name: 'Project Management',
        tag: 'Leadership Track',
        description: 'Align stakeholders, timelines, and cross-functional teams.',
        icon: Compass
      },
      {
        name: 'Tech Sales & Partnerships',
        tag: 'Growth Track',
        description: 'Understand client challenges and present tailored solutions.',
        icon: MessageCircle
      }
    ],
    'Analytical Thinking': [
      {
        name: 'Data Science & AI',
        tag: 'AI Track',
        description: 'Interpret complex datasets and train predictive models.',
        icon: BrainCircuit
      },
      {
        name: 'Business Analysis',
        tag: 'Strategy Track',
        description: 'Translate business requirements into actionable strategies.',
        icon: Target
      },
      {
        name: 'Product Research',
        tag: 'Discovery Track',
        description: 'Investigate user behavior and validate decisions with evidence.',
        icon: Lightbulb
      }
    ]
  },
  AR: {
    'حل المشكلات': [
      {
        name: 'الأمن السيبراني',
        tag: 'طلب مرتفع',
        description: 'اكتشاف الثغرات وحماية الأنظمة والبيانات الحساسة.',
        icon: ShieldCheck
      },
      {
        name: 'تحليل البيانات',
        tag: 'مسار تحليلي',
        description: 'استكشاف الأنماط وحل المشكلات عبر قراءة البيانات.',
        icon: BarChart3
      },
      {
        name: 'تطوير البرمجيات',
        tag: 'مسار هندسي',
        description: 'بناء التطبيقات وحل التحديات التقنية والبرمجية.',
        icon: Code
      }
    ],
    'التواصل الفعّال': [
      {
        name: 'الموارد البشرية',
        tag: 'إدارة الكفاءات',
        description: 'استقطاب الكفاءات وبناء بيئة عمل متكاملة ومنتجة.',
        icon: UserRound
      },
      {
        name: 'إدارة المشاريع',
        tag: 'مسار قيادي',
        description: 'تنسيق فرق العمل وتنظيم المهام لتحقيق الأهداف.',
        icon: Compass
      },
      {
        name: 'مبيعات التقنية والشراكات',
        tag: 'مسار النمو',
        description: 'فهم احتياجات العملاء وتقديم الحلول المناسبة لهم.',
        icon: MessageCircle
      }
    ],
    'التفكير التحليلي': [
      {
        name: 'علم البيانات والذكاء الاصطناعي',
        tag: 'مسار AI',
        description: 'تفسير البيانات الضخمة وبناء نماذج ذكية للتنبؤ.',
        icon: BrainCircuit
      },
      {
        name: 'تحليل الأعمال',
        tag: 'مسار استراتيجي',
        description: 'تحويل تحديات الشركات إلى حلول واستراتيجيات واضحة.',
        icon: Target
      },
      {
        name: 'أبحاث المنتجات والأسواق',
        tag: 'مسار البحث',
        description: 'دراسة سلوك المستخدمين واتخاذ قرارات مبنية على الأدلة.',
        icon: Lightbulb
      }
    ]
  }
};

const TRANSLATIONS = {
  EN: {
    tagline: 'From Skill Proof to Hired.',
    line1: 'Your Skills.',
    line3: 'Your Career.',
    desc: 'Validate your real abilities, auto-generate ATS-tailored CVs & Cover Letters for live jobs, and master company-specific Voice & Video AI interviews.',
    getStarted: 'Start Free Now',
    watchDemo: 'Interactive AI Tour (5 Steps)',
    login: 'Log In',
    already: 'Already have an account?',

    // Section 3: Inside the AI Brain
    brainEyebrow: 'BEHIND THE INTELLIGENCE',
    brainTitleStart: 'How PATHFINDER AI ',
    brainTitleHighlight: 'Understands You.',
    brainSub: 'Watch the live 3-stage pipeline transform your raw profile into personalized skill & career intelligence:',
    brainStep1Num: '01',
    brainStep1Tag: 'INPUT LAYER',
    brainStep1Title: 'Your Profile',
    brainStep1Desc: 'Education · Interests · Skills · Career Goals',
    brainStep1Detail: 'Collects your academic background, projects, self-assessed skills, and target career direction as structured inputs.',
    brainStep2Num: '02',
    brainStep2Tag: 'AI ENGINE PIPELINE',
    brainStep2Title: 'AI Analysis',
    brainStep2Desc: 'Analyzes skills, assessment results & interests',
    brainStep2Detail: 'Cross-references your profile with practical lab scores and live market benchmarks to detect hidden strengths and gaps.',
    brainStep3Num: '03',
    brainStep3Tag: 'GENERATED INSIGHTS',
    brainStep3Title: 'Actionable Insights',
    brainRes1Title: 'Skill Insights',
    brainRes1Desc: 'Exact strengths & priority skill gaps',
    brainRes2Title: 'Career Insights',
    brainRes2Desc: 'Tailored career paths & matching roles',
    brainNote: 'System Architecture Preview: Live personalized results connect directly to your profile and AI backend once you sign up.',

    // Section 4: The PATHFINDER Difference
    diffEyebrow: 'WHY PATHFINDER AI?',
    diffTitleStart: 'A Different Way to ',
    diffTitleHighlight: 'Discover Your Potential.',
    diffSub: 'Hover over any row to compare static resume screening against evidence-based AI guidance:',
    tradLabel: 'TRADITIONAL APPROACH',
    tradItems: [
      { title: 'CV-Based Evaluation', desc: 'Judges potential mainly by past titles and written keywords.' },
      { title: 'Generic Career Advice', desc: 'One-size-fits-all suggestions disconnected from real market needs.' },
      { title: 'Limited Skill Evidence', desc: 'Relies on unverified claims without practical proof.' }
    ],
    pfLabel: 'PATHFINDER AI',
    pfItems: [
      { title: 'Practical Skill Verification', desc: 'Prove real abilities through hands-on coding, data & system labs.' },
      { title: 'Personalized Guidance', desc: 'AI insights, tailored CVs & interviews built around your exact profile.' },
      { title: 'Evidence-Based Progress', desc: 'Track verified badges, 7-day sprints, and measurable readiness.' }
    ],
    diffFootnote: 'Comparison illustrates our core methodology and does not imply all traditional hiring relies solely on CVs.',
    diffLearnBtn: 'Learn How It Works in AI Tour',

    // Section 5: One Skill. Many Possibilities.
    possEyebrow: 'EXPLORE YOUR POTENTIAL',
    possTitleStart: 'One Skill. ',
    possTitleHighlight: 'Many Possibilities.',
    possSub: 'Choose a skill below to see how a single strength branches into multiple career directions:',
    possSelectLabel: 'Choose a skill to explore:',
    possSelectedTag: 'YOUR SELECTED SKILL',
    possOriginSub: 'One core strength · Multiple career directions',
    possDisclaimer: 'Illustrative examples showing career versatility. Personalized recommendations are generated from your actual assessment.',

    // Final CTA & Modal
    ctaTitleStart: 'Your Future Starts With ',
    ctaTitleHighlight: 'One Step.',
    ctaSub: 'Discover your potential, verify your skills, and find your path with PATHFINDER AI.',
    ctaBtn: 'Start Your Journey Free',
    walkthroughBadge: 'PATHFINDER AI · FULL PLATFORM TOUR',
    stepWord: 'MODULE',
    pause: 'Pause',
    play: 'Auto-Play',
    testPassed: 'All 3 Test Cases Passed • Verified Badge Earned',
    voiceAnalyzing: 'Live Camera & Voice AI: Scoring STAR structure, clarity & confidence...',
    roadDay1: 'Day 1–2: Close Missing Job Skill Gaps',
    roadDay2: 'Day 3–5: Company-Specific Video Interviews',
    roadDay3: 'Day 6–7: Share Verified Digital Portfolio Link'
  },
  AR: {
    tagline: 'من إثبات المهارة إلى التوظيف.',
    line1: 'مهاراتك.',
    line3: 'مسارك للتوظيف.',
    desc: 'أثبت مهاراتك عملياً، ولّد سيرة ذاتية (CV) وخطاب تقديم (Cover Letter) مخصصين لكل وظيفة بضغطة زر، وتدرّب على مقابلات ذكية بالصوت والصورة.',
    getStarted: 'ابدأ مجاناً الآن',
    watchDemo: 'جولة AI التفاعلية (5 خطوات)',
    login: 'تسجيل الدخول',
    already: 'لديك حساب بالفعل؟',

    // Section 3: Inside the AI Brain
    brainEyebrow: 'كيف يعمل محرك الذكاء الاصطناعي',
    brainTitleStart: 'كيف يفهمك ',
    brainTitleHighlight: 'PATHFINDER AI؟',
    brainSub: 'تتبّع مسار البيانات الحي من ملفك الشخصي إلى التحليل الذكي ثم استخلاص الرؤى المهنية:',
    brainStep1Num: '01',
    brainStep1Tag: 'المدخلات',
    brainStep1Title: 'ملفك الشخصي',
    brainStep1Desc: 'التعليم · الاهتمامات · المهارات · الأهداف المهنية',
    brainStep1Detail: 'يجمع النظام خلفيتك الأكاديمية ومشاريعك ومهاراتك الحالية واتجاهك المهني المستهدف كمدخلات منظمة.',
    brainStep2Num: '02',
    brainStep2Tag: 'المعالجة الذكية',
    brainStep2Title: 'تحليل الذكاء الاصطناعي',
    brainStep2Desc: 'تحليل المهارات ونتائج التقييم والاهتمامات',
    brainStep2Detail: 'يقارن المحرك ملفك مع نتائج المختبرات العملية ومتطلبات سوق العمل لاكتشاف نقاط قوتك والفجوات بدقة.',
    brainStep3Num: '03',
    brainStep3Tag: 'المخرجات والرؤى',
    brainStep3Title: 'النتائج المستخلصة',
    brainRes1Title: 'رؤى المهارات (Skill Insights)',
    brainRes1Desc: 'نقاط القوة الدقيقة والفجوات ذات الأولوية',
    brainRes2Title: 'رؤى المسار المهني (Career Insights)',
    brainRes2Desc: 'اقتراحات وظيفية وتخصصات مناسبة لك',
    brainNote: 'هذا القسم يشرح آلية عمل النظام بصرياً؛ وتُعرض نتائجك الشخصية الحقيقية فور تسجيلك وربط ملفك بمحرك AI.',

    // Section 4: The PATHFINDER Difference
    diffEyebrow: 'لماذا PATHFINDER AI؟',
    diffTitleStart: 'طريقة مختلفة تماماً ',
    diffTitleHighlight: 'لاكتشاف إمكاناتك.',
    diffSub: 'مرّر الماوس على أي صف لمقارنة الطرق التقليدية مع منهجية الذكاء الاصطناعي التفاعلية:',
    tradLabel: 'الطريقة التقليدية (Traditional)',
    tradItems: [
      { title: 'تقييم يعتمد على الـ CV فقط', desc: 'التركيز على المسميات السابقة والكلمات المكتوبة دون قياس حقيقي.' },
      { title: 'نصائح مهنية عامة', desc: 'توجيهات متشابهة للجميع لا تراعي نقاط قوتك الفردية.' },
      { title: 'أدلة محدودة على المهارة', desc: 'الاعتماد على ادعاءات مكتوبة دون إثبات عملي ملموس.' }
    ],
    pfLabel: 'منهجية PATHFINDER AI',
    pfItems: [
      { title: 'إثبات عملي للمهارات', desc: 'أثبت قدراتك الحقيقية عبر مختبرات وتحديات تطبيقية موثقة.' },
      { title: 'توجيه ذكي مخصص لك', desc: 'رؤى مهنية وسير ذاتية ومقابلات مصممة خصيصاً لملفك.' },
      { title: 'تطور مبني على الأدلة', desc: 'تتبع شاراتك الموثقة وخططك التدريبية ومؤشر جاهزيتك للتوظيف.' }
    ],
    diffFootnote: 'المقارنة تصف الفكرة العامة للمنصة، ولا تعني أن كل أساليب التوظيف التقليدية تعتمد على CV فقط.',
    diffLearnBtn: 'اكتشف آلية العمل في AI Tour',

    // Section 5: One Skill. Many Possibilities.
    possEyebrow: 'استكشف آفاق مهاراتك',
    possTitleStart: 'مهارة واحدة. ',
    possTitleHighlight: 'احتمالات متعددة.',
    possSub: 'اختر مهارة من القائمة لترى كيف تتفرع القدرة الواحدة إلى مسارات مهنية متنوعة:',
    possSelectLabel: 'اختر مهارة لاستكشاف مساراتها:',
    possSelectedTag: 'المهارة المختارة',
    possOriginSub: 'نقطة قوة واحدة · مسارات مهنية متعددة',
    possDisclaimer: 'هذه أمثلة توضيحية لتنوع المسارات، بينما تُبنى توصياتك الفعلية على تقييمك الشخصي داخل المنصة.',

    // Final CTA & Modal
    ctaTitleStart: 'مستقبلك المهني يبدأ ',
    ctaTitleHighlight: 'بخطوة واحدة.',
    ctaSub: 'اكتشف إمكاناتك، أثبت مهاراتك عملياً، واعثر على مسارك الأنسب مع PATHFINDER AI.',
    ctaBtn: 'ابدأ رحلتك مجاناً الآن',
    walkthroughBadge: 'جولة شاملة في منصة PATHFINDER AI',
    stepWord: 'المحور',
    pause: 'إيقاف مؤقت',
    play: 'تشغيل تلقائي',
    testPassed: 'تم اجتياز جميع الاختبارات بنجاح • شارة مهارة موثقة',
    voiceAnalyzing: 'مقابلة بالصوت والكاميرا: تحليل الوضوح وبنية STAR والثقة بالنفس...',
    roadDay1: 'اليوم 1–2: سد فجوات المهارات المطلوبة للوظيفة',
    roadDay2: 'اليوم 3–5: مقابلات فيديو ذكية مخصصة للشركة',
    roadDay3: 'اليوم 6–7: مشاركة رابط ملف الإنجاز الرقمي الموثق'
  }
};

function Welcome({ onGetStarted, onLogin }) {
  const langCtx = useLanguage() || {};
  const [localLang, setLocalLang] = useState(() => {
    const stored = localStorage.getItem('pathfinder_lang') || langCtx.lang || 'en';
    return stored.toLowerCase() === 'ar' ? 'AR' : 'EN';
  });

  const [langDropdown, setLangDropdown] = useState(false);
  const [savedUser, setSavedUser] = useState(null);
  const [showDemo, setShowDemo] = useState(false);
  const [demoIndex, setDemoIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [morphIdx, setMorphIdx] = useState(0);
  const [glowPos, setGlowPos] = useState({ x: 50, y: 45 });

  // Dynamic & interactive states
  const [activeBrainNode, setActiveBrainNode] = useState(0);
  const [brainAutoPlay, setBrainAutoPlay] = useState(true);
  const [hoveredDiffIdx, setHoveredDiffIdx] = useState(null);
  const [diffGlow, setDiffGlow] = useState({ x: 50, y: 50 });
  const [selectedSkillIdx, setSelectedSkillIdx] = useState(0);

  const dropdownRef = useRef(null);

  const rawLang = String(langCtx.lang || langCtx.language || localLang).toUpperCase();
  const isAr = rawLang === 'AR' || Boolean(langCtx.isAr);
  const currentLang = isAr ? 'AR' : 'EN';
  const t = TRANSLATIONS[currentLang];
  const morphWords = HERO_MORPH_WORDS[currentLang];

  const skillMap = SKILL_POSSIBILITIES[currentLang];
  const skillKeys = Object.keys(skillMap);
  const currentSkillName = skillKeys[selectedSkillIdx] || skillKeys[0];
  const currentCareers = skillMap[currentSkillName] || [];

  const handleSelectLanguage = (target) => {
    const upper = target.toUpperCase();
    const lower = target.toLowerCase();
    setLocalLang(upper);
    localStorage.setItem('pathfinder_lang', lower);
    document.documentElement.dir = upper === 'AR' ? 'rtl' : 'ltr';
    document.documentElement.lang = lower;

    if (typeof langCtx.setLang === 'function') {
      langCtx.setLang(lower);
    } else if (typeof langCtx.setLanguage === 'function') {
      langCtx.setLanguage(lower);
    } else if (typeof langCtx.toggleLanguage === 'function') {
      if ((upper === 'AR' && !isAr) || (upper === 'EN' && isAr)) {
        langCtx.toggleLanguage();
      }
    }

    setLangDropdown(false);
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setLangDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    try {
      const raw = localStorage.getItem('pathfinder_user');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && (parsed.fullName || parsed.name || (parsed.skills && parsed.skills.length > 0))) {
          setSavedUser(parsed);
        }
      }
    } catch {
      setSavedUser(null);
    }

    const token = localStorage.getItem('pathfinder_token');
    if (token) {
      getProfileApi()
        .then((res) => {
          if (res?.user) {
            setSavedUser(res.user);
            localStorage.setItem('pathfinder_user', JSON.stringify(res.user));
          }
        })
        .catch(() => {
          setSavedUser(null);
        });
    }
  }, []);

  // Morphing hero words
  useEffect(() => {
    const wordTimer = setInterval(() => {
      setMorphIdx((prev) => (prev + 1) % morphWords.length);
    }, 2600);
    return () => clearInterval(wordTimer);
  }, [morphWords.length]);

  // Auto-pulse animation across the 3 AI Brain stages (01 -> 02 -> 03)
  // Continues running even on hover; pauses only when user explicitly clicks a stage
  useEffect(() => {
    if (!brainAutoPlay) return undefined;
    const pulseTimer = setInterval(() => {
      setActiveBrainNode((prev) => (prev + 1) % 3);
    }, 2400);
    return () => clearInterval(pulseTimer);
  }, [brainAutoPlay]);

  // Demo tour modal timer
  useEffect(() => {
    if (!showDemo || !isPlaying) return undefined;
    const timer = setInterval(() => {
      setDemoIndex((prev) => (prev + 1) % DEMO_SLIDES.length);
    }, 4200);
    return () => clearInterval(timer);
  }, [showDemo, isPlaying]);

  const handleSelectBrainStage = (idx) => {
    setActiveBrainNode(idx);
    setBrainAutoPlay(false);
  };

  const handleGetStarted = () => {
    if (onGetStarted) onGetStarted();
  };

  const handleLogin = () => {
    if (onLogin) onLogin();
  };

  const openDemoTour = (startIdx = 0) => {
    setDemoIndex(startIdx);
    setIsPlaying(startIdx === 0);
    setShowDemo(true);
  };

  const handleHeroMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setGlowPos({ x, y });
  };

  const handleDiffMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setDiffGlow({ x, y });
  };

  const displayUserName = savedUser
    ? (savedUser.fullName || savedUser.name || (isAr ? 'بك' : 'Candidate'))
    : '';
  const skillsCount = savedUser && Array.isArray(savedUser.skills) ? savedUser.skills.length : 0;

  const activeDemo = DEMO_SLIDES[demoIndex];

  return (
    <div className="welcome-page-wrapper" dir={isAr ? 'rtl' : 'ltr'}>
      <div className="welcome-browser-window">
        {/* Sticky Glass Navbar */}
        <nav className="welcome-navbar">
          <div className="nav-brand-group">
            <img src={logoImg} alt="PATHFINDER AI Logo" className="nav-logo-img" />
            <div className="nav-title-container">
              <h1 className="nav-brand-name">PATHFINDER AI</h1>
              <p className="nav-brand-tagline">{t.tagline}</p>
            </div>
          </div>

          <div className="wlc-nav-links">
            <a href="#brain-section">{isAr ? 'آلية الذكاء' : 'AI Brain'}</a>
            <a href="#difference-section">{isAr ? 'لماذا نحن' : 'Difference'}</a>
            <a href="#possibilities-section">{isAr ? 'استكشف المهارات' : 'Possibilities'}</a>
          </div>

          <div className="nav-right" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button
              type="button"
              onClick={handleLogin}
              className="wlc-nav-login-btn"
            >
              {t.login}
            </button>

            <div ref={dropdownRef} style={{ position: 'relative' }}>
              <div
                className="lang-selector"
                onClick={() => setLangDropdown((prev) => !prev)}
              >
                <Globe size={16} className="globe-icon" />
                <span>{isAr ? 'العربية' : 'EN'}</span>
                <span className="dropdown-arrow">▾</span>

                {langDropdown && (
                  <div
                    className="lang-menu"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div
                      onClick={() => handleSelectLanguage('en')}
                      style={{ fontWeight: !isAr ? 800 : 500 }}
                    >
                      English (EN)
                    </div>
                    <div
                      onClick={() => handleSelectLanguage('ar')}
                      style={{ fontWeight: isAr ? 800 : 500 }}
                    >
                      العربية (AR)
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </nav>

        {/* 1. CLEAN HERO SECTION */}
        <div
          className="hero-section-clean"
          onMouseMove={handleHeroMouseMove}
          style={{
            backgroundImage: 'linear-gradient(rgba(16, 31, 85, 0.48), rgba(16, 31, 85, 0.72)), url(' + heroBgImg + ')',
            padding: '105px 30px 95px'
          }}
        >
          <div
            className="wlc-hero-ambient-glow"
            style={{
              background: 'radial-gradient(circle 340px at ' + glowPos.x + '% ' + glowPos.y + '%, rgba(139, 108, 255, 0.30), transparent 75%)'
            }}
          />

          <div className="hero-content-clean">
            {savedUser && displayUserName && (
              <div className="wlc-returning-pill" onClick={handleLogin}>
                <UserCheck size={15} />
                <span>
                  {isAr
                    ? `أهلاً بعودتك، ${displayUserName}! لديك ${skillsCount} مهارات مسجلة — اضغط للمتابعة`
                    : `Welcome back, ${displayUserName}! ${skillsCount} skills tracked — Continue`}
                </span>
                <ArrowRight size={14} />
              </div>
            )}

            <h1 className="hero-heading-clean" style={{ textShadow: '0 4px 24px rgba(11, 7, 32, 0.45)' }}>
              {t.line1}{' '}
              <span className="highlight-path wlc-morph-word" key={currentLang + '-' + morphIdx}>
                {morphWords[morphIdx]}
              </span>{' '}
              {t.line3}
            </h1>

            <p className="hero-description-clean" style={{ textShadow: '0 2px 14px rgba(11, 7, 32, 0.5)' }}>
              {t.desc}
            </p>

            <div className="hero-actions-clean">
              <button className="btn-get-started wlc-shimmer-btn" onClick={handleGetStarted}>
                {t.getStarted} <ArrowRight size={18} />
              </button>
              <button className="btn-login wlc-demo-trigger" onClick={() => openDemoTour(0)}>
                <span className="wlc-play-dot">
                  <Play size={12} fill="currentColor" />
                </span>
                {t.watchDemo}
              </button>
            </div>
          </div>
        </div>

        {/* 2. SECTION 3 – INSIDE THE AI BRAIN (ALWAYS MOVING UNLESS SPECIFIC STAGE CLICKED) */}
        <section className="wlc-brain-section" id="brain-section">
          <div className="wlc-sec-header">
            <span className="wlc-sec-pill">
              <Cpu size={13} /> {t.brainEyebrow}
            </span>
            <h2>
              {t.brainTitleStart}
              <span>{t.brainTitleHighlight}</span>
            </h2>
            <p>{t.brainSub}</p>
          </div>

          <div className="wlc-brain-stepper">
            {['01', '02', '03'].map((num, idx) => (
              <button
                key={num}
                type="button"
                className={'wlc-step-chip' + (activeBrainNode === idx ? ' active' : '')}
                onClick={() => handleSelectBrainStage(idx)}
              >
                <span className="wlc-step-chip-dot"></span>
                <span>{isAr ? `المرحلة ${num}` : `Stage ${num}`}</span>
              </button>
            ))}
          </div>

          <div className="wlc-brain-pipeline">
            {/* Stage 01: Your Profile */}
            <div
              className={'wlc-brain-card' + (activeBrainNode === 0 ? ' active' : '')}
              onClick={() => handleSelectBrainStage(0)}
            >
              <div className="wlc-card-head">
                <div className="wlc-card-icon">
                  <UserRound size={23} />
                </div>
                <div className="wlc-card-badges">
                  <span className="wlc-card-tag">{t.brainStep1Tag}</span>
                  <span className="wlc-card-num">{t.brainStep1Num}</span>
                </div>
              </div>

              <h3>{t.brainStep1Title}</h3>
              <p className="wlc-card-sub">{t.brainStep1Desc}</p>
              <div className="wlc-card-body">{t.brainStep1Detail}</div>
            </div>

            {/* Animated Flow Connector 1 -> 2 */}
            <div className={'wlc-flow-bridge' + (activeBrainNode >= 1 ? ' lit' : '')}>
              <div className="wlc-flow-track">
                <span className="wlc-flow-spark"></span>
              </div>
              <div className="wlc-flow-arrow-circle">
                <ArrowRight size={16} />
              </div>
            </div>

            {/* Stage 02: AI Analysis */}
            <div
              className={'wlc-brain-card' + (activeBrainNode === 1 ? ' active' : '')}
              onClick={() => handleSelectBrainStage(1)}
            >
              <div className="wlc-card-head">
                <div className="wlc-card-icon">
                  <BrainCircuit size={24} />
                </div>
                <div className="wlc-card-badges">
                  <span className="wlc-card-tag">
                    <span className="wlc-live-dot"></span> {t.brainStep2Tag}
                  </span>
                  <span className="wlc-card-num">{t.brainStep2Num}</span>
                </div>
              </div>

              <h3>{t.brainStep2Title}</h3>
              <p className="wlc-card-sub">{t.brainStep2Desc}</p>
              <div className="wlc-card-body">{t.brainStep2Detail}</div>
            </div>

            {/* Animated Flow Connector 2 -> 3 */}
            <div className={'wlc-flow-bridge' + (activeBrainNode === 2 ? ' lit' : '')}>
              <div className="wlc-flow-track">
                <span className="wlc-flow-spark"></span>
              </div>
              <div className="wlc-flow-arrow-circle">
                <ArrowRight size={16} />
              </div>
            </div>

            {/* Stage 03: Actionable Insights */}
            <div
              className={'wlc-brain-card' + (activeBrainNode === 2 ? ' active' : '')}
              onClick={() => handleSelectBrainStage(2)}
            >
              <div className="wlc-card-head">
                <div className="wlc-card-icon">
                  <Sparkles size={23} />
                </div>
                <div className="wlc-card-badges">
                  <span className="wlc-card-tag">{t.brainStep3Tag}</span>
                  <span className="wlc-card-num">{t.brainStep3Num}</span>
                </div>
              </div>

              <h3>{t.brainStep3Title}</h3>

              <div className="wlc-mini-insights">
                <div className="wlc-mini-insight-row">
                  <div className="wlc-mini-icon skill">
                    <BarChart3 size={18} />
                  </div>
                  <div>
                    <h4>{t.brainRes1Title}</h4>
                    <p>{t.brainRes1Desc}</p>
                  </div>
                </div>

                <div className="wlc-mini-insight-row">
                  <div className="wlc-mini-icon career">
                    <Compass size={18} />
                  </div>
                  <div>
                    <h4>{t.brainRes2Title}</h4>
                    <p>{t.brainRes2Desc}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <p className="wlc-architecture-note">{t.brainNote}</p>
        </section>

        {/* 3. SECTION 4 – THE PATHFINDER DIFFERENCE */}
        <section className="wlc-diff-section" id="difference-section">
          <div className="wlc-sec-header">
            <span className="wlc-sec-pill">
              <Sparkles size={13} /> {t.diffEyebrow}
            </span>
            <h2>
              {t.diffTitleStart}
              <span>{t.diffTitleHighlight}</span>
            </h2>
            <p>{t.diffSub}</p>
          </div>

          <div className="wlc-diff-grid">
            {/* Traditional Column */}
            <div className="wlc-diff-col traditional">
              <span className="wlc-diff-badge trad">{t.tradLabel}</span>

              <div className="wlc-diff-list">
                {[FileText, MessageCircle, ListChecks].map((IconComp, idx) => {
                  const item = t.tradItems[idx];
                  const isSynced = hoveredDiffIdx === idx;
                  return (
                    <div
                      key={idx}
                      className={'wlc-diff-row' + (isSynced ? ' synced-trad' : '')}
                      onMouseEnter={() => setHoveredDiffIdx(idx)}
                      onMouseLeave={() => setHoveredDiffIdx(null)}
                    >
                      <div className="wlc-diff-row-icon trad">
                        <IconComp size={19} />
                      </div>
                      <div>
                        <h4>{item.title}</h4>
                        <p>{item.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* PATHFINDER AI Column */}
            <div
              className="wlc-diff-col pathfinder"
              onMouseMove={handleDiffMouseMove}
            >
              <div
                className="wlc-diff-spotlight"
                style={{
                  background: 'radial-gradient(circle 260px at ' + diffGlow.x + '% ' + diffGlow.y + '%, rgba(157, 113, 232, 0.34), transparent 72%)'
                }}
              />

              <div className="wlc-diff-pf-top">
                <span className="wlc-diff-badge pf">{t.pfLabel}</span>
                <button
                  type="button"
                  className="wlc-diff-tour-link"
                  onClick={() => openDemoTour(0)}
                >
                  <Play size={12} fill="currentColor" />
                  <span>{t.diffLearnBtn}</span>
                </button>
              </div>

              <div className="wlc-diff-list">
                {[Target, BrainCircuit, BarChart3].map((IconComp, idx) => {
                  const item = t.pfItems[idx];
                  const isSynced = hoveredDiffIdx === idx;
                  return (
                    <div
                      key={idx}
                      className={'wlc-diff-row pf' + (isSynced ? ' synced-pf' : '')}
                      onMouseEnter={() => setHoveredDiffIdx(idx)}
                      onMouseLeave={() => setHoveredDiffIdx(null)}
                    >
                      <div className="wlc-diff-row-icon pf">
                        <IconComp size={19} />
                      </div>
                      <div>
                        <h4>{item.title}</h4>
                        <p>{item.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <p className="wlc-diff-footnote">{t.diffFootnote}</p>
        </section>

        {/* 4. SECTION 5 – ONE SKILL. MANY POSSIBILITIES. */}
        <section className="wlc-poss-section" id="possibilities-section">
          <div className="wlc-sec-header">
            <span className="wlc-sec-pill">
              <GitBranch size={13} /> {t.possEyebrow}
            </span>
            <h2>
              {t.possTitleStart}
              <span>{t.possTitleHighlight}</span>
            </h2>
            <p>{t.possSub}</p>
          </div>

          <div className="wlc-skill-controls">
            <span className="wlc-skill-prompt">{t.possSelectLabel}</span>
            <div className="wlc-skill-pills">
              {skillKeys.map((skillLabel, idx) => (
                <button
                  key={skillLabel}
                  type="button"
                  className={'wlc-skill-pill-btn' + (selectedSkillIdx === idx ? ' active' : '')}
                  onClick={() => setSelectedSkillIdx(idx)}
                >
                  {skillLabel}
                </button>
              ))}
            </div>
          </div>

          <div className="wlc-skill-tree" key={currentLang + '-' + selectedSkillIdx}>
            <div className="wlc-origin-card">
              <div className="wlc-origin-pulse-ring"></div>
              <div className="wlc-origin-icon">
                <Lightbulb size={26} />
              </div>
              <span className="wlc-origin-tag">{t.possSelectedTag}</span>
              <h3>{currentSkillName}</h3>
              <p>{t.possOriginSub}</p>
            </div>

            <div className="wlc-svg-branches" aria-hidden="true">
              <svg viewBox="0 0 600 64" preserveAspectRatio="none">
                <path className="wlc-branch-path" d="M300,0 C300,32 100,26 100,64" />
                <path className="wlc-branch-path delay-1" d="M300,0 L300,64" />
                <path className="wlc-branch-path delay-2" d="M300,0 C300,32 500,26 500,64" />
              </svg>
            </div>

            <div className="wlc-career-branches">
              {currentCareers.map((career, idx) => {
                const CareerIcon = career.icon;
                return (
                  <div
                    key={idx}
                    className="wlc-branch-card"
                    style={{ animationDelay: `${idx * 0.1}s` }}
                  >
                    <div className="wlc-branch-top">
                      <div className="wlc-branch-icon">
                        <CareerIcon size={22} />
                      </div>
                      <span className="wlc-branch-tag">{career.tag}</span>
                    </div>
                    <h4>{career.name}</h4>
                    <p>{career.description}</p>
                  </div>
                );
              })}
            </div>
          </div>

          <p className="wlc-poss-disclaimer">{t.possDisclaimer}</p>
        </section>

        {/* 5. FINAL CALL TO ACTION */}
        <section className="wlc-final-cta">
          <div className="wlc-final-cta-inner">
            <div className="wlc-final-spark">
              <Sparkles size={24} />
            </div>
            <h2>
              {t.ctaTitleStart}
              <span>{t.ctaTitleHighlight}</span>
            </h2>
            <p>{t.ctaSub}</p>
            <button
              type="button"
              className="btn-get-started wlc-shimmer-btn"
              onClick={handleGetStarted}
            >
              <span>{t.ctaBtn}</span>
              <ArrowRight size={18} />
            </button>
          </div>
        </section>

        <div className="welcome-bottom-footer">
          <span>
            {t.already}{' '}
            <a href="#login" onClick={(e) => { e.preventDefault(); handleLogin(); }}>
              {t.login}
            </a>
          </span>
        </div>
      </div>

      {/* 5-STEP INTERACTIVE AI TOUR MODAL */}
      {showDemo && (
        <div className="wlc-modal-backdrop" onClick={() => setShowDemo(false)}>
          <div className="wlc-demo-modal" onClick={(e) => e.stopPropagation()} dir={isAr ? 'rtl' : 'ltr'}>
            <div className="wlc-modal-top">
              <div className="wlc-modal-badge">
                <Sparkles size={14} />
                <span>{t.walkthroughBadge}</span>
              </div>
              <button
                type="button"
                className="wlc-modal-close"
                onClick={() => setShowDemo(false)}
              >
                <X size={18} />
              </button>
            </div>

            <div className="wlc-video-stage">
              <div className="wlc-stage-header">
                <span className="wlc-stage-tag">{isAr ? activeDemo.tagAr : activeDemo.tagEn}</span>
                <span className="wlc-stage-step">{t.stepWord} {activeDemo.step} / 05</span>
              </div>

              <div className="wlc-stage-body" key={demoIndex}>
                <div className="wlc-stage-visual">
                  {demoIndex === 0 && (
                    <div className="wlc-mock-roadmap">
                      <div className="wlc-road-row done">
                        <ScanSearch size={15} /> {isAr ? 'تحليل التخصص والمهارات الحالية' : 'Academic & Skill Graph Mapped'}
                      </div>
                      <div className="wlc-road-row done">
                        <CheckCircle2 size={15} /> {isAr ? 'تحديد نقاط القوة الجاهزة للتوظيف' : 'Core Strengths Benchmarked (96%)'}
                      </div>
                      <div className="wlc-road-row active">
                        <Sparkles size={15} /> {isAr ? 'كشف الفجوات ذات الأولوية للتحسين' : 'Priority Skill Gaps Highlighted'}
                      </div>
                    </div>
                  )}

                  {demoIndex === 1 && (
                    <div className="wlc-mock-terminal" dir="ltr">
                      <div className="wlc-terminal-dots">
                        <span></span><span></span><span></span>
                      </div>
                      <code>
                        def find_top_skill(scores):<br />
                        &nbsp;&nbsp;return max(scores, key=scores.get)
                      </code>
                      <div className="wlc-mock-pass">
                        <CheckCircle2 size={14} /> {t.testPassed}
                      </div>
                    </div>
                  )}

                  {demoIndex === 2 && (
                    <div
                      style={{
                        background: '#FFFFFF',
                        borderRadius: 12,
                        padding: 14,
                        border: '1.5px solid #DDD6FE',
                        textAlign: isAr ? 'right' : 'left',
                        width: '100%'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                        <strong style={{ fontSize: '0.82rem', color: '#4C1D95' }}>
                          {isAr ? 'سيرة ذاتية و Cover Letter مخصصان' : 'ATS Tailored CV & Cover Letter'}
                        </strong>
                        <span style={{ background: '#ECFDF5', color: '#047857', fontSize: '0.7rem', fontWeight: 800, padding: '2px 7px', borderRadius: 6 }}>
                          94% ATS Match
                        </span>
                      </div>
                      <div style={{ fontSize: '0.75rem', color: '#475569', marginBottom: 8 }}>
                        {isAr
                          ? 'تمت مواءمة الكلمات المفتاحية وربط LinkedIn وبورتفوليو الإنجازات تلقائياً.'
                          : 'Auto-matched job keywords, LinkedIn URL & verified lab proof.'}
                      </div>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <span style={{ background: '#6847F5', color: '#fff', fontSize: '0.7rem', fontWeight: 700, padding: '4px 9px', borderRadius: 6 }}>
                          {isAr ? 'تحميل PDF CV' : 'Download PDF CV'}
                        </span>
                        <span style={{ background: '#F3E8FF', color: '#6847F5', fontSize: '0.7rem', fontWeight: 700, padding: '4px 9px', borderRadius: 6 }}>
                          {isAr ? 'نسخ Cover Letter' : 'Copy Cover Letter'}
                        </span>
                      </div>
                    </div>
                  )}

                  {demoIndex === 3 && (
                    <div className="wlc-mock-voice">
                      <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginBottom: 6 }}>
                        <div className="wlc-voice-circle">
                          <Video size={22} />
                        </div>
                        <div className="wlc-voice-circle">
                          <Mic size={22} />
                        </div>
                      </div>
                      <div className="wlc-sound-bars">
                        <span></span><span></span><span></span><span></span><span></span>
                      </div>
                      <p>{t.voiceAnalyzing}</p>
                    </div>
                  )}

                  {demoIndex === 4 && (
                    <div className="wlc-mock-roadmap">
                      <div className="wlc-road-row done">
                        <CheckCircle2 size={15} /> {t.roadDay1}
                      </div>
                      <div className="wlc-road-row done">
                        <CheckCircle2 size={15} /> {t.roadDay2}
                      </div>
                      <div className="wlc-road-row active">
                        <Sparkles size={15} /> {t.roadDay3}
                      </div>
                    </div>
                  )}
                </div>

                <div className="wlc-stage-info">
                  <h3>{isAr ? activeDemo.titleAr : activeDemo.titleEn}</h3>
                  <p>{isAr ? activeDemo.descAr : activeDemo.descEn}</p>

                  <div className="wlc-stage-metric">
                    <span>{isAr ? activeDemo.metricLabelAr : activeDemo.metricLabelEn}</span>
                    <strong>{isAr ? activeDemo.metricValueAr : activeDemo.metricValueEn}</strong>
                  </div>
                </div>
              </div>

              <div className="wlc-player-controls">
                <button
                  type="button"
                  className="wlc-play-toggle"
                  onClick={() => setIsPlaying(!isPlaying)}
                >
                  {isPlaying ? <Pause size={15} /> : <Play size={15} />}
                  <span>{isPlaying ? t.pause : t.play}</span>
                </button>

                <div className="wlc-timeline-dots">
                  {DEMO_SLIDES.map((s, idx) => (
                    <button
                      key={s.step}
                      type="button"
                      className={'wlc-timeline-pill ' + (demoIndex === idx ? 'active' : '')}
                      onClick={() => setDemoIndex(idx)}
                    >
                      {s.step}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  className="wlc-modal-cta"
                  onClick={() => {
                    setShowDemo(false);
                    handleGetStarted();
                  }}
                >
                  {t.getStarted} <ArrowRight size={15} />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Welcome;