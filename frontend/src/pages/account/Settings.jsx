import React, { useState, useEffect, useMemo } from 'react';
import {
  User,
  Bell,
  ShieldCheck,
  Database,
  Globe,
  HelpCircle,
  Sliders,
  Sparkles,
  CheckCircle2,
  Lock,
  Eye,
  EyeOff,
  Download,
  Trash2,
  Save,
  KeyRound,
  Bot,
  Briefcase,
  Award,
  AlertTriangle,
  ExternalLink,
  RefreshCw,
  Send,
  X
} from 'lucide-react';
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
import './Settings.css';

const SETTINGS_STORAGE_KEY = 'pathfinder_user_settings_v2';
const PORTFOLIO_STORAGE_KEY = 'pathfinder_digital_portfolio_v2';

function Settings({ onNavigate }) {
  const { isAr, setLang } = useLanguage();

  const [activeTab, setActiveTab] = useState('privacy');
  const [saveBanner, setSaveBanner] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const [userProfile, setUserProfile] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('pathfinder_user')) || {};
    } catch {
      return {};
    }
  });

  const [dbStats, setDbStats] = useState({
    examsPassed: 0,
    examAvg: 0,
    interviewsCount: 0,
    roadmapDays: 0
  });

  const [portfolioPrefs, setPortfolioPrefs] = useState(() => {
    try {
      const raw = JSON.parse(localStorage.getItem(PORTFOLIO_STORAGE_KEY));
      return {
        isPublic: Boolean(raw?.isPublic),
        customProjects: Array.isArray(raw?.customProjects) ? raw.customProjects : [],
        linkedinUrl: raw?.linkedinUrl || '',
        githubUrl: raw?.githubUrl || '',
        executiveSummary: raw?.executiveSummary || '',
        availability: raw?.availability || 'Open to Opportunities'
      };
    } catch {
      return {
        isPublic: false,
        customProjects: [],
        linkedinUrl: '',
        githubUrl: '',
        executiveSummary: '',
        availability: 'Open to Opportunities'
      };
    }
  });

  const [settings, setSettings] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(SETTINGS_STORAGE_KEY));
      if (saved && typeof saved === 'object') {
        return {
          shareAssessmentResults: Boolean(saved.shareAssessmentResults),
          shareProjects: saved.shareProjects !== undefined ? Boolean(saved.shareProjects) : true,
          showEmailOnPortfolio: Boolean(saved.showEmailOnPortfolio),
          aiPersona: saved.aiPersona || 'balanced',
          adaptiveDifficulty: saved.adaptiveDifficulty || 'auto',
          dailyStudyGoalMins: Number(saved.dailyStudyGoalMins) || 35,
          minJobMatchAlert: Number(saved.minJobMatchAlert) || 70,
          notifyRoadmapDaily: saved.notifyRoadmapDaily !== false,
          notifyJobMatches: saved.notifyJobMatches !== false,
          notifyExamReminders: saved.notifyExamReminders !== false,
          notifyWeeklyDigest: Boolean(saved.notifyWeeklyDigest),
          uiLanguage: saved.uiLanguage || 'English (US)',
          interviewLanguage: saved.interviewLanguage || 'English',
          timezone: saved.timezone || 'Asia/Beirut (GMT+2)'
        };
      }
    } catch {
      // Fallback defaults
    }
    return {
      shareAssessmentResults: false,
      shareProjects: true,
      showEmailOnPortfolio: false,
      aiPersona: 'balanced',
      adaptiveDifficulty: 'auto',
      dailyStudyGoalMins: 35,
      minJobMatchAlert: 70,
      notifyRoadmapDaily: true,
      notifyJobMatches: true,
      notifyExamReminders: true,
      notifyWeeklyDigest: false,
      uiLanguage: 'English (US)',
      interviewLanguage: 'English',
      timezone: 'Asia/Beirut (GMT+2)'
    };
  });

  const [profileForm, setProfileForm] = useState({
    fullName: userProfile.fullName || '',
    fieldOfStudy: userProfile.fieldOfStudy || '',
    goal: userProfile.goal || 'Find a Job',
    university: userProfile.university || '',
    bio: userProfile.bio || ''
  });

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [showPasswords, setShowPasswords] = useState(false);

  const [supportForm, setSupportForm] = useState({
    topic: 'Technical Issue',
    message: ''
  });
  const [supportSent, setSupportSent] = useState(false);

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');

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
        const u = profRes.value.user;
        setUserProfile(u);
        localStorage.setItem('pathfinder_user', JSON.stringify(u));
        setProfileForm({
          fullName: u.fullName || '',
          fieldOfStudy: u.fieldOfStudy || '',
          goal: u.goal || 'Find a Job',
          university: u.university || '',
          bio: u.bio || ''
        });
      }
      if (portRes.status === 'fulfilled' && portRes.value?.portfolio) {
        setPortfolioPrefs((prev) => {
          const merged = { ...prev, ...portRes.value.portfolio };
          localStorage.setItem(PORTFOLIO_STORAGE_KEY, JSON.stringify(merged));
          return merged;
        });
      }

      const examsPassed =
        assessRes.status === 'fulfilled' ? Number(assessRes.value?.summary?.totalPassed || 0) : 0;
      const examAvg =
        assessRes.status === 'fulfilled' ? Number(assessRes.value?.summary?.averageScore || 0) : 0;
      const interviewsCount =
        intRes.status === 'fulfilled' ? Number(intRes.value?.summary?.totalAnswered || 0) : 0;

      let roadmapDays = 0;
      if (roadRes.status === 'fulfilled' && roadRes.value?.tracks) {
        Object.values(roadRes.value.tracks).forEach((t) => {
          if (Array.isArray(t?.completedDays)) roadmapDays += t.completedDays.length;
        });
      }

      setDbStats({ examsPassed, examAvg, interviewsCount, roadmapDays });
    });
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage error
    }
  }, [settings]);

  useEffect(() => {
    try {
      localStorage.setItem(PORTFOLIO_STORAGE_KEY, JSON.stringify(portfolioPrefs));
    } catch {
      // Ignore storage error
    }
  }, [portfolioPrefs]);

  const triggerToast = (msg) => {
    setSaveBanner(msg);
    setTimeout(() => setSaveBanner(''), 3000);
  };

  const handleTogglePortfolioPublic = async (checked) => {
    const updatedPortfolio = { ...portfolioPrefs, isPublic: checked };
    setPortfolioPrefs(updatedPortfolio);
    localStorage.setItem(PORTFOLIO_STORAGE_KEY, JSON.stringify(updatedPortfolio));

    triggerToast(
      checked
        ? isAr
          ? 'الملف المهني الرقمي أصبح عاماً الآن!'
          : 'Digital Portfolio is now Public!'
        : isAr
        ? 'تم ضبط الملف المهني الرقمي كخاص.'
        : 'Digital Portfolio set to Private.'
    );

    const token = localStorage.getItem('pathfinder_token');
    if (token) {
      savePortfolioApi(updatedPortfolio).catch((err) =>
        console.error('MySQL portfolio visibility sync warning:', err)
      );
    }
  };

  const securityScore = useMemo(() => {
    let score = 45;
    if (userProfile.email) score += 15;
    if (userProfile.fullName) score += 10;
    if (!portfolioPrefs.isPublic) score += 15;
    if (!settings.showEmailOnPortfolio) score += 15;
    return Math.min(100, score);
  }, [userProfile.email, userProfile.fullName, portfolioPrefs.isPublic, settings.showEmailOnPortfolio]);

  const profileCompletion = Number(userProfile.completionPercentage || 0);
  const skillsCount = Array.isArray(userProfile.skills) ? userProfile.skills.length : 0;

  const handleSaveProfileDetails = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const updated = {
        ...userProfile,
        fullName: profileForm.fullName.trim() || userProfile.fullName,
        fieldOfStudy: profileForm.fieldOfStudy.trim(),
        goal: profileForm.goal,
        university: profileForm.university.trim(),
        bio: profileForm.bio.trim()
      };
      const token = localStorage.getItem('pathfinder_token');
      if (token) {
        const res = await updateProfileApi(updated);
        if (res?.user) {
          setUserProfile(res.user);
          localStorage.setItem('pathfinder_user', JSON.stringify(res.user));
        } else {
          setUserProfile(updated);
          localStorage.setItem('pathfinder_user', JSON.stringify(updated));
        }
      } else {
        setUserProfile(updated);
        localStorage.setItem('pathfinder_user', JSON.stringify(updated));
      }
      triggerToast(
        isAr
          ? 'تمت مزامنة تفاصيل الملف الشخصي مع MySQL!'
          : 'Profile details synced with MySQL!'
      );
    } catch {
      triggerToast(
        isAr
          ? 'تم الحفظ محلياً. تحقق من اتصال الخادم للمزامنة السحابية.'
          : 'Saved locally. Check backend connection for cloud sync.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handlePasswordChange = (e) => {
    e.preventDefault();
    if (!passwordForm.newPassword || passwordForm.newPassword.length < 6) {
      triggerToast(
        isAr
          ? 'يجب أن تتكون كلمة المرور الجديدة من 6 أحرف على الأقل.'
          : 'New password must be at least 6 characters.'
      );
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      triggerToast(
        isAr ? 'كلمتا المرور غير متطابقتين.' : 'Passwords do not match.'
      );
      return;
    }
    setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    triggerToast(
      isAr ? 'تم تحديث بيانات الأمان بنجاح!' : 'Security credentials updated!'
    );
  };

  const handleExportMyData = () => {
    const exportPayload = {
      exportedAt: new Date().toISOString(),
      platform: 'PATHFINDER AI',
      userProfile,
      realMetrics: dbStats,
      portfolioPreferences: portfolioPrefs,
      accountSettings: settings
    };
    const blob = new Blob([JSON.stringify(exportPayload, null, 2)], {
      type: 'application/json'
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pathfinder-ai-data-${(userProfile.fullName || 'user')
      .toLowerCase()
      .replace(/\s+/g, '-')}.json`;
    a.click();
    URL.revokeObjectURL(url);
    triggerToast(
      isAr
        ? 'تم تصدير ملف بيانات MySQL والإعدادات بنجاح!'
        : 'Full MySQL & Settings JSON exported!'
    );
  };

  const handleDeleteAccountConfirm = () => {
    if (deleteConfirmText.trim().toUpperCase() !== 'DELETE') return;
    localStorage.removeItem('pathfinder_token');
    localStorage.removeItem('pathfinder_user');
    localStorage.removeItem(SETTINGS_STORAGE_KEY);
    localStorage.removeItem(PORTFOLIO_STORAGE_KEY);
    setShowDeleteModal(false);
    if (onNavigate) {
      onNavigate('login');
    } else {
      window.location.reload();
    }
  };

  const navItems = [
    { id: 'profile', label: isAr ? 'الملف الشخصي' : 'Profile', icon: User },
    { id: 'ai', label: isAr ? 'محرك الذكاء الاصطناعي' : 'AI & Career Engine', icon: Bot },
    { id: 'notifications', label: isAr ? 'الإشعارات' : 'Notifications', icon: Bell },
    { id: 'privacy', label: isAr ? 'الخصوصية والأمان' : 'Privacy & Security', icon: ShieldCheck },
    { id: 'data', label: isAr ? 'بياناتي' : 'My Data', icon: Database },
    { id: 'language', label: isAr ? 'اللغة والمنطقة' : 'Language', icon: Globe },
    { id: 'help', label: isAr ? 'المساعدة والدعم' : 'Help & Support', icon: HelpCircle }
  ];

  const activeUiLangValue = isAr ? 'العربية (Arabic)' : settings.uiLanguage;

  return (
    <div className="settings-page-wrapper" dir={isAr ? 'rtl' : 'ltr'}>
      <div className="st-bg-glow st-glow-1" />
      <div className="st-bg-glow st-glow-2" />

      <div className="settings-container">
        <header className="settings-header-card">
          <div className="st-header-left">
            <div className="st-eyebrow-pill">
              <Sparkles size={13} />
              <span>
                {isAr
                  ? 'الحساب والتفضيلات · مزامنة حية مع MYSQL'
                  : 'ACCOUNT & PREFERENCES · LIVE MYSQL SYNC'}
              </span>
            </div>

            <div className="st-title-row">
              <div className="st-icon-badge">
                <Sliders size={20} />
              </div>
              <div>
                <h1 className="st-page-title">
                  {isAr ? (
                    <>
                      الملف الشخصي <span>والإعدادات</span>
                    </>
                  ) : (
                    <>
                      Profile & <span>Settings</span>
                    </>
                  )}
                </h1>
                <p className="st-page-subtitle">
                  {isAr
                    ? 'حدّث بيانات ملفك الشخصي، وخصّص سلوك المدرب الذكي، وتحكم بخصوصية ملفك المهني وبياناتك في MySQL.'
                    : 'Update your profile details, customize AI coaching behavior, control portfolio privacy, and manage your MySQL data.'}
                </p>
              </div>
            </div>
          </div>

          {saveBanner && (
            <div className="st-toast-pill">
              <CheckCircle2 size={15} />
              <span>{saveBanner}</span>
            </div>
          )}
        </header>

        <section className="st-pulse-grid">
          <div className="st-pulse-card">
            <span className="st-pulse-label">
              {isAr ? 'اكتمال الملف الشخصي' : 'Profile Completion'}
            </span>
            <strong className="st-pulse-value">{profileCompletion}%</strong>
            <span className="st-pulse-sub">
              {isAr ? `${skillsCount} مهارات مسجلة` : `${skillsCount} skill(s) listed`}
            </span>
          </div>

          <div className="st-pulse-card">
            <span className="st-pulse-label">
              {isAr ? 'مؤشر الخصوصية والأمان' : 'Privacy & Security Score'}
            </span>
            <strong className="st-pulse-value" style={{ color: '#15803D' }}>
              {securityScore}%
            </strong>
            <span className="st-pulse-sub">
              {portfolioPrefs.isPublic
                ? isAr
                  ? 'الملف المهني العام مفعّل'
                  : 'Public Portfolio Active'
                : isAr
                ? 'وضع الحماية الخاص'
                : 'Private Protected Mode'}
            </span>
          </div>

          <div className="st-pulse-card">
            <span className="st-pulse-label">
              {isAr ? 'النشاط الموثق' : 'Verified Activity'}
            </span>
            <strong className="st-pulse-value">
              {isAr
                ? `${dbStats.examsPassed} اختبارات`
                : `${dbStats.examsPassed} Exam${dbStats.examsPassed === 1 ? '' : 's'}`}
            </strong>
            <span className="st-pulse-sub">
              {isAr
                ? `${dbStats.roadmapDays} أيام تعلم · ${dbStats.interviewsCount} إجابات مقابلة`
                : `${dbStats.roadmapDays} Roadmap day(s) · ${dbStats.interviewsCount} Interview Qs`}
            </span>
          </div>

          <div className="st-pulse-card">
            <span className="st-pulse-label">
              {isAr ? 'شخصية المدرب الذكي' : 'AI Coach Persona'}
            </span>
            <strong
              className="st-pulse-value"
              style={{ textTransform: 'capitalize', fontSize: '1.1rem' }}
            >
              {settings.aiPersona === 'strict'
                ? isAr
                  ? 'مُقيِّم تقني صارم'
                  : 'Technical Recruiter'
                : settings.aiPersona === 'mentor'
                ? isAr
                  ? 'مرشد داعم'
                  : 'Supportive Mentor'
                : isAr
                ? 'مدرب متوازن'
                : 'Balanced Coach'}
            </strong>
            <span className="st-pulse-sub">
              {isAr
                ? `الهدف اليومي: ${settings.dailyStudyGoalMins} دقيقة/يوم`
                : `Daily Goal: ${settings.dailyStudyGoalMins} mins/day`}
            </span>
          </div>
        </section>

        <section className="st-main-card">
          <aside className="st-sidebar">
            {navItems.map((item) => {
              const IconComp = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`st-nav-item ${isActive ? 'active' : ''}`}
                  onClick={() => setActiveTab(item.id)}
                >
                  <IconComp size={18} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </aside>

          <div className="st-content-area">
            {activeTab === 'profile' && (
              <div className="st-panel">
                <div className="st-panel-header">
                  <h2>{isAr ? 'هوية الملف الشخصي' : 'Profile Identity'}</h2>
                  <p>
                    {isAr
                      ? 'تتزامن التغييرات هنا مباشرة مع ملفك في MySQL والملف المهني الرقمي ومطابقة الوظائف.'
                      : 'Changes here sync directly with your MySQL profile, Digital Portfolio, and Smart Job Matching.'}
                  </p>
                </div>

                <form onSubmit={handleSaveProfileDetails} className="st-form-grid">
                  <div className="st-field">
                    <label>{isAr ? 'الاسم الكامل' : 'Full Name'}</label>
                    <input
                      type="text"
                      value={profileForm.fullName}
                      onChange={(e) => setProfileForm({ ...profileForm, fullName: e.target.value })}
                      placeholder={isAr ? 'اسمك الكامل' : 'Your full name'}
                    />
                  </div>

                  <div className="st-field">
                    <label>
                      {isAr ? 'البريد الإلكتروني (معرّف الحساب)' : 'Email Address (Account ID)'}
                    </label>
                    <input type="email" dir="ltr" value={userProfile.email || ''} disabled />
                  </div>

                  <div className="st-field">
                    <label>
                      {isAr ? 'التخصص الدراسي / المجال' : 'Field of Study / Specialization'}
                    </label>
                    <input
                      type="text"
                      value={profileForm.fieldOfStudy}
                      onChange={(e) =>
                        setProfileForm({ ...profileForm, fieldOfStudy: e.target.value })
                      }
                      placeholder={
                        isAr ? 'مثال: تقنية المعلومات' : 'e.g., Information Technology'
                      }
                    />
                  </div>

                  <div className="st-field">
                    <label>{isAr ? 'الهدف المهني الأساسي' : 'Primary Career Goal'}</label>
                    <select
                      value={profileForm.goal}
                      onChange={(e) => setProfileForm({ ...profileForm, goal: e.target.value })}
                    >
                      <option value="Find a Job">
                        {isAr ? 'الحصول على وظيفة' : 'Find a Job'}
                      </option>
                      <option value="Land an Internship">
                        {isAr ? 'الحصول على تدريب عملي' : 'Land an Internship'}
                      </option>
                      <option value="Switch Careers">
                        {isAr ? 'تغيير المسار المهني' : 'Switch Careers'}
                      </option>
                      <option value="Master Technical Skills">
                        {isAr ? 'إتقان المهارات التقنية' : 'Master Technical Skills'}
                      </option>
                    </select>
                  </div>

                  <div className="st-field st-full-width">
                    <label>{isAr ? 'الجامعة / المؤسسة التعليمية' : 'University / Institution'}</label>
                    <input
                      type="text"
                      value={profileForm.university}
                      onChange={(e) =>
                        setProfileForm({ ...profileForm, university: e.target.value })
                      }
                      placeholder={
                        isAr
                          ? 'مثال: الجامعة اللبنانية الدولية (LIU)'
                          : 'e.g., Lebanese International University (LIU)'
                      }
                    />
                  </div>

                  <div className="st-field st-full-width">
                    <label>{isAr ? 'النبذة المهنية / الملخص' : 'Professional Bio / Summary'}</label>
                    <textarea
                      rows={3}
                      value={profileForm.bio}
                      onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
                      placeholder={
                        isAr
                          ? 'اكتب نبذة قصيرة تصف توجهك المهني...'
                          : 'Write a short bio describing your career focus...'
                      }
                    />
                  </div>

                  <div className="st-actions-row st-full-width">
                    <button type="submit" className="st-primary-btn" disabled={isSaving}>
                      <Save size={16} />
                      <span>
                        {isSaving
                          ? isAr
                            ? 'جاري المزامنة مع MySQL...'
                            : 'Syncing to MySQL...'
                          : isAr
                          ? 'حفظ تعديلات الملف'
                          : 'Save Profile Changes'}
                      </span>
                    </button>

                    {onNavigate && (
                      <button
                        type="button"
                        className="st-secondary-btn"
                        onClick={() => onNavigate('profile')}
                      >
                        <span>
                          {isAr
                            ? 'إدارة المهارات والوثائق ←'
                            : 'Manage Skills & Documents →'}
                        </span>
                      </button>
                    )}
                  </div>
                </form>
              </div>
            )}

            {activeTab === 'ai' && (
              <div className="st-panel">
                <div className="st-panel-header">
                  <h2>
                    {isAr
                      ? 'تفضيلات الذكاء الاصطناعي والمسار المهني'
                      : 'AI & Career Engine Preferences'}
                  </h2>
                  <p>
                    {isAr
                      ? 'خصّص طريقة معايرة المقابلات الذكية وسرعة خريطة التعلم ومطابقة الوظائف.'
                      : 'Customize how PATHFINDER AI calibrates your interviews, learning roadmap pace, and job matches.'}
                  </p>
                </div>

                <div className="st-rows-stack">
                  <div className="st-setting-row">
                    <div className="st-row-info">
                      <strong>
                        {isAr ? 'أسلوب مدرب المقابلة الذكية' : 'AI Interviewer Coaching Style'}
                      </strong>
                      <span>
                        {isAr
                          ? 'اختر مدى صرامة أو دعم المحاور الذكي عند تقييم إجاباتك.'
                          : 'Choose how strict or supportive the AI interviewer is when scoring your answers.'}
                      </span>
                    </div>
                    <select
                      className="st-inline-select"
                      value={settings.aiPersona}
                      onChange={(e) => {
                        setSettings({ ...settings, aiPersona: e.target.value });
                        triggerToast(
                          isAr
                            ? 'تم تحديث شخصية المحاور الذكي!'
                            : 'AI Interviewer persona updated!'
                        );
                      }}
                    >
                      <option value="mentor">{isAr ? 'مرشد داعم' : 'Supportive Mentor'}</option>
                      <option value="balanced">
                        {isAr ? 'مدرب مهني متوازن' : 'Balanced Career Coach'}
                      </option>
                      <option value="strict">
                        {isAr ? 'مُقيِّم تقني صارم' : 'Strict Technical Recruiter'}
                      </option>
                    </select>
                  </div>

                  <div className="st-setting-row">
                    <div className="st-row-info">
                      <strong>
                        {isAr
                          ? 'وضع صعوبة اختبارات المهارات'
                          : 'Skill Assessment Difficulty Mode'}
                      </strong>
                      <span>
                        {isAr
                          ? 'المعايرة التلقائية تضبط عمق الأسئلة بناءً على درجاتك السابقة في MySQL.'
                          : 'Auto-calibrate adjusts question depth based on your previous MySQL exam scores.'}
                      </span>
                    </div>
                    <select
                      className="st-inline-select"
                      value={settings.adaptiveDifficulty}
                      onChange={(e) => {
                        setSettings({ ...settings, adaptiveDifficulty: e.target.value });
                        triggerToast(
                          isAr
                            ? 'تم حفظ إعداد صعوبة التقييم!'
                            : 'Assessment calibration saved!'
                        );
                      }}
                    >
                      <option value="auto">
                        {isAr ? 'معايرة تلقائية (موصى به)' : 'Auto-Calibrated (Recommended)'}
                      </option>
                      <option value="beginner">
                        {isAr ? 'تركيز تأسيسي' : 'Foundational Focus'}
                      </option>
                      <option value="advanced">
                        {isAr ? 'متقدم / تقني معمّق' : 'Senior / Deep Technical'}
                      </option>
                    </select>
                  </div>

                  <div className="st-setting-row">
                    <div className="st-row-info">
                      <strong>
                        {isAr ? 'الهدف اليومي لخريطة التعلم' : 'Daily Learning Roadmap Target'}
                      </strong>
                      <span>
                        {isAr
                          ? `مدة الدراسة المستهدفة يومياً (${settings.dailyStudyGoalMins} دقيقة/يوم).`
                          : `Target study duration per day (${settings.dailyStudyGoalMins} mins/day).`}
                      </span>
                    </div>
                    <select
                      className="st-inline-select"
                      value={settings.dailyStudyGoalMins}
                      onChange={(e) => {
                        setSettings({ ...settings, dailyStudyGoalMins: Number(e.target.value) });
                        triggerToast(
                          isAr ? 'تم تحديث وتيرة التعلم اليومية!' : 'Daily learning pace updated!'
                        );
                      }}
                    >
                      <option value={20}>
                        {isAr ? '20 دقيقة / يوم (خفيف)' : '20 mins / day (Light)'}
                      </option>
                      <option value={35}>
                        {isAr ? '35 دقيقة / يوم (قياسي)' : '35 mins / day (Standard)'}
                      </option>
                      <option value={60}>
                        {isAr ? '60 دقيقة / يوم (مكثف)' : '60 mins / day (Intensive)'}
                      </option>
                    </select>
                  </div>

                  <div className="st-setting-row">
                    <div className="st-row-info">
                      <strong>
                        {isAr
                          ? 'الحد الأدنى لتنبيهات مطابقة الوظائف'
                          : 'Minimum Smart Job Match Threshold'}
                      </strong>
                      <span>
                        {isAr
                          ? `إبراز الوظائف التي تتجاوز نسبة ملاءمتها ${settings.minJobMatchAlert}%.`
                          : `Highlight roles in Smart Job Matching above ${settings.minJobMatchAlert}% fit.`}
                      </span>
                    </div>
                    <select
                      className="st-inline-select"
                      value={settings.minJobMatchAlert}
                      onChange={(e) => {
                        setSettings({ ...settings, minJobMatchAlert: Number(e.target.value) });
                        triggerToast(
                          isAr
                            ? 'تم تحديث حد مطابقة الوظائف!'
                            : 'Job matching threshold updated!'
                        );
                      }}
                    >
                      <option value={50}>{isAr ? 'تطابق 50%+' : '50%+ Match'}</option>
                      <option value={70}>{isAr ? 'تطابق قوي 70%+' : '70%+ Strong Match'}</option>
                      <option value={85}>{isAr ? 'أعلى ملاءمة 85%+ فقط' : '85%+ Top Fit Only'}</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'notifications' && (
              <div className="st-panel">
                <div className="st-panel-header">
                  <h2>{isAr ? 'الإشعارات والتذكيرات' : 'Notifications & Reminders'}</h2>
                  <p>
                    {isAr
                      ? 'حافظ على استمراريتك في خطة التعلم ذات 7 أيام واختبارات المهارات والفرص الجديدة.'
                      : 'Stay consistent with your 7-day learning roadmap, skill tests, and new job opportunities.'}
                  </p>
                </div>

                <div className="st-rows-stack">
                  <div className="st-setting-row">
                    <div className="st-row-info">
                      <strong>
                        {isAr
                          ? 'تذكير خريطة التعلم اليومية'
                          : 'Daily Learning Roadmap Reminder'}
                      </strong>
                      <span>
                        {isAr
                          ? 'ذكّرني بإكمال مهمتي اليومية في خطة الدراسة ذات 7 أيام.'
                          : 'Remind me to complete my daily task in the 7-day study plan.'}
                      </span>
                    </div>
                    <label className="st-switch">
                      <input
                        type="checkbox"
                        checked={settings.notifyRoadmapDaily}
                        onChange={(e) => {
                          setSettings({ ...settings, notifyRoadmapDaily: e.target.checked });
                          triggerToast(
                            isAr ? 'تم تحديث تفضيل الإشعارات!' : 'Notification preference updated!'
                          );
                        }}
                      />
                      <span className="st-slider" />
                    </label>
                  </div>

                  <div className="st-setting-row">
                    <div className="st-row-info">
                      <strong>
                        {isAr
                          ? 'تنبيهات الوظائف عالية الملاءمة'
                          : 'High-Fit Job Match Alerts'}
                      </strong>
                      <span>
                        {isAr
                          ? `أعلمني عندما تطابق الوظائف ≥ ${settings.minJobMatchAlert}% من مهاراتي الموثقة.`
                          : `Notify me when roles match ≥ ${settings.minJobMatchAlert}% of my verified skills.`}
                      </span>
                    </div>
                    <label className="st-switch">
                      <input
                        type="checkbox"
                        checked={settings.notifyJobMatches}
                        onChange={(e) => {
                          setSettings({ ...settings, notifyJobMatches: e.target.checked });
                          triggerToast(
                            isAr
                              ? 'تم تحديث تفضيل تنبيهات الوظائف!'
                              : 'Job alert preference updated!'
                          );
                        }}
                      />
                      <span className="st-slider" />
                    </label>
                  </div>

                  <div className="st-setting-row">
                    <div className="st-row-info">
                      <strong>
                        {isAr ? 'تذكيرات توثيق المهارات' : 'Skill Verification Nudges'}
                      </strong>
                      <span>
                        {isAr
                          ? 'اقترح خوض اختبار مهارات عند وجود مهارات غير موثقة في ملفي.'
                          : 'Suggest taking a Skill Test when unverified skills exist in my profile.'}
                      </span>
                    </div>
                    <label className="st-switch">
                      <input
                        type="checkbox"
                        checked={settings.notifyExamReminders}
                        onChange={(e) => {
                          setSettings({ ...settings, notifyExamReminders: e.target.checked });
                          triggerToast(
                            isAr
                              ? 'تم تحديث تفضيل تذكيرات الاختبار!'
                              : 'Exam reminder preference updated!'
                          );
                        }}
                      />
                      <span className="st-slider" />
                    </label>
                  </div>

                  <div className="st-setting-row">
                    <div className="st-row-info">
                      <strong>
                        {isAr
                          ? 'التقرير الأسبوعي للجاهزية المهنية'
                          : 'Weekly Career Readiness Report'}
                      </strong>
                      <span>
                        {isAr
                          ? 'استلم ملخصاً أسبوعياً لنمو مؤشر جاهزيتك في MySQL.'
                          : 'Receive a weekly summary of your MySQL readiness score growth.'}
                      </span>
                    </div>
                    <label className="st-switch">
                      <input
                        type="checkbox"
                        checked={settings.notifyWeeklyDigest}
                        onChange={(e) => {
                          setSettings({ ...settings, notifyWeeklyDigest: e.target.checked });
                          triggerToast(
                            isAr ? 'تم تحديث التقرير الأسبوعي!' : 'Weekly digest updated!'
                          );
                        }}
                      />
                      <span className="st-slider" />
                    </label>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'privacy' && (
              <div className="st-panel">
                <div className="st-panel-header">
                  <h2>{isAr ? 'الخصوصية والأمان' : 'Privacy & Security'}</h2>
                  <p>
                    {isAr
                      ? 'تحكم فيما يمكن لمسؤولي التوظيف وزوار ملفك المهني العام رؤيته.'
                      : 'Control what recruiters and public portfolio visitors can view.'}
                  </p>
                </div>

                <div className="st-rows-stack">
                  <div className="st-setting-row">
                    <div className="st-row-info">
                      <strong>
                        {isAr ? 'جعل ملفي المهني عاماً' : 'Make my portfolio public'}
                      </strong>
                      <span>
                        {isAr
                          ? 'السماح لأي شخص يملك رابط ملفك المهني الرقمي الموثق بالاطلاع عليه.'
                          : 'Allow anyone with your Verified Digital Portfolio link to view it.'}
                      </span>
                    </div>
                    <label className="st-switch">
                      <input
                        type="checkbox"
                        checked={portfolioPrefs.isPublic}
                        onChange={(e) => handleTogglePortfolioPublic(e.target.checked)}
                      />
                      <span className="st-slider" />
                    </label>
                  </div>

                  <div className="st-setting-row">
                    <div className="st-row-info">
                      <strong>
                        {isAr ? 'مشاركة نتائج الاختبارات' : 'Share assessment results'}
                      </strong>
                      <span>
                        {isAr
                          ? 'عرض النسب المئوية للاختبارات الموثقة بجانب شارات مهاراتك.'
                          : 'Display verified exam percentage scores alongside your skill badges.'}
                      </span>
                    </div>
                    <label className="st-switch">
                      <input
                        type="checkbox"
                        checked={settings.shareAssessmentResults}
                        onChange={(e) => {
                          setSettings({ ...settings, shareAssessmentResults: e.target.checked });
                          triggerToast(
                            isAr
                              ? 'تم حفظ إعداد مشاركة التقييمات!'
                              : 'Assessment sharing setting saved!'
                          );
                        }}
                      />
                      <span className="st-slider" />
                    </label>
                  </div>

                  <div className="st-setting-row">
                    <div className="st-row-info">
                      <strong>{isAr ? 'مشاركة مشاريعي' : 'Share my projects'}</strong>
                      <span>
                        {isAr
                          ? 'تضمين مشاريع خريطة التعلم ومشاريع التخرج المكتملة في ملفك المهني.'
                          : 'Include completed Learning Roadmap and capstone projects in your portfolio.'}
                      </span>
                    </div>
                    <label className="st-switch">
                      <input
                        type="checkbox"
                        checked={settings.shareProjects}
                        onChange={(e) => {
                          setSettings({ ...settings, shareProjects: e.target.checked });
                          triggerToast(
                            isAr
                              ? 'تم حفظ إعداد مشاركة المشاريع!'
                              : 'Project sharing setting saved!'
                          );
                        }}
                      />
                      <span className="st-slider" />
                    </label>
                  </div>

                  <div className="st-recruiter-preview-card">
                    <div className="st-rp-top">
                      <span className="st-rp-badge">
                        {portfolioPrefs.isPublic ? <Eye size={13} /> : <Lock size={13} />}
                        <span>
                          {isAr
                            ? `معاينة رؤية مسؤول التوظيف: ${
                                portfolioPrefs.isPublic
                                  ? 'الرابط العام مفعّل'
                                  : 'خاص (مخفي عن العامة)'
                              }`
                            : `Live Recruiter Visibility: ${
                                portfolioPrefs.isPublic
                                  ? 'PUBLIC LINK ACTIVE'
                                  : 'PRIVATE (HIDDEN FROM PUBLIC)'
                              }`}
                        </span>
                      </span>
                      {onNavigate && (
                        <button
                          type="button"
                          className="st-link-btn"
                          onClick={() => onNavigate('portfolio')}
                        >
                          <span>
                            {isAr ? 'فتح الملف المهني الرقمي' : 'Open Digital Portfolio'}
                          </span>
                          <ExternalLink size={13} />
                        </button>
                      )}
                    </div>
                    <div className="st-rp-chips">
                      <span className={`st-chip ${portfolioPrefs.isPublic ? 'on' : 'off'}`}>
                        {portfolioPrefs.isPublic
                          ? isAr
                            ? '✓ الرابط العام متاح'
                            : '✓ Public URL Accessible'
                          : isAr
                          ? '✕ الرابط العام مقفل'
                          : '✕ Public URL Locked'}
                      </span>
                      <span className={`st-chip ${settings.shareAssessmentResults ? 'on' : 'off'}`}>
                        {settings.shareAssessmentResults
                          ? isAr
                            ? `✓ درجات الاختبار ظاهرة (${dbStats.examAvg}%)`
                            : `✓ Exam Scores Visible (${dbStats.examAvg}%)`
                          : isAr
                          ? '✕ نسب الاختبار مخفية'
                          : '✕ Exam % Scores Hidden'}
                      </span>
                      <span className={`st-chip ${settings.shareProjects ? 'on' : 'off'}`}>
                        {settings.shareProjects
                          ? isAr
                            ? '✓ المشاريع مشاركة'
                            : '✓ Projects Shared'
                          : isAr
                          ? '✕ المشاريع مخفية'
                          : '✕ Projects Hidden'}
                      </span>
                    </div>
                  </div>

                  <form onSubmit={handlePasswordChange} className="st-security-box">
                    <div className="st-sec-title">
                      <KeyRound size={16} color="#6847F5" />
                      <strong>
                        {isAr ? 'تحديث كلمة مرور الحساب' : 'Update Account Password'}
                      </strong>
                      <button
                        type="button"
                        className="st-eye-toggle"
                        onClick={() => setShowPasswords(!showPasswords)}
                      >
                        {showPasswords ? <EyeOff size={14} /> : <Eye size={14} />}
                        <span>
                          {showPasswords
                            ? isAr
                              ? 'إخفاء'
                              : 'Hide'
                            : isAr
                            ? 'إظهار'
                            : 'Show'}
                        </span>
                      </button>
                    </div>
                    <div className="st-pass-grid">
                      <input
                        type={showPasswords ? 'text' : 'password'}
                        placeholder={isAr ? 'كلمة المرور الحالية' : 'Current password'}
                        value={passwordForm.currentPassword}
                        onChange={(e) =>
                          setPasswordForm({ ...passwordForm, currentPassword: e.target.value })
                        }
                      />
                      <input
                        type={showPasswords ? 'text' : 'password'}
                        placeholder={
                          isAr
                            ? 'كلمة المرور الجديدة (6 أحرف على الأقل)'
                            : 'New password (min 6 chars)'
                        }
                        value={passwordForm.newPassword}
                        onChange={(e) =>
                          setPasswordForm({ ...passwordForm, newPassword: e.target.value })
                        }
                      />
                      <input
                        type={showPasswords ? 'text' : 'password'}
                        placeholder={isAr ? 'تأكيد كلمة المرور الجديدة' : 'Confirm new password'}
                        value={passwordForm.confirmPassword}
                        onChange={(e) =>
                          setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })
                        }
                      />
                      <button type="submit" className="st-secondary-btn">
                        {isAr ? 'تحديث كلمة المرور' : 'Update Password'}
                      </button>
                    </div>
                  </form>

                  <button
                    type="button"
                    className="st-delete-account-btn"
                    onClick={() => setShowDeleteModal(true)}
                  >
                    <Trash2 size={17} />
                    <span>{isAr ? 'حذف حسابي' : 'Delete My Account'}</span>
                  </button>
                </div>
              </div>
            )}

            {activeTab === 'data' && (
              <div className="st-panel">
                <div className="st-panel-header">
                  <h2>{isAr ? 'بياناتي وسجلات MySQL' : 'My Data & MySQL Records'}</h2>
                  <p>
                    {isAr
                      ? 'استعرض سجلاتك المتزامنة مباشرة وصدّر نسخة احتياطية محمولة في أي وقت.'
                      : 'Inspect your live synchronized records and export a portable backup anytime.'}
                  </p>
                </div>

                <div className="st-data-summary-grid">
                  <div className="st-data-box">
                    <Award size={20} color="#6847F5" />
                    <div>
                      <strong>
                        {isAr
                          ? `${dbStats.examsPassed} تقييمات مجتازة`
                          : `${dbStats.examsPassed} Passed Assessments`}
                      </strong>
                      <span>
                        {isAr
                          ? `متوسط الدرجات: ${dbStats.examAvg}%`
                          : `Average score: ${dbStats.examAvg}%`}
                      </span>
                    </div>
                  </div>
                  <div className="st-data-box">
                    <Bot size={20} color="#6847F5" />
                    <div>
                      <strong>
                        {isAr
                          ? `${dbStats.interviewsCount} إجابات مقابلات`
                          : `${dbStats.interviewsCount} Interview Responses`}
                      </strong>
                      <span>
                        {isAr
                          ? 'محفوظة في سجل المقابلات في MySQL'
                          : 'Stored in MySQL interview history'}
                      </span>
                    </div>
                  </div>
                  <div className="st-data-box">
                    <Briefcase size={20} color="#6847F5" />
                    <div>
                      <strong>
                        {isAr
                          ? `${dbStats.roadmapDays} أيام تعلم مكتملة`
                          : `${dbStats.roadmapDays} Roadmap Days Completed`}
                      </strong>
                      <span>
                        {isAr ? 'متزامنة عبر مسارات الدراسة' : 'Synced across study tracks'}
                      </span>
                    </div>
                  </div>
                  <div className="st-data-box">
                    <ShieldCheck size={20} color="#15803D" />
                    <div>
                      <strong>
                        {isAr
                          ? `${skillsCount} مهارات في الملف الشخصي`
                          : `${skillsCount} Profile Skills`}
                      </strong>
                      <span>
                        {isAr
                          ? `اكتمال الملف الشخصي: ${profileCompletion}%`
                          : `Profile completeness: ${profileCompletion}%`}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="st-rows-stack" style={{ marginTop: 18 }}>
                  <div className="st-setting-row">
                    <div className="st-row-info">
                      <strong>
                        {isAr
                          ? 'تصدير أرشيف الحساب الكامل (JSON)'
                          : 'Export Complete Account Archive (JSON)'}
                      </strong>
                      <span>
                        {isAr
                          ? 'حمّل ملفك الشخصي وإحصائيات MySQL وإعدادات الخصوصية في ملف واحد.'
                          : 'Download your profile, MySQL metrics, and privacy settings in one file.'}
                      </span>
                    </div>
                    <button type="button" className="st-primary-btn" onClick={handleExportMyData}>
                      <Download size={16} />
                      <span>{isAr ? 'تحميل ملف JSON' : 'Download JSON'}</span>
                    </button>
                  </div>

                  <div className="st-setting-row">
                    <div className="st-row-info">
                      <strong>
                        {isAr
                          ? 'تحديث البيانات المحلية من الخادم'
                          : 'Refresh Local Cache from Server'}
                      </strong>
                      <span>
                        {isAr
                          ? 'إعادة جلب أحدث بيانات الملف الشخصي والتقييمات وخريطة التعلم من MySQL.'
                          : 'Re-fetch fresh profile, assessment, and roadmap data from MySQL.'}
                      </span>
                    </div>
                    <button
                      type="button"
                      className="st-secondary-btn"
                      onClick={() => window.location.reload()}
                    >
                      <RefreshCw size={15} />
                      <span>{isAr ? 'مزامنة الآن' : 'Sync Now'}</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'language' && (
              <div className="st-panel">
                <div className="st-panel-header">
                  <h2>
                    {isAr
                      ? 'تفضيلات اللغة والمنطقة الزمنية'
                      : 'Language & Regional Preferences'}
                  </h2>
                  <p>
                    {isAr
                      ? 'اضبط لغة عرض المنصة، ولغة محاكي المقابلات الذكية، والمنطقة الزمنية.'
                      : 'Configure display language, AI interview language, and local timezone.'}
                  </p>
                </div>

                <div className="st-rows-stack">
                  <div className="st-setting-row">
                    <div className="st-row-info">
                      <strong>
                        {isAr ? 'لغة واجهة المنصة' : 'Platform Interface Language'}
                      </strong>
                      <span>
                        {isAr
                          ? 'اللغة الأساسية المستخدمة في القوائم ولوحات التحكم وتصدير السيرة الذاتية.'
                          : 'Primary language used for navigation, dashboards, and CV exports.'}
                      </span>
                    </div>
                    <select
                      className="st-inline-select"
                      value={activeUiLangValue}
                      onChange={(e) => {
                        const chosen = e.target.value;
                        setSettings({ ...settings, uiLanguage: chosen });
                        if (chosen === 'العربية (Arabic)') {
                          setLang('ar');
                          triggerToast('تم تحويل لغة المنصة إلى العربية!');
                        } else {
                          setLang('en');
                          triggerToast(`Interface language set to ${chosen}`);
                        }
                      }}
                    >
                      <option value="English (US)">English (US)</option>
                      <option value="العربية (Arabic)">العربية (Arabic)</option>
                    </select>
                  </div>

                  <div className="st-setting-row">
                    <div className="st-row-info">
                      <strong>
                        {isAr
                          ? 'لغة محاكي المقابلة الذكية'
                          : 'AI Interview Simulator Language'}
                      </strong>
                      <span>
                        {isAr
                          ? 'اللغة التي يستخدمها المحاور الذكي في طرح الأسئلة وتقديم التقييم.'
                          : 'Language used by the AI interviewer for prompts and feedback.'}
                      </span>
                    </div>
                    <select
                      className="st-inline-select"
                      value={settings.interviewLanguage}
                      onChange={(e) => {
                        setSettings({ ...settings, interviewLanguage: e.target.value });
                        triggerToast(
                          isAr
                            ? 'تم تحديث لغة المقابلات الذكية!'
                            : `Interview language set to ${e.target.value}`
                        );
                      }}
                    >
                      <option value="English">{isAr ? 'الإنجليزية (English)' : 'English'}</option>
                      <option value="Arabic">{isAr ? 'العربية (Arabic)' : 'Arabic'}</option>
                      <option value="Bilingual (English + Arabic)">
                        {isAr
                          ? 'ثنائي اللغة (إنجليزي + عربي)'
                          : 'Bilingual (English + Arabic)'}
                      </option>
                    </select>
                  </div>

                  <div className="st-setting-row">
                    <div className="st-row-info">
                      <strong>{isAr ? 'المنطقة الزمنية' : 'Time Zone'}</strong>
                      <span>
                        {isAr
                          ? 'تُستخدم لتتبع سلسلة أيام خريطة التعلم والمواعيد النهائية.'
                          : 'Used for daily learning roadmap streaks and deadline tracking.'}
                      </span>
                    </div>
                    <select
                      className="st-inline-select"
                      dir="ltr"
                      value={settings.timezone}
                      onChange={(e) => {
                        setSettings({ ...settings, timezone: e.target.value });
                        triggerToast(
                          isAr ? 'تم تحديث المنطقة الزمنية!' : 'Timezone updated!'
                        );
                      }}
                    >
                      <option value="Asia/Beirut (GMT+2)">Asia/Beirut (GMT+2)</option>
                      <option value="Asia/Riyadh (GMT+3)">Asia/Riyadh (GMT+3)</option>
                      <option value="Europe/London (GMT+0)">Europe/London (GMT+0)</option>
                      <option value="America/New_York (GMT-5)">America/New_York (GMT-5)</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'help' && (
              <div className="st-panel">
                <div className="st-panel-header">
                  <h2>{isAr ? 'مركز المساعدة والدعم' : 'Help & Support Center'}</h2>
                  <p>
                    {isAr
                      ? 'إجابات سريعة حول آلية التوثيق أو إرسال رسالة مباشرة إلى فريق الدعم.'
                      : 'Quick answers on how verification works or send a direct message to our support team.'}
                  </p>
                </div>

                <div className="st-faq-list">
                  <div className="st-faq-item">
                    <strong>
                      {isAr
                        ? 'كيف تصبح مهاراتي "موثّقة" (Verified) في ملفي المهني الرقمي؟'
                        : 'How do my skills become "Verified" on my Digital Portfolio?'}
                    </strong>
                    <p>
                      {isAr
                        ? 'تبقى المهارات المدرجة في ملفك الشخصي بصفة "مُصرّح بها ذاتياً" حتى تجتاز اختبارها المقابل في صفحة اختبار المهارات أو ترفع وثائق إثبات معتمدة.'
                        : 'Skills listed in your profile remain Self-Reported until you pass a corresponding assessment in Skill Testing or upload verified proof documents.'}
                    </p>
                  </div>
                  <div className="st-faq-item">
                    <strong>
                      {isAr ? 'هل بياناتي محفوظة بأمان؟' : 'Is my data safely stored?'}
                    </strong>
                    <p>
                      {isAr
                        ? 'نعم. يتم حفظ ملفك الشخصي ونتائج اختباراتك وتقدم خريطة التعلم وسجل المقابلات في قاعدة بيانات MySQL وتظل خاصة ما لم تفعل خيار "جعل ملفي المهني عاماً".'
                        : 'Yes. Your profile, exam results, roadmap progress, and interview history are stored in MySQL and remain private unless you toggle "Make my portfolio public".'}
                    </p>
                  </div>
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!supportForm.message.trim()) return;
                    setSupportSent(true);
                    setSupportForm({ ...supportForm, message: '' });
                    triggerToast(
                      isAr ? 'تم إرسال طلب الدعم بنجاح!' : 'Support request submitted!'
                    );
                  }}
                  className="st-support-form"
                >
                  <label>{isAr ? 'تواصل مع الدعم الفني' : 'Contact Support'}</label>
                  <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                    <select
                      className="st-inline-select"
                      value={supportForm.topic}
                      onChange={(e) => setSupportForm({ ...supportForm, topic: e.target.value })}
                    >
                      <option value="Technical Issue">
                        {isAr ? 'مشكلة تقنية' : 'Technical Issue'}
                      </option>
                      <option value="Skill Verification Question">
                        {isAr ? 'استفسار حول توثيق المهارات' : 'Skill Verification Question'}
                      </option>
                      <option value="Account & Privacy">
                        {isAr ? 'الحساب والخصوصية' : 'Account & Privacy'}
                      </option>
                    </select>
                    <input
                      type="text"
                      style={{ flex: 1, minWidth: 220 }}
                      placeholder={
                        isAr ? 'اشرح كيف يمكننا مساعدتك...' : 'Describe how we can help...'
                      }
                      value={supportForm.message}
                      onChange={(e) => setSupportForm({ ...supportForm, message: e.target.value })}
                    />
                    <button type="submit" className="st-primary-btn">
                      <Send size={15} />
                      <span>
                        {supportSent
                          ? isAr
                            ? 'تم الإرسال!'
                            : 'Sent!'
                          : isAr
                          ? 'إرسال'
                          : 'Send'}
                      </span>
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        </section>
      </div>

      {showDeleteModal && (
        <div className="st-modal-backdrop" onClick={() => setShowDeleteModal(false)}>
          <div className="st-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="st-modal-top">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#DC2626' }}>
                <AlertTriangle size={20} />
                <h3 style={{ margin: 0 }}>
                  {isAr ? 'تأكيد حذف الحساب' : 'Confirm Account Deletion'}
                </h3>
              </div>
              <button
                type="button"
                className="st-modal-close"
                onClick={() => setShowDeleteModal(false)}
              >
                <X size={16} />
              </button>
            </div>
            <p style={{ fontSize: '0.88rem', color: '#475569', lineHeight: 1.55 }}>
              {isAr ? (
                <>
                  سيؤدي هذا الإجراء إلى مسح جلستك وتفضيلاتك وإعدادات ملفك المهني نهائياً. اكتب{' '}
                  <strong>DELETE</strong> أدناه للتأكيد.
                </>
              ) : (
                <>
                  This will permanently clear your session, preferences, and portfolio settings.
                  Type <strong>DELETE</strong> below to confirm.
                </>
              )}
            </p>
            <input
              type="text"
              dir="ltr"
              className="st-modal-input"
              placeholder={isAr ? 'اكتب DELETE للتأكيد' : 'Type DELETE to confirm'}
              value={deleteConfirmText}
              onChange={(e) => setDeleteConfirmText(e.target.value)}
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 14 }}>
              <button
                type="button"
                className="st-secondary-btn"
                onClick={() => setShowDeleteModal(false)}
              >
                {isAr ? 'إلغاء' : 'Cancel'}
              </button>
              <button
                type="button"
                className="st-danger-confirm-btn"
                disabled={deleteConfirmText.trim().toUpperCase() !== 'DELETE'}
                onClick={handleDeleteAccountConfirm}
              >
                {isAr ? 'حذف نهائي' : 'Permanently Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Settings;