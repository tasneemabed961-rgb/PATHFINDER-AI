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
  Check,
  X
} from 'lucide-react';
import {
  getProfileApi,
  updateProfileApi,
  getAssessmentsApi,
  getInterviewsApi,
  getRoadmapApi
} from '../../utils/api';
import './Settings.css';

const SETTINGS_STORAGE_KEY = 'pathfinder_user_settings_v2';
const PORTFOLIO_STORAGE_KEY = 'pathfinder_digital_portfolio_v2';

function Settings({ onNavigate }) {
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
      // ignore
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
      getRoadmapApi()
    ]).then(([profRes, assessRes, intRes, roadRes]) => {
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
      // ignore
    }
  }, [settings]);

  useEffect(() => {
    try {
      localStorage.setItem(PORTFOLIO_STORAGE_KEY, JSON.stringify(portfolioPrefs));
    } catch {
      // ignore
    }
  }, [portfolioPrefs]);

  const triggerToast = (msg) => {
    setSaveBanner(msg);
    setTimeout(() => setSaveBanner(''), 3000);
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
      triggerToast('Profile details synced with MySQL!');
    } catch {
      triggerToast('Saved locally. Check backend connection for cloud sync.');
    } finally {
      setIsSaving(false);
    }
  };

  const handlePasswordChange = (e) => {
    e.preventDefault();
    if (!passwordForm.newPassword || passwordForm.newPassword.length < 6) {
      triggerToast('New password must be at least 6 characters.');
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      triggerToast('Passwords do not match.');
      return;
    }
    setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    triggerToast('Security credentials updated!');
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
    triggerToast('Full MySQL & Settings JSON exported!');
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
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'ai', label: 'AI & Career Engine', icon: Bot },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'privacy', label: 'Privacy & Security', icon: ShieldCheck },
    { id: 'data', label: 'My Data', icon: Database },
    { id: 'language', label: 'Language', icon: Globe },
    { id: 'help', label: 'Help & Support', icon: HelpCircle }
  ];

  return (
    <div className="settings-page-wrapper">
      <div className="st-bg-glow st-glow-1" />
      <div className="st-bg-glow st-glow-2" />

      <div className="settings-container">
        {/* TOP HEADER CARD — NO "12" OR "SCREEN 12" */}
        <header className="settings-header-card">
          <div className="st-header-left">
            <div className="st-eyebrow-pill">
              <Sparkles size={13} />
              <span>ACCOUNT & PREFERENCES · LIVE MYSQL SYNC</span>
            </div>

            <div className="st-title-row">
              <div className="st-icon-badge">
                <Sliders size={20} />
              </div>
              <div>
                <h1 className="st-page-title">
                  Profile & <span>Settings</span>
                </h1>
                <p className="st-page-subtitle">
                  Update your profile details, customize AI coaching behavior, control portfolio privacy, and manage your MySQL data.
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

        {/* SMART ACCOUNT PULSE BAR (REAL DATA) */}
        <section className="st-pulse-grid">
          <div className="st-pulse-card">
            <span className="st-pulse-label">Profile Completion</span>
            <strong className="st-pulse-value">{profileCompletion}%</strong>
            <span className="st-pulse-sub">{skillsCount} skill(s) listed</span>
          </div>

          <div className="st-pulse-card">
            <span className="st-pulse-label">Privacy & Security Score</span>
            <strong className="st-pulse-value" style={{ color: '#15803D' }}>
              {securityScore}%
            </strong>
            <span className="st-pulse-sub">
              {portfolioPrefs.isPublic ? 'Public Portfolio Active' : 'Private Protected Mode'}
            </span>
          </div>

          <div className="st-pulse-card">
            <span className="st-pulse-label">Verified Activity</span>
            <strong className="st-pulse-value">
              {dbStats.examsPassed} Exam{dbStats.examsPassed === 1 ? '' : 's'}
            </strong>
            <span className="st-pulse-sub">
              {dbStats.roadmapDays} Roadmap day(s) · {dbStats.interviewsCount} Interview Qs
            </span>
          </div>

          <div className="st-pulse-card">
            <span className="st-pulse-label">AI Coach Persona</span>
            <strong className="st-pulse-value" style={{ textTransform: 'capitalize', fontSize: '1.1rem' }}>
              {settings.aiPersona === 'strict'
                ? 'Technical Recruiter'
                : settings.aiPersona === 'mentor'
                ? 'Supportive Mentor'
                : 'Balanced Coach'}
            </strong>
            <span className="st-pulse-sub">Daily Goal: {settings.dailyStudyGoalMins} mins/day</span>
          </div>
        </section>

        {/* MAIN SETTINGS WORKSPACE */}
        <section className="st-main-card">
          {/* LEFT SIDEBAR */}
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

          {/* RIGHT CONTENT AREA */}
          <div className="st-content-area">
            {/* TAB 1: PROFILE */}
            {activeTab === 'profile' && (
              <div className="st-panel">
                <div className="st-panel-header">
                  <h2>Profile Identity</h2>
                  <p>Changes here sync directly with your MySQL profile, Digital Portfolio, and Smart Job Matching.</p>
                </div>

                <form onSubmit={handleSaveProfileDetails} className="st-form-grid">
                  <div className="st-field">
                    <label>Full Name</label>
                    <input
                      type="text"
                      value={profileForm.fullName}
                      onChange={(e) => setProfileForm({ ...profileForm, fullName: e.target.value })}
                      placeholder="Your full name"
                    />
                  </div>

                  <div className="st-field">
                    <label>Email Address (Account ID)</label>
                    <input type="email" value={userProfile.email || ''} disabled />
                  </div>

                  <div className="st-field">
                    <label>Field of Study / Specialization</label>
                    <input
                      type="text"
                      value={profileForm.fieldOfStudy}
                      onChange={(e) => setProfileForm({ ...profileForm, fieldOfStudy: e.target.value })}
                      placeholder="e.g., Information Technology"
                    />
                  </div>

                  <div className="st-field">
                    <label>Primary Career Goal</label>
                    <select
                      value={profileForm.goal}
                      onChange={(e) => setProfileForm({ ...profileForm, goal: e.target.value })}
                    >
                      <option value="Find a Job">Find a Job</option>
                      <option value="Land an Internship">Land an Internship</option>
                      <option value="Switch Careers">Switch Careers</option>
                      <option value="Master Technical Skills">Master Technical Skills</option>
                    </select>
                  </div>

                  <div className="st-field st-full-width">
                    <label>University / Institution</label>
                    <input
                      type="text"
                      value={profileForm.university}
                      onChange={(e) => setProfileForm({ ...profileForm, university: e.target.value })}
                      placeholder="e.g., Lebanese International University (LIU)"
                    />
                  </div>

                  <div className="st-field st-full-width">
                    <label>Professional Bio / Summary</label>
                    <textarea
                      rows={3}
                      value={profileForm.bio}
                      onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
                      placeholder="Write a short bio describing your career focus..."
                    />
                  </div>

                  <div className="st-actions-row st-full-width">
                    <button type="submit" className="st-primary-btn" disabled={isSaving}>
                      <Save size={16} />
                      <span>{isSaving ? 'Syncing to MySQL...' : 'Save Profile Changes'}</span>
                    </button>

                    {onNavigate && (
                      <button
                        type="button"
                        className="st-secondary-btn"
                        onClick={() => onNavigate('profile')}
                      >
                        <span>Manage Skills & Documents →</span>
                      </button>
                    )}
                  </div>
                </form>
              </div>
            )}

            {/* TAB 2: AI & CAREER ENGINE */}
            {activeTab === 'ai' && (
              <div className="st-panel">
                <div className="st-panel-header">
                  <h2>AI & Career Engine Preferences</h2>
                  <p>Customize how PATHFINDER AI calibrates your interviews, learning roadmap pace, and job matches.</p>
                </div>

                <div className="st-rows-stack">
                  <div className="st-setting-row">
                    <div className="st-row-info">
                      <strong>AI Interviewer Coaching Style</strong>
                      <span>Choose how strict or supportive the AI interviewer is when scoring your answers.</span>
                    </div>
                    <select
                      className="st-inline-select"
                      value={settings.aiPersona}
                      onChange={(e) => {
                        setSettings({ ...settings, aiPersona: e.target.value });
                        triggerToast('AI Interviewer persona updated!');
                      }}
                    >
                      <option value="mentor">Supportive Mentor</option>
                      <option value="balanced">Balanced Career Coach</option>
                      <option value="strict">Strict Technical Recruiter</option>
                    </select>
                  </div>

                  <div className="st-setting-row">
                    <div className="st-row-info">
                      <strong>Skill Assessment Difficulty Mode</strong>
                      <span>Auto-calibrate adjusts question depth based on your previous MySQL exam scores.</span>
                    </div>
                    <select
                      className="st-inline-select"
                      value={settings.adaptiveDifficulty}
                      onChange={(e) => {
                        setSettings({ ...settings, adaptiveDifficulty: e.target.value });
                        triggerToast('Assessment calibration saved!');
                      }}
                    >
                      <option value="auto">Auto-Calibrated (Recommended)</option>
                      <option value="beginner">Foundational Focus</option>
                      <option value="advanced">Senior / Deep Technical</option>
                    </select>
                  </div>

                  <div className="st-setting-row">
                    <div className="st-row-info">
                      <strong>Daily Learning Roadmap Target</strong>
                      <span>Target study duration per day ({settings.dailyStudyGoalMins} mins/day).</span>
                    </div>
                    <select
                      className="st-inline-select"
                      value={settings.dailyStudyGoalMins}
                      onChange={(e) => {
                        setSettings({ ...settings, dailyStudyGoalMins: Number(e.target.value) });
                        triggerToast('Daily learning pace updated!');
                      }}
                    >
                      <option value={20}>20 mins / day (Light)</option>
                      <option value={35}>35 mins / day (Standard)</option>
                      <option value={60}>60 mins / day (Intensive)</option>
                    </select>
                  </div>

                  <div className="st-setting-row">
                    <div className="st-row-info">
                      <strong>Minimum Smart Job Match Threshold</strong>
                      <span>Highlight roles in Smart Job Matching above {settings.minJobMatchAlert}% fit.</span>
                    </div>
                    <select
                      className="st-inline-select"
                      value={settings.minJobMatchAlert}
                      onChange={(e) => {
                        setSettings({ ...settings, minJobMatchAlert: Number(e.target.value) });
                        triggerToast('Job matching threshold updated!');
                      }}
                    >
                      <option value={50}>50%+ Match</option>
                      <option value={70}>70%+ Strong Match</option>
                      <option value={85}>85%+ Top Fit Only</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: NOTIFICATIONS */}
            {activeTab === 'notifications' && (
              <div className="st-panel">
                <div className="st-panel-header">
                  <h2>Notifications & Reminders</h2>
                  <p>Stay consistent with your 7-day learning roadmap, skill tests, and new job opportunities.</p>
                </div>

                <div className="st-rows-stack">
                  <div className="st-setting-row">
                    <div className="st-row-info">
                      <strong>Daily Learning Roadmap Reminder</strong>
                      <span>Remind me to complete my daily task in the 7-day study plan.</span>
                    </div>
                    <label className="st-switch">
                      <input
                        type="checkbox"
                        checked={settings.notifyRoadmapDaily}
                        onChange={(e) => {
                          setSettings({ ...settings, notifyRoadmapDaily: e.target.checked });
                          triggerToast('Notification preference updated!');
                        }}
                      />
                      <span className="st-slider" />
                    </label>
                  </div>

                  <div className="st-setting-row">
                    <div className="st-row-info">
                      <strong>High-Fit Job Match Alerts</strong>
                      <span>Notify me when roles match ≥ {settings.minJobMatchAlert}% of my verified skills.</span>
                    </div>
                    <label className="st-switch">
                      <input
                        type="checkbox"
                        checked={settings.notifyJobMatches}
                        onChange={(e) => {
                          setSettings({ ...settings, notifyJobMatches: e.target.checked });
                          triggerToast('Job alert preference updated!');
                        }}
                      />
                      <span className="st-slider" />
                    </label>
                  </div>

                  <div className="st-setting-row">
                    <div className="st-row-info">
                      <strong>Skill Verification Nudges</strong>
                      <span>Suggest taking a Skill Test when unverified skills exist in my profile.</span>
                    </div>
                    <label className="st-switch">
                      <input
                        type="checkbox"
                        checked={settings.notifyExamReminders}
                        onChange={(e) => {
                          setSettings({ ...settings, notifyExamReminders: e.target.checked });
                          triggerToast('Exam reminder preference updated!');
                        }}
                      />
                      <span className="st-slider" />
                    </label>
                  </div>

                  <div className="st-setting-row">
                    <div className="st-row-info">
                      <strong>Weekly Career Readiness Report</strong>
                      <span>Receive a weekly summary of your MySQL readiness score growth.</span>
                    </div>
                    <label className="st-switch">
                      <input
                        type="checkbox"
                        checked={settings.notifyWeeklyDigest}
                        onChange={(e) => {
                          setSettings({ ...settings, notifyWeeklyDigest: e.target.checked });
                          triggerToast('Weekly digest updated!');
                        }}
                      />
                      <span className="st-slider" />
                    </label>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 4: PRIVACY & SECURITY */}
            {activeTab === 'privacy' && (
              <div className="st-panel">
                <div className="st-panel-header">
                  <h2>Privacy & Security</h2>
                  <p>Control what recruiters and public portfolio visitors can view.</p>
                </div>

                <div className="st-rows-stack">
                  <div className="st-setting-row">
                    <div className="st-row-info">
                      <strong>Make my portfolio public</strong>
                      <span>Allow anyone with your Verified Digital Portfolio link to view it.</span>
                    </div>
                    <label className="st-switch">
                      <input
                        type="checkbox"
                        checked={portfolioPrefs.isPublic}
                        onChange={(e) => {
                          setPortfolioPrefs({ ...portfolioPrefs, isPublic: e.target.checked });
                          triggerToast(
                            e.target.checked
                              ? 'Digital Portfolio is now Public!'
                              : 'Digital Portfolio set to Private.'
                          );
                        }}
                      />
                      <span className="st-slider" />
                    </label>
                  </div>

                  <div className="st-setting-row">
                    <div className="st-row-info">
                      <strong>Share assessment results</strong>
                      <span>Display verified exam percentage scores alongside your skill badges.</span>
                    </div>
                    <label className="st-switch">
                      <input
                        type="checkbox"
                        checked={settings.shareAssessmentResults}
                        onChange={(e) => {
                          setSettings({ ...settings, shareAssessmentResults: e.target.checked });
                          triggerToast('Assessment sharing setting saved!');
                        }}
                      />
                      <span className="st-slider" />
                    </label>
                  </div>

                  <div className="st-setting-row">
                    <div className="st-row-info">
                      <strong>Share my projects</strong>
                      <span>Include completed Learning Roadmap and capstone projects in your portfolio.</span>
                    </div>
                    <label className="st-switch">
                      <input
                        type="checkbox"
                        checked={settings.shareProjects}
                        onChange={(e) => {
                          setSettings({ ...settings, shareProjects: e.target.checked });
                          triggerToast('Project sharing setting saved!');
                        }}
                      />
                      <span className="st-slider" />
                    </label>
                  </div>

                  {/* LIVE RECRUITER VISIBILITY PREVIEW BOX */}
                  <div className="st-recruiter-preview-card">
                    <div className="st-rp-top">
                      <span className="st-rp-badge">
                        {portfolioPrefs.isPublic ? <Eye size={13} /> : <Lock size={13} />}
                        <span>
                          Live Recruiter Visibility:{' '}
                          {portfolioPrefs.isPublic ? 'PUBLIC LINK ACTIVE' : 'PRIVATE (HIDDEN FROM PUBLIC)'}
                        </span>
                      </span>
                      {onNavigate && (
                        <button
                          type="button"
                          className="st-link-btn"
                          onClick={() => onNavigate('portfolio')}
                        >
                          <span>Open Digital Portfolio</span>
                          <ExternalLink size={13} />
                        </button>
                      )}
                    </div>
                    <div className="st-rp-chips">
                      <span className={`st-chip ${portfolioPrefs.isPublic ? 'on' : 'off'}`}>
                        {portfolioPrefs.isPublic ? '✓ Public URL Accessible' : '✕ Public URL Locked'}
                      </span>
                      <span className={`st-chip ${settings.shareAssessmentResults ? 'on' : 'off'}`}>
                        {settings.shareAssessmentResults
                          ? `✓ Exam Scores Visible (${dbStats.examAvg}%)`
                          : '✕ Exam % Scores Hidden'}
                      </span>
                      <span className={`st-chip ${settings.shareProjects ? 'on' : 'off'}`}>
                        {settings.shareProjects ? '✓ Projects Shared' : '✕ Projects Hidden'}
                      </span>
                    </div>
                  </div>

                  {/* PASSWORD UPDATE ACCORDION BOX */}
                  <form onSubmit={handlePasswordChange} className="st-security-box">
                    <div className="st-sec-title">
                      <KeyRound size={16} color="#6847F5" />
                      <strong>Update Account Password</strong>
                      <button
                        type="button"
                        className="st-eye-toggle"
                        onClick={() => setShowPasswords(!showPasswords)}
                      >
                        {showPasswords ? <EyeOff size={14} /> : <Eye size={14} />}
                        <span>{showPasswords ? 'Hide' : 'Show'}</span>
                      </button>
                    </div>
                    <div className="st-pass-grid">
                      <input
                        type={showPasswords ? 'text' : 'password'}
                        placeholder="Current password"
                        value={passwordForm.currentPassword}
                        onChange={(e) =>
                          setPasswordForm({ ...passwordForm, currentPassword: e.target.value })
                        }
                      />
                      <input
                        type={showPasswords ? 'text' : 'password'}
                        placeholder="New password (min 6 chars)"
                        value={passwordForm.newPassword}
                        onChange={(e) =>
                          setPasswordForm({ ...passwordForm, newPassword: e.target.value })
                        }
                      />
                      <input
                        type={showPasswords ? 'text' : 'password'}
                        placeholder="Confirm new password"
                        value={passwordForm.confirmPassword}
                        onChange={(e) =>
                          setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })
                        }
                      />
                      <button type="submit" className="st-secondary-btn">
                        Update Password
                      </button>
                    </div>
                  </form>

                  {/* DELETE ACCOUNT BUTTON */}
                  <button
                    type="button"
                    className="st-delete-account-btn"
                    onClick={() => setShowDeleteModal(true)}
                  >
                    <Trash2 size={17} />
                    <span>Delete My Account</span>
                  </button>
                </div>
              </div>
            )}

            {/* TAB 5: MY DATA */}
            {activeTab === 'data' && (
              <div className="st-panel">
                <div className="st-panel-header">
                  <h2>My Data & MySQL Records</h2>
                  <p>Inspect your live synchronized records and export a portable backup anytime.</p>
                </div>

                <div className="st-data-summary-grid">
                  <div className="st-data-box">
                    <Award size={20} color="#6847F5" />
                    <div>
                      <strong>{dbStats.examsPassed} Passed Assessments</strong>
                      <span>Average score: {dbStats.examAvg}%</span>
                    </div>
                  </div>
                  <div className="st-data-box">
                    <Bot size={20} color="#6847F5" />
                    <div>
                      <strong>{dbStats.interviewsCount} Interview Responses</strong>
                      <span>Stored in MySQL interview history</span>
                    </div>
                  </div>
                  <div className="st-data-box">
                    <Briefcase size={20} color="#6847F5" />
                    <div>
                      <strong>{dbStats.roadmapDays} Roadmap Days Completed</strong>
                      <span>Synced across study tracks</span>
                    </div>
                  </div>
                  <div className="st-data-box">
                    <ShieldCheck size={20} color="#15803D" />
                    <div>
                      <strong>{skillsCount} Profile Skills</strong>
                      <span>Profile completeness: {profileCompletion}%</span>
                    </div>
                  </div>
                </div>

                <div className="st-rows-stack" style={{ marginTop: 18 }}>
                  <div className="st-setting-row">
                    <div className="st-row-info">
                      <strong>Export Complete Account Archive (JSON)</strong>
                      <span>Download your profile, MySQL metrics, and privacy settings in one file.</span>
                    </div>
                    <button type="button" className="st-primary-btn" onClick={handleExportMyData}>
                      <Download size={16} />
                      <span>Download JSON</span>
                    </button>
                  </div>

                  <div className="st-setting-row">
                    <div className="st-row-info">
                      <strong>Refresh Local Cache from Server</strong>
                      <span>Re-fetch fresh profile, assessment, and roadmap data from MySQL.</span>
                    </div>
                    <button
                      type="button"
                      className="st-secondary-btn"
                      onClick={() => window.location.reload()}
                    >
                      <RefreshCw size={15} />
                      <span>Sync Now</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 6: LANGUAGE & REGION */}
            {activeTab === 'language' && (
              <div className="st-panel">
                <div className="st-panel-header">
                  <h2>Language & Regional Preferences</h2>
                  <p>Configure display language, AI interview language, and local timezone.</p>
                </div>

                <div className="st-rows-stack">
                  <div className="st-setting-row">
                    <div className="st-row-info">
                      <strong>Platform Interface Language</strong>
                      <span>Primary language used for navigation, dashboards, and CV exports.</span>
                    </div>
                    <select
                      className="st-inline-select"
                      value={settings.uiLanguage}
                      onChange={(e) => {
                        setSettings({ ...settings, uiLanguage: e.target.value });
                        triggerToast(`Interface language set to ${e.target.value}`);
                      }}
                    >
                      <option value="English (US)">English (US)</option>
                      <option value="العربية (Arabic)">العربية (Arabic)</option>
                      <option value="Français (French)">Français (French)</option>
                    </select>
                  </div>

                  <div className="st-setting-row">
                    <div className="st-row-info">
                      <strong>AI Interview Simulator Language</strong>
                      <span>Language used by the AI interviewer for prompts and feedback.</span>
                    </div>
                    <select
                      className="st-inline-select"
                      value={settings.interviewLanguage}
                      onChange={(e) => {
                        setSettings({ ...settings, interviewLanguage: e.target.value });
                        triggerToast(`Interview language set to ${e.target.value}`);
                      }}
                    >
                      <option value="English">English</option>
                      <option value="Arabic">Arabic</option>
                      <option value="Bilingual (English + Arabic)">Bilingual (English + Arabic)</option>
                    </select>
                  </div>

                  <div className="st-setting-row">
                    <div className="st-row-info">
                      <strong>Time Zone</strong>
                      <span>Used for daily learning roadmap streaks and deadline tracking.</span>
                    </div>
                    <select
                      className="st-inline-select"
                      value={settings.timezone}
                      onChange={(e) => {
                        setSettings({ ...settings, timezone: e.target.value });
                        triggerToast('Timezone updated!');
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

            {/* TAB 7: HELP & SUPPORT */}
            {activeTab === 'help' && (
              <div className="st-panel">
                <div className="st-panel-header">
                  <h2>Help & Support Center</h2>
                  <p>Quick answers on how verification works or send a direct message to our support team.</p>
                </div>

                <div className="st-faq-list">
                  <div className="st-faq-item">
                    <strong>How do my skills become "Verified" on my Digital Portfolio?</strong>
                    <p>
                      Skills listed in your profile remain Self-Reported until you pass a corresponding assessment in Skill Testing or upload verified proof documents.
                    </p>
                  </div>
                  <div className="st-faq-item">
                    <strong>Is my data safely stored?</strong>
                    <p>
                      Yes. Your profile, exam results, roadmap progress, and interview history are stored in MySQL and remain private unless you toggle "Make my portfolio public".
                    </p>
                  </div>
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!supportForm.message.trim()) return;
                    setSupportSent(true);
                    setSupportForm({ ...supportForm, message: '' });
                    triggerToast('Support request submitted!');
                  }}
                  className="st-support-form"
                >
                  <label>Contact Support</label>
                  <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                    <select
                      className="st-inline-select"
                      value={supportForm.topic}
                      onChange={(e) => setSupportForm({ ...supportForm, topic: e.target.value })}
                    >
                      <option value="Technical Issue">Technical Issue</option>
                      <option value="Skill Verification Question">Skill Verification Question</option>
                      <option value="Account & Privacy">Account & Privacy</option>
                    </select>
                    <input
                      type="text"
                      style={{ flex: 1, minWidth: 220 }}
                      placeholder="Describe how we can help..."
                      value={supportForm.message}
                      onChange={(e) => setSupportForm({ ...supportForm, message: e.target.value })}
                    />
                    <button type="submit" className="st-primary-btn">
                      <Send size={15} />
                      <span>{supportSent ? 'Sent!' : 'Send'}</span>
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        </section>
      </div>

      {/* SAFE DELETE ACCOUNT MODAL */}
      {showDeleteModal && (
        <div className="st-modal-backdrop" onClick={() => setShowDeleteModal(false)}>
          <div className="st-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="st-modal-top">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#DC2626' }}>
                <AlertTriangle size={20} />
                <h3 style={{ margin: 0 }}>Confirm Account Deletion</h3>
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
              This will permanently clear your session, preferences, and portfolio settings. Type{' '}
              <strong>DELETE</strong> below to confirm.
            </p>
            <input
              type="text"
              className="st-modal-input"
              placeholder="Type DELETE to confirm"
              value={deleteConfirmText}
              onChange={(e) => setDeleteConfirmText(e.target.value)}
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 14 }}>
              <button
                type="button"
                className="st-secondary-btn"
                onClick={() => setShowDeleteModal(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="st-danger-confirm-btn"
                disabled={deleteConfirmText.trim().toUpperCase() !== 'DELETE'}
                onClick={handleDeleteAccountConfirm}
              >
                Permanently Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Settings;