import React, { useState } from 'react';
import { Globe, ArrowRight, Target, TrendingUp, Briefcase } from 'lucide-react';
import logoImg from './assets/logo.jpg';
import heroBgImg from './assets/hero-bg.jpg';
import './Welcome.css';

function Welcome() {
  const [langDropdown, setLangDropdown] = useState(false);
  const [currentLang, setCurrentLang] = useState('EN');

  const handleGetStarted = () => {
    alert('Welcome to PATHFINDER AI! Navigating to Get Started...');
  };

  const handleLogin = () => {
    alert('Navigating to Log In screen...');
  };

  return (
    <div className="welcome-page-wrapper">
      <div className="welcome-browser-window">
        
        {/* 1. Navigation Bar */}
        <nav className="welcome-navbar">
          <div className="nav-brand-group">
            <img src={logoImg} alt="PATHFINDER AI Logo" className="nav-logo-img" />
            <div className="nav-title-container">
              <h1 className="nav-brand-name">PATHFINDER AI</h1>
              <p className="nav-brand-tagline">Your Skills. Your Future.</p>
            </div>
          </div>

          <div className="nav-right">
            <div 
              className="lang-selector" 
              onClick={() => setLangDropdown(!langDropdown)}
            >
              <Globe size={16} className="globe-icon" />
              <span>{currentLang}</span>
              <span className="dropdown-arrow">▾</span>
              
              {langDropdown && (
                <div className="lang-menu">
                  <div onClick={() => setCurrentLang('EN')}>English (EN)</div>
                  <div onClick={() => setCurrentLang('AR')}>العربية (AR)</div>
                </div>
              )}
            </div>
          </div>
        </nav>

        {/* 2. Hero Section with Real Background Image */}
        <div 
          className="hero-section" 
          style={{ backgroundImage: `linear-gradient(to right, rgba(16, 31, 85, 0.85) 40%, rgba(16, 31, 85, 0.3) 100%), url(${heroBgImg})` }}
        >
          <div className="hero-content">
            <h1 className="hero-heading">
              Your Skills.<br />
              Your Future.<br />
              <span className="highlight-path">Your Path.</span>
            </h1>
            
            <p className="hero-description">
              Discover your strengths, practice real-world skills, and find career opportunities that fit you.
            </p>
            
            <div className="hero-actions">
              <button className="btn-get-started" onClick={handleGetStarted}>
                Get Started <ArrowRight size={18} />
              </button>
              <button className="btn-login" onClick={handleLogin}>
                Log In
              </button>
            </div>

            <div className="hero-footer-login-text">
              Already have an account? <span onClick={handleLogin} className="login-link">Log In</span>
            </div>
          </div>
        </div>

        {/* 3. Features Section (3 Equal Cards) */}
        <div className="features-section">
          <div className="feature-card">
            <div className="feature-icon-circle blue-bg">
              <Target size={24} color="#6847F5" />
            </div>
            <h3>Assess Skills</h3>
            <p>Discover your strengths with smart assessments.</p>
          </div>

          <div className="feature-card">
            <div className="feature-icon-circle purple-bg">
              <TrendingUp size={24} color="#8B6CFF" />
            </div>
            <h3>Grow Skills</h3>
            <p>Get personalized learning and practical challenges.</p>
          </div>

          <div className="feature-card">
            <div className="feature-icon-circle green-bg">
              <Briefcase size={24} color="#10B981" />
            </div>
            <h3>Explore Careers</h3>
            <p>Find the best opportunities for your goals.</p>
          </div>
        </div>

        {/* 4. Bottom Footer Note */}
        <div className="welcome-bottom-footer">
          <span>Already have an account? <a href="#login" onClick={(e) => { e.preventDefault(); handleLogin(); }}>Log In</a></span>
        </div>

      </div>
    </div>
  );
}

export default Welcome;