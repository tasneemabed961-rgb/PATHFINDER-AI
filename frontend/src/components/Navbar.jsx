import React from 'react';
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
  User
} from 'lucide-react';

import logoImg from '../assets/logo.jpg';
import './Navbar.css';

function Navbar({ currentScreen, onNavigate }) {
  const navItems = [
    { id: 'dashboard', label: 'Home', icon: Home },
    { id: 'assessments', label: 'Assessments', icon: ClipboardCheck },
    { id: 'interviews', label: 'Interviews', icon: MessageSquare },
    { id: 'skilltree', label: 'Skill Tree', icon: Network },
    { id: 'learning', label: 'Learning', icon: BookOpen },
    { id: 'careers', label: 'Careers', icon: Compass },
    { id: 'jobs', label: 'Jobs', icon: Briefcase },
    { id: 'portfolio', label: 'Portfolio', icon: FolderCheck },
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'settings', label: 'Settings', icon: SettingsIcon },
    { id: 'admin', label: 'Admin', icon: ShieldCheck }
  ];

  return (
    <nav className="main-navbar">
      <div
        className="navbar-brand"
        onClick={() => onNavigate('dashboard')}
        style={{ cursor: 'pointer' }}
      >
        <img src={logoImg} alt="Pathfinder Logo" />
        <span>PATHFINDER AI</span>
      </div>

      <div className="navbar-links">
        {navItems.map((item) => {
          const Icon = item.icon;

          return (
            <button
              key={item.id}
              className={`navbar-link ${
                currentScreen === item.id ? 'active' : ''
              }`}
              onClick={() => onNavigate(item.id)}
            >
              <Icon size={16} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

export default Navbar;