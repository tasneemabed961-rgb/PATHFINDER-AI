import React, { useState, useMemo, useEffect } from 'react';
import {
  LayoutDashboard,
  Users,
  Star,
  ClipboardCheck,
  Trophy,
  Briefcase,
  Settings,
  LogOut,
  Bell,
  ChevronDown,
  TrendingUp,
  Clock,
  Zap,
  Plus,
  Trash2,
  CheckCircle2,
  Search,
  ShieldCheck,
  Sparkles,
  UserCheck
} from 'lucide-react';
import logoImg from '../../assets/logo.jpg';
import { useLanguage } from '../../utils/i18n';
import './AdminDashboard.css';

const ADMIN_STORAGE_KEY = 'pathfinder_admin_data_v1';

const DEFAULT_ADMIN_DATA = {
  users: [
    { id: 'u-1', name: 'Sara Ahmed', role: 'Student', field: 'Computer Science', status: 'Active', joined: '2 min ago' },
    { id: 'u-2', name: 'Karim Mansour', role: 'Job Seeker', field: 'Cybersecurity', status: 'Active', joined: '1 hour ago' },
    { id: 'u-3', name: 'Lina Haddad', role: 'Student', field: 'Data Science', status: 'Active', joined: '3 hours ago' },
    { id: 'u-4', name: 'Omar Khoury', role: 'Student', field: 'Information Technology', status: 'Pending Review', joined: '1 day ago' }
  ],
  skills: [
    { id: 's-1', name: 'Python Programming', category: 'Programming', difficulty: 'Beginner – Advanced', active: true },
    { id: 's-2', name: 'SQL & Relational Databases', category: 'Data & Analytics', difficulty: 'Beginner – Advanced', active: true },
    { id: 's-3', name: 'Network Security & TCP/IP', category: 'Cybersecurity & IT', difficulty: 'Intermediate', active: true },
    { id: 's-4', name: 'React & Frontend Architecture', category: 'Software Engineering', difficulty: 'Intermediate', active: true }
  ],
  assessments: [
    { id: 'a-1', title: 'CS Core Diagnostic Exam', domain: 'Computer Science', questionsCount: 15, avgScore: '79%', active: true },
    { id: 'a-2', title: 'SQL Querying & Joins Test', domain: 'Data Analytics', questionsCount: 12, avgScore: '75%', active: true },
    { id: 'a-3', title: 'Cybersecurity & SOC Assessment', domain: 'Cybersecurity', questionsCount: 15, avgScore: '72%', active: true }
  ],
  challenges: [
    { id: 'c-1', title: 'Relational E-Commerce Schema Build', skill: 'SQL', duration: '45 mins', completions: 412 },
    { id: 'c-2', title: 'O(n) Target-Sum Algorithm Optimization', skill: 'Python', duration: '30 mins', completions: 389 },
    { id: 'c-3', title: 'VLAN & Packet Latency Troubleshooting', skill: 'Networking', duration: '40 mins', completions: 295 }
  ],
  jobs: [
    { id: 'j-1', title: 'IT Support Intern', company: 'Cisco Partner Cloud Solutions', type: 'Internship', workMode: 'Hybrid', active: true },
    { id: 'j-2', title: 'Junior Data & BI Analyst', company: 'InsightPulse Analytics', type: 'Full-Time', workMode: 'Remote', active: true },
    { id: 'j-3', title: 'Cybersecurity & SOC Analyst Intern', company: 'CyberShield Defense Lab', type: 'Internship', workMode: 'Remote', active: true }
  ],
  activities: [
    { id: 'act-1', type: 'user', text: 'New user registered', textAr: 'تسجيل مستخدم جديد', time: '2 min ago', timeAr: 'منذ دقيقتين' },
    { id: 'act-2', type: 'assessment', text: 'New assessment completed', textAr: 'إتمام تقييم مهارات جديد', time: '5 min ago', timeAr: 'منذ 5 دقائق' },
    { id: 'act-3', type: 'challenge', text: 'New challenge started', textAr: 'بدء تحدٍ عملي جديد', time: '10 min ago', timeAr: 'منذ 10 دقائق' }
  ]
};

function AdminDashboard({ onNavigate }) {
  const { isAr } = useLanguage();

  const registeredUser = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem('pathfinder_user')) || null;
    } catch {
      return null;
    }
  }, []);

  const [adminData, setAdminData] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(ADMIN_STORAGE_KEY));
      if (saved && Array.isArray(saved.users)) return saved;
    } catch {
      return DEFAULT_ADMIN_DATA;
    }
    return DEFAULT_ADMIN_DATA;
  });

  useEffect(() => {
    try {
      localStorage.setItem(ADMIN_STORAGE_KEY, JSON.stringify(adminData));
    } catch (error) {
      console.error('Could not save admin state:', error);
    }
  }, [adminData]);

  const [activeSection, setActiveSection] = useState('dashboard');
  const [timeframe, setTimeframe] = useState('Last 30 Days');
  const [searchTerm, setSearchTerm] = useState('');
  const [platformSettings, setPlatformSettings] = useState({
    autoVerifyCertificates: true,
    allowPublicPortfolios: true,
    adaptiveExamDifficulty: true
  });

  const [newSkill, setNewSkill] = useState({ name: '', category: 'Programming', difficulty: 'Intermediate' });
  const [newAssessment, setNewAssessment] = useState({ title: '', domain: 'Computer Science', questionsCount: 15 });
  const [newChallenge, setNewChallenge] = useState({ title: '', skill: 'Python', duration: '35 mins' });
  const [newJob, setNewJob] = useState({ title: '', company: '', type: 'Internship', workMode: 'Remote' });

  const allUsersList = useMemo(() => {
    if (!registeredUser || !registeredUser.fullName) return adminData.users;
    const exists = adminData.users.some(
      (u) => u.name.toLowerCase() === registeredUser.fullName.toLowerCase()
    );
    if (exists) return adminData.users;
    return [
      {
        id: 'u-live',
        name: registeredUser.fullName,
        role: 'Student',
        field: registeredUser.fieldOfStudy || 'Computer Science',
        status: 'Active',
        joined: 'Just now'
      },
      ...adminData.users
    ];
  }, [adminData.users, registeredUser]);

  const kpiStats = [
    {
      id: 'users',
      value: (12576 + allUsersList.length).toLocaleString(),
      label: isAr ? 'إجمالي المستخدمين' : 'Total Users',
      trend: '+8%',
      icon: Users,
      tone: 'purple'
    },
    {
      id: 'skills',
      value: String(44 + adminData.skills.length),
      label: isAr ? 'المهارات المتاحة' : 'Skills Available',
      trend: '+2%',
      icon: Star,
      tone: 'blue'
    },
    {
      id: 'assessments',
      value: String(317 + adminData.assessments.length),
      label: isAr ? 'الاختبارات' : 'Assessments',
      trend: '+5%',
      icon: ClipboardCheck,
      tone: 'green'
    },
    {
      id: 'challenges',
      value: String(147 + adminData.challenges.length),
      label: isAr ? 'التحديات العملية' : 'Challenges',
      trend: '+7%',
      icon: Trophy,
      tone: 'amber'
    },
    {
      id: 'jobs',
      value: String(117 + adminData.jobs.length),
      label: isAr ? 'الفرص الوظيفية' : 'Job Opportunities',
      trend: '+6%',
      icon: Briefcase,
      tone: 'indigo'
    }
  ];

  const chartSeries =
    timeframe === 'Last 30 Days'
      ? [
          { day: isAr ? 'إثنين' : 'Mon', val: 2100, y: 112 },
          { day: isAr ? 'ثلاثاء' : 'Tue', val: 3200, y: 86 },
          { day: isAr ? 'أربعاء' : 'Wed', val: 4300, y: 60 },
          { day: isAr ? 'خميس' : 'Thu', val: 3400, y: 80 },
          { day: isAr ? 'جمعة' : 'Fri', val: 4100, y: 64 },
          { day: isAr ? 'سبت' : 'Sat', val: 5200, y: 38 },
          { day: isAr ? 'أحد' : 'Sun', val: 4400, y: 56 }
        ]
      : [
          { day: isAr ? 'إثنين' : 'Mon', val: 1800, y: 118 },
          { day: isAr ? 'ثلاثاء' : 'Tue', val: 2700, y: 96 },
          { day: isAr ? 'أربعاء' : 'Wed', val: 3600, y: 76 },
          { day: isAr ? 'خميس' : 'Thu', val: 4200, y: 62 },
          { day: isAr ? 'جمعة' : 'Fri', val: 3900, y: 68 },
          { day: isAr ? 'سبت' : 'Sat', val: 4800, y: 46 },
          { day: isAr ? 'أحد' : 'Sun', val: 5100, y: 40 }
        ];

  const logAdminActivity = (type, text, textAr) => {
    setAdminData((prev) => ({
      ...prev,
      activities: [
        {
          id: `act-${Date.now()}`,
          type,
          text,
          textAr: textAr || text,
          time: 'Just now',
          timeAr: 'الآن'
        },
        ...prev.activities.slice(0, 6)
      ]
    }));
  };

  const handleToggleUserStatus = (userId) => {
    setAdminData((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === userId
          ? { ...u, status: u.status === 'Active' ? 'Suspended' : 'Active' }
          : u
      )
    }));
  };

  const handleAddSkill = (e) => {
    e.preventDefault();
    if (!newSkill.name.trim()) return;
    const item = {
      id: `s-${Date.now()}`,
      name: newSkill.name.trim(),
      category: newSkill.category,
      difficulty: newSkill.difficulty,
      active: true
    };
    setAdminData((prev) => ({ ...prev, skills: [item, ...prev.skills] }));
    logAdminActivity('skill', `New skill added: ${item.name}`, `تمت إضافة مهارة جديدة: ${item.name}`);
    setNewSkill({ name: '', category: 'Programming', difficulty: 'Intermediate' });
  };

  const handleAddAssessment = (e) => {
    e.preventDefault();
    if (!newAssessment.title.trim()) return;
    const item = {
      id: `a-${Date.now()}`,
      title: newAssessment.title.trim(),
      domain: newAssessment.domain,
      questionsCount: Number(newAssessment.questionsCount) || 12,
      avgScore: 'New',
      active: true
    };
    setAdminData((prev) => ({ ...prev, assessments: [item, ...prev.assessments] }));
    logAdminActivity(
      'assessment',
      `New assessment published: ${item.title}`,
      `تم نشر اختبار جديد: ${item.title}`
    );
    setNewAssessment({ title: '', domain: 'Computer Science', questionsCount: 15 });
  };

  const handleAddChallenge = (e) => {
    e.preventDefault();
    if (!newChallenge.title.trim()) return;
    const item = {
      id: `c-${Date.now()}`,
      title: newChallenge.title.trim(),
      skill: newChallenge.skill,
      duration: newChallenge.duration,
      completions: 1
    };
    setAdminData((prev) => ({ ...prev, challenges: [item, ...prev.challenges] }));
    logAdminActivity(
      'challenge',
      `New practical challenge added: ${item.title}`,
      `تمت إضافة تحدٍ عملي جديد: ${item.title}`
    );
    setNewChallenge({ title: '', skill: 'Python', duration: '35 mins' });
  };

  const handleAddJob = (e) => {
    e.preventDefault();
    if (!newJob.title.trim() || !newJob.company.trim()) return;
    const item = {
      id: `j-${Date.now()}`,
      title: newJob.title.trim(),
      company: newJob.company.trim(),
      type: newJob.type,
      workMode: newJob.workMode,
      active: true
    };
    setAdminData((prev) => ({ ...prev, jobs: [item, ...prev.jobs] }));
    logAdminActivity(
      'job',
      `New job opportunity posted: ${item.title}`,
      `تم نشر فرصة وظيفية جديدة: ${item.title}`
    );
    setNewJob({ title: '', company: '', type: 'Internship', workMode: 'Remote' });
  };

  const handleDeleteItem = (collectionKey, itemId) => {
    setAdminData((prev) => ({
      ...prev,
      [collectionKey]: prev[collectionKey].filter((item) => item.id !== itemId)
    }));
  };

  const sidebarMenu = [
    { id: 'dashboard', label: isAr ? 'لوحة القيادة' : 'Dashboard', icon: LayoutDashboard },
    { id: 'users', label: isAr ? 'إدارة المستخدمين' : 'Manage Users', icon: Users },
    { id: 'skills', label: isAr ? 'إدارة المهارات' : 'Manage Skills', icon: Star },
    { id: 'assessments', label: isAr ? 'إدارة الاختبارات' : 'Manage Assessments', icon: ClipboardCheck },
    { id: 'challenges', label: isAr ? 'إدارة التحديات العملية' : 'Manage Practical Challenges', icon: Trophy },
    { id: 'jobs', label: isAr ? 'إدارة الفرص الوظيفية' : 'Manage Job Opportunities', icon: Briefcase },
    { id: 'settings', label: isAr ? 'إعدادات المنصة' : 'Settings', icon: Settings }
  ];

  const translateRole = (r) => {
    if (!isAr) return r;
    if (r === 'Student') return 'طالب';
    if (r === 'Job Seeker') return 'باحث عن عمل';
    return r;
  };

  const translateStatus = (st) => {
    if (!isAr) return st;
    if (st === 'Active') return 'نشط';
    if (st === 'Suspended') return 'موقوف';
    if (st === 'Pending Review') return 'قيد المراجعة';
    return st;
  };

  return (
    <div className="admin-shell-wrapper" dir={isAr ? 'rtl' : 'ltr'}>
      <aside className="admin-sidebar">
        <div className="admin-sidebar-top">
          <div className="admin-brand" onClick={() => setActiveSection('dashboard')}>
            <img src={logoImg} alt="Pathfinder AI" />
            <span>PATHFINDER AI</span>
          </div>

          <nav className="admin-nav-list">
            {sidebarMenu.map((item) => {
              const IconComp = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`admin-nav-item ${activeSection === item.id ? 'active' : ''}`}
                  onClick={() => setActiveSection(item.id)}
                >
                  <IconComp size={18} />
                  <span>{item.label}</span>
                </button>
              );
            })}

            <button
              type="button"
              className="admin-nav-item logout-item"
              onClick={() => onNavigate && onNavigate('dashboard')}
            >
              <LogOut size={18} />
              <span>{isAr ? 'الخروج لوضع الطالب' : 'Log Out'}</span>
            </button>
          </nav>
        </div>

        <div className="admin-sidebar-footer-card">
          <div className="admin-footer-glow" />
          <Sparkles size={20} />
          <strong>
            {isAr ? 'نبني مستقبلاً أفضل معاً' : 'Build a Better Future Together'}
          </strong>
          <span>
            {isAr ? 'مركز تحكم PATHFINDER AI' : 'PATHFINDER AI Control Center'}
          </span>
        </div>
      </aside>

      <main className="admin-main-content">
        <header className="admin-topbar">
          <div className="admin-topbar-title">
            <div className="admin-bars-icon">
              <span />
              <span />
              <span />
            </div>
            <div>
              <h1>{isAr ? 'لوحة تحكم الإدارة' : 'Admin Dashboard'}</h1>
              <p>
                {isAr
                  ? 'مرحباً بعودتك أيها المشرف! إليك نظرة شاملة على أداء المنصة.'
                  : "Welcome back, Admin! Here's an overview of the platform."}
              </p>
            </div>
          </div>

          <div className="admin-topbar-right">
            {onNavigate && (
              <button
                type="button"
                className="admin-student-preview-btn"
                onClick={() => onNavigate('dashboard')}
              >
                {isAr ? 'واجهة الطالب' : 'Student View'}
              </button>
            )}

            <button
              type="button"
              className="admin-notif-btn"
              onClick={() => setActiveSection('dashboard')}
              title={isAr ? 'الإشعارات' : 'Notifications'}
            >
              <Bell size={18} />
              <span className="admin-notif-badge">{adminData.activities.length}</span>
            </button>

            <div className="admin-profile-chip">
              <div className="admin-avatar-circle">
                <ShieldCheck size={16} />
              </div>
              <span>{isAr ? 'المشرف' : 'Admin'}</span>
              <ChevronDown size={15} />
            </div>
          </div>
        </header>

        {activeSection === 'dashboard' && (
          <div className="admin-dashboard-body">
            <section className="admin-kpi-grid">
              {kpiStats.map((kpi) => {
                const IconComp = kpi.icon;
                return (
                  <div
                    key={kpi.id}
                    className={`admin-kpi-card tone-${kpi.tone}`}
                    onClick={() => setActiveSection(kpi.id)}
                  >
                    <div className={`admin-kpi-icon icon-${kpi.tone}`}>
                      <IconComp size={22} />
                    </div>
                    <strong className="admin-kpi-value">{kpi.value}</strong>
                    <div className="admin-kpi-bottom">
                      <span>{kpi.label}</span>
                      <small>↑ {kpi.trend}</small>
                    </div>
                  </div>
                );
              })}
            </section>

            <section className="admin-analytics-grid">
              <div className="admin-panel-card">
                <div className="admin-panel-header">
                  <div className="admin-panel-title">
                    <TrendingUp size={18} />
                    <h2>{isAr ? 'إحصائيات المنصة' : 'Platform Statistics'}</h2>
                  </div>

                  <select
                    className="admin-select-pill"
                    value={timeframe}
                    onChange={(e) => setTimeframe(e.target.value)}
                  >
                    <option value="Last 30 Days">
                      {isAr ? 'آخر 30 يوماً' : 'Last 30 Days'}
                    </option>
                    <option value="Last 7 Days">
                      {isAr ? 'آخر 7 أيام' : 'Last 7 Days'}
                    </option>
                  </select>
                </div>

                <div className="admin-line-chart-wrap" dir="ltr">
                  <svg viewBox="0 0 460 165" className="admin-line-svg">
                    <defs>
                      <linearGradient id="adminAreaGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#6847F5" stopOpacity="0.25" />
                        <stop offset="100%" stopColor="#6847F5" stopOpacity="0.01" />
                      </linearGradient>
                    </defs>

                    {[
                      { label: '6K', y: 26 },
                      { label: '4K', y: 64 },
                      { label: '2K', y: 102 },
                      { label: '0', y: 138 }
                    ].map((grid, i) => (
                      <g key={i}>
                        <text x="10" y={grid.y + 4} className="admin-axis-text">
                          {grid.label}
                        </text>
                        <line
                          x1="40"
                          y1={grid.y}
                          x2="445"
                          y2={grid.y}
                          className="admin-grid-line"
                        />
                      </g>
                    ))}

                    <polygon
                      fill="url(#adminAreaGrad)"
                      points={`55,138 ${chartSeries
                        .map((pt, i) => `${55 + i * 62},${pt.y}`)
                        .join(' ')} ${55 + (chartSeries.length - 1) * 62},138`}
                    />

                    <polyline
                      fill="none"
                      stroke="#6847F5"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      points={chartSeries
                        .map((pt, i) => `${55 + i * 62},${pt.y}`)
                        .join(' ')}
                    />

                    {chartSeries.map((pt, i) => {
                      const cx = 55 + i * 62;
                      return (
                        <g key={i}>
                          <circle
                            cx={cx}
                            cy={pt.y}
                            r="4.5"
                            fill="#FFFFFF"
                            stroke="#6847F5"
                            strokeWidth="2.5"
                          />
                          <text
                            x={cx}
                            y="156"
                            textAnchor="middle"
                            className="admin-axis-text"
                          >
                            {pt.day}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                </div>
              </div>

              <div className="admin-panel-card">
                <div className="admin-panel-header">
                  <div className="admin-panel-title">
                    <Users size={18} />
                    <h2>{isAr ? 'نظرة عامة على المستخدمين' : 'User Overview'}</h2>
                  </div>
                </div>

                <div className="admin-donut-layout">
                  <div className="admin-donut-ring">
                    <div className="admin-donut-hole">
                      <strong>78%</strong>
                      <span>{isAr ? 'طلاب' : 'Students'}</span>
                    </div>
                  </div>

                  <ul className="admin-donut-legend">
                    <li>
                      <span className="dot dot-students" />
                      <span>{isAr ? 'الطلاب' : 'Students'}</span>
                      <strong>78%</strong>
                    </li>
                    <li>
                      <span className="dot dot-seekers" />
                      <span>{isAr ? 'الباحثون عن عمل' : 'Job Seekers'}</span>
                      <strong>15%</strong>
                    </li>
                    <li>
                      <span className="dot dot-others" />
                      <span>{isAr ? 'أخرى' : 'Others'}</span>
                      <strong>7%</strong>
                    </li>
                  </ul>
                </div>
              </div>
            </section>

            <section className="admin-bottom-grid">
              <div className="admin-panel-card">
                <div className="admin-panel-header">
                  <div className="admin-panel-title">
                    <Clock size={18} />
                    <h2>{isAr ? 'أحدث النشاطات' : 'Recent Activity'}</h2>
                  </div>

                  <button
                    type="button"
                    className="admin-link-btn"
                    onClick={() => setActiveSection('users')}
                  >
                    {isAr ? 'عرض الكل ←' : 'View All →'}
                  </button>
                </div>

                <div className="admin-activity-list">
                  {adminData.activities.slice(0, 4).map((act) => (
                    <div key={act.id} className="admin-activity-row">
                      <div className={`admin-act-badge type-${act.type}`}>
                        {act.type === 'user' && <UserCheck size={15} />}
                        {act.type === 'assessment' && <CheckCircle2 size={15} />}
                        {act.type === 'challenge' && <Trophy size={15} />}
                        {act.type !== 'user' &&
                          act.type !== 'assessment' &&
                          act.type !== 'challenge' && <Sparkles size={15} />}
                      </div>
                      <span className="admin-act-text">
                        {isAr ? act.textAr || act.text : act.text}
                      </span>
                      <small className="admin-act-time">
                        {isAr ? act.timeAr || act.time : act.time}
                      </small>
                    </div>
                  ))}
                </div>
              </div>

              <div className="admin-panel-card">
                <div className="admin-panel-header">
                  <div className="admin-panel-title">
                    <Zap size={18} />
                    <h2>{isAr ? 'إجراءات سريعة' : 'Quick Actions'}</h2>
                  </div>
                </div>

                <div className="admin-quick-actions-grid">
                  {[
                    {
                      id: 'users',
                      label: isAr ? 'إدارة المستخدمين' : 'Manage Users',
                      icon: Users,
                      tone: 'purple'
                    },
                    {
                      id: 'skills',
                      label: isAr ? 'إدارة المهارات' : 'Manage Skills',
                      icon: Star,
                      tone: 'amber'
                    },
                    {
                      id: 'assessments',
                      label: isAr ? 'إدارة الاختبارات' : 'Manage Assessments',
                      icon: ClipboardCheck,
                      tone: 'blue'
                    },
                    {
                      id: 'challenges',
                      label: isAr ? 'إدارة التحديات' : 'Manage Challenges',
                      icon: Trophy,
                      tone: 'orange'
                    },
                    {
                      id: 'jobs',
                      label: isAr ? 'إدارة الوظائف' : 'Manage Jobs',
                      icon: Briefcase,
                      tone: 'indigo'
                    }
                  ].map((qa) => {
                    const IconComp = qa.icon;
                    return (
                      <button
                        key={qa.id}
                        type="button"
                        className="admin-quick-card"
                        onClick={() => setActiveSection(qa.id)}
                      >
                        <div className={`admin-qa-icon tone-${qa.tone}`}>
                          <IconComp size={20} />
                        </div>
                        <span>{qa.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>
          </div>
        )}

        {activeSection === 'users' && (
          <section className="admin-panel-card">
            <div className="admin-panel-header">
              <div className="admin-panel-title">
                <Users size={19} />
                <h2>
                  {isAr
                    ? `إدارة المستخدمين (${allUsersList.length})`
                    : `Manage Users (${allUsersList.length})`}
                </h2>
              </div>
              <div className="admin-search-input">
                <Search size={15} />
                <input
                  type="text"
                  placeholder={
                    isAr ? 'ابحث باسم المستخدم أو التخصص...' : 'Search user name or major...'
                  }
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>

            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>{isAr ? 'الاسم' : 'Name'}</th>
                    <th>{isAr ? 'الدور' : 'Role'}</th>
                    <th>{isAr ? 'التخصص' : 'Field of Study'}</th>
                    <th>{isAr ? 'الحالة' : 'Status'}</th>
                    <th>{isAr ? 'الإجراء' : 'Action'}</th>
                  </tr>
                </thead>
                <tbody>
                  {allUsersList
                    .filter(
                      (u) =>
                        u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        u.field.toLowerCase().includes(searchTerm.toLowerCase())
                    )
                    .map((user) => (
                      <tr key={user.id}>
                        <td>
                          <strong>{user.name}</strong>
                        </td>
                        <td>{translateRole(user.role)}</td>
                        <td>{user.field}</td>
                        <td>
                          <span
                            className={`admin-status-pill ${
                              user.status === 'Active' ? 'active' : 'pending'
                            }`}
                          >
                            {translateStatus(user.status)}
                          </span>
                        </td>
                        <td>
                          {user.id !== 'u-live' ? (
                            <button
                              type="button"
                              className="admin-sm-btn"
                              onClick={() => handleToggleUserStatus(user.id)}
                            >
                              {user.status === 'Active'
                                ? isAr
                                  ? 'إيقاف'
                                  : 'Suspend'
                                : isAr
                                ? 'تفعيل'
                                : 'Activate'}
                            </button>
                          ) : (
                            <span className="admin-live-tag">
                              {isAr ? 'الجلسة الحالية' : 'Current Session'}
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {activeSection === 'skills' && (
          <section className="admin-panel-card">
            <div className="admin-panel-header">
              <div className="admin-panel-title">
                <Star size={19} />
                <h2>
                  {isAr
                    ? `إدارة المهارات (${adminData.skills.length})`
                    : `Manage Skills (${adminData.skills.length})`}
                </h2>
              </div>
            </div>

            <form className="admin-inline-form" onSubmit={handleAddSkill}>
              <input
                type="text"
                placeholder={
                  isAr ? 'اسم المهارة (مثال: Docker, Power BI)' : 'Skill name (e.g., Docker, Power BI)'
                }
                value={newSkill.name}
                onChange={(e) => setNewSkill({ ...newSkill, name: e.target.value })}
              />
              <select
                value={newSkill.category}
                onChange={(e) => setNewSkill({ ...newSkill, category: e.target.value })}
              >
                <option value="Programming">{isAr ? 'البرمجة' : 'Programming'}</option>
                <option value="Data & Analytics">
                  {isAr ? 'البيانات والتحليلات' : 'Data & Analytics'}
                </option>
                <option value="Cybersecurity & IT">
                  {isAr ? 'الأمن السيبراني وتقنية المعلومات' : 'Cybersecurity & IT'}
                </option>
                <option value="Software Engineering">
                  {isAr ? 'هندسة البرمجيات' : 'Software Engineering'}
                </option>
              </select>
              <button type="submit" className="admin-add-btn">
                <Plus size={15} /> {isAr ? 'إضافة مهارة' : 'Add Skill'}
              </button>
            </form>

            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>{isAr ? 'اسم المهارة' : 'Skill Name'}</th>
                    <th>{isAr ? 'التصنيف' : 'Category'}</th>
                    <th>{isAr ? 'المستويات' : 'Levels'}</th>
                    <th>{isAr ? 'حذف' : 'Remove'}</th>
                  </tr>
                </thead>
                <tbody>
                  {adminData.skills.map((sk) => (
                    <tr key={sk.id}>
                      <td>
                        <strong>{sk.name}</strong>
                      </td>
                      <td>{sk.category}</td>
                      <td>{sk.difficulty}</td>
                      <td>
                        <button
                          type="button"
                          className="admin-del-btn"
                          onClick={() => handleDeleteItem('skills', sk.id)}
                        >
                          <Trash2 size={15} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {activeSection === 'assessments' && (
          <section className="admin-panel-card">
            <div className="admin-panel-header">
              <div className="admin-panel-title">
                <ClipboardCheck size={19} />
                <h2>
                  {isAr
                    ? `إدارة الاختبارات (${adminData.assessments.length})`
                    : `Manage Assessments (${adminData.assessments.length})`}
                </h2>
              </div>
            </div>

            <form className="admin-inline-form" onSubmit={handleAddAssessment}>
              <input
                type="text"
                placeholder={isAr ? 'عنوان الاختبار...' : 'Assessment title...'}
                value={newAssessment.title}
                onChange={(e) => setNewAssessment({ ...newAssessment, title: e.target.value })}
              />
              <input
                type="text"
                placeholder={isAr ? 'المجال (مثال: Cloud)' : 'Domain (e.g., Cloud)'}
                value={newAssessment.domain}
                onChange={(e) => setNewAssessment({ ...newAssessment, domain: e.target.value })}
              />
              <button type="submit" className="admin-add-btn">
                <Plus size={15} /> {isAr ? 'نشر الاختبار' : 'Publish Exam'}
              </button>
            </form>

            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>{isAr ? 'عنوان الاختبار' : 'Assessment Title'}</th>
                    <th>{isAr ? 'المجال' : 'Domain'}</th>
                    <th>{isAr ? 'الأسئلة' : 'Questions'}</th>
                    <th>{isAr ? 'متوسط الدرجات' : 'Avg Score'}</th>
                    <th>{isAr ? 'حذف' : 'Remove'}</th>
                  </tr>
                </thead>
                <tbody>
                  {adminData.assessments.map((ex) => (
                    <tr key={ex.id}>
                      <td>
                        <strong>{ex.title}</strong>
                      </td>
                      <td>{ex.domain}</td>
                      <td>
                        {isAr ? `${ex.questionsCount} سؤال` : `${ex.questionsCount} Qs`}
                      </td>
                      <td>{ex.avgScore}</td>
                      <td>
                        <button
                          type="button"
                          className="admin-del-btn"
                          onClick={() => handleDeleteItem('assessments', ex.id)}
                        >
                          <Trash2 size={15} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {activeSection === 'challenges' && (
          <section className="admin-panel-card">
            <div className="admin-panel-header">
              <div className="admin-panel-title">
                <Trophy size={19} />
                <h2>
                  {isAr
                    ? `إدارة التحديات العملية (${adminData.challenges.length})`
                    : `Manage Practical Challenges (${adminData.challenges.length})`}
                </h2>
              </div>
            </div>

            <form className="admin-inline-form" onSubmit={handleAddChallenge}>
              <input
                type="text"
                placeholder={isAr ? 'عنوان التحدي العملي...' : 'Practical challenge title...'}
                value={newChallenge.title}
                onChange={(e) => setNewChallenge({ ...newChallenge, title: e.target.value })}
              />
              <input
                type="text"
                placeholder={isAr ? 'المهارة المستهدفة (مثال: SQL)' : 'Target skill (e.g., SQL)'}
                value={newChallenge.skill}
                onChange={(e) => setNewChallenge({ ...newChallenge, skill: e.target.value })}
              />
              <button type="submit" className="admin-add-btn">
                <Plus size={15} /> {isAr ? 'إضافة تحدٍ' : 'Add Challenge'}
              </button>
            </form>

            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>{isAr ? 'عنوان التحدي' : 'Challenge Title'}</th>
                    <th>{isAr ? 'مسار المهارة' : 'Skill Track'}</th>
                    <th>{isAr ? 'المدة' : 'Duration'}</th>
                    <th>{isAr ? 'مرات الإتمام' : 'Completions'}</th>
                    <th>{isAr ? 'حذف' : 'Remove'}</th>
                  </tr>
                </thead>
                <tbody>
                  {adminData.challenges.map((ch) => (
                    <tr key={ch.id}>
                      <td>
                        <strong>{ch.title}</strong>
                      </td>
                      <td>{ch.skill}</td>
                      <td>{ch.duration}</td>
                      <td>{ch.completions}</td>
                      <td>
                        <button
                          type="button"
                          className="admin-del-btn"
                          onClick={() => handleDeleteItem('challenges', ch.id)}
                        >
                          <Trash2 size={15} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {activeSection === 'jobs' && (
          <section className="admin-panel-card">
            <div className="admin-panel-header">
              <div className="admin-panel-title">
                <Briefcase size={19} />
                <h2>
                  {isAr
                    ? `إدارة الفرص الوظيفية (${adminData.jobs.length})`
                    : `Manage Job Opportunities (${adminData.jobs.length})`}
                </h2>
              </div>
            </div>

            <form className="admin-inline-form" onSubmit={handleAddJob}>
              <input
                type="text"
                placeholder={
                  isAr ? 'المسمى الوظيفي (مثال: مطور واجهات)' : 'Job title (e.g., Junior Frontend Dev)'
                }
                value={newJob.title}
                onChange={(e) => setNewJob({ ...newJob, title: e.target.value })}
              />
              <input
                type="text"
                placeholder={isAr ? 'اسم الشركة' : 'Company name'}
                value={newJob.company}
                onChange={(e) => setNewJob({ ...newJob, company: e.target.value })}
              />
              <select
                value={newJob.type}
                onChange={(e) => setNewJob({ ...newJob, type: e.target.value })}
              >
                <option value="Internship">{isAr ? 'تدريب عملي' : 'Internship'}</option>
                <option value="Full-Time">{isAr ? 'دوام كامل' : 'Full-Time'}</option>
              </select>
              <button type="submit" className="admin-add-btn">
                <Plus size={15} /> {isAr ? 'نشر الوظيفة' : 'Post Job'}
              </button>
            </form>

            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>{isAr ? 'المسمى الوظيفي' : 'Job Role'}</th>
                    <th>{isAr ? 'الشركة' : 'Company'}</th>
                    <th>{isAr ? 'النوع' : 'Type'}</th>
                    <th>{isAr ? 'نمط العمل' : 'Work Mode'}</th>
                    <th>{isAr ? 'حذف' : 'Remove'}</th>
                  </tr>
                </thead>
                <tbody>
                  {adminData.jobs.map((jb) => (
                    <tr key={jb.id}>
                      <td>
                        <strong>{jb.title}</strong>
                      </td>
                      <td>{jb.company}</td>
                      <td>
                        {jb.type === 'Internship'
                          ? isAr
                            ? 'تدريب عملي'
                            : 'Internship'
                          : isAr
                          ? 'دوام كامل'
                          : 'Full-Time'}
                      </td>
                      <td>
                        {jb.workMode === 'Remote'
                          ? isAr
                            ? 'عن بُعد'
                            : 'Remote'
                          : jb.workMode === 'Hybrid'
                          ? isAr
                            ? 'هجين'
                            : 'Hybrid'
                          : jb.workMode}
                      </td>
                      <td>
                        <button
                          type="button"
                          className="admin-del-btn"
                          onClick={() => handleDeleteItem('jobs', jb.id)}
                        >
                          <Trash2 size={15} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {activeSection === 'settings' && (
          <section className="admin-panel-card">
            <div className="admin-panel-header">
              <div className="admin-panel-title">
                <Settings size={19} />
                <h2>
                  {isAr ? 'إعدادات حوكمة المنصة' : 'Platform Governance Settings'}
                </h2>
              </div>
            </div>

            <div className="admin-settings-stack">
              {[
                {
                  key: 'autoVerifyCertificates',
                  title: isAr
                    ? 'اشتراط إرفاق مستند إثبات لتوثيق الشهادات'
                    : 'Require Document Proof for Verified Credentials',
                  desc: isAr
                    ? 'يتم تمييز الشهادات المرفوعة كـ "موثّقة" فقط عند إرفاق ملف داعم.'
                    : 'Only mark uploaded certificates as Verified when a supporting file is attached.'
                },
                {
                  key: 'allowPublicPortfolios',
                  title: isAr
                    ? 'السماح للطلاب بنشر ملفاتهم المهنية الرقمية'
                    : 'Allow Students to Publish Shareable Digital Portfolios',
                  desc: isAr
                    ? 'تمكين المرشحين من تبديل رابط ملفهم المهني الرقمي بين خاص وعام.'
                    : 'Enable candidates to toggle their Digital Portfolio link between Private and Public.'
                },
                {
                  key: 'adaptiveExamDifficulty',
                  title: isAr
                    ? 'فرض الفتح المتسلسل للمستويات في اختبارات المهارات'
                    : 'Enforce Sequential Level Unlocking in Skill Testing',
                  desc: isAr
                    ? 'اشتراط اجتياز مستوى المبتدئ قبل فتح مستويي المتوسط والمتقدم.'
                    : 'Require passing Beginner before unlocking Intermediate and Advanced challenges.'
                }
              ].map((st) => (
                <div key={st.key} className="admin-setting-row">
                  <div>
                    <strong>{st.title}</strong>
                    <p>{st.desc}</p>
                  </div>
                  <button
                    type="button"
                    className={`admin-toggle-switch ${platformSettings[st.key] ? 'on' : ''}`}
                    onClick={() =>
                      setPlatformSettings((prev) => ({
                        ...prev,
                        [st.key]: !prev[st.key]
                      }))
                    }
                  >
                    <span />
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

export default AdminDashboard;