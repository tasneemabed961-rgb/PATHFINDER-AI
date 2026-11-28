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
  Award
} from 'lucide-react';
import logoImg from '../assets/logo.jpg';
import './Navbar.css';

function Navbar({ currentScreen, onNavigate }) {
  const [openDropdown, setOpenDropdown] = useState(null);
  const navRef = useRef(null);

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
      label: 'Assess & Practice',
      icon: Sparkles,
      screens: ['assessments', 'interviews'],
      items: [
        {
          id: 'assessments',
          label: 'Skill Testing',
          desc: 'Adaptive exams by specialization',
          icon: ClipboardCheck
        },
        {
          id: 'interviews',
          label: 'AI Interview Simulator',
          desc: 'Mock technical & HR interviews',
          icon: MessageSquare
        }
      ]
    },
    {
      id: 'growth',
      label: 'Growth & Roadmap',
      icon: TrendingUp,
      screens: ['skilltree', 'learning'],
      items: [
        {
          id: 'skilltree',
          label: 'Interactive Skill Tree',
          desc: 'Track unlocked & next skill nodes',
          icon: Network
        },
        {
          id: 'learning',
          label: '7-Day Learning Roadmap',
          desc: 'Daily tasks, courses & mini projects',
          icon: BookOpen
        }
      ]
    },
    {
      id: 'career',
      label: 'Career & Showcase',
      icon: Award,
      screens: ['careers', 'jobs', 'portfolio'],
      items: [
        {
          id: 'careers',
          label: 'Career Path Simulator',
          desc: 'Evidence-based career matching',
          icon: Compass
        },
        {
          id: 'jobs',
          label: 'Smart Job Matching',
          desc: 'Ranked roles & application tracker',
          icon: Briefcase
        },
        {
          id: 'portfolio',
          label: 'Verified Digital Portfolio',
          desc: 'Shareable credentials & PDF export',
          icon: FolderCheck
        }
      ]
    }
  ];

  const handleSelectItem = (screenId) => {
    setOpenDropdown(null);
    onNavigate(screenId);
  };

  const isAccountActive = ['profile', 'settings'].includes(currentScreen);

  return (
    <nav className="main-navbar" ref={navRef}>
      <div
        className="navbar-brand"
        onClick={() => handleSelectItem('dashboard')}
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
          <span>Home</span>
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
        <div className="nav-dropdown-wrapper">
          <button
            type="button"
            className={`nav-account-btn ${isAccountActive ? 'active' : ''}`}
            onClick={() => setOpenDropdown(openDropdown === 'account' ? null : 'account')}
          >
            <User size={16} />
            <span>Account</span>
            <ChevronDown
              size={14}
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
                  <strong>My Profile</strong>
                  <span>Skills, education & credentials</span>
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
                  <strong>Profile & Settings</strong>
                  <span>Privacy, notifications & data</span>
                </div>
              </button>
            </div>
          )}
        </div>

        <button
          type="button"
          className={`nav-admin-pill ${currentScreen === 'admin' ? 'active' : ''}`}
          onClick={() => handleSelectItem('admin')}
        >
          <ShieldCheck size={15} />
          <span>Admin</span>
        </button>
      </div>
    </nav>
  );
}

export default Navbar;