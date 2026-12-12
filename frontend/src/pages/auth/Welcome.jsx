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
  Briefcase,
  Award,
  Sliders,
  Clock,
  TrendingUp,
  Link2,
  ShieldCheck,
  ExternalLink,
  Zap,
  Quote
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
    metricLabelAr: 'دقة التشخيص المهارى',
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
    simEyebrow: 'INTERACTIVE ROI & HIRING CALCULATOR',
    simTitle: 'See How Much Faster You Land Interviews',
    simSub: 'Drag the slider to set how many jobs you apply to per month and compare your odds:',
    simLabel: 'Monthly Job Applications:',
    simJobsUnit: 'applications / mo',
    simHoursSaved: 'Hours Saved on Tailoring',
    simAtsPass: 'ATS Shortlist Rate',
    simInterviews: 'Expected Interviews / Mo',
    simTradNote: 'Without PATHFINDER AI: ~2 interviews',
    portEyebrow: 'WHAT RECRUITERS SEE WHEN YOU APPLY',
    portTitle: 'Your Verified Digital Portfolio Card',
    portSub: 'Stand out from 500+ generic resumes with a live verified profile attached to every application:',
    portRole: 'Junior Software & AI Engineer · Verified Candidate',
    portBadge1: 'Python & SQL Lab: 96%',
    portBadge2: 'AI Video Interview: 92%',
    portBadge3: 'ATS Resume Fit: 95%',
    portCta: 'Claim Your Verified Profile',
    storiesEyebrow: 'REAL CANDIDATE MOMENTUM',
    storiesTitle: 'From Graduation Uncertainty to Signed Offers',
    stories: [
      {
        name: 'Sara K.',
        role: 'Computer Science Graduate',
        metric: '3 Interviews in 10 Days',
        quote: 'Tailoring my CV and Cover Letter for each role and practicing on camera removed all my interview anxiety.'
      },
      {
        name: 'Omar M.',
        role: 'Data & Business Analyst',
        metric: '94% ATS Match Score',
        quote: 'Instead of sending one PDF everywhere, every employer got a custom resume with my verified lab scores.'
      },
      {
        name: 'Lina H.',
        role: 'Network & Cloud Intern',
        metric: 'Hired Before Graduation',
        quote: 'Sharing my Verified Digital Portfolio link alongside my LinkedIn made recruiters trust my skills immediately.'
      }
    ],
    finalTitle: 'Your Next Interview Starts With One Click',
    finalSub: 'Create your free account in 30 seconds — no credit card required.',
    finalBtn: 'Create Free Account',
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
    simEyebrow: 'حاسبة فرص التوظيف وتوفير الوقت',
    simTitle: 'اكتشف كم أسرع ستحصل على مقابلات عمل',
    simSub: 'حرّك المؤشر لتحديد عدد الوظائف التي تتقدم إليها شهرياً وقارن النتيجة بنفسك:',
    simLabel: 'عدد طلبات التوظيف شهرياً:',
    simJobsUnit: 'طلب توظيف / شهر',
    simHoursSaved: 'ساعة موفّرة شهرياً',
    simAtsPass: 'نسبة تجاوز فلتر ATS',
    simInterviews: 'المقابلات المتوقعة شهرياً',
    simTradNote: 'بالطريقة التقليدية: ~2 مقابلة فقط',
    portEyebrow: 'هكذا يراك مسؤول التوظيف عند التقديم',
    portTitle: 'بطاقة ملف إنجازك الرقمي الموثق',
    portSub: 'تميّز عن مئات المتقدمين بسيرة ذاتية مخصصة مدعومة بنتائج مختبراتك ومقابلاتك الموثقة:',
    portRole: 'مهندس برمجيات وذكاء اصطناعي · مرشح موثق',
    portBadge1: 'مختبر Python & SQL: 96%',
    portBadge2: 'مقابلة الفيديو الذكية: 92%',
    portBadge3: 'توافق السيرة مع ATS: 95%',
    portCta: 'أنشئ ملفك الموثق مجاناً',
    storiesEyebrow: 'نتائج حقيقية لطلاب وخريجين',
    storiesTitle: 'من الحيرة بعد التخرج إلى توقيع عقد العمل',
    stories: [
      {
        name: 'سارة ك.',
        role: 'خريجة علوم حاسوب',
        metric: '3 مقابلات خلال 10 أيام',
        quote: 'تخصيص السيرة الذاتية وخطاب التقديم لكل شركة والتدرب أمام الكاميرا أزال عني توتر المقابلات تماماً.'
      },
      {
        name: 'عمر م.',
        role: 'محلل بيانات وأعمال',
        metric: 'توافق 94% مع ATS',
        quote: 'بدلاً من إرسال ملف واحد للجميع، أصبحت كل شركة تستلم سيرة مفصّلة مع درجات مختبراتي الموثقة.'
      },
      {
        name: 'لينا ح.',
        role: 'متدربة شبكات وسحابة',
        metric: 'توظيف قبل التخرج',
        quote: 'مشاركة رابط ملف الإنجاز الرقمي الموثق مع LinkedIn جعلت مسؤولي التوظيف يثقون بمهاراتي فوراً.'
      }
    ],
    finalTitle: 'مقابلتك الوظيفية القادمة تبدأ بضغطة زر',
    finalSub: 'أنشئ حسابك المجاني خلال 30 ثانية وابدأ رحلتك نحو الوظيفة المناسبة.',
    finalBtn: 'أنشئ حسابك المجاني الآن',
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
  const [appsPerMonth, setAppsPerMonth] = useState(18);
  const [savedUser, setSavedUser] = useState(null);
  const [showDemo, setShowDemo] = useState(false);
  const [demoIndex, setDemoIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [morphIdx, setMorphIdx] = useState(0);
  const [glowPos, setGlowPos] = useState({ x: 50, y: 45 });
  const dropdownRef = useRef(null);

  const rawLang = String(langCtx.lang || langCtx.language || localLang).toUpperCase();
  const isAr = rawLang === 'AR' || Boolean(langCtx.isAr);
  const currentLang = isAr ? 'AR' : 'EN';
  const t = TRANSLATIONS[currentLang];
  const morphWords = HERO_MORPH_WORDS[currentLang];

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

  useEffect(() => {
    const wordTimer = setInterval(() => {
      setMorphIdx((prev) => (prev + 1) % morphWords.length);
    }, 2600);
    return () => clearInterval(wordTimer);
  }, [morphWords.length]);

  useEffect(() => {
    if (!showDemo || !isPlaying) return undefined;
    const timer = setInterval(() => {
      setDemoIndex((prev) => (prev + 1) % DEMO_SLIDES.length);
    }, 4200);
    return () => clearInterval(timer);
  }, [showDemo, isPlaying]);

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

  const displayUserName = savedUser
    ? (savedUser.fullName || savedUser.name || (isAr ? 'بك' : 'Candidate'))
    : '';
  const skillsCount = savedUser && Array.isArray(savedUser.skills) ? savedUser.skills.length : 0;

  // Dynamic ROI Calculator Values
  const hoursSaved = Math.round(appsPerMonth * 1.4);
  const expectedInterviews = Math.max(2, Math.round(appsPerMonth * 0.42));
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

        {/* 1. HERO SECTION */}
        <div
          className="hero-section-clean"
          onMouseMove={handleHeroMouseMove}
          style={{
            backgroundImage: 'linear-gradient(rgba(16, 31, 85, 0.74), rgba(16, 31, 85, 0.90)), url(' + heroBgImg + ')'
          }}
        >
          <div
            className="wlc-hero-ambient-glow"
            style={{
              background: 'radial-gradient(circle 340px at ' + glowPos.x + '% ' + glowPos.y + '%, rgba(139, 108, 255, 0.34), transparent 75%)'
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

            <div className="wlc-hero-pills">
              {[
                { icon: FileText, text: isAr ? 'توليد CV و Cover Letter مخصص' : '1-Click Tailored CV & Cover' },
                { icon: Video, text: isAr ? 'مقابلات ذكية بالصوت والصورة' : 'Camera & Voice AI Interviews' },
                { icon: Briefcase, text: isAr ? 'مطابقة وظائف حية' : 'Live Job Matching' }
              ].map((badge, i) => {
                const BadgeIcon = badge.icon;
                return (
                  <span key={i} className="wlc-hero-pill">
                    <BadgeIcon size={13} />
                    <span>{badge.text}</span>
                  </span>
                );
              })}
            </div>

            <h1 className="hero-heading-clean">
              {t.line1}{' '}
              <span className="highlight-path wlc-morph-word" key={currentLang + '-' + morphIdx}>
                {morphWords[morphIdx]}
              </span>{' '}
              {t.line3}
            </h1>

            <p className="hero-description-clean">{t.desc}</p>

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

            <div className="wlc-metrics-strip">
              {[
                { val: '+42%', lbl: isAr ? 'تحسن توافق ATS' : 'ATS Match Boost' },
                { val: '1-Click', lbl: isAr ? 'توليد CV و Cover Letter' : 'Tailored CV & Cover' },
                { val: '5-Axis', lbl: isAr ? 'تقييم المقابلة بالصوت والصورة' : 'Voice & Video Scoring' },
                { val: '100%', lbl: isAr ? 'بورتفوليو رقمي موثق' : 'Verified Skill Proof' }
              ].map((stat, idx) => (
                <div key={idx} className="wlc-metric-item">
                  <div className="wlc-metric-val">{stat.val}</div>
                  <div className="wlc-metric-lbl">{stat.lbl}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 2. INTERACTIVE HIRING IMPACT & TIME-SAVED SIMULATOR */}
        <section className="wlc-roi-section">
          <div className="wlc-roi-header">
            <span className="wlc-section-pill">
              <Sliders size={13} /> {t.simEyebrow}
            </span>
            <h2>{t.simTitle}</h2>
            <p>{t.simSub}</p>
          </div>

          <div className="wlc-roi-card">
            <div className="wlc-roi-slider-box">
              <div className="wlc-roi-slider-top">
                <label htmlFor="apps-range">{t.simLabel}</label>
                <span className="wlc-roi-count-badge">
                  {appsPerMonth} {t.simJobsUnit}
                </span>
              </div>

              <input
                id="apps-range"
                type="range"
                min="5"
                max="50"
                value={appsPerMonth}
                onChange={(e) => setAppsPerMonth(Number(e.target.value))}
                className="wlc-range-input"
              />

              <div className="wlc-range-ticks">
                <span>5</span>
                <span>15</span>
                <span>30</span>
                <span>50</span>
              </div>
            </div>

            <div className="wlc-roi-results">
              <div className="wlc-roi-stat">
                <div className="wlc-roi-stat-icon"><Clock size={18} /></div>
                <div className="wlc-roi-stat-val">{hoursSaved}h</div>
                <div className="wlc-roi-stat-lbl">{t.simHoursSaved}</div>
              </div>

              <div className="wlc-roi-stat">
                <div className="wlc-roi-stat-icon"><Zap size={18} /></div>
                <div className="wlc-roi-stat-val">92%</div>
                <div className="wlc-roi-stat-lbl">{t.simAtsPass}</div>
              </div>

              <div className="wlc-roi-stat highlight">
                <div className="wlc-roi-stat-icon"><TrendingUp size={18} /></div>
                <div className="wlc-roi-stat-val">~{expectedInterviews}</div>
                <div className="wlc-roi-stat-lbl">{t.simInterviews}</div>
                <span className="wlc-roi-subnote">{t.simTradNote}</span>
              </div>
            </div>
          </div>
        </section>

        {/* 3. LIVE RECRUITER-VIEW DIGITAL PORTFOLIO PREVIEW */}
        <section className="wlc-portfolio-showcase">
          <div className="wlc-port-copy">
            <span className="wlc-section-pill dark">
              <ShieldCheck size={13} /> {t.portEyebrow}
            </span>
            <h2>{t.portTitle}</h2>
            <p>{t.portSub}</p>

            <button
              type="button"
              className="btn-get-started wlc-shimmer-btn"
              onClick={handleGetStarted}
            >
              <span>{t.portCta}</span>
              <ArrowRight size={16} />
            </button>
          </div>

          <div className="wlc-recruiter-card">
            <div className="wlc-rec-top">
              <div className="wlc-rec-avatar">AI</div>
              <div>
                <div className="wlc-rec-name-row">
                  <strong>{isAr ? 'ملف مرشح موثق · PATHFINDER' : 'Verified Candidate · PATHFINDER'}</strong>
                  <span className="wlc-verified-tag">
                    <CheckCircle2 size={12} /> {isAr ? 'موثق' : 'VERIFIED'}
                  </span>
                </div>
                <span className="wlc-rec-role">{t.portRole}</span>
              </div>
            </div>

            <div className="wlc-rec-badges">
              <span><Award size={13} /> {t.portBadge1}</span>
              <span><Video size={13} /> {t.portBadge2}</span>
              <span><FileText size={13} /> {t.portBadge3}</span>
            </div>

            <div className="wlc-rec-footer">
              <span className="wlc-rec-link">
                <Link2 size={13} /> linkedin.com/in/candidate
              </span>
              <span className="wlc-rec-link accent">
                <ExternalLink size={13} /> pathfinder.ai/portfolio
              </span>
            </div>
          </div>
        </section>

        {/* 4. CANDIDATE OUTCOMES & INSTANT LAUNCHPAD */}
        <section className="wlc-stories-section">
          <div className="wlc-stories-header">
            <span className="wlc-section-pill">
              <Sparkles size={13} /> {t.storiesEyebrow}
            </span>
            <h2>{t.storiesTitle}</h2>
          </div>

          <div className="wlc-stories-grid">
            {t.stories.map((st, idx) => (
              <div key={idx} className="wlc-story-card">
                <div className="wlc-story-top">
                  <Quote size={18} className="wlc-quote-icon" />
                  <span className="wlc-story-metric">{st.metric}</span>
                </div>
                <p className="wlc-story-quote">"{st.quote}"</p>
                <div className="wlc-story-author">
                  <div className="wlc-story-avatar">{st.name.charAt(0)}</div>
                  <div>
                    <strong>{st.name}</strong>
                    <span>{st.role}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="wlc-final-banner">
            <div>
              <h3>{t.finalTitle}</h3>
              <p>{t.finalSub}</p>
            </div>
            <button
              type="button"
              className="wlc-final-btn"
              onClick={handleGetStarted}
            >
              <span>{t.finalBtn}</span>
              <ArrowRight size={17} />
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