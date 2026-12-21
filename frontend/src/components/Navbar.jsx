import React, { useState, useRef, useEffect } from 'react';
import {
  Home,
  ClipboardCheck,
  MessageSquare,
  Network,
  BookOpen,
  Compass,
  Briefcase,
  FolderCheck,
  Settings as SettingsIcon,
  ShieldCheck,
  User,
  ChevronDown,
  Sparkles,
  TrendingUp,
  Award,
  LogOut,
  Bell,
  Globe,
  CheckCheck
} from 'lucide-react';
import logoImg from '../assets/logo.jpg';
import {
  getNotificationsApi,
  markNotificationReadApi,
  markAllNotificationsReadApi
} from '../utils/api';
import { useLanguage, UI_TEXT } from '../utils/i18n';
import './Navbar.css';

const AUTHORIZED_ADMIN_EMAIL = 'mariamzmoussa2003@gmail.com';

function Navbar({ currentScreen, onNavigate, onLogout }) {
  const [openDropdown, setOpenDropdown] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const navRef = useRef(null);

  const { lang, isAr, toggleLang } = useLanguage();
  const t = UI_TEXT[lang];

  const isAdmin = (() => {
    try {
      const u = JSON.parse(localStorage.getItem('pathfinder_user'));
      const email = (u?.email || '').trim().toLowerCase();
      return u?.role === 'admin' && email === AUTHORIZED_ADMIN_EMAIL;
    } catch {
      return false;
    }
  })();

  const fetchNotifications = () => {
    const token = localStorage.getItem('pathfinder_token');
    if (!token) return;
    getNotificationsApi()
      .then((data) => {
        if (Array.isArray(data?.notifications)) {
          setNotifications(data.notifications);
          setUnreadCount(Number(data.unreadCount || 0));
        }
      })
      .catch(() => {});
  };

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 45000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) {
        setOpenDropdown(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const menuGroups = [
    {
      id: 'assess',
      label: t.assessGroup,
      icon: Sparkles,
      screens: ['assessments', 'interviews'],
      items: [
        {
          id: 'assessments',
          label: t.skillTesting,
          desc: t.skillTestingDesc,
          icon: ClipboardCheck
        },
        {
          id: 'interviews',
          label: t.interviewSim,
          desc: t.interviewSimDesc,
          icon: MessageSquare
        }
      ]
    },
    {
      id: 'growth',
      label: t.growthGroup,
      icon: TrendingUp,
      screens: ['skilltree', 'learning'],
      items: [
        {
          id: 'skilltree',
          label: t.skillTree,
          desc: t.skillTreeDesc,
          icon: Network
        },
        {
          id: 'learning',
          label: t.learningRoadmap,
          desc: t.learningRoadmapDesc,
          icon: BookOpen
        }
      ]
    },
    {
      id: 'career',
      label: t.careerGroup,
      icon: Award,
      screens: ['careers', 'jobs', 'portfolio'],
      items: [
        {
          id: 'careers',
          label: t.careerSim,
          desc: t.careerSimDesc,
          icon: Compass
        },
        {
          id: 'jobs',
          label: t.jobMatching,
          desc: t.jobMatchingDesc,
          icon: Briefcase
        },
        {
          id: 'portfolio',
          label: t.digitalPortfolio,
          desc: t.digitalPortfolioDesc,
          icon: FolderCheck
        }
      ]
    }
  ];

  const handleSelectItem = (screenId) => {
    setOpenDropdown(null);
    onNavigate(screenId);
  };

  const handleNotificationClick = async (notif) => {
    if (!notif.is_read) {
      setNotifications((prev) =>
        prev.map((n) => (n.id === notif.id ? { ...n, is_read: 1 } : n))
      );
      setUnreadCount((c) => Math.max(0, c - 1));
      markNotificationReadApi(notif.id).catch(() => {});
    }
    setOpenDropdown(null);
    onNavigate(notif.target_screen || 'dashboard');
  };

  const handleMarkAllRead = async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: 1 })));
    setUnreadCount(0);
    markAllNotificationsReadApi().catch(() => {});
  };

  const handleLogoutAction = () => {
    setOpenDropdown(null);
    if (onLogout) {
      onLogout();
    } else {
      Object.keys(localStorage).forEach((k) => {
        if (k.startsWith('pathfinder_')) localStorage.removeItem(k);
      });
      onNavigate('welcome');
    }
  };

  const isAccountActive = ['profile', 'settings'].includes(currentScreen);

  return (
    <nav className="main-navbar" ref={navRef}>
      <div
        className="navbar-brand"
        onClick={() => handleSelectItem('dashboard')}
        title="PATHFINDER AI"
      >
        <img src={logoImg} alt="Pathfinder Logo" />
        <span>PATHFINDER AI</span>
      </div>

      <div className="navbar-center-links">
        <button
          type="button"
          className={`nav-top-btn ${currentScreen === 'dashboard' ? 'active' : ''}`}
          onClick={() => handleSelectItem('dashboard')}
        >
          <Home size={16} />
          <span>{t.home}</span>
        </button>

        {menuGroups.map((group) => {
          const GroupIcon = group.icon;
          const isGroupActive = group.screens.includes(currentScreen);
          const isOpen = openDropdown === group.id;

          return (
            <div key={group.id} className="nav-dropdown-wrapper">
              <button
                type="button"
                className={`nav-top-btn ${isGroupActive ? 'active' : ''} ${isOpen ? 'open' : ''}`}
                onClick={() => setOpenDropdown(isOpen ? null : group.id)}
              >
                <GroupIcon size={16} />
                <span>{group.label}</span>
                <ChevronDown size={14} className={`nav-chevron ${isOpen ? 'rotated' : ''}`} />
              </button>

              {isOpen && (
                <div className="nav-dropdown-menu">
                  {group.items.map((sub) => {
                    const SubIcon = sub.icon;
                    const isSubActive = currentScreen === sub.id;
                    return (
                      <button
                        key={sub.id}
                        type="button"
                        className={`nav-dropdown-item ${isSubActive ? 'active' : ''}`}
                        onClick={() => handleSelectItem(sub.id)}
                      >
                        <div className="nav-sub-icon">
                          <SubIcon size={17} />
                        </div>
                        <div className="nav-sub-text">
                          <strong>{sub.label}</strong>
                          <span>{sub.desc}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="navbar-right-actions">
        <button
          type="button"
          className="nav-lang-btn"
          onClick={toggleLang}
          title={isAr ? 'Switch to English' : 'التبديل إلى العربية'}
        >
          <Globe size={14} />
          <span>{t.langSwitchLabel}</span>
        </button>

        <div className="nav-dropdown-wrapper">
          <button
            type="button"
            className={`nav-notif-btn ${unreadCount > 0 ? 'has-unread' : ''}`}
            onClick={() => {
              const nextState = openDropdown === 'notifications' ? null : 'notifications';
              setOpenDropdown(nextState);
              if (nextState === 'notifications') fetchNotifications();
            }}
            title={t.notifications}
          >
            <Bell size={16} />
            {unreadCount > 0 && <span className="nav-notif-badge">{unreadCount}</span>}
          </button>

          {openDropdown === 'notifications' && (
            <div
              className="nav-dropdown-menu align-right"
              style={{ width: 320, maxHeight: 400, overflowY: 'auto', padding: 12 }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  paddingBottom: 8,
                  marginBottom: 8,
                  borderBottom: '1px solid #F1EEFF'
                }}
              >
                <strong style={{ fontSize: '0.86rem', color: '#101F55' }}>{t.notifications}</strong>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={handleMarkAllRead}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: '#6847F5',
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4
                    }}
                  >
                    <CheckCheck size={14} /> {t.markAllRead}
                  </button>
                )}
              </div>

              {notifications.length === 0 ? (
                <p style={{ textAlign: 'center', fontSize: '0.82rem', color: '#64748b', padding: '16px 8px' }}>
                  {t.noNotifications}
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {notifications.map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => handleNotificationClick(n)}
                      style={{
                        textAlign: isAr ? 'right' : 'left',
                        padding: '10px 12px',
                        borderRadius: 10,
                        border: n.is_read ? '1px solid #F1F5F9' : '1px solid #DDD6FE',
                        background: n.is_read ? '#FFFFFF' : '#F8F7FF',
                        cursor: 'pointer',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 3
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                        <strong style={{ fontSize: '0.82rem', color: '#101F55' }}>
                          {isAr ? n.title_ar : n.title_en}
                        </strong>
                        {!n.is_read && (
                          <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#6847F5' }} />
                        )}
                      </div>
                      <span style={{ fontSize: '0.76rem', color: '#475569', lineHeight: 1.4 }}>
                        {isAr ? n.message_ar : n.message_en}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="nav-dropdown-wrapper">
          <button
            type="button"
            className={`nav-account-btn ${isAccountActive ? 'active' : ''}`}
            onClick={() => setOpenDropdown(openDropdown === 'account' ? null : 'account')}
          >
            <User size={15} />
            <span>{t.account}</span>
            <ChevronDown
              size={13}
              className={`nav-chevron ${openDropdown === 'account' ? 'rotated' : ''}`}
            />
          </button>

          {openDropdown === 'account' && (
            <div className="nav-dropdown-menu align-right">
              <button
                type="button"
                className={`nav-dropdown-item ${currentScreen === 'profile' ? 'active' : ''}`}
                onClick={() => handleSelectItem('profile')}
              >
                <div className="nav-sub-icon">
                  <User size={17} />
                </div>
                <div className="nav-sub-text">
                  <strong>{t.myProfile}</strong>
                  <span>{t.myProfileDesc}</span>
                </div>
              </button>

              <button
                type="button"
                className={`nav-dropdown-item ${currentScreen === 'settings' ? 'active' : ''}`}
                onClick={() => handleSelectItem('settings')}
              >
                <div className="nav-sub-icon">
                  <SettingsIcon size={17} />
                </div>
                <div className="nav-sub-text">
                  <strong>{t.settings}</strong>
                  <span>{t.settingsDesc}</span>
                </div>
              </button>

              <button
                type="button"
                className="nav-dropdown-item"
                onClick={handleLogoutAction}
                style={{ borderTop: '1px solid #e2e8f0', color: '#dc2626' }}
              >
                <div className="nav-sub-icon" style={{ color: '#dc2626', background: '#fef2f2' }}>
                  <LogOut size={17} />
                </div>
                <div className="nav-sub-text">
                  <strong style={{ color: '#dc2626' }}>{t.logout}</strong>
                  <span>{t.logoutDesc}</span>
                </div>
              </button>
            </div>
          )}
        </div>

        {isAdmin && (
          <button
            type="button"
            className={`nav-admin-pill ${currentScreen === 'admin' ? 'active' : ''}`}
            onClick={() => handleSelectItem('admin')}
          >
            <ShieldCheck size={14} />
            <span>{t.adminPanel}</span>
          </button>
        )}
      </div>
    </nav>
  );
}

export default Navbar;