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
import logoImg from '../../assets/logo.jpg';
import heroBgImg from '../../assets/hero-bg.jpg';
import { getProfileApi } from '../../utils/api';
import { useLanguage } from '../../utils/i18n';
import './Welcome.css';

const DEMO_SLIDES = [
  {
    step: '01',
    titleEn: 'Live Coding & Data Labs',
    titleAr: 'مختبرات برمجة وتحليل بيانات حية',
    descEn: 'Write real Python & SQL solutions while our AI engine evaluates logic, edge cases, and code readability in seconds.',
    descAr: 'اكتب حلول بايثون و SQL حقيقية ليقوم الذكاء الاصطناعي بتقييم المنطق وجودة الكود خلال ثوانٍ.',
    metricLabelEn: 'Logic & Accuracy Score',
    metricLabelAr: 'درجة المنطق والدقة',
    metricValue: '94 / 100',
    tagEn: 'Skill Testing Lab',
    tagAr: 'مختبر تقييم المهارات'
  },
  {
    step: '02',
    titleEn: 'AI Voice & Text Interviewer',
    titleAr: 'محاكي المقابلات الذكي بالصوت والنص',
    descEn: 'Practice Technical, HR, and Internship interviews with instant scoring on Relevance, Clarity, and Structure.',
    descAr: 'تدرّب على المقابلات التقنية والشخصية مع تقييم فوري للوضوح والتركيب والأمثلة العملية.',
    metricLabelEn: 'Interview Readiness',
    metricLabelAr: 'جاهزية المقابلة',
    metricValueEn: '89% Ready',
    metricValueAr: '89% جاهزية',
    tagEn: 'AI Interview Simulator',
    tagAr: 'محاكي المقابلات الذكي'
  },
  {
    step: '03',
    titleEn: '7-Day Action Roadmap & Portfolio',
    titleAr: 'خطة عمل 7 أيام وملف إنجازات موثق',
    descEn: 'Turn your skill gaps into a daily guided plan and export a verified career portfolio for recruiters.',
    descAr: 'حوّل فجوات مهاراتك إلى خطة يومية واضحة وصدّر ملف إنجازاتك الموثق لأصحاب العمل.',
    metricLabelEn: 'Career Match Boost',
    metricLabelAr: 'نسبة توافق الوظائف',
    metricValueEn: '+38% Match',
    metricValueAr: '+38% توافق',
    tagEn: 'Career Growth & Portfolio',
    tagAr: 'النمو المهني وملف الإنجاز'
  }
];

const HERO_MORPH_WORDS = {
  EN: ['Your Future.', 'Your Edge.', 'Your Career.'],
  AR: ['مستقبلك.', 'تميّزك.', 'طموحك.']
};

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
    walkthroughBadge: 'PATHFINDER AI INTERACTIVE WALKTHROUGH',
    stepWord: 'STEP',
    pause: 'Pause',
    play: 'Play',
    testPassed: 'All 3 Test Cases Passed',
    voiceAnalyzing: 'Analyzing clarity, structure & STAR examples...',
    roadDay1: 'Day 1–2: Core Python & SQL Labs',
    roadDay2: 'Day 3–5: Mock AI Interviews',
    roadDay3: 'Day 6–7: Export Verified Portfolio',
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
    walkthroughBadge: 'جولة تفاعلية في منصة PATHFINDER AI',
    stepWord: 'الخطوة',
    pause: 'إيقاف مؤقت',
    play: 'تشغيل',
    testPassed: 'تم اجتياز جميع حالات الاختبار الثلاث بنجاح',
    voiceAnalyzing: 'جارٍ تحليل الوضوح وبنية الإجابة والأمثلة العملية...',
    roadDay1: 'اليوم 1–2: مختبرات البرمجة وقواعد البيانات',
    roadDay2: 'اليوم 3–5: محاكاة المقابلات الذكية',
    roadDay3: 'اليوم 6–7: تصدير ملف الإنجاز الموثق',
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

function Welcome({ onGetStarted, onLogin }) {
  const { lang, isAr, setLang } = useLanguage();
  const [langDropdown, setLangDropdown] = useState(false);
  const [compareMode, setCompareMode] = useState('smart');
  const [activeCardIdx, setActiveCardIdx] = useState(0);
  const [savedUser, setSavedUser] = useState(null);
  const [showDemo, setShowDemo] = useState(false);
  const [demoIndex, setDemoIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [morphIdx, setMorphIdx] = useState(0);
  const [glowPos, setGlowPos] = useState({ x: 50, y: 45 });

  const currentLang = lang || 'EN';
  const t = TRANSLATIONS[currentLang] || TRANSLATIONS.EN;
  const morphWords = HERO_MORPH_WORDS[currentLang] || HERO_MORPH_WORDS.EN;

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
    }, 2800);
    return () => clearInterval(wordTimer);
  }, [morphWords.length]);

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

  const openDemoTour = () => {
    setDemoIndex(0);
    setIsPlaying(true);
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

  const smartIcons = [ScanSearch, AudioWaveform, ShieldCheck];
  const tradIcons = [Compass, MessageSquareOff, FileWarning];
  const activeDemo = DEMO_SLIDES[demoIndex];
  const currentCompareList = compareMode === 'smart' ? t.smartItems : t.tradItems;
  const activeSpotlight = currentCompareList[activeCardIdx] || currentCompareList[0];
  const ActiveSpotlightIcon = compareMode === 'smart' ? smartIcons[activeCardIdx] : AlertTriangle;

  return (
    <div className="welcome-page-wrapper" dir={isAr ? 'rtl' : 'ltr'}>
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
                  <div onClick={() => setLang('EN')}>English (EN)</div>
                  <div onClick={() => setLang('AR')}>العربية (AR)</div>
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
            {savedUser && displayUserName && (
              <div className="wlc-returning-pill" onClick={handleLogin}>
                <UserCheck size={15} />
                <span>
                  {isAr
                    ? `أهلاً بعودتك، ${displayUserName}! لديك ${skillsCount} مهارات مسجلة`
                    : `Welcome back, ${displayUserName}! ${skillsCount} skills tracked`}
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
                <Sparkles size={13} /> {isAr ? 'تجربة تفاعلية ذكية' : 'INTERACTIVE WORKSPACE'}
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
                <Sparkles size={14} /> {isAr ? 'مزايا AI' : 'PATHFINDER AI'}
              </button>
              <button
                type="button"
                className={compareMode === 'traditional' ? 'active' : ''}
                onClick={() => { setCompareMode('traditional'); setActiveCardIdx(0); }}
              >
                {isAr ? 'الطريقة التقليدية' : 'Without Guidance'}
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
                    ? (isAr ? 'تحليل النظام الذكي: ' : 'PATHFINDER INSIGHT: ')
                    : (isAr ? 'عائق متوقع: ' : 'BOTTLENECK IMPACT: ')}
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
                <span className="wlc-stage-step">{t.stepWord} {activeDemo.step} / 03</span>
              </div>

              <div className="wlc-stage-body" key={demoIndex}>
                <div className="wlc-stage-visual">
                  {demoIndex === 0 && (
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

                  {demoIndex === 1 && (
                    <div className="wlc-mock-voice">
                      <div className="wlc-voice-circle">
                        <Mic size={24} />
                      </div>
                      <div className="wlc-sound-bars">
                        <span></span><span></span><span></span><span></span><span></span>
                      </div>
                      <p>{t.voiceAnalyzing}</p>
                    </div>
                  )}

                  {demoIndex === 2 && (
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
                    <strong>{isAr ? (activeDemo.metricValueAr || activeDemo.metricValue) : (activeDemo.metricValueEn || activeDemo.metricValue)}</strong>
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