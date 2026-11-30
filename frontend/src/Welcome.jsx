// ★ Import React hooks, UI icons, project images, and the page stylesheet.
import React, { useState, useEffect } from 'react';
import {
  Globe,
  ArrowRight,
  Sparkles,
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
  AlertTriangle
} from 'lucide-react';
import logoImg from './assets/logo.jpg';
import heroBgImg from './assets/hero-bg.jpg';
import './Welcome.css';

// ★ Store the three demo slides with bilingual descriptions and illustrative performance metrics.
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

// ★ Store the animated headline words in both supported languages.
const HERO_MORPH_WORDS = {
  EN: ['Your Future.', 'Your Edge.', 'Your Career.'],
  AR: ['مستقبلك.', 'تميّزك.', 'طموحك.']
};

// ★ Define bilingual content and animated headline words for English and Arabic interfaces.
const TRANSLATIONS = {
  EN: {
    tagline: 'Your Skills. Your Future.',
    line1: 'Your Skills.',
    line3: 'Your Path.',
    desc: 'Discover your strengths, practice real-world skills, and find career opportunities that fit you with precision AI.',
    getStarted: 'Get Started',
    watchDemo: 'Interactive AI Tour',
    login: 'Log In',
    already: 'Already have an account?',
    smartTabTitle: 'The AI-Powered Edge',
    smartTabSub: 'Click any core capability below to preview how our engine elevates your career:',
    tradTabTitle: 'The Traditional Obstacles',
    tradTabSub: 'See what holds standard job seekers back without intelligent guidance:',
    smartItems: [
      {
        id: 'radar',
        badge: 'Instant Radar',
        title: 'Blind-Spot Diagnostics',
        text: 'Pinpoint exact technical gaps in seconds before you apply.',
        insight: 'Our diagnostic engine benchmarks your profile against real role requirements and highlights the exact gap to fix first.',
        previewTag: 'Gap Detected: SQL Joins (-18%)'
      },
      {
        id: 'coaching',
        badge: 'Live Coaching',
        title: 'Voice & STAR Simulation',
        text: 'Rehearse with an AI interviewer that scores clarity and structure.',
        insight: 'Speak or type your answers and receive instant breakdowns on Relevance, Clarity, Structure, and Concrete Examples.',
        previewTag: 'Clarity: 92% • STAR Ready'
      },
      {
        id: 'proof',
        badge: 'Verified Proof',
        title: 'Execution-Backed Credentials',
        text: 'Back every skill with passed coding labs and shareable proof.',
        insight: 'Every completed lab and interview updates your Skill Tree with verified metrics that stand out to hiring managers.',
        previewTag: '3/3 Python Labs Verified'
      }
    ],
    tradItems: [
      {
        id: 'guess',
        badge: '40+ Hrs Lost',
        title: 'Hidden Skill Blind Spots',
        text: 'Guessing what employers expect without knowing your weak areas.',
        insight: 'Without diagnostic feedback, students spend weeks studying topics they already know while missing critical technical gaps.',
        previewTag: 'High Unfocused Effort'
      },
      {
        id: 'anxiety',
        badge: 'High Anxiety',
        title: 'Unrehearsed Interview Answers',
        text: 'Walking into interviews without vocal, structural, or STAR feedback.',
        insight: 'Reading static interview questions online does not prepare you for real-time pressure or structured technical explanations.',
        previewTag: 'No Feedback Loop'
      },
      {
        id: 'zero',
        badge: 'Zero Proof',
        title: 'Unverified Resume Claims',
        text: 'Listing buzzwords on a CV with nothing to back up real execution.',
        insight: 'Anyone can write Python or SQL on a resume—without tested proof, recruiters have no way to verify your actual capability.',
        previewTag: 'Low Recruiter Trust'
      }
    ]
  },
  AR: {
    tagline: 'مهاراتك. مستقبلك.',
    line1: 'مهاراتك.',
    line3: 'مسارك الذكي.',
    desc: 'اكتشف نقاط قوتك، تدرّب على مهارات حقيقية، واعثر على الفرص المهنية الأنسب لطموحك بدقة متناهية.',
    getStarted: 'ابدأ الآن',
    watchDemo: 'جولة الذكاء الاصطناعي التفاعلية',
    login: 'تسجيل الدخول',
    already: 'لديك حساب بالفعل؟',
    smartTabTitle: 'مزايا الذكاء الاصطناعي المتقدمة',
    smartTabSub: 'اضغط على أي ميزة أدناه لمعاينة كيف يحلل النظام مسارك المهني:',
    tradTabTitle: 'عقبات التعلم التقليدي',
    tradTabSub: 'تعرف على التحديات التي تواجه الباحثين عن عمل بالطرق القديمة:',
    smartItems: [
      {
        id: 'radar',
        badge: 'تشخيص فوري',
        title: 'كشف الثغرات بدقة',
        text: 'تحديد الفجوات التقنية خلال ثوانٍ قبل التقديم للوظائف.',
        insight: 'يقارن المحرك الذكي مستواك الحالي بمتطلبات الوظيفة المستهدفة ويحدد لك الأولوية القصوى للتحسين.',
        previewTag: 'تحليل الفجوة: SQL (-18%)'
      },
      {
        id: 'coaching',
        badge: 'تدريب صوتي',
        title: 'محاكاة المقابلات الذكية',
        text: 'تدرّب مع محاور AI يقيّم وضوح إجابتك وتنظيمها فوراً.',
        insight: 'أجب بصوتك أو كتابةً واحصل على تحليل فوري للصلة والوضوح والبنية والأمثلة العملية.',
        previewTag: 'الوضوح: 92% • جاهز للمقابلة'
      },
      {
        id: 'proof',
        badge: 'إثبات عملي',
        title: 'مهارات موثقة بالتطبيق',
        text: 'ادعم كل مهارة بنتائج مختبرات برمجة وبيانات حقيقية.',
        insight: 'كل مختبر أو مقابلة تجتازها تُضاف تلقائياً إلى شجرة مهاراتك كدليل عملي موثق أمام الشركات.',
        previewTag: 'تم توثيق 3 مختبرات بنجاح'
      }
    ],
    tradItems: [
      {
        id: 'guess',
        badge: '+40 ساعة ضائعة',
        title: 'ثغرات مهارية غير مرئية',
        text: 'تخمين متطلبات سوق العمل دون معرفة نقاط ضعفك الحقيقية.',
        insight: 'بدون تشخيص دقيق، يقضي الطالب أسابيع في دراسة مواضيع يتقنها أصلاً بينما يغفل عن المهارات الأساسية.',
        previewTag: 'تشتت في الأولويات'
      },
      {
        id: 'anxiety',
        badge: 'توتر المقابلات',
        title: 'إجابات غير مهيأة للمقابلات',
        text: 'دخول المقابلات دون تقييم مسبق لطريقة الشرح وبنية الإجابة.',
        insight: 'قراءة الأسئلة النظرية وحدها لا تجهزك لضغط المقابلة الحقيقية أو صياغة أمثلة عملية مقنعة.',
        previewTag: 'غياب التقييم الفوري'
      },
      {
        id: 'zero',
        badge: 'بدون إثبات',
        title: 'ادعاءات غير موثقة بالسيرة',
        text: 'كتابة أسماء مهارات في السيرة الذاتية دون دليل عملي يثبتها.',
        insight: 'أي شخص يستطيع كتابة مهارات في سيرته، لكن بدون اختبار عملي موثق يصعب إقناع جهات التوظيف.',
        previewTag: 'بدون إثبات عملي'
      }
    ]
  }
};

// ★ Initialize component states to manage language, navigation, comparison,
// ★ user data, demo playback, animated text, and mouse-based visual effects.
function Welcome({ onGetStarted, onLogin }) {
  const [langDropdown, setLangDropdown] = useState(false);
  const [currentLang, setCurrentLang] = useState('EN');
  const [compareMode, setCompareMode] = useState('smart');
  const [activeCardIdx, setActiveCardIdx] = useState(0);
  const [savedUser, setSavedUser] = useState(null);
  const [showDemo, setShowDemo] = useState(false);
  const [demoIndex, setDemoIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [morphIdx, setMorphIdx] = useState(0);
  const [glowPos, setGlowPos] = useState({ x: 50, y: 45 });

  const t = TRANSLATIONS[currentLang];
  const isArabic = currentLang === 'AR';
  const morphWords = HERO_MORPH_WORDS[currentLang];

  // ★ Load previously saved user information from localStorage when the component mounts.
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

  // ★ Automatically rotate the hero headline words every 2.8 seconds.
  useEffect(() => {
    const wordTimer = setInterval(() => {
      setMorphIdx((prev) => (prev + 1) % morphWords.length);
    }, 2800);
    return () => clearInterval(wordTimer);
  }, [morphWords.length]);

  // ★ Automatically advance demo slides every 3.4 seconds while the demo is visible and playing.
  useEffect(() => {
    if (!showDemo || !isPlaying) return undefined;
    const timer = setInterval(() => {
      setDemoIndex((prev) => (prev + 1) % DEMO_SLIDES.length);
    }, 3400);
    return () => clearInterval(timer);
  }, [showDemo, isPlaying]);

  // ★ Trigger the registration flow through the parent component.
  const handleGetStarted = () => {
    if (onGetStarted) onGetStarted();
  };

  // ★ Trigger the login flow through the parent component.
  const handleLogin = () => {
    if (onLogin) onLogin();
  };

  // ★ Reset the demo to its first slide, enable playback, and open the demo modal.
  const openDemoTour = () => {
    setDemoIndex(0);
    setIsPlaying(true);
    setShowDemo(true);
  };

  // ★ Calculate the mouse position inside the hero section to update the ambient glow effect.
  const handleHeroMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setGlowPos({ x, y });
  };

  // ★ Calculate and prepare dynamic values used by the interface.
  // ★ Derive the active user, demo, comparison, and spotlight values
  // ★ based on the current component state.
  const skillsCount = savedUser && Array.isArray(savedUser.skills) ? savedUser.skills.length : 0;

  const smartIcons = [ScanSearch, AudioWaveform, ShieldCheck];
  const tradIcons = [Compass, MessageSquareOff, FileWarning];
  const activeDemo = DEMO_SLIDES[demoIndex];
  const currentCompareList = compareMode === 'smart' ? t.smartItems : t.tradItems;
  const activeSpotlight = currentCompareList[activeCardIdx] || currentCompareList[0];
  const ActiveSpotlightIcon = compareMode === 'smart' ? smartIcons[activeCardIdx] : AlertTriangle;

  // ★ Render the main welcome page with a language-aware text direction.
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
          className="hero-section-clean"
          onMouseMove={handleHeroMouseMove}
          style={{
            backgroundImage: 'linear-gradient(rgba(16, 31, 85, 0.72), rgba(16, 31, 85, 0.86)), url(' + heroBgImg + ')'
          }}
        >
          <div
            className="wlc-hero-ambient-glow"
            style={{
              background: 'radial-gradient(circle 340px at ' + glowPos.x + '% ' + glowPos.y + '%, rgba(139, 108, 255, 0.28), transparent 75%)'
            }}
          />

          <div className="hero-content-clean">
            {/* ★ Display a returning-user greeting when valid saved user data is available. */}
            {savedUser && (
              <div className="wlc-returning-pill" onClick={handleLogin}>
                <UserCheck size={15} />
                <span>
                  {isArabic
                    ? 'أهلاً بعودتك، مريم! لديك ' + skillsCount + ' مهارات مسجلة'
                    : 'Welcome back, Maryam! ' + skillsCount + ' skills tracked'}
                </span>
                <ArrowRight size={14} />
              </div>
            )}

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
        </div>

        <section className={'wlc-compare-section ' + compareMode}>
          <div className="wlc-compare-header">
            <div>
              <span className="wlc-compare-eyebrow">
                <Sparkles size={13} /> {isArabic ? 'تجربة تفاعلية ذكية' : 'INTERACTIVE WORKSPACE'}
              </span>
              <h3>{compareMode === 'smart' ? t.smartTabTitle : t.tradTabTitle}</h3>
              <p className="wlc-compare-sub">{compareMode === 'smart' ? t.smartTabSub : t.tradTabSub}</p>
            </div>

            <div className="wlc-toggle-group">
              <button
                type="button"
                className={compareMode === 'smart' ? 'active' : ''}
                onClick={() => { setCompareMode('smart'); setActiveCardIdx(0); }}
              >
                <Sparkles size={14} /> {isArabic ? 'مزايا AI' : 'PATHFINDER AI'}
              </button>
              <button
                type="button"
                className={compareMode === 'traditional' ? 'active' : ''}
                onClick={() => { setCompareMode('traditional'); setActiveCardIdx(0); }}
              >
                {isArabic ? 'الطريقة التقليدية' : 'Without Guidance'}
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
                  key={item.id}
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
            <div className="wlc-spotlight-left">
              <div className="wlc-spotlight-icon">
                <ActiveSpotlightIcon size={18} />
              </div>
              <div className="wlc-spotlight-copy">
                <strong>
                  {compareMode === 'smart'
                    ? (isArabic ? 'تحليل النظام الذكي: ' : 'PATHFINDER INSIGHT: ')
                    : (isArabic ? 'عائق متوقع: ' : 'BOTTLENECK IMPACT: ')}
                </strong>
                <span>{activeSpotlight.insight}</span>
              </div>
            </div>

            <div className={'wlc-spotlight-chip ' + compareMode}>
              {compareMode === 'smart' && activeCardIdx === 1 && (
                <span className="wlc-mini-bars">
                  <span></span><span></span><span></span><span></span>
                </span>
              )}
              <span>{activeSpotlight.previewTag}</span>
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