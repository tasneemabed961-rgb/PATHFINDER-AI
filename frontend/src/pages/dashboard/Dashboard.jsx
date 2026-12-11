import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  User,
  Target,
  Flame,
  Sparkles,
  ArrowRight,
  Award,
  CheckCircle2,
  TrendingUp,
  Compass,
  ShieldCheck,
  Zap,
  PlusCircle,
  BrainCircuit,
  Briefcase,
  Clock
} from 'lucide-react';

import './Dashboard.css';
import {
  getDashboardApi,
  completeMissionApi,
  trackActiveTimeApi,
  simulateSkillApi
} from '../../utils/api';

const EMPTY_WEEKLY = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => ({
  day,
  minutes: 0,
  height: 6,
  tasks: 0,
  xp: 0
}));

function Dashboard({ onNavigate }) {
  const [userData, setUserData] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('pathfinder_user')) || {};
    } catch {
      return {};
    }
  });

  const [stats, setStats] = useState({
    skillProgress: 0,
    learningStreak: 0,
    achievementsCount: 0,
    totalHours: '0.00',
    totalMinutes: 0,
    weeklyActivity: EMPTY_WEEKLY
  });

  const [aiInsights, setAiInsights] = useState(null);
  const [loading, setLoading] = useState(true);
  const [hoveredDay, setHoveredDay] = useState(null);

  // ★ Real-time active session seconds counter
  const [sessionSeconds, setSessionSeconds] = useState(0);

  const [selectedOption, setSelectedOption] = useState(null);
  const [missionStatus, setMissionStatus] = useState('idle');
  const [addingSkillName, setAddingSkillName] = useState('');
  const [toastMsg, setToastMsg] = useState('');

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 3500);
  };

  // Initial load from MySQL
  useEffect(() => {
    const token = localStorage.getItem('pathfinder_token');
    if (!token) {
      setLoading(false);
      return;
    }

    let isMounted = true;
    getDashboardApi()
      .then((res) => {
        if (!isMounted) return;
        if (res.user) {
          setUserData(res.user);
          localStorage.setItem('pathfinder_user', JSON.stringify(res.user));
        }
        if (res.stats) setStats(res.stats);
        if (res.aiInsights) setAiInsights(res.aiInsights);
      })
      .catch(() => {})
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  // ★ Real-Time Active Study Heartbeat (tracks exact visible seconds & syncs every 60s to MySQL)
  useEffect(() => {
    const token = localStorage.getItem('pathfinder_token');
    if (!token) return;

    const timer = setInterval(() => {
      if (document.visibilityState === 'visible') {
        setSessionSeconds((prev) => {
          const next = prev + 1;
          if (next % 60 === 0) {
            trackActiveTimeApi(1)
              .then((res) => {
                if (res.stats) setStats(res.stats);
                if (res.aiInsights) setAiInsights(res.aiInsights);
              })
              .catch(() => {});
          }
          return next;
        });
      }
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const formatTimer = (secs) => {
    const mins = Math.floor(secs / 60);
    const remSecs = secs % 60;
    return `${String(mins).padStart(2, '0')}:${String(remSecs).padStart(2, '0')}`;
  };

  const userName = userData.fullName || 'Student';
  const userAvatar = userData.profilePicture || '';
  const userField = userData.fieldOfStudy || 'Information Technology';
  const userGoal = userData.goal || userData.careerGoal || 'Improve My Skills';
  const userSkills = userData.skills || [];

  const handleVerifyMission = async () => {
    if (selectedOption === null || !aiInsights?.dailyMission) return;
    const isCorrect = selectedOption === aiInsights.dailyMission.correctIndex;

    if (!isCorrect) {
      setMissionStatus('wrong');
      return;
    }

    setMissionStatus('saving');
    try {
      const earnedXp = aiInsights.dailyMission.xpReward;
      const res = await completeMissionApi({ xpReward: earnedXp });
      if (res.stats) setStats(res.stats);
      if (res.aiInsights) setAiInsights(res.aiInsights);

      setSelectedOption(null);
      setMissionStatus('idle');
      showToast(`Correct! +${earnedXp} XP saved — Next AI Mission loaded!`);
    } catch {
      setMissionStatus('idle');
      showToast('Failed to save mission progress.');
    }
  };

  const handleSimulateAddSkill = async (skill) => {
    setAddingSkillName(skill.name);
    try {
      const res = await simulateSkillApi(skill.name, 'Intermediate');
      if (res.user) {
        setUserData(res.user);
        localStorage.setItem('pathfinder_user', JSON.stringify(res.user));
      }
      if (res.stats) setStats(res.stats);
      if (res.aiInsights) setAiInsights(res.aiInsights);
      showToast(`Added "${skill.name}" to MySQL & recalculated readiness!`);
    } catch (err) {
      showToast(err.message || 'Could not add skill');
    } finally {
      setAddingSkillName('');
    }
  };

  if (loading || !aiInsights) {
    return (
      <div className="dashboard-page-wrapper">
        <div className="dashboard-main-container">
          <p style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
            Syncing live career metrics from MySQL...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-page-wrapper">
      <div className="dashboard-main-container">
        {toastMsg && <div className="ai-live-toast">{toastMsg}</div>}

        {/* 1. Welcome & Live Market Percentile Banner */}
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
              <div className="ai-command-tag">
                <BrainCircuit size={13} />
                <span>AI CAREER COMMAND CENTER</span>
              </div>
              <h1 className="welcome-greeting">Good Morning, {userName}!</h1>
              <p className="welcome-subtext">
                <strong>{userField}</strong> • Goal: {userGoal} • Outperforming{' '}
                <strong className="highlight-purple">
                  {aiInsights.percentileBeat}%
                </strong>{' '}
                of peers in your track
              </p>
            </div>
          </div>

          <div className="welcome-badges-row">
            <span className="info-chip xp">
              <Zap size={15} />
              <span>{aiInsights.totalXp} XP</span>
            </span>

            <span className="info-chip">
              <Award size={15} />
              <span>{stats.achievementsCount} Verified Proofs</span>
            </span>

            <span className="info-chip purple">
              <TrendingUp size={15} />
              <span>Top {aiInsights.topBracket}% Market Rank</span>
            </span>
          </div>
        </section>

        {/* 2. Core Intelligence KPI Row (4 Dynamic Cards) */}
        <section className="dashboard-stats-grid four-cols">
          <div className="stat-card">
            <div className="stat-card-top">
              <div className="stat-icon-circle purple">
                <Target size={22} />
              </div>
              <div>
                <div className="stat-big-value">{aiInsights.readinessScore}%</div>
                <div className="stat-label">AI Career Readiness</div>
              </div>
            </div>
            <div className="stat-progress-track">
              <div
                className="stat-progress-fill"
                style={{ width: `${aiInsights.readinessScore}%` }}
              ></div>
            </div>
          </div>

          <div
            className="stat-card clickable"
            onClick={() => onNavigate?.('profile')}
            title="Manage credentials in Profile"
          >
            <div className="stat-card-top">
              <div className="stat-icon-circle green">
                <ShieldCheck size={22} />
              </div>
              <div>
                <div className="stat-next-title">{aiInsights.credibility.badge}</div>
                <div className="stat-label">
                  Trust Score: {aiInsights.credibility.score}%
                </div>
              </div>
            </div>
            <p className="stat-hint-text">{aiInsights.credibility.advice}</p>
          </div>

          <div className="stat-card">
            <div className="stat-card-top">
              <div className="stat-icon-circle orange">
                <Flame size={22} />
              </div>
              <div>
                <div className="stat-big-value">{stats.learningStreak} Days</div>
                <div className="stat-label">Active Streak</div>
              </div>
            </div>
            <p className="stat-hint-text">
              {stats.learningStreak === 0
                ? 'Stay active or complete a mission to start Day 1!'
                : 'Active days tracked dynamically from your MySQL activity log.'}
            </p>
          </div>

          <div
            className="stat-card clickable co-pilot-card"
            onClick={() => onNavigate?.('careers')}
          >
            <div className="stat-card-top">
              <div className="stat-icon-circle indigo">
                <Briefcase size={22} />
              </div>
              <div>
                <div className="stat-next-title">{aiInsights.coPilot.metricValue}</div>
                <div className="stat-label">{aiInsights.coPilot.metricLabel}</div>
              </div>
            </div>
            <p className="stat-hint-text">
              Target: <strong>{aiInsights.coPilot.matchedRole}</strong>
            </p>
          </div>
        </section>

        {/* 3. Interactive AI Micro-Mission + What-If Skill Impact Simulator */}
        <section className="dashboard-bottom-grid">
          <div className="journey-card">
            <div className="card-header-row">
              <div>
                <h2 className="section-card-title">
                  AI Micro-Mission #{aiInsights.dailyMission.missionNumber}
                </h2>
                <p className="chart-subtext">
                  Topic: <strong>{aiInsights.dailyMission.topic}</strong>
                </p>
              </div>
              <span className="in-progress-badge">
                +{aiInsights.dailyMission.xpReward} XP Reward
              </span>
            </div>

            <div className="mission-question-box">
              <p className="mission-question-text">
                {aiInsights.dailyMission.question}
              </p>

              <div className="mission-options-list">
                {aiInsights.dailyMission.options.map((opt, idx) => (
                  <button
                    key={idx}
                    type="button"
                    className={`mission-option-btn ${
                      selectedOption === idx ? 'selected' : ''
                    }`}
                    onClick={() => {
                      setSelectedOption(idx);
                      if (missionStatus === 'wrong') setMissionStatus('idle');
                    }}
                  >
                    <span className="opt-letter">
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span>{opt}</span>
                  </button>
                ))}
              </div>

              {missionStatus === 'wrong' && (
                <p className="mission-feedback error">
                  Not quite! Re-read the scenario carefully and try again.
                </p>
              )}
            </div>

            <div className="journey-footer-row">
              <div className="quick-shortcuts">
                <button
                  type="button"
                  className="shortcut-pill-btn"
                  onClick={() => onNavigate?.('learning')}
                >
                  <BookOpen size={15} />
                  <span>Roadmap</span>
                </button>
                <button
                  type="button"
                  className="shortcut-pill-btn"
                  onClick={() => onNavigate?.('interview')}
                >
                  <Sparkles size={15} />
                  <span>AI Interview</span>
                </button>
                <button
                  type="button"
                  className="shortcut-pill-btn"
                  onClick={() => onNavigate?.('portfolio')}
                >
                  <Compass size={15} />
                  <span>Portfolio</span>
                </button>
              </div>

              <button
                type="button"
                className="btn-continue-journey"
                disabled={selectedOption === null || missionStatus === 'saving'}
                onClick={handleVerifyMission}
              >
                <span>
                  {missionStatus === 'saving'
                    ? 'Saving...'
                    : 'Verify & Next Mission'}
                </span>
                <ArrowRight size={16} />
              </button>
            </div>
          </div>

          <div className="weekly-chart-card">
            <div className="card-header-row">
              <div>
                <h2 className="section-card-title">
                  &ldquo;What-If&rdquo; Skill Impact Simulator
                </h2>
                <p className="chart-subtext">
                  Click a missing market skill to add it to MySQL &amp; simulate your
                  readiness boost
                </p>
              </div>
              <span className="total-hours-tag">Live AI</span>
            </div>

            <div className="simulator-skills-list">
              {aiInsights.simulatorSkills.length > 0 ? (
                aiInsights.simulatorSkills.map((skill) => (
                  <div key={skill.name} className="simulator-skill-row">
                    <div>
                      <div className="sim-skill-name">{skill.name}</div>
                      <span className="sim-skill-tag">{skill.tag}</span>
                    </div>

                    <button
                      type="button"
                      className="sim-add-btn"
                      disabled={addingSkillName === skill.name}
                      onClick={() => handleSimulateAddSkill(skill)}
                    >
                      <PlusCircle size={15} />
                      <span>
                        {addingSkillName === skill.name
                          ? 'Adding...'
                          : `+${skill.impact}% Boost`}
                      </span>
                    </button>
                  </div>
                ))
              ) : (
                <div className="simulator-complete-box">
                  You have added all top recommended skills for {userField}!
                </div>
              )}
            </div>

            <div className="copilot-insight-box">
              <div className="copilot-title">
                <Sparkles size={15} color="#6847F5" />
                <span>{aiInsights.coPilot.mode}</span>
              </div>
              <p className="copilot-text">{aiInsights.coPilot.advice}</p>
            </div>
          </div>
        </section>

        {/* 4. Weekly Activity Chart (Real-Time Tracked) + Active Focus Skills */}
        <section className="dashboard-bottom-grid">
          <div className="weekly-chart-card">
            <div className="card-header-row">
              <div>
                <h2 className="section-card-title">Weekly Learning Activity</h2>
                <p className="chart-subtext">
                  {hoveredDay
                    ? `${hoveredDay.day}: ${hoveredDay.minutes} real mins • ${hoveredDay.tasks} tasks • ${hoveredDay.xp} XP`
                    : `Live Session Timer: ${formatTimer(sessionSeconds)} (syncs every 1m to MySQL)`}
                </p>
              </div>
              <span className="total-hours-tag" style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                <Clock size={13} />
                <span>{stats.totalMinutes} mins ({stats.totalHours}h)</span>
              </span>
            </div>

            <div className="weekly-bars-container">
              {stats.weeklyActivity.map((item) => (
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

          <div className="journey-card">
            <div className="card-header-row">
              <h2 className="section-card-title">Your Tracked Skill Tree</h2>
              <button
                type="button"
                className="shortcut-pill-btn"
                onClick={() => onNavigate?.('profile')}
              >
                Edit Skills
              </button>
            </div>

            {userSkills.length > 0 ? (
              <div className="skills-chips-list">
                {userSkills.map((skill) => (
                  <span
                    key={skill.id || skill.name}
                    className="dashboard-skill-chip"
                  >
                    <CheckCircle2 size={13} color="#16A34A" />
                    <span>{skill.name}</span> • <strong>{skill.level}</strong>
                  </span>
                ))}
              </div>
            ) : (
              <p className="chart-subtext">
                No skills tracked yet. Use the simulator or Profile page to add skills!
              </p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

export default Dashboard;