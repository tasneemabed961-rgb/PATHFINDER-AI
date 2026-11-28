import React, { useState, useMemo, useEffect } from 'react';
import {
  User,
  Bell,
  ShieldCheck,
  Database,
  Globe,
  HelpCircle,
  Trash2,
  Sparkles,
  Check,
  Download,
  ExternalLink,
  AlertTriangle,
  ArrowRight,
  Lock
} from 'lucide-react';
import './Settings.css';

const SETTINGS_STORAGE_KEY = 'pathfinder_settings_v1';
const PORTFOLIO_STORAGE_KEY = 'pathfinder_digital_portfolio_v1';

function Settings({ onNavigate }) {
  const savedUser = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem('pathfinder_user')) || {};
    } catch {
      return {};
    }
  }, []);

  const [activeTab, setActiveTab] = useState('privacy');
  const [saveToast, setSaveToast] = useState('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const [accountForm, setAccountForm] = useState({
    fullName: savedUser.fullName || 'Sara Ahmed',
    email: savedUser.email || 'sara.ahmed@university.edu',
    fieldOfStudy: savedUser.fieldOfStudy || 'Computer Science',
    goal: savedUser.goal || 'Software Engineering & AI'
  });

  const [settingsState, setSettingsState] = useState(() => {
    let portfolioPublic = false;
    try {
      const pf = JSON.parse(localStorage.getItem(PORTFOLIO_STORAGE_KEY));
      if (pf && typeof pf.isPublic === 'boolean') portfolioPublic = pf.isPublic;
    } catch {
      portfolioPublic = false;
    }

    try {
      const raw = JSON.parse(localStorage.getItem(SETTINGS_STORAGE_KEY));
      if (raw && typeof raw === 'object') {
        return {
          privacy: {
            makePortfolioPublic: portfolioPublic,
            shareAssessmentResults: Boolean(raw.privacy?.shareAssessmentResults),
            shareMyProjects:
              raw.privacy?.shareMyProjects !== undefined
                ? Boolean(raw.privacy.shareMyProjects)
                : true
          },
          notifications: {
            dailyRoadmapReminder:
              raw.notifications?.dailyRoadmapReminder !== undefined
                ? Boolean(raw.notifications.dailyRoadmapReminder)
                : true,
            newJobMatchesAlert:
              raw.notifications?.newJobMatchesAlert !== undefined
                ? Boolean(raw.notifications.newJobMatchesAlert)
                : true,
            interviewFeedbackSummary:
              raw.notifications?.interviewFeedbackSummary !== undefined
                ? Boolean(raw.notifications.interviewFeedbackSummary)
                : true,
            weeklyProgressDigest: Boolean(raw.notifications?.weeklyProgressDigest)
          },
          language: raw.language || 'English (US)'
        };
      }
    } catch {
      return {
        privacy: {
          makePortfolioPublic: portfolioPublic,
          shareAssessmentResults: false,
          shareMyProjects: true
        },
        notifications: {
          dailyRoadmapReminder: true,
          newJobMatchesAlert: true,
          interviewFeedbackSummary: true,
          weeklyProgressDigest: false
        },
        language: 'English (US)'
      };
    }

    return {
      privacy: {
        makePortfolioPublic: portfolioPublic,
        shareAssessmentResults: false,
        shareMyProjects: true
      },
      notifications: {
        dailyRoadmapReminder: true,
        newJobMatchesAlert: true,
        interviewFeedbackSummary: true,
        weeklyProgressDigest: false
      },
      language: 'English (US)'
    };
  });

  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settingsState));
      const existingPf =
        JSON.parse(localStorage.getItem(PORTFOLIO_STORAGE_KEY)) || {};
      localStorage.setItem(
        PORTFOLIO_STORAGE_KEY,
        JSON.stringify({
          ...existingPf,
          isPublic: settingsState.privacy.makePortfolioPublic
        })
      );
    } catch (error) {
      console.error('Could not sync settings:', error);
    }
  }, [settingsState]);

  const triggerToast = (msg) => {
    setSaveToast(msg);
    setTimeout(() => setSaveToast(''), 2400);
  };

  const handleTogglePrivacy = (key) => {
    setSettingsState((prev) => ({
      ...prev,
      privacy: {
        ...prev.privacy,
        [key]: !prev.privacy[key]
      }
    }));
    triggerToast('Privacy preferences updated');
  };

  const handleToggleNotification = (key) => {
    setSettingsState((prev) => ({
      ...prev,
      notifications: {
        ...prev.notifications,
        [key]: !prev.notifications[key]
      }
    }));
    triggerToast('Notification preferences saved');
  };

  const handleLanguageChange = (lang) => {
    setSettingsState((prev) => ({
      ...prev,
      language: lang
    }));
    triggerToast(`Language set to ${lang}`);
  };

  const handleSaveAccountDetails = (e) => {
    e.preventDefault();
    try {
      const mergedUser = {
        ...savedUser,
        fullName: accountForm.fullName.trim() || savedUser.fullName,
        email: accountForm.email.trim() || savedUser.email,
        fieldOfStudy: accountForm.fieldOfStudy.trim() || savedUser.fieldOfStudy,
        goal: accountForm.goal.trim() || savedUser.goal
      };
      localStorage.setItem('pathfinder_user', JSON.stringify(mergedUser));
      triggerToast('Profile details saved successfully');
    } catch (error) {
      console.error('Failed to save profile:', error);
    }
  };

  const handleExportUserData = () => {
    const exportPayload = {
      exportedAt: new Date().toISOString(),
      user: savedUser,
      settings: settingsState
    };
    const blob = new Blob([JSON.stringify(exportPayload, null, 2)], {
      type: 'application/json'
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'pathfinder-ai-my-data.json';
    link.click();
    URL.revokeObjectURL(url);
    triggerToast('Personal data exported (JSON)');
  };

  const handleDeleteAccount = () => {
    try {
      localStorage.removeItem('pathfinder_user');
      localStorage.removeItem('pathfinder_learning_roadmap_v1');
      localStorage.removeItem('pathfinder_interview_sessions_v3');
      localStorage.removeItem('pathfinder_job_tracker_v1');
      localStorage.removeItem(PORTFOLIO_STORAGE_KEY);
      localStorage.removeItem(SETTINGS_STORAGE_KEY);
    } catch (error) {
      console.error('Error clearing account data:', error);
    }
    setShowDeleteConfirm(false);
    if (onNavigate) {
      onNavigate('welcome');
    }
  };

  const menuTabs = [
    { id: 'profile', label: 'Profile', icon: User },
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
        <header className="settings-header-card">
          <div className="st-header-left">
            <div className="st-eyebrow-pill">
              <Sparkles size={13} />
              <span>ACCOUNT & PREFERENCES · SCREEN 12</span>
            </div>

            <div className="st-title-row">
              <div className="st-step-badge">12</div>
              <div>
                <h1 className="st-page-title">
                  Profile & <span>Settings</span>
                </h1>
                <p className="st-page-subtitle">
                  Update your profile details, control data sharing, and configure notification and security settings.
                </p>
              </div>
            </div>
          </div>

          {saveToast && (
            <div className="st-save-toast">
              <Check size={15} />
              <span>{saveToast}</span>
            </div>
          )}
        </header>

        <section className="st-main-card">
          <div className="st-split-layout">
            <aside className="st-sidebar-menu">
              {menuTabs.map((tab) => {
                const IconComp = tab.icon;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    className={`st-menu-btn ${activeTab === tab.id ? 'active' : ''}`}
                    onClick={() => setActiveTab(tab.id)}
                  >
                    <IconComp size={19} />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </aside>

            <div className="st-content-panel">
              {activeTab === 'privacy' && (
                <div className="st-section-block">
                  <div className="st-panel-head">
                    <h2>Privacy & Security</h2>
                    <p>Control what recruiters and public portfolio visitors can view.</p>
                  </div>

                  <div className="st-toggles-list">
                    <div className="st-toggle-row">
                      <div>
                        <strong>Make my portfolio public</strong>
                        <small>Allow anyone with your Verified Digital Portfolio link to view it.</small>
                      </div>
                      <button
                        type="button"
                        className={`st-switch ${settingsState.privacy.makePortfolioPublic ? 'on' : ''}`}
                        onClick={() => handleTogglePrivacy('makePortfolioPublic')}
                        aria-label="Make my portfolio public"
                      >
                        <span />
                      </button>
                    </div>

                    <div className="st-toggle-row">
                      <div>
                        <strong>Share assessment results</strong>
                        <small>Display verified exam percentage scores alongside your skill badges.</small>
                      </div>
                      <button
                        type="button"
                        className={`st-switch ${settingsState.privacy.shareAssessmentResults ? 'on' : ''}`}
                        onClick={() => handleTogglePrivacy('shareAssessmentResults')}
                        aria-label="Share assessment results"
                      >
                        <span />
                      </button>
                    </div>

                    <div className="st-toggle-row">
                      <div>
                        <strong>Share my projects</strong>
                        <small>Include completed Learning Roadmap and capstone projects in your portfolio.</small>
                      </div>
                      <button
                        type="button"
                        className={`st-switch ${settingsState.privacy.shareMyProjects ? 'on' : ''}`}
                        onClick={() => handleTogglePrivacy('shareMyProjects')}
                        aria-label="Share my projects"
                      >
                        <span />
                      </button>
                    </div>
                  </div>

                  <button
                    type="button"
                    className="st-delete-account-btn"
                    onClick={() => setShowDeleteConfirm(true)}
                  >
                    <Trash2 size={18} />
                    <span>Delete My Account</span>
                  </button>
                </div>
              )}

              {activeTab === 'profile' && (
                <div className="st-section-block">
                  <div className="st-panel-head">
                    <h2>Profile Quick Settings</h2>
                    <p>Keep your core identity and academic focus up to date across all recommendations.</p>
                  </div>

                  <form className="st-profile-form" onSubmit={handleSaveAccountDetails}>
                    <div className="st-form-grid">
                      <div className="st-field">
                        <label>Full Name</label>
                        <input
                          type="text"
                          value={accountForm.fullName}
                          onChange={(e) =>
                            setAccountForm({ ...accountForm, fullName: e.target.value })
                          }
                        />
                      </div>

                      <div className="st-field">
                        <label>Email Address</label>
                        <input
                          type="email"
                          value={accountForm.email}
                          onChange={(e) =>
                            setAccountForm({ ...accountForm, email: e.target.value })
                          }
                        />
                      </div>

                      <div className="st-field">
                        <label>Field of Study</label>
                        <input
                          type="text"
                          value={accountForm.fieldOfStudy}
                          onChange={(e) =>
                            setAccountForm({ ...accountForm, fieldOfStudy: e.target.value })
                          }
                        />
                      </div>

                      <div className="st-field">
                        <label>Career Target</label>
                        <input
                          type="text"
                          value={accountForm.goal}
                          onChange={(e) =>
                            setAccountForm({ ...accountForm, goal: e.target.value })
                          }
                        />
                      </div>
                    </div>

                    <div className="st-form-actions">
                      <button type="submit" className="st-primary-btn">
                        Save Changes
                      </button>

                      {onNavigate && (
                        <button
                          type="button"
                          className="st-outline-btn"
                          onClick={() => onNavigate('profile')}
                        >
                          <span>Edit Full Skills & Documents</span>
                          <ArrowRight size={15} />
                        </button>
                      )}
                    </div>
                  </form>
                </div>
              )}

              {activeTab === 'notifications' && (
                <div className="st-section-block">
                  <div className="st-panel-head">
                    <h2>Notification Preferences</h2>
                    <p>Choose which learning, assessment, and career alerts you receive.</p>
                  </div>

                  <div className="st-toggles-list">
                    {[
                      {
                        key: 'dailyRoadmapReminder',
                        title: 'Daily 7-Day Learning Plan Reminder',
                        desc: 'Get notified to complete your daily task and recommended course.'
                      },
                      {
                        key: 'newJobMatchesAlert',
                        title: 'High-Fit Job & Internship Matches',
                        desc: 'Alert me when new roles match 75% or more of my verified skills.'
                      },
                      {
                        key: 'interviewFeedbackSummary',
                        title: 'AI Interview Evaluation Reports',
                        desc: 'Receive clarity and concept coverage breakdowns after each mock session.'
                      },
                      {
                        key: 'weeklyProgressDigest',
                        title: 'Weekly Skill Tree Progress Digest',
                        desc: 'Summary of unlocked skill nodes and readiness score improvements.'
                      }
                    ].map((item) => (
                      <div key={item.key} className="st-toggle-row">
                        <div>
                          <strong>{item.title}</strong>
                          <small>{item.desc}</small>
                        </div>
                        <button
                          type="button"
                          className={`st-switch ${settingsState.notifications[item.key] ? 'on' : ''}`}
                          onClick={() => handleToggleNotification(item.key)}
                        >
                          <span />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'data' && (
                <div className="st-section-block">
                  <div className="st-panel-head">
                    <h2>My Data & Records</h2>
                    <p>Download a portable copy of your profile, exam history, and portfolio records.</p>
                  </div>

                  <div className="st-data-card">
                    <div className="st-data-info">
                      <Lock size={20} />
                      <div>
                        <strong>Export Personal Career Archive (JSON)</strong>
                        <p>
                          Includes your skills, educational credentials, assessment scores, and privacy preferences.
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      className="st-primary-btn"
                      onClick={handleExportUserData}
                    >
                      <Download size={15} />
                      <span>Download My Data</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    className="st-delete-account-btn"
                    onClick={() => setShowDeleteConfirm(true)}
                  >
                    <Trash2 size={18} />
                    <span>Delete My Account & Clear All Data</span>
                  </button>
                </div>
              )}

              {activeTab === 'language' && (
                <div className="st-section-block">
                  <div className="st-panel-head">
                    <h2>Language & Region</h2>
                    <p>Select your preferred interface language for PATHFINDER AI.</p>
                  </div>

                  <div className="st-lang-grid">
                    {[
                      { name: 'English (US)', sub: 'Default platform & technical terminology' },
                      { name: 'العربية (Arabic)', sub: 'واجهة باللغة العربية مع مصطلحات تقنية' },
                      { name: 'Français (French)', sub: 'Interface académique et professionnelle' }
                    ].map((lang) => (
                      <button
                        key={lang.name}
                        type="button"
                        className={`st-lang-card ${
                          settingsState.language === lang.name ? 'active' : ''
                        }`}
                        onClick={() => handleLanguageChange(lang.name)}
                      >
                        <div>
                          <strong>{lang.name}</strong>
                          <small>{lang.sub}</small>
                        </div>
                        {settingsState.language === lang.name && <Check size={18} />}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'help' && (
                <div className="st-section-block">
                  <div className="st-panel-head">
                    <h2>Help & Support</h2>
                    <p>Quick answers on how PATHFINDER AI verifies skills and matches opportunities.</p>
                  </div>

                  <div className="st-faq-list">
                    <div className="st-faq-item">
                      <strong>How are my Career & Job Match % scores calculated?</strong>
                      <p>
                        Matches combine your declared Profile skills, proficiency levels, Skill Testing exam results, and AI Interview Simulator metrics.
                      </p>
                    </div>

                    <div className="st-faq-item">
                      <strong>How do I make my Digital Portfolio visible to recruiters?</strong>
                      <p>
                        Enable "Make my portfolio public" under Privacy & Security, then copy your shareable link from Screen 11 (Digital Portfolio).
                      </p>
                    </div>

                    {onNavigate && (
                      <button
                        type="button"
                        className="st-outline-btn"
                        onClick={() => onNavigate('portfolio')}
                      >
                        <span>Open Verified Digital Portfolio</span>
                        <ExternalLink size={14} />
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>
      </div>

      {showDeleteConfirm && (
        <div
          className="st-modal-backdrop"
          onClick={() => setShowDeleteConfirm(false)}
        >
          <div className="st-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="st-warn-icon">
              <AlertTriangle size={26} />
            </div>
            <h3>Delete Your Account?</h3>
            <p>
              This will permanently erase your local profile, test scores, learning roadmap progress, and portfolio settings.
            </p>

            <div className="st-modal-actions">
              <button
                type="button"
                className="st-outline-btn"
                onClick={() => setShowDeleteConfirm(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="st-confirm-delete-btn"
                onClick={handleDeleteAccount}
              >
                Yes, Delete Account
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Settings;