import React, { useState, useEffect, useRef } from 'react';
import {
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Briefcase,
  TrendingUp,
  Compass,
  RefreshCw,
  GraduationCap,
  ArrowRight,
  ArrowLeft,
  AlertCircle,
  CheckCircle2,
  Check,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Award,
  Building2,
  Search,
  X,
  Cpu,
  Globe,
  Megaphone,
  Users
} from 'lucide-react';
import logoImg from '../../assets/logo.jpg';
import './AuthPage.css';
import { registerUserApi, loginUserApi } from '../../utils/api';
import { useLanguage } from '../../utils/i18n';

const STATUS_OPTIONS = [
  {
    value: 'University Student',
    role: 'student',
    labelEn: 'University Student',
    labelAr: 'طالب جامعي',
    descEn: 'Building skills alongside academic courses',
    descAr: 'بناء المهارات بالتوازي مع الدراسة الجامعية',
    icon: GraduationCap,
    suggestedGoal: 'Find an Internship'
  },
  {
    value: 'Fresh Graduate',
    role: 'student',
    labelEn: 'Fresh Graduate',
    labelAr: 'خريج جديد',
    descEn: 'Ready to land a first full-time role',
    descAr: 'مستعد للحصول على أول وظيفة بدوام كامل',
    icon: Award,
    suggestedGoal: 'Find a Job'
  },
  {
    value: 'Employed / Professional',
    role: 'student',
    labelEn: 'Employed / Professional',
    labelAr: 'موظف / محترف',
    descEn: 'Upskilling or pivoting into a new domain',
    descAr: 'تطوير المهارات أو الانتقال إلى مجال جديد',
    icon: Building2,
    suggestedGoal: 'Change My Career'
  },
  {
    value: 'Job Seeker',
    role: 'student',
    labelEn: 'Job Seeker',
    labelAr: 'باحث عن عمل',
    descEn: 'Actively preparing for technical & HR interviews',
    descAr: 'الاستعداد المكثف للمقابلات التقنية والشخصية',
    icon: Search,
    suggestedGoal: 'Find a Job'
  },
  {
    value: 'Employer / Company',
    role: 'employer',
    labelEn: 'Employer / Company',
    labelAr: 'شركة / صاحب عمل',
    descEn: 'Post jobs, internships & review AI-verified candidates',
    descAr: 'نشر إعلانات التوظيف والتدريب ومراجعة المرشحين الموثقين',
    icon: Briefcase,
    suggestedGoal: 'Post a Job'
  }
];

const STUDENT_GOALS_LIST = [
  {
    id: 'Find an Internship',
    labelEn: 'Find an Internship',
    labelAr: 'الحصول على تدريب عملي (Internship)',
    tagEn: 'Student Fast-Track',
    tagAr: 'مسار الطلاب السريع',
    icon: GraduationCap,
    aiModuleEn: 'Starter Coding Labs + HR Mock Interview',
    aiModuleAr: 'مختبرات برمجة تأسيسية + محاكاة مقابلة HR',
    timelineEn: '7-Day Internship Sprint',
    timelineAr: 'خطة 7 أيام للتدريب',
    focusTagsEn: ['CV Readiness', 'Core Logic', 'STAR Basics'],
    focusTagsAr: ['جاهزية السيرة', 'المنطق البرمجي', 'أساسيات STAR']
  },
  {
    id: 'Find a Job',
    labelEn: 'Find a Job',
    labelAr: 'الحصول على وظيفة',
    tagEn: 'Hiring Ready',
    tagAr: 'جاهز للتوظيف',
    icon: Briefcase,
    aiModuleEn: 'Role Gap Radar + Technical Interview Simulator',
    aiModuleAr: 'رادار فجوات الوظيفة + محاكي المقابلات التقنية',
    timelineEn: '10-Day Offer Prep',
    timelineAr: 'خطة 10 أيام للتوظيف',
    focusTagsEn: ['Role Matching', 'Technical Depth', 'Verified Proof'],
    focusTagsAr: ['مطابقة الوظائف', 'العمق التقني', 'إثبات عملي']
  },
  {
    id: 'Improve My Skills',
    labelEn: 'Improve My Skills',
    labelAr: 'تطوير مهاراتي التقنية',
    tagEn: 'Skill Mastery',
    tagAr: 'إتقان المهارات',
    icon: TrendingUp,
    aiModuleEn: 'Adaptive Python, SQL & Networking Challenges',
    aiModuleAr: 'تحديات تفاعلية في Python و SQL والشبكات',
    timelineEn: '7-Day Skill Boost',
    timelineAr: 'خطة 7 أيام لتعزيز المهارات',
    focusTagsEn: ['Hands-On Labs', 'Code Quality', 'Skill Tree'],
    focusTagsAr: ['مختبرات تطبيقية', 'جودة الكود', 'شجرة المهارات']
  },
  {
    id: 'Change My Career',
    labelEn: 'Change My Career',
    labelAr: 'تغيير مساري المهني',
    tagEn: 'Smart Pivot',
    tagAr: 'تحوّل مهني ذكي',
    icon: RefreshCw,
    aiModuleEn: 'Transferable Skill Mapping + Bridge Roadmap',
    aiModuleAr: 'تحليل المهارات المكتسبة + خارطة الانتقال المهني',
    timelineEn: '14-Day Transition Plan',
    timelineAr: 'خطة 14 يوماً للانتقال',
    focusTagsEn: ['Bridge Skills', 'Portfolio Build', 'Career Pivot'],
    focusTagsAr: ['مهارات الجسر', 'بناء ملف الإنجاز', 'تحول مهني']
  },
  {
    id: 'Explore Career Paths',
    labelEn: 'Explore Career Paths',
    labelAr: 'استكشاف المسارات المهنية',
    tagEn: 'AI Discovery',
    tagAr: 'استكشاف ذكي',
    icon: Compass,
    aiModuleEn: 'Multi-Role Compatibility Diagnostic',
    aiModuleAr: 'تشخيص التوافق مع المسارات الوظيفية المتعددة',
    timelineEn: '5-Day Discovery Track',
    timelineAr: 'مسار استكشاف 5 أيام',
    focusTagsEn: ['Strength Scan', 'Market Fit', 'Role Explorer'],
    focusTagsAr: ['فحص نقاط القوة', 'ملاءمة السوق', 'مستكشف الأدوار']
  }
];

const EMPLOYER_GOALS_LIST = [
  {
    id: 'Post a Job',
    labelEn: 'Post a Job Vacancy',
    labelAr: 'نشر إعلان وظيفة شاغرة',
    tagEn: 'Hire Verified Talent',
    tagAr: 'توظيف كفاءات موثّقة',
    icon: Briefcase,
    aiModuleEn: 'Smart Candidate Matching + Verified Skill Scores',
    aiModuleAr: 'مطابقة ذكية للمرشحين + درجات مهارات موثّقة',
    timelineEn: '30-Day Active Listing',
    timelineAr: 'إعلان نشط لمدة 30 يوماً',
    focusTagsEn: ['Post Listings', 'Smart Shortlist', 'ROI Analytics'],
    focusTagsAr: ['نشر الإعلانات', 'فرز ذكي', 'تحليلات الأداء']
  },
  {
    id: 'Post an Internship',
    labelEn: 'Post an Internship',
    labelAr: 'نشر فرصة تدريب عملي',
    tagEn: 'Recruit Top Students',
    tagAr: 'استقطاب أفضل الطلاب',
    icon: GraduationCap,
    aiModuleEn: 'Campus Talent Radar + Project Portfolio Review',
    aiModuleAr: 'رادار مواهب الجامعات + مراجعة ملفات الإنجاز',
    timelineEn: '30-Day Free Trial',
    timelineAr: 'أول إعلان مجاني 30 يوماً',
    focusTagsEn: ['Student Reach', 'Skill Badges', 'Fast Apply'],
    focusTagsAr: ['وصول للطلاب', 'شارات المهارات', 'تقديم سريع']
  },
  {
    id: 'Build Talent Pipeline',
    labelEn: 'Build a Talent Pipeline',
    labelAr: 'بناء قاعدة مرشحين مستقبليين',
    tagEn: 'AI Shortlisting',
    tagAr: 'فرز ذكي بالذكاء الاصطناعي',
    icon: Users,
    aiModuleEn: 'Automated Ranking + Verified Match Scoreboard',
    aiModuleAr: 'ترتيب تلقائي للمتقدمين + لوحة درجات التوافق',
    timelineEn: 'Ongoing Talent Access',
    timelineAr: 'وصول مستمر للمواهب',
    focusTagsEn: ['Match Scores', 'Top Ranked', 'Verified Profiles'],
    focusTagsAr: ['نسب التطابق', 'الأعلى تقييماً', 'ملفات موثقة']
  },
  {
    id: 'Promote Brand',
    labelEn: 'Promote Company & Ads',
    labelAr: 'الترويج للشركة ونشر الإعلانات',
    tagEn: 'Brand Visibility',
    tagAr: 'تعزيز حضور الشركة',
    icon: Megaphone,
    aiModuleEn: 'Featured Employer Listings + Applicant Insights',
    aiModuleAr: 'إعلانات مميزة للشركة + إحصائيات المتقدمين',
    timelineEn: 'Dynamic Reach Plan',
    timelineAr: 'خطة وصول ديناميكية',
    focusTagsEn: ['Brand Boost', 'Views Tracking', 'Feedback Loop'],
    focusTagsAr: ['تعزيز العلامة', 'تتبع المشاهدات', 'تقييم المنصة']
  }
];

function AuthPage({ initialMode = 'signup', onBackToWelcome, onComplete }) {
  const { isAr, toggleLang } = useLanguage();
  const [isLogin, setIsLogin] = useState(initialMode === 'login');
  const [showPassword, setShowPassword] = useState(false);
  const [statusMenuOpen, setStatusMenuOpen] = useState(false);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [currentStatus, setCurrentStatus] = useState('');
  const [selectedGoal, setSelectedGoal] = useState('');

  const [touched, setTouched] = useState({
    fullName: false,
    email: false,
    password: false,
    currentStatus: false
  });

  const [toast, setToast] = useState(null);
  const [shakeForm, setShakeForm] = useState(false);
  const statusDropdownRef = useRef(null);
  const statusListRef = useRef(null);

  useEffect(() => {
    setIsLogin(initialMode === 'login');
  }, [initialMode]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (statusDropdownRef.current && !statusDropdownRef.current.contains(event.target)) {
        setStatusMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 4200);
    return () => clearTimeout(timer);
  }, [toast]);

  const scrollStatusList = (direction) => {
    if (!statusListRef.current) return;
    statusListRef.current.scrollBy({
      top: direction === 'up' ? -95 : 95,
      behavior: 'smooth'
    });
  };

  const triggerToast = (type, title, message) => {
    setToast({ type, title, message, id: Date.now() });
  };

  const handleGoalPick = (goalId) => {
    setSelectedGoal(goalId);
  };

  const validateEmailStrict = (value) => {
    const trimmed = value.trim();
    if (!trimmed) {
      return {
        valid: false,
        msg: isAr ? 'البريد الإلكتروني مطلوب.' : 'Email address is required.'
      };
    }
    if (!trimmed.includes('@')) {
      return {
        valid: false,
        msg: isAr
          ? "يجب أن يحتوي البريد على رمز '@' (مثال: student@university.edu)."
          : "Missing '@' symbol (e.g. student@university.edu)."
      };
    }
    const parts = trimmed.split('@');
    if (parts.length !== 2 || !parts[0]) {
      return {
        valid: false,
        msg: isAr ? "أدخل اسم المستخدم قبل رمز '@'." : "Enter your username before '@'."
      };
    }
    if (!parts[1] || !parts[1].includes('.')) {
      return {
        valid: false,
        msg: isAr
          ? "أدخل نطاقاً صحيحاً بعد '@' (مثال: gmail.com)."
          : "Add a valid domain after '@' (e.g. gmail.com)."
      };
    }
    const domainParts = parts[1].split('.');
    if (domainParts.some((p) => p.length === 0) || domainParts[domainParts.length - 1].length < 2) {
      return {
        valid: false,
        msg: isAr
          ? 'أكمل امتداد النطاق (مثال: .com أو .edu).'
          : 'Complete the domain extension (e.g. .com, .edu).'
      };
    }
    return { valid: true, msg: '' };
  };

  const getPasswordAnalysis = (pwd) => {
    if (!pwd) {
      return {
        valid: false,
        level: 0,
        label: '',
        msg: isAr ? 'كلمة المرور مطلوبة (6 أحرف على الأقل).' : 'Password is required (min 6 characters).'
      };
    }
    if (pwd.length < 6) {
      const rem = 6 - pwd.length;
      return {
        valid: false,
        level: 1,
        label: isAr ? 'قصيرة جداً' : 'Too Short',
        msg: isAr
          ? `أضف ${rem} أحرف إضافية (الحد الأدنى 6).`
          : `Add ${rem} more character${rem > 1 ? 's' : ''} (minimum 6).`
      };
    }
    const hasNumber = /\d/.test(pwd);
    const hasUpperOrSymbol = /[A-Z!@#$%^&*]/.test(pwd);
    if (pwd.length >= 8 && hasNumber && hasUpperOrSymbol) {
      return { valid: true, level: 3, label: isAr ? 'قوية' : 'Strong', msg: '' };
    }
    return { valid: true, level: 2, label: isAr ? 'جيدة' : 'Good', msg: '' };
  };

  const nameValid = fullName.trim().length >= 2;
  const emailCheck = validateEmailStrict(email);
  const passwordCheck = getPasswordAnalysis(password);
  const statusValid = Boolean(currentStatus);

  const isAcademicEmail =
    emailCheck.valid && (email.toLowerCase().includes('.edu') || email.toLowerCase().includes('.ac.'));
  const accountStepCompleted = isLogin
    ? emailCheck.valid && passwordCheck.valid
    : nameValid && emailCheck.valid && passwordCheck.valid && statusValid;
  const goalStepCompleted = Boolean(selectedGoal);

  const activeStatusObj = STATUS_OPTIONS.find((s) => s.value === currentStatus) || null;
  const selectedRole = activeStatusObj?.role || 'student';
  const currentGoalsList = selectedRole === 'employer' ? EMPLOYER_GOALS_LIST : STUDENT_GOALS_LIST;
  const activeGoalObj = currentGoalsList.find((g) => g.id === selectedGoal) || null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setTouched({
      fullName: true,
      email: true,
      password: true,
      currentStatus: true
    });

    if (!isLogin && !nameValid) {
      setShakeForm(true);
      setTimeout(() => setShakeForm(false), 450);
      triggerToast(
        'error',
        isAr ? 'الاسم الكامل مفقود' : 'Missing Full Name',
        isAr ? 'يرجى إدخال اسمك الكامل (حرفان على الأقل).' : 'Please enter your full name (at least 2 characters).'
      );
      return;
    }

    if (!emailCheck.valid) {
      setShakeForm(true);
      setTimeout(() => setShakeForm(false), 450);
      triggerToast(
        'error',
        isAr ? 'صيغة البريد غير صحيحة' : 'Invalid Email Format',
        emailCheck.msg
      );
      return;
    }

    if (!passwordCheck.valid) {
      setShakeForm(true);
      setTimeout(() => setShakeForm(false), 450);
      triggerToast(
        'error',
        isAr ? 'كلمة المرور ضعيفة' : 'Weak Password',
        passwordCheck.msg
      );
      return;
    }

    if (!isLogin && !statusValid) {
      setShakeForm(true);
      setTimeout(() => setShakeForm(false), 450);
      triggerToast(
        'error',
        isAr ? 'يرجى اختيار حالتك الحالية' : 'Current Status Needed',
        isAr ? 'اختر وضعك الأكاديمي أو المهني الحالي.' : 'Select your current academic or career status.'
      );
      return;
    }

    if (!isLogin && selectedRole !== 'employer' && !goalStepCompleted) {
      setShakeForm(true);
      setTimeout(() => setShakeForm(false), 450);
      triggerToast(
        'error',
        isAr ? 'اختر هدفك الرئيسي' : 'Choose Your Main Goal',
        isAr ? 'اختر أحد المسارات في اللوحة الجانبية.' : 'Select one of the career paths on the right panel.'
      );
      return;
    }

    let seedSkills = [];
    try {
      const seedRaw = localStorage.getItem('pathfinder_seed');
      if (seedRaw) {
        const parsedSeed = JSON.parse(seedRaw);
        if (parsedSeed && Array.isArray(parsedSeed.suggestedSkills)) {
          seedSkills = parsedSeed.suggestedSkills;
        }
      }
    } catch {
      seedSkills = [];
    }

    try {
      const response = isLogin
        ? await loginUserApi({
            email: email.trim(),
            password
          })
        : await registerUserApi({
            fullName: fullName.trim(),
            email: email.trim(),
            password,
            currentStatus,
            role: selectedRole,
            goal: selectedGoal || (selectedRole === 'employer' ? 'Post a Job' : 'Improve My Skills'),
            skills: seedSkills
          });

      localStorage.setItem('pathfinder_token', response.token);
      localStorage.setItem('pathfinder_user', JSON.stringify(response.user));

      const userRole = response.user?.role || selectedRole;

      triggerToast(
        'success',
        isLogin
          ? (isAr ? 'أهلاً بعودتك!' : 'Welcome Back!')
          : (isAr ? 'تم إنشاء الحساب بنجاح!' : 'Workspace Calibrated!'),
        userRole === 'employer'
          ? (isAr ? 'جارٍ نقلك إلى بوابة الشركات...' : 'Redirecting to your Employer Portal...')
          : isLogin
          ? (isAr ? 'جارٍ نقلك إلى لوحة التحكم...' : 'Signing you into your Dashboard...')
          : (isAr
              ? 'تم حفظ حسابك في قاعدة البيانات! أكمل ملفك الشخصي الآن...'
              : 'Account saved to MySQL! Complete your profile to calibrate your AI score...')
      );

      let nextDestination = 'dashboard';
      if (userRole === 'admin') {
        nextDestination = 'admin';
      } else if (userRole === 'employer') {
        nextDestination = 'employer';
      } else {
        nextDestination = isLogin ? 'dashboard' : 'profile';
      }

      if (onComplete) {
        setTimeout(() => onComplete(nextDestination), 850);
      }
    } catch (err) {
      setShakeForm(true);
      setTimeout(() => setShakeForm(false), 450);
      triggerToast(
        'error',
        isLogin
          ? (isAr ? 'فشل تسجيل الدخول' : 'Login Failed')
          : (isAr ? 'فشل إنشاء الحساب' : 'Registration Failed'),
        err.message || (isAr ? 'بيانات الدخول غير صحيحة أو حدث خطأ في الخادم.' : 'Invalid credentials or server error.')
      );
    }
  };

  return (
    <div className="auth-page-wrapper" dir={isAr ? 'rtl' : 'ltr'}>
      {toast && (
        <div className={`auth-toast ${toast.type}`} role="alert">
          <div className="auth-toast-icon">
            {toast.type === 'error' ? <AlertCircle size={18} /> : <CheckCircle2 size={18} />}
          </div>
          <div className="auth-toast-body">
            <strong>{toast.title}</strong>
            <span>{toast.message}</span>
          </div>
          <button
            type="button"
            className="auth-toast-close"
            onClick={() => setToast(null)}
            aria-label="Close notification"
          >
            <X size={15} />
          </button>
        </div>
      )}

      <div className="auth-container-card">
        <header className="auth-top-bar">
          <div
            className="auth-brand"
            onClick={onBackToWelcome}
            title={isAr ? 'العودة للصفحة الرئيسية' : 'Back to Welcome Page'}
          >
            <img src={logoImg} alt="PATHFINDER AI" className="auth-logo" />
            <div>
              <h2 className="auth-brand-title">PATHFINDER AI</h2>
              <span className="auth-brand-sub">
                {isAr ? 'مهاراتك. مستقبلك.' : 'Your Skills. Your Future.'}
              </span>
            </div>
          </div>

          <div className="auth-nav-pills">
            <button
              type="button"
              className="auth-nav-btn"
              onClick={toggleLang}
              title={isAr ? 'Switch to English' : 'التبديل إلى العربية'}
            >
              <Globe size={14} />
              <span>{isAr ? 'EN' : 'AR'}</span>
            </button>

            {onBackToWelcome && (
              <button
                type="button"
                className="auth-nav-btn"
                onClick={onBackToWelcome}
              >
                <ArrowLeft size={14} />
                <span>{isAr ? 'الرئيسية' : 'Welcome'}</span>
              </button>
            )}

            <button
              type="button"
              className={`auth-nav-btn ${!isLogin ? 'active' : ''}`}
              onClick={() => {
                setIsLogin(false);
                setToast(null);
              }}
            >
              <span>{isAr ? 'إنشاء حساب' : 'Sign Up'}</span>
            </button>

            <button
              type="button"
              className={`auth-nav-btn ${isLogin ? 'active' : ''}`}
              onClick={() => {
                setIsLogin(true);
                setToast(null);
              }}
            >
              <span>{isAr ? 'تسجيل الدخول' : 'Log In'}</span>
            </button>
          </div>
        </header>

        <div className="auth-grid">
          <div className={`auth-left-panel ${shakeForm ? 'auth-shake' : ''}`}>
            <h1 className="auth-heading">
              {isLogin
                ? (isAr ? 'مرحباً بعودتك' : 'Welcome Back')
                : (isAr ? 'إنشاء حساب جديد' : 'Create an Account')}
            </h1>

            {!isLogin && (
              <div className="stepper-bar">
                <div className={`step-item ${accountStepCompleted ? 'completed' : 'active'}`}>
                  <div className="step-circle">
                    {accountStepCompleted ? <Check size={15} strokeWidth={3} /> : '1'}
                  </div>
                  <span>{isAr ? 'الحساب' : 'Account'}</span>
                </div>
                <div className={`step-line ${accountStepCompleted ? 'filled' : ''}`}></div>
                <div
                  className={`step-item ${
                    goalStepCompleted ? 'completed' : accountStepCompleted ? 'active' : ''
                  }`}
                >
                  <div className="step-circle">
                    {goalStepCompleted ? <Check size={15} strokeWidth={3} /> : '2'}
                  </div>
                  <span>{isAr ? 'الهدف' : 'Goal'}</span>
                </div>
                <div className={`step-line ${goalStepCompleted ? 'filled' : ''}`}></div>
                <div className="step-item" title={isAr ? 'يفتح بعد إنشاء الحساب' : 'Unlocks after account creation'}>
                  <div className="step-circle">3</div>
                  <span>{selectedRole === 'employer' ? (isAr ? 'الشركة' : 'Portal') : (isAr ? 'الملف الشخصي' : 'Profile')}</span>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="auth-form" noValidate>
              {!isLogin && (
                <div className="field-block">
                  <div
                    className={`input-group ${
                      touched.fullName ? (nameValid ? 'valid' : 'invalid') : ''
                    }`}
                  >
                    <User size={18} className="input-icon" />
                    <input
                      type="text"
                      placeholder={
                        selectedRole === 'employer'
                          ? (isAr ? 'اسم الشركة أو المسؤول' : 'Company or Full Name')
                          : (isAr ? 'الاسم الكامل' : 'Full Name')
                      }
                      value={fullName}
                      onBlur={() => setTouched((prev) => ({ ...prev, fullName: true }))}
                      onChange={(e) => {
                        setFullName(e.target.value);
                        if (!touched.fullName) setTouched((prev) => ({ ...prev, fullName: true }));
                      }}
                    />
                    {nameValid && <CheckCircle2 size={16} className="field-valid-badge" />}
                  </div>
                  {touched.fullName && !nameValid && (
                    <span className="field-error-text">
                      <AlertCircle size={12} />{' '}
                      {isAr ? 'يرجى إدخال الاسم الكامل (حرفان على الأقل).' : 'Please enter your full name (min 2 characters).'}
                    </span>
                  )}
                </div>
              )}

              <div className="field-block">
                <div
                  className={`input-group ${
                    email.length > 0 || touched.email
                      ? emailCheck.valid
                        ? 'valid'
                        : 'invalid'
                      : ''
                  }`}
                >
                  <Mail size={18} className="input-icon" />
                  <input
                    type="email"
                    placeholder={isAr ? 'البريد الإلكتروني' : 'Email Address'}
                    value={email}
                    onBlur={() => setTouched((prev) => ({ ...prev, email: true }))}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (!touched.email) setTouched((prev) => ({ ...prev, email: true }));
                    }}
                  />
                  {emailCheck.valid && <CheckCircle2 size={16} className="field-valid-badge" />}
                </div>
                {(email.length > 0 || touched.email) && !emailCheck.valid && (
                  <span className="field-error-text">
                    <AlertCircle size={12} /> {emailCheck.msg}
                  </span>
                )}
                {isAcademicEmail && !isLogin && selectedRole !== 'employer' && (
                  <span className="field-smart-hint">
                    <Sparkles size={12} />{' '}
                    {isAr
                      ? 'تم اكتشاف بريد جامعي — سيتم إعطاء الأولوية لفرص التدريب الطلابي!'
                      : 'Academic email detected — student internship tracks prioritized!'}
                  </span>
                )}
              </div>

              <div className="field-block">
                <div
                  className={`input-group ${
                    password.length > 0 || touched.password
                      ? passwordCheck.valid
                        ? 'valid'
                        : 'invalid'
                      : ''
                  }`}
                >
                  <Lock size={18} className="input-icon" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder={isAr ? 'كلمة المرور' : 'Password'}
                    value={password}
                    onBlur={() => setTouched((prev) => ({ ...prev, password: true }))}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (!touched.password) setTouched((prev) => ({ ...prev, password: true }));
                    }}
                  />
                  <button
                    type="button"
                    className="toggle-password-btn"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>

                {password.length > 0 && (
                  <div className="pwd-meter-row">
                    <div className="pwd-bars">
                      <span className={`pwd-seg level-${passwordCheck.level} active`}></span>
                      <span
                        className={`pwd-seg level-${passwordCheck.level} ${
                          passwordCheck.level >= 2 ? 'active' : ''
                        }`}
                      ></span>
                      <span
                        className={`pwd-seg level-${passwordCheck.level} ${
                          passwordCheck.level >= 3 ? 'active' : ''
                        }`}
                      ></span>
                    </div>
                    <span className={`pwd-strength-label level-${passwordCheck.level}`}>
                      {passwordCheck.label}
                    </span>
                  </div>
                )}

                {(password.length > 0 || touched.password) && !passwordCheck.valid && (
                  <span className="field-error-text">
                    <AlertCircle size={12} /> {passwordCheck.msg}
                  </span>
                )}
              </div>

              {!isLogin && (
                <div className="field-block" ref={statusDropdownRef}>
                  <div
                    className={`custom-status-trigger ${statusMenuOpen ? 'open' : ''} ${
                      touched.currentStatus && !statusValid ? 'invalid' : statusValid ? 'valid' : ''
                    }`}
                    onClick={() => {
                      setStatusMenuOpen(!statusMenuOpen);
                      setTouched((prev) => ({ ...prev, currentStatus: true }));
                    }}
                    role="button"
                    tabIndex={0}
                  >
                    <div className="status-trigger-left">
                      {activeStatusObj ? (
                        <activeStatusObj.icon size={18} className="status-active-icon" />
                      ) : (
                        <GraduationCap size={18} className="status-placeholder-icon" />
                      )}
                      <span className={activeStatusObj ? 'status-chosen-text' : 'status-placeholder-text'}>
                        {activeStatusObj
                          ? (isAr ? activeStatusObj.labelAr : activeStatusObj.labelEn)
                          : (isAr ? 'الوضع الحالي' : 'Current Status')}
                      </span>
                    </div>
                    <ChevronDown
                      size={17}
                      className={`status-chevron ${statusMenuOpen ? 'rotated' : ''}`}
                    />
                  </div>

                  {statusMenuOpen && (
                    <div className="custom-status-menu">
                      <button
                        type="button"
                        className="status-scroll-btn"
                        onClick={() => scrollStatusList('up')}
                        aria-label="Scroll up"
                      >
                        <ChevronUp size={15} />
                      </button>

                      <div className="custom-status-scroll-list" ref={statusListRef}>
                        {STATUS_OPTIONS.map((opt) => {
                          const OptIcon = opt.icon;
                          const isChosen = currentStatus === opt.value;
                          return (
                            <div
                              key={opt.value}
                              className={`status-menu-item ${isChosen ? 'chosen' : ''}`}
                              onClick={() => {
                                const prevRole = activeStatusObj?.role || 'student';
                                setCurrentStatus(opt.value);
                                setStatusMenuOpen(false);
                                if (opt.role !== prevRole || !selectedGoal) {
                                  setSelectedGoal(opt.suggestedGoal);
                                }
                              }}
                            >
                              <div className="status-item-icon">
                                <OptIcon size={16} />
                              </div>
                              <div className="status-item-info">
                                <strong>{isAr ? opt.labelAr : opt.labelEn}</strong>
                                <span>{isAr ? opt.descAr : opt.descEn}</span>
                              </div>
                              {isChosen && <Check size={15} className="status-check" />}
                            </div>
                          );
                        })}
                      </div>

                      <button
                        type="button"
                        className="status-scroll-btn"
                        onClick={() => scrollStatusList('down')}
                        aria-label="Scroll down"
                      >
                        <ChevronDown size={15} />
                      </button>
                    </div>
                  )}

                  {touched.currentStatus && !statusValid && !statusMenuOpen && (
                    <span className="field-error-text">
                      <AlertCircle size={12} />{' '}
                      {isAr ? 'يرجى اختيار وضعك الحالي.' : 'Please select your current status.'}
                    </span>
                  )}
                </div>
              )}

              <button type="submit" className="btn-auth-submit">
                <span>
                  {isLogin
                    ? (isAr ? 'تسجيل الدخول إلى لوحة التحكم' : 'Log In to Dashboard')
                    : selectedRole === 'employer'
                    ? (isAr ? 'إنشاء حساب الشركة والدخول للبوابة' : 'Create Employer Account')
                    : selectedGoal
                    ? (isAr ? 'إنشاء الحساب والمتابعة' : 'Create Account & Continue')
                    : (isAr ? 'إنشاء الحساب والتالي' : 'Create Account & Next')}
                </span>
                <ArrowRight size={18} />
              </button>
            </form>

            <p className="auth-switch-text">
              {isLogin
                ? (isAr ? 'ليس لديك حساب؟ ' : "Don't have an account? ")
                : (isAr ? 'لديك حساب بالفعل؟ ' : 'Already have an account? ')}
              <button
                type="button"
                className="auth-switch-link"
                onClick={() => {
                  setIsLogin(!isLogin);
                  setToast(null);
                  setTouched({
                    fullName: false,
                    email: false,
                    password: false,
                    currentStatus: false
                  });
                }}
              >
                {isLogin
                  ? (isAr ? 'إنشاء حساب' : 'Sign Up')
                  : (isAr ? 'تسجيل الدخول' : 'Log In')}
              </button>
            </p>
          </div>

          <div className="auth-right-panel">
            <div className="goals-header-row">
              <div>
                <h2 className="goals-heading">
                  {selectedRole === 'employer'
                    ? (isAr ? 'ما هو هدف شركتك الرئيسي؟' : 'What is your hiring goal?')
                    : (isAr ? 'ما هو هدفك الرئيسي؟' : 'What is your main goal?')}
                </h2>
                <p className="goals-subtext">
                  {selectedRole === 'employer'
                    ? (isAr
                        ? 'اختر نوع الإعلان أو الخدمة التي تريد البدء بها.'
                        : 'Select what you want to publish or manage on the platform.')
                    : (isAr
                        ? 'اختر المسار الذي يتوافق مع طموحك الحالي.'
                        : 'Select the path that best matches your current ambition.')}
                </p>
              </div>
              {selectedGoal && (
                <span className="goal-selected-pill">
                  <Check size={12} /> {isAr ? 'تم الاختيار' : 'Selected'}
                </span>
              )}
            </div>

            <div className="goals-list">
              {currentGoalsList.map((goal) => {
                const IconComponent = goal.icon;
                const isSelected = selectedGoal === goal.id;
                const isRecommended =
                  !selectedGoal && activeStatusObj && activeStatusObj.suggestedGoal === goal.id;
                return (
                  <label
                    key={goal.id}
                    className={`goal-option-card ${isSelected ? 'selected' : ''} ${
                      isRecommended ? 'recommended' : ''
                    }`}
                    onClick={() => handleGoalPick(goal.id)}
                  >
                    <input
                      type="radio"
                      name="careerGoal"
                      value={goal.id}
                      checked={isSelected}
                      onChange={() => handleGoalPick(goal.id)}
                      className="hidden-radio"
                    />
                    <div className="goal-icon-box">
                      <IconComponent size={18} />
                    </div>
                    <div className="goal-text-wrap">
                      <span className="goal-label-text">
                        {isAr ? goal.labelAr : goal.labelEn}
                      </span>
                      <span className="goal-mini-tag">
                        {isAr ? goal.tagAr : goal.tagEn}
                      </span>
                    </div>
                    <div className={`goal-radio-indicator ${isSelected ? 'checked' : ''}`}>
                      {isSelected && <Check size={13} strokeWidth={3} />}
                    </div>
                  </label>
                );
              })}
            </div>

            <div className={`ai-calibration-card ${activeGoalObj ? 'active' : ''}`}>
              <div className="ai-cal-top">
                <span className="ai-cal-badge">
                  <Cpu size={13} />{' '}
                  {selectedRole === 'employer'
                    ? (isAr ? 'إعداد بوابة الشركات' : 'B2B HIRING ENGINE')
                    : (isAr ? 'معايرة مساحة العمل الذكية' : 'AI WORKSPACE CALIBRATION')}
                </span>
                {activeGoalObj && (
                  <span className="ai-cal-time">
                    {isAr ? activeGoalObj.timelineAr : activeGoalObj.timelineEn}
                  </span>
                )}
              </div>

              {activeGoalObj ? (
                <div className="ai-cal-body" key={activeGoalObj.id}>
                  <p className="ai-cal-module">
                    {isAr ? activeGoalObj.aiModuleAr : activeGoalObj.aiModuleEn}
                  </p>
                  <div className="ai-cal-tags">
                    {(isAr ? activeGoalObj.focusTagsAr : activeGoalObj.focusTagsEn).map((tag) => (
                      <span key={tag} className="ai-cal-tag">{tag}</span>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="ai-cal-placeholder">
                  {selectedRole === 'employer'
                    ? (isAr
                        ? 'اختر أي هدف أعلاه لمعاينة خدمات التوظيف المخصصة لشركتك.'
                        : 'Pick any goal above to preview your company hiring engine.')
                    : (isAr
                        ? 'اختر أي هدف أعلاه لمعاينة مسار التدريب الذكي المخصص لك.'
                        : 'Pick any goal above to preview your personalized AI training track.')}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AuthPage;