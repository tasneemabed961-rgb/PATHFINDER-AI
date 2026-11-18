import React, { useState, useEffect } from 'react';
import {
  Globe,
  ArrowRight,
  Target,
  TrendingUp,
  Briefcase,
  Sparkles,
  Cpu,
  Zap,
  UserCheck,
  Play,
  Pause,
  X,
  ScanSearch,
  AudioWaveform,
  ShieldCheck,
  Compass,
  MessageSquareOff,
  FileWarning,
  Mic,
  CheckCircle2,
  Layers,
  AlertTriangle
} from 'lucide-react';
import logoImg from './assets/logo.jpg';
import heroBgImg from './assets/hero-bg.jpg';
import './Welcome.css';

const AI_PATH_PROFILES = {
  coding: {
    labelEn: 'Coding & Logic',
    labelAr: 'البرمجة والمنطق',
    roleEn: 'Full-Stack / Python Developer',
    roleAr: 'مطور برمجيات وبايثون',
    match: 94,
    gapEn: 'Algorithm Optimization & System Design',
    gapAr: 'تحسين الخوارزميات وتصميم الأنظمة',
    firstStepEn: 'Start with Python Coding Challenge (Screen 5)',
    firstStepAr: 'ابدأ بتحدي بايثون العملي في التقييمات',
    seedSkills: ['Python', 'Problem Solving', 'Git']
  },
  data: {
    labelEn: 'Data & Analytics',
    labelAr: 'البيانات والتحليل',
    roleEn: 'Data & Business Intelligence Analyst',
    roleAr: 'محلل بيانات وذكاء أعمال',
    match: 91,
    gapEn: 'SQL Query Aggregation & Data Storytelling',
    gapAr: 'تحليل استعلامات SQL وعرض البيانات',
    firstStepEn: 'Run the Student Scores Dataset Lab',
    firstStepAr: 'جرّب مختبر تحليل بيانات درجات الطلاب',
    seedSkills: ['SQL', 'Data Analysis', 'Python']
  },
  security: {
    labelEn: 'Networks & Security',
    labelAr: 'الشبكات والأمن',
    roleEn: 'Network & Cybersecurity Specialist',
    roleAr: 'أخصائي شبكات وأمن سيبراني',
    match: 89,
    gapEn: 'Packet Analysis & Threat Defense',
    gapAr: 'تحليل الحزم وحماية الشبكات',
    firstStepEn: 'Simulate a Technical Security Interview',
    firstStepAr: 'ابدأ محاكاة مقابلة تقنية في الشبكات',
    seedSkills: ['Networking', 'Linux', 'Cybersecurity']
  }
};

const DEMO_SLIDES = [
  {
    step: '01',
    titleEn: 'Live Coding & Data Labs',
    titleAr: 'مختبرات برمجة وتحليل بيانات حية',
    descEn: 'Write real Python & SQL solutions while our AI engine evaluates logic, edge cases, and code readability in seconds.',
    descAr: 'اكتب حلول بايثون و SQL حقيقية ليقوم الذكاء الاصطناعي بتقييم المنطق وجودة الكود خلال ثوانٍ.',
    metricLabel: 'Logic & Accuracy Score',
    metricValue: '94 / 100',
    tag: 'Screen 5 • Skill Testing'
  },
  {
    step: '02',
    titleEn: 'AI Voice & Text Interviewer',
    titleAr: 'محاكي المقابلات الذكي بالصوت والنص',
    descEn: 'Practice Technical, HR, and Internship interviews with instant scoring on Relevance, Clarity, and Structure.',
    descAr: 'تدرّب على المقابلات التقنية والشخصية مع تقييم فوري للوضوح والتركيب والأمثلة العملية.',
    metricLabel: 'Interview Readiness',
    metricValue: '89% Ready',
    tag: 'Screen 6 • AI Interview'
  },
  {
    step: '03',
    titleEn: '7-Day Action Roadmap & Portfolio',
    titleAr: 'خطة عمل 7 أيام وملف إنجازات موثق',
    descEn: 'Turn your skill gaps into a daily guided plan and export a verified career portfolio for recruiters.',
    descAr: 'حوّل فجوات مهاراتك إلى خطة يومية واضحة وصدّر ملف إنجازاتك الموثق لأصحاب العمل.',
    metricLabel: 'Career Match Boost',
    metricValue: '+38% Match',
    tag: 'Screens 7–11 • Career Growth'
  }
];

const TRANSLATIONS = {
  EN: {
    tagline: 'Your Skills. Your Future.',
    line1: 'Your Skills.',
    line2: 'Your Future.',
    line3: 'Your Path.',
    desc: 'Discover your strengths, practice real-world skills, and find career opportunities that fit you.',
    getStarted: 'Get Started',
    watchDemo: 'Watch AI Tour',
    login: 'Log In',
    already: 'Already have an account?',
    widgetBadge: 'LIVE AI CAREER PREVIEW',
    widgetTitle: 'Test Pathfinder AI in 5 Seconds',
    widgetSub: 'Select an interest to preview your AI-matched career path:',
    matchLabel: 'AI Role Match',
    gapLabel: 'Priority Skill Focus:',
    startPath: 'Start This Path',
    ribbon1: 'AI Skill Verification',
    ribbon2: 'Interactive Interview Coach',
    ribbon3: '7-Day Custom Roadmaps',
    f1Title: 'Assess Skills',
    f1Desc: 'Discover your strengths with smart assessments.',
    f2Title: 'Grow Skills',
    f2Desc: 'Get personalized learning and practical challenges.',
    f3Title: 'Explore Careers',
    f3Desc: 'Find the best opportunities for your goals.',
    compareBadge: 'THE PATHFINDER DIFFERENCE',
    compareTitle: 'From Career Guesswork to AI Precision',
    compareSub: 'Select any card below to compare traditional obstacles against our AI engine',
    tabTraditional: 'Without Guidance',
    tabSmart: 'With PATHFINDER AI',
    pitfallLabel: 'COMMON CAREER BOTTLENECK:',
    solutionLabel: 'PATHFINDER AI ADVANTAGE:',
    tradItems: [
      {
        badge: '40+ Hrs Lost',
        title: 'Hidden Skill Blind Spots',
        text: 'Guessing what employers expect without knowing your weak areas.',
        insight: 'Without diagnostic feedback, students spend weeks studying topics they already know while missing critical technical gaps.'
      },
      {
        badge: 'High Anxiety',
        title: 'Unrehearsed Interview Answers',
        text: 'Walking into interviews without vocal, structural, or STAR feedback.',
        insight: 'Reading static interview questions online does not prepare you for real-time pressure or structured technical explanations.'
      },
      {
        badge: 'Zero Proof',
        title: 'Unverified Resume Claims',
        text: 'Listing buzzwords on a CV with nothing to back up real execution.',
        insight: 'Anyone can write Python or SQL on a resume—without tested proof, recruiters have no way to verify your actual capability.'
      }
    ],
    smartItems: [
      {
        badge: 'Instant Radar',
        title: 'Blind-Spot Diagnostics',
        text: 'Pinpoint exact technical gaps in seconds before you apply.',
        insight: 'Our diagnostic engine benchmarks your profile against real role requirements and highlights the exact gap to fix first.'
      },
      {
        badge: 'Live Coaching',
        title: 'Voice & STAR Simulation',
        text: 'Rehearse with an AI interviewer that scores clarity and structure.',
        insight: 'Speak or type your answers and receive instant breakdowns on Relevance, Clarity, Structure, and Concrete Examples.'
      },
      {
        badge: 'Verified Proof',
        title: 'Execution-Backed Credentials',
        text: 'Back every skill with passed coding labs and shareable proof.',
        insight: 'Every completed lab and interview updates your Skill Tree with verified metrics that stand out to hiring managers.'
      }
    ]
  },
  AR: {
    tagline: 'مهاراتك. مستقبلك.',
    line1: 'مهاراتك.',
    line2: 'مستقبلك.',
    line3: 'مسارك الذكي.',
    desc: 'اكتشف نقاط قوتك، تدرّب على مهارات حقيقية، واعثر على الفرص المهنية الأنسب لطموحك.',
    getStarted: 'ابدأ الآن',
    watchDemo: 'شاهد جولة الذكاء الاصطناعي',
    login: 'تسجيل الدخول',
    already: 'لديك حساب بالفعل؟',
    widgetBadge: 'معاينة حية للذكاء الاصطناعي',
    widgetTitle: 'جرّب ذكاء Pathfinder في 5 ثوانٍ',
    widgetSub: 'اختر مجال اهتمامك ليعرض لك الذكاء الاصطناعي المسار الأنسب:',
    matchLabel: 'نسبة التوافق المهني',
    gapLabel: 'المهارة ذات الأولوية:',
    startPath: 'ابدأ هذا المسار',
    ribbon1: 'تقييم عملي بالذكاء الاصطناعي',
    ribbon2: 'مدرب مقابلات تفاعلي',
    ribbon3: 'خطط تطوير لـ 7 أيام',
    f1Title: 'تقييم المهارات',
    f1Desc: 'اكتشف نقاط قوتك عبر اختبارات ذكية وعملية.',
    f2Title: 'تطوير القدرات',
    f2Desc: 'احصل على خطط تعلم مخصصة وتحديات تطبيقية.',
    f3Title: 'استكشاف الوظائف',
    f3Desc: 'اعثر على أفضل الفرص المتوافقة مع أهدافك.',
    compareBadge: 'الفرق الجوهري',
    compareTitle: 'من التخمين العشوائي إلى دقة الذكاء الاصطناعي',
    compareSub: 'اضغط على أي بطاقة لتقارن بين عقبات التعلّم التقليدي وحلول PATHFINDER AI',
    tabTraditional: 'الطريقة التقليدية',
    tabSmart: 'مع PATHFINDER AI',
    pitfallLabel: 'عائق مهني شائع:',
    solutionLabel: 'ميزة PATHFINDER AI:',
    tradItems: [
      {
        badge: '+40 ساعة ضائعة',
        title: 'ثغرات مهارية غير مرئية',
        text: 'تخمين متطلبات سوق العمل دون معرفة نقاط ضعفك الحقيقية.',
        insight: 'بدون تشخيص دقيق، يقضي الطالب أسابيع في دراسة مواضيع يتقنها أصلاً بينما يغفل عن المهارات التي يختبرها أصحاب العمل.'
      },
      {
        badge: 'توتر المقابلات',
        title: 'إجابات غير مهيأة للمقابلات',
        text: 'دخول المقابلات دون تقييم مسبق لطريقة الشرح وبنية الإجابة.',
        insight: 'قراءة الأسئلة النظرية وحدها لا تجهزك لضغط المقابلة الحقيقية أو صياغة أمثلة عملية مقنعة.'
      },
      {
        badge: 'بدون إثبات',
        title: 'ادعاءات غير موثقة بالسيرة',
        text: 'كتابة أسماء مهارات في السيرة الذاتية دون دليل عملي يثبتها.',
        insight: 'أي شخص يستطيع كتابة Python أو SQL في سيرته، لكن بدون اختبار عملي موثق يصعب إقناع جهات التوظيف.'
      }
    ],
    smartItems: [
      {
        badge: 'تشخيص فوري',
        title: 'كشف الثغرات بدقة',
        text: 'تحديد الفجوات التقنية خلال ثوانٍ قبل التقديم للوظائف.',
        insight: 'يقارن المحرك الذكي مستواك الحالي بمتطلبات الوظيفة المستهدفة ويحدد لك الأولوية القصوى للتحسين.'
      },
      {
        badge: 'تدريب صوتي',
        title: 'محاكاة المقابلات الذكية',
        text: 'تدرّب مع محاور AI يقيّم وضوح إجابتك وتنظيمها فوراً.',
        insight: 'أجب بصوتك أو كتابةً واحصل على تحليل فوري للصلة والوضوح والبنية والأمثلة العملية.'
      },
      {
        badge: 'إثبات عملي',
        title: 'مهارات موثقة بالتطبيق',
        text: 'ادعم كل مهارة بنتائج مختبرات برمجة وبيانات حقيقية.',
        insight: 'كل مختبر أو مقابلة تجتازها تُضاف تلقائياً إلى شجرة مهاراتك كدليل عملي موثق أمام الشركات.'
      }
    ]
  }
};

function Welcome({ onGetStarted, onLogin }) {
  const [langDropdown, setLangDropdown] = useState(false);
  const [currentLang, setCurrentLang] = useState('EN');
  const [selectedInterest, setSelectedInterest] = useState('coding');
  const [compareMode, setCompareMode] = useState('smart');
  const [activeCardIdx, setActiveCardIdx] = useState(0);
  const [savedUser, setSavedUser] = useState(null);
  const [showDemo, setShowDemo] = useState(false);
  const [demoIndex, setDemoIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);

  const t = TRANSLATIONS[currentLang];
  const activeProfile = AI_PATH_PROFILES[selectedInterest];
  const isArabic = currentLang === 'AR';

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
  }, []);

  useEffect(() => {
    if (!showDemo || !isPlaying) return undefined;
    const timer = setInterval(() => {
      setDemoIndex((prev) => (prev + 1) % DEMO_SLIDES.length);
    }, 3400);
    return () => clearInterval(timer);
  }, [showDemo, isPlaying]);

  const handleGetStarted = () => {
    if (onGetStarted) onGetStarted();
  };

  const handleLogin = () => {
    if (onLogin) onLogin();
  };

  const handleStartSelectedPath = () => {
    localStorage.setItem(
      'pathfinder_seed',
      JSON.stringify({
        interestKey: selectedInterest,
        recommendedRole: activeProfile.roleEn,
        suggestedSkills: activeProfile.seedSkills,
        selectedAt: new Date().toISOString()
      })
    );
    if (onGetStarted) onGetStarted();
  };

  const openDemoTour = () => {
    setDemoIndex(0);
    setIsPlaying(true);
    setShowDemo(true);
  };

  const userName = savedUser ? (savedUser.fullName || savedUser.name || '') : '';
  const firstName = userName ? userName.split(' ')[0] : '';
  const skillsCount = savedUser && Array.isArray(savedUser.skills) ? savedUser.skills.length : 0;

  const smartIcons = [ScanSearch, AudioWaveform, ShieldCheck];
  const tradIcons = [Compass, MessageSquareOff, FileWarning];
  const activeDemo = DEMO_SLIDES[demoIndex];
  const currentCompareList = compareMode === 'smart' ? t.smartItems : t.tradItems;
  const activeSpotlight = currentCompareList[activeCardIdx] || currentCompareList[0];
  const ActiveSpotlightIcon = compareMode === 'smart' ? smartIcons[activeCardIdx] : AlertTriangle;

  return (
    <div className="welcome-page-wrapper" dir={isArabic ? 'rtl' : 'ltr'}>
      <div className="welcome-browser-window">
        <nav className="welcome-navbar">
          <div className="nav-brand-group">
            <img src={logoImg} alt="PATHFINDER AI Logo" className="nav-logo-img" />
            <div className="nav-title-container">
              <h1 className="nav-brand-name">PATHFINDER AI</h1>
              <p className="nav-brand-tagline">{t.tagline}</p>
            </div>
          </div>

          <div className="nav-right">
            <div
              className="lang-selector"
              onClick={() => setLangDropdown(!langDropdown)}
            >
              <Globe size={16} className="globe-icon" />
              <span>{currentLang}</span>
              <span className="dropdown-arrow">▾</span>

              {langDropdown && (
                <div className="lang-menu">
                  <div onClick={() => setCurrentLang('EN')}>English (EN)</div>
                  <div onClick={() => setCurrentLang('AR')}>العربية (AR)</div>
                </div>
              )}
            </div>
          </div>
        </nav>

        <div
          className="hero-section"
          style={{
            backgroundImage: isArabic
              ? 'linear-gradient(to left, rgba(16, 31, 85, 0.9) 40%, rgba(16, 31, 85, 0.45) 100%), url(' + heroBgImg + ')'
              : 'linear-gradient(to right, rgba(16, 31, 85, 0.9) 40%, rgba(16, 31, 85, 0.45) 100%), url(' + heroBgImg + ')'
          }}
        >
          <div className="wlc-hero-grid">
            <div className="hero-content">
              {savedUser && (
                <div className="wlc-returning-pill" onClick={handleLogin}>
                  <UserCheck size={15} />
                  <span>
                    {isArabic
                      ? 'أهلاً بعودتك! لديك ' + skillsCount + ' مهارات مسجلة'
                      : 'Welcome back' + (firstName ? ', ' + firstName : '') + '! ' + skillsCount + ' skills tracked'}
                  </span>
                  <ArrowRight size={14} />
                </div>
              )}

              <h1 className="hero-heading">
                {t.line1}<br />
                {t.line2}<br />
                <span className="highlight-path">{t.line3}</span>
              </h1>

              <p className="hero-description">{t.desc}</p>

              <div className="hero-actions">
                <button className="btn-get-started wlc-shimmer-btn" onClick={handleGetStarted}>
                  {t.getStarted} <ArrowRight size={18} />
                </button>
                <button className="btn-login wlc-demo-trigger" onClick={openDemoTour}>
                  <span className="wlc-play-dot">
                    <Play size={12} fill="currentColor" />
                  </span>
                  {t.watchDemo}
                </button>
              </div>

              <div className="hero-footer-login-text">
                {t.already} <span onClick={handleLogin} className="login-link">{t.login}</span>
              </div>
            </div>

            <aside className="wlc-ai-widget">
              <div className="wlc-widget-badge">
                <span className="wlc-live-pulse"></span>
                <Sparkles size={14} />
                <span>{t.widgetBadge}</span>
              </div>

              <h3>{t.widgetTitle}</h3>
              <p className="wlc-widget-sub">{t.widgetSub}</p>

              <div className="wlc-interest-pills">
                {Object.entries(AI_PATH_PROFILES).map(([key, item]) => (
                  <button
                    key={key}
                    type="button"
                    className={'wlc-pill-btn ' + (selectedInterest === key ? 'active' : '')}
                    onClick={() => setSelectedInterest(key)}
                  >
                    {isArabic ? item.labelAr : item.labelEn}
                  </button>
                ))}
              </div>

              <div className="wlc-result-box">
                <div className="wlc-result-top">
                  <div>
                    <span className="wlc-small-label">{t.matchLabel}</span>
                    <h4>{isArabic ? activeProfile.roleAr : activeProfile.roleEn}</h4>
                  </div>
                  <div className="wlc-match-badge">{activeProfile.match}%</div>
                </div>

                <div className="wlc-progress-track">
                  <div
                    className="wlc-progress-fill"
                    style={{ width: activeProfile.match + '%' }}
                  />
                </div>

                <div className="wlc-gap-row">
                  <Cpu size={15} />
                  <span>
                    <strong>{t.gapLabel}</strong>{' '}
                    {isArabic ? activeProfile.gapAr : activeProfile.gapEn}
                  </span>
                </div>

                <div className="wlc-step-row">
                  <Zap size={15} />
                  <span>{isArabic ? activeProfile.firstStepAr : activeProfile.firstStepEn}</span>
                </div>

                <button
                  type="button"
                  className="wlc-widget-cta"
                  onClick={handleStartSelectedPath}
                >
                  {t.startPath} <ArrowRight size={16} />
                </button>
              </div>
            </aside>
          </div>
        </div>

        <div className="wlc-capabilities-ribbon">
          <div className="wlc-ribbon-item">
            <div className="wlc-ribbon-icon">
              <ScanSearch size={16} />
            </div>
            <span>{t.ribbon1}</span>
          </div>
          <div className="wlc-ribbon-item">
            <div className="wlc-ribbon-icon">
              <Mic size={16} />
            </div>
            <span>{t.ribbon2}</span>
          </div>
          <div className="wlc-ribbon-item">
            <div className="wlc-ribbon-icon">
              <Layers size={16} />
            </div>
            <span>{t.ribbon3}</span>
          </div>
        </div>

        <div className="features-section">
          <div className="feature-card">
            <div className="feature-icon-circle blue-bg">
              <Target size={24} color="#6847F5" />
            </div>
            <h3>{t.f1Title}</h3>
            <p>{t.f1Desc}</p>
          </div>

          <div className="feature-card">
            <div className="feature-icon-circle purple-bg">
              <TrendingUp size={24} color="#8B6CFF" />
            </div>
            <h3>{t.f2Title}</h3>
            <p>{t.f2Desc}</p>
          </div>

          <div className="feature-card">
            <div className="feature-icon-circle green-bg">
              <Briefcase size={24} color="#10B981" />
            </div>
            <h3>{t.f3Title}</h3>
            <p>{t.f3Desc}</p>
          </div>
        </div>

        <section className={'wlc-compare-section ' + compareMode}>
          <div className="wlc-compare-header">
            <div>
              <span className="wlc-compare-eyebrow">
                <Sparkles size={13} /> {t.compareBadge}
              </span>
              <h3>{t.compareTitle}</h3>
              <p className="wlc-compare-sub">{t.compareSub}</p>
            </div>
            <div className="wlc-toggle-group">
              <button
                type="button"
                className={compareMode === 'traditional' ? 'active' : ''}
                onClick={() => setCompareMode('traditional')}
              >
                {t.tabTraditional}
              </button>
              <button
                type="button"
                className={compareMode === 'smart' ? 'active' : ''}
                onClick={() => setCompareMode('smart')}
              >
                <Sparkles size={14} /> {t.tabSmart}
              </button>
            </div>
          </div>

          <div className={'wlc-compare-cards ' + compareMode} key={compareMode}>
            {currentCompareList.map((item, idx) => {
              const IconComponent = compareMode === 'smart' ? smartIcons[idx] : tradIcons[idx];
              const isSelected = activeCardIdx === idx;
              return (
                <div
                  className={
                    'wlc-vivid-card theme-' +
                    idx +
                    ' ' +
                    compareMode +
                    (isSelected ? ' selected' : '')
                  }
                  key={idx}
                  onClick={() => setActiveCardIdx(idx)}
                >
                  <div className="wlc-vivid-orb"></div>
                  <div className="wlc-vivid-top">
                    <div className="wlc-vivid-icon">
                      <IconComponent size={22} />
                    </div>
                    <span className="wlc-vivid-badge">{item.badge}</span>
                  </div>

                  <h4>{item.title}</h4>
                  <p>{item.text}</p>

                  <div className="wlc-vivid-meter">
                    <div className="wlc-vivid-meter-fill"></div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className={'wlc-spotlight-bar ' + compareMode} key={compareMode + '-' + activeCardIdx}>
            <div className="wlc-spotlight-icon">
              <ActiveSpotlightIcon size={18} />
            </div>
            <div className="wlc-spotlight-copy">
              <strong>{compareMode === 'smart' ? t.solutionLabel : t.pitfallLabel}</strong>{' '}
              <span>{activeSpotlight.insight}</span>
            </div>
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

      {showDemo && (
        <div className="wlc-modal-backdrop" onClick={() => setShowDemo(false)}>
          <div className="wlc-demo-modal" onClick={(e) => e.stopPropagation()}>
            <div className="wlc-modal-top">
              <div className="wlc-modal-badge">
                <Sparkles size={14} />
                <span>PATHFINDER AI INTERACTIVE WALKTHROUGH</span>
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
                <span className="wlc-stage-tag">{activeDemo.tag}</span>
                <span className="wlc-stage-step">STEP {activeDemo.step} / 03</span>
              </div>

              <div className="wlc-stage-body" key={demoIndex}>
                <div className="wlc-stage-visual">
                  {demoIndex === 0 && (
                    <div className="wlc-mock-terminal">
                      <div className="wlc-terminal-dots">
                        <span></span><span></span><span></span>
                      </div>
                      <code>
                        def find_top_skill(scores):<br />
                        &nbsp;&nbsp;return max(scores, key=scores.get)
                      </code>
                      <div className="wlc-mock-pass">
                        <CheckCircle2 size={14} /> All 3 Test Cases Passed
                      </div>
                    </div>
                  )}

                  {demoIndex === 1 && (
                    <div className="wlc-mock-voice">
                      <div className="wlc-voice-circle">
                        <Mic size={24} />
                      </div>
                      <div className="wlc-sound-bars">
                        <span></span><span></span><span></span><span></span><span></span>
                      </div>
                      <p>Analyzing clarity, structure & STAR examples...</p>
                    </div>
                  )}

                  {demoIndex === 2 && (
                    <div className="wlc-mock-roadmap">
                      <div className="wlc-road-row done">
                        <CheckCircle2 size={15} /> Day 1–2: Core Python & SQL Labs
                      </div>
                      <div className="wlc-road-row done">
                        <CheckCircle2 size={15} /> Day 3–5: Mock AI Interviews
                      </div>
                      <div className="wlc-road-row active">
                        <Sparkles size={15} /> Day 6–7: Export Verified Portfolio
                      </div>
                    </div>
                  )}
                </div>

                <div className="wlc-stage-info">
                  <h3>{isArabic ? activeDemo.titleAr : activeDemo.titleEn}</h3>
                  <p>{isArabic ? activeDemo.descAr : activeDemo.descEn}</p>

                  <div className="wlc-stage-metric">
                    <span>{activeDemo.metricLabel}</span>
                    <strong>{activeDemo.metricValue}</strong>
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
                  <span>{isPlaying ? 'Pause' : 'Play'}</span>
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