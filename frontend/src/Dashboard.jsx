import React, { useState } from 'react';
import {
  Home,
  ClipboardCheck,
  BookOpen,
  Compass,
  User,
  Target,
  Flame,
  Sparkles,
  Laptop,
  ArrowRight,
  Award,
  Clock,
  CheckCircle2,
  TrendingUp
} from 'lucide-react';
import logoImg from './assets/logo.jpg';
import './Dashboard.css';

const WEEKLY_ACTIVITY = [
  { day: 'Mon', minutes: 20, height: 28, tasks: 1 },
  { day: 'Tue', minutes: 35, height: 48, tasks: 2 },
  { day: 'Wed', minutes: 45, height: 62, tasks: 2 },
  { day: 'Thu', minutes: 55, height: 76, tasks: 3 },
  { day: 'Fri', minutes: 65, height: 88, tasks: 3 },
  { day: 'Sat', minutes: 42, height: 58, tasks: 2 },
  { day: 'Sun', minutes: 75, height: 100, tasks: 4 }
];

function Dashboard({ onNavigate }) {
  // 1. قراءة بيانات المستخدم المحفوظة من localStorage
  const savedUser = JSON.parse(localStorage.getItem('pathfinder_user')) || {};

  const userName = savedUser.fullName || 'Sara';
  const userAvatar = savedUser.profilePicture || '';
  const userField = savedUser.fieldOfStudy || 'Information Technology';
  const userGoal = savedUser.goal || savedUser.careerGoal || 'Improve My Skills';
  const userInterests = savedUser.interests || ['Networking'];
  const userSkills = savedUser.skills || [];

  // حساب نسبة التقدم في المهارات والتقييمات
  const skillProgress = savedUser.assessmentProgress || 72;
  const learningStreak = savedUser.learningStreak || 4;
  const achievementsCount = savedUser.achievementsCount || 3;

  // تخصيص عنوان المهمة التالية بناءً على اهتمامات المستخدم
  const primaryTopic =
    userInterests.length > 0 ? userInterests[0].toLowerCase() : 'network';

  const [activeTab, setActiveTab] = useState('home');
  const [hoveredDay, setHoveredDay] = useState(null);

  // التنقل عبر شريط Navigation العلوي
  const handleNavClick = (tabId, targetScreen) => {
    setActiveTab(tabId);
    if (onNavigate) {
      onNavigate(targetScreen);
    }
  };

  // زر Continue ينقل المستخدم إلى المهمة التالية (التقييمات)
  const handleContinueJourney = () => {
    if (onNavigate) {
      onNavigate('assessments');
    }
  };

  const navItems = [
    { id: 'home', label: 'Home', screen: 'dashboard', icon: Home },
    { id: 'assessments', label: 'Assessments', screen: 'assessments', icon: ClipboardCheck },
    { id: 'learning', label: 'Learning', screen: 'learning', icon: BookOpen },
    { id: 'careers', label: 'Careers', screen: 'careers', icon: Compass },
    { id: 'profile', label: 'Profile', screen: 'profile', icon: User }
  ];

  return (
    <div className="dashboard-page-wrapper">
      <div className="dashboard-main-container">
        {/* 1. Top Navigation Bar */}
        <header className="dashboard-navbar">
          <div
            className="dashboard-brand"
            onClick={() => handleNavClick('home', 'dashboard')}
          >
            <img src={logoImg} alt="PATHFINDER AI" className="dashboard-logo" />
            <div>
              <span className="dashboard-brand-title">PATHFINDER AI</span>
              <span className="dashboard-brand-sub">Your Skills. Your Future.</span>
            </div>
          </div>

          <nav className="dashboard-top-nav">
            {navItems.map((item) => {
              const IconComponent = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`dashboard-nav-link ${
                    activeTab === item.id ? 'active' : ''
                  }`}
                  onClick={() => handleNavClick(item.id, item.screen)}
                >
                  <IconComponent size={16} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            className="dashboard-user-pill"
            onClick={() => handleNavClick('profile', 'profile')}
            title="Edit Personal Profile"
          >
            {userAvatar ? (
              <img src={userAvatar} alt={userName} className="pill-avatar-img" />
            ) : (
              <div className="pill-avatar-fallback">
                {userName.charAt(0).toUpperCase()}
              </div>
            )}
            <span className="pill-user-name">{userName}</span>
          </button>
        </header>

        {/* 2. Welcome Header Section */}
        <section className="dashboard-welcome-banner">
          <div className="welcome-user-info">
            {userAvatar ? (
              <img src={userAvatar} alt={userName} className="welcome-avatar-img" />
            ) : (
              <div className="welcome-avatar-placeholder">
                <User size={34} color="#475569" />
              </div>
            )}
            <div>
              <h1 className="welcome-greeting">Good Morning, {userName}!</h1>
              <p className="welcome-subtext">
                Your career progress at a glance • <strong>{userField}</strong> ({userGoal})
              </p>
            </div>
          </div>

          <div className="welcome-badges-row">
            <span className="info-chip">
              <Award size={15} />
              <span>{achievementsCount} Achievements</span>
            </span>
            <span className="info-chip purple">
              <TrendingUp size={15} />
              <span>{userSkills.length || 3} Tracked Skills</span>
            </span>
          </div>
        </section>

        {/* 3. Stats Cards Row (Skill Progress, Learning Streak, Next Step) */}
        <section className="dashboard-stats-grid">
          {/* Card 1: Skill / Assessment Progress + Progress Bar */}
          <div className="stat-card">
            <div className="stat-card-top">
              <div className="stat-icon-circle purple">
                <Target size={22} />
              </div>
              <div>
                <div className="stat-big-value">{skillProgress}%</div>
                <div className="stat-label">Skill & Assessment Progress</div>
              </div>
            </div>
            <div className="stat-progress-track">
              <div
                className="stat-progress-fill"
                style={{ width: `${skillProgress}%` }}
              ></div>
            </div>
          </div>

          {/* Card 2: Learning Streak */}
          <div className="stat-card">
            <div className="stat-card-top">
              <div className="stat-icon-circle orange">
                <Flame size={22} />
              </div>
              <div>
                <div className="stat-big-value">{learningStreak} Days</div>
                <div className="stat-label">Learning Streak</div>
              </div>
            </div>
            <p className="stat-hint-text">
              Keep practicing daily to maintain your streak!
            </p>
          </div>

          {/* Card 3: Next Step */}
          <div
            className="stat-card clickable"
            onClick={handleContinueJourney}
            title="Click to start next step"
          >
            <div className="stat-card-top">
              <div className="stat-icon-circle indigo">
                <Sparkles size={22} />
              </div>
              <div>
                <div className="stat-next-title">Next Step</div>
                <div className="stat-label">Complete a practical challenge</div>
              </div>
            </div>
            <span className="stat-action-link">
              Start Challenge <ArrowRight size={14} />
            </span>
          </div>
        </section>

        {/* 4. Bottom Grid: Continue Your Journey + Weekly Progress Chart */}
        <section className="dashboard-bottom-grid">
          {/* Left Card: Continue Your Journey */}
          <div className="journey-card">
            <div className="card-header-row">
              <h2 className="section-card-title">Continue Your Journey</h2>
              <span className="in-progress-badge">In Progress</span>
            </div>

            <div className="journey-task-box">
              <div className="journey-laptop-icon">
                <Laptop size={28} />
              </div>
              <div className="journey-task-details">
                <h3 className="journey-task-title">
                  Complete your {primaryTopic} assessment
                </h3>
                <p className="journey-task-meta">
                  <Clock size={14} />
                  <span>About 10 minutes remaining</span>
                </p>

                <div className="journey-mini-progress">
                  <div className="mini-progress-bar">
                    <div className="mini-progress-fill" style={{ width: '65%' }}></div>
                  </div>
                  <span className="mini-progress-text">65% completed</span>
                </div>
              </div>
            </div>

            <div className="journey-footer-row">
              <div className="quick-shortcuts">
                <button
                  type="button"
                  className="shortcut-pill-btn"
                  onClick={() => handleNavClick('learning', 'learning')}
                >
                  <BookOpen size={15} />
                  <span>7-Day Learning Plan</span>
                </button>
                <button
                  type="button"
                  className="shortcut-pill-btn"
                  onClick={() => handleNavClick('careers', 'careers')}
                >
                  <Compass size={15} />
                  <span>Explore Careers</span>
                </button>
              </div>

              <button
                type="button"
                className="btn-continue-journey"
                onClick={handleContinueJourney}
              >
                <span>Continue</span>
                <ArrowRight size={17} />
              </button>
            </div>
          </div>

          {/* Right Card: Weekly Progress Chart */}
          <div className="weekly-chart-card">
            <div className="card-header-row">
              <div>
                <h2 className="section-card-title">Weekly Progress</h2>
                <p className="chart-subtext">
                  {hoveredDay
                    ? `${hoveredDay.day}: ${hoveredDay.minutes} mins (${hoveredDay.tasks} tasks)`
                    : 'Hover over any bar to inspect daily activity'}
                </p>
              </div>
              <span className="total-hours-tag">5.6 hrs this week</span>
            </div>

            <div className="weekly-bars-container">
              {WEEKLY_ACTIVITY.map((item) => (
                <div
                  key={item.day}
                  className="weekly-bar-column"
                  onMouseEnter={() => setHoveredDay(item)}
                  onMouseLeave={() => setHoveredDay(null)}
                >
                  <div className="bar-track-area">
                    <div
                      className={`weekly-bar-fill ${
                        hoveredDay?.day === item.day ? 'highlighted' : ''
                      }`}
                      style={{ height: `${item.height}%` }}
                    >
                      <span className="bar-tooltip">{item.minutes}m</span>
                    </div>
                  </div>
                  <span className="weekly-day-label">{item.day}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 5. Recommended Skills Summary Strip */}
        {userSkills.length > 0 && (
          <section className="dashboard-skills-strip">
            <div className="skills-strip-header">
              <CheckCircle2 size={17} color="#6847F5" />
              <span>Your Active Focus Skills:</span>
            </div>
            <div className="skills-chips-list">
              {userSkills.map((skill) => (
                <span key={skill.id || skill.name} className="dashboard-skill-chip">
                  {skill.name} • <strong>{skill.level}</strong>
                </span>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

export default Dashboard;