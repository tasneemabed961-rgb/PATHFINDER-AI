// ★ Import React hooks, Lucide icons, API services, logo, and page styles.
import React, { useState, useEffect, useRef } from 'react';
import {
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Briefcase,
  TrendingUp,
  Compass,
  RefreshCw,
  GraduationCap,
  ArrowRight,
  ArrowLeft,
  AlertCircle,
  CheckCircle2,
  Check,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Award,
  Building2,
  Search,
  X,
  Cpu
} from 'lucide-react';
import logoImg from '../../assets/logo.jpg';
import './AuthPage.css';
import { registerUserApi, loginUserApi } from '../../utils/api';

const STATUS_OPTIONS = [
  {
    value: 'University Student',
    label: 'University Student',
    desc: 'Building skills alongside academic courses',
    icon: GraduationCap,
    suggestedGoal: 'Find an Internship'
  },
  {
    value: 'Fresh Graduate',
    label: 'Fresh Graduate',
    desc: 'Ready to land a first full-time role',
    icon: Award,
    suggestedGoal: 'Find a Job'
  },
  {
    value: 'Employed / Professional',
    label: 'Employed / Professional',
    desc: 'Upskilling or pivoting into a new domain',
    icon: Building2,
    suggestedGoal: 'Change My Career'
  },
  {
    value: 'Job Seeker',
    label: 'Job Seeker',
    desc: 'Actively preparing for technical & HR interviews',
    icon: Search,
    suggestedGoal: 'Find a Job'
  }
];

const GOALS_LIST = [
  {
    id: 'Find an Internship',
    label: 'Find an Internship',
    tag: 'Student Fast-Track',
    icon: GraduationCap,
    aiModule: 'Starter Coding Labs + HR Mock Interview',
    timeline: '7-Day Internship Sprint',
    focusTags: ['CV Readiness', 'Core Logic', 'STAR Basics']
  },
  {
    id: 'Find a Job',
    label: 'Find a Job',
    tag: 'Hiring Ready',
    icon: Briefcase,
    aiModule: 'Role Gap Radar + Technical Interview Simulator',
    timeline: '10-Day Offer Prep',
    focusTags: ['Role Matching', 'Technical Depth', 'Verified Proof']
  },
  {
    id: 'Improve My Skills',
    label: 'Improve My Skills',
    tag: 'Skill Mastery',
    icon: TrendingUp,
    aiModule: 'Adaptive Python, SQL & Networking Challenges',
    timeline: '7-Day Skill Boost',
    focusTags: ['Hands-On Labs', 'Code Quality', 'Skill Tree']
  },
  {
    id: 'Change My Career',
    label: 'Change My Career',
    tag: 'Smart Pivot',
    icon: RefreshCw,
    aiModule: 'Transferable Skill Mapping + Bridge Roadmap',
    timeline: '14-Day Transition Plan',
    focusTags: ['Bridge Skills', 'Portfolio Build', 'Career Pivot']
  },
  {
    id: 'Explore Career Paths',
    label: 'Explore Career Paths',
    tag: 'AI Discovery',
    icon: Compass,
    aiModule: 'Multi-Role Compatibility Diagnostic',
    timeline: '5-Day Discovery Track',
    focusTags: ['Strength Scan', 'Market Fit', 'Role Explorer']
  }
];

function AuthPage({ initialMode = 'signup', onBackToWelcome, onComplete }) {
  const [isLogin, setIsLogin] = useState(initialMode === 'login');
  const [showPassword, setShowPassword] = useState(false);
  const [statusMenuOpen, setStatusMenuOpen] = useState(false);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [currentStatus, setCurrentStatus] = useState('');
  const [selectedGoal, setSelectedGoal] = useState('');

  const [touched, setTouched] = useState({
    fullName: false,
    email: false,
    password: false,
    currentStatus: false
  });

  const [toast, setToast] = useState(null);
  const [shakeForm, setShakeForm] = useState(false);
  const statusDropdownRef = useRef(null);
  const statusListRef = useRef(null);

  useEffect(() => {
    setIsLogin(initialMode === 'login');
  }, [initialMode]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (statusDropdownRef.current && !statusDropdownRef.current.contains(event.target)) {
        setStatusMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 4200);
    return () => clearTimeout(timer);
  }, [toast]);

  const scrollStatusList = (direction) => {
    if (!statusListRef.current) return;
    statusListRef.current.scrollBy({
      top: direction === 'up' ? -95 : 95,
      behavior: 'smooth'
    });
  };

  const triggerToast = (type, title, message) => {
    setToast({ type, title, message, id: Date.now() });
  };

  const handleGoalPick = (goalId) => {
    setSelectedGoal(goalId);
  };

  const validateEmailStrict = (value) => {
    const trimmed = value.trim();
    if (!trimmed) return { valid: false, msg: 'Email address is required.' };
    if (!trimmed.includes('@')) {
      return { valid: false, msg: "Missing '@' symbol (e.g. student@university.edu)." };
    }
    const parts = trimmed.split('@');
    if (parts.length !== 2 || !parts[0]) {
      return { valid: false, msg: "Enter your username before '@'." };
    }
    if (!parts[1] || !parts[1].includes('.')) {
      return { valid: false, msg: "Add a valid domain after '@' (e.g. gmail.com)." };
    }
    const domainParts = parts[1].split('.');
    if (domainParts.some((p) => p.length === 0) || domainParts[domainParts.length - 1].length < 2) {
      return { valid: false, msg: 'Complete the domain extension (e.g. .com, .edu).' };
    }
    return { valid: true, msg: '' };
  };

  const getPasswordAnalysis = (pwd) => {
    if (!pwd) return { valid: false, level: 0, label: '', msg: 'Password is required (min 6 characters).' };
    if (pwd.length < 6) {
      return {
        valid: false,
        level: 1,
        label: 'Too Short',
        msg: `Add ${6 - pwd.length} more character${6 - pwd.length > 1 ? 's' : ''} (minimum 6).`
      };
    }
    const hasNumber = /\d/.test(pwd);
    const hasUpperOrSymbol = /[A-Z!@#$%^&*]/.test(pwd);
    if (pwd.length >= 8 && hasNumber && hasUpperOrSymbol) {
      return { valid: true, level: 3, label: 'Strong', msg: '' };
    }
    return { valid: true, level: 2, label: 'Good', msg: '' };
  };

  const nameValid = fullName.trim().length >= 2;
  const emailCheck = validateEmailStrict(email);
  const passwordCheck = getPasswordAnalysis(password);
  const statusValid = Boolean(currentStatus);

  const isAcademicEmail = emailCheck.valid && (email.toLowerCase().includes('.edu') || email.toLowerCase().includes('.ac.'));
  const accountStepCompleted = isLogin
    ? emailCheck.valid && passwordCheck.valid
    : nameValid && emailCheck.valid && passwordCheck.valid && statusValid;
  const goalStepCompleted = Boolean(selectedGoal);

  const activeGoalObj = GOALS_LIST.find((g) => g.id === selectedGoal) || null;
  const activeStatusObj = STATUS_OPTIONS.find((s) => s.value === currentStatus) || null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setTouched({
      fullName: true,
      email: true,
      password: true,
      currentStatus: true
    });

    if (!isLogin && !nameValid) {
      setShakeForm(true);
      setTimeout(() => setShakeForm(false), 450);
      triggerToast('error', 'Missing Full Name', 'Please enter your full name (at least 2 characters).');
      return;
    }

    if (!emailCheck.valid) {
      setShakeForm(true);
      setTimeout(() => setShakeForm(false), 450);
      triggerToast('error', 'Invalid Email Format', emailCheck.msg);
      return;
    }

    if (!passwordCheck.valid) {
      setShakeForm(true);
      setTimeout(() => setShakeForm(false), 450);
      triggerToast('error', 'Weak Password', passwordCheck.msg);
      return;
    }

    if (!isLogin && !statusValid) {
      setShakeForm(true);
      setTimeout(() => setShakeForm(false), 450);
      triggerToast('error', 'Current Status Needed', 'Select your current academic or career status.');
      return;
    }

    if (!isLogin && !goalStepCompleted) {
      setShakeForm(true);
      setTimeout(() => setShakeForm(false), 450);
      triggerToast('error', 'Choose Your Main Goal', 'Select one of the 5 career paths on the right panel.');
      return;
    }

    let seedSkills = [];
    try {
      const seedRaw = localStorage.getItem('pathfinder_seed');
      if (seedRaw) {
        const parsedSeed = JSON.parse(seedRaw);
        if (parsedSeed && Array.isArray(parsedSeed.suggestedSkills)) {
          seedSkills = parsedSeed.suggestedSkills;
        }
      }
    } catch {
      seedSkills = [];
    }

    try {
      const response = isLogin
        ? await loginUserApi({
            email: email.trim(),
            password
          })
        : await registerUserApi({
            fullName: fullName.trim(),
            email: email.trim(),
            password,
            currentStatus,
            goal: selectedGoal || 'Improve My Skills',
            skills: seedSkills
          });

      // Store verified JWT token & user profile
      localStorage.setItem('pathfinder_token', response.token);
      localStorage.setItem('pathfinder_user', JSON.stringify(response.user));

      triggerToast(
        'success',
        isLogin ? 'Welcome Back!' : 'Workspace Calibrated!',
        isLogin
          ? 'Signing you into your Dashboard...'
          : `Account saved to MySQL! Complete your profile to calibrate your AI score...`
      );

      // Login goes straight to Dashboard ('dashboard'); Sign Up goes to Profile setup ('profile')
      const nextDestination = isLogin ? 'dashboard' : 'profile';
      if (onComplete) {
        setTimeout(() => onComplete(nextDestination), 850);
      }
    } catch (err) {
      setShakeForm(true);
      setTimeout(() => setShakeForm(false), 450);
      triggerToast(
        'error',
        isLogin ? 'Login Failed' : 'Registration Failed',
        err.message || 'Invalid credentials or server error.'
      );
    }
  };

  return (
    <div className="auth-page-wrapper">
      {toast && (
        <div className={`auth-toast ${toast.type}`} role="alert">
          <div className="auth-toast-icon">
            {toast.type === 'error' ? <AlertCircle size={18} /> : <CheckCircle2 size={18} />}
          </div>
          <div className="auth-toast-body">
            <strong>{toast.title}</strong>
            <span>{toast.message}</span>
          </div>
          <button
            type="button"
            className="auth-toast-close"
            onClick={() => setToast(null)}
            aria-label="Close notification"
          >
            <X size={15} />
          </button>
        </div>
      )}

      <div className="auth-container-card">
        {/* Clean unauthenticated top bar: only Back to Welcome + Sign Up / Log In toggle */}
        <header className="auth-top-bar">
          <div className="auth-brand" onClick={onBackToWelcome} title="Back to Welcome Page">
            <img src={logoImg} alt="PATHFINDER AI" className="auth-logo" />
            <div>
              <h2 className="auth-brand-title">PATHFINDER AI</h2>
              <span className="auth-brand-sub">Your Skills. Your Future.</span>
            </div>
          </div>

          <div className="auth-nav-pills">
            {onBackToWelcome && (
              <button
                type="button"
                className="auth-nav-btn"
                onClick={onBackToWelcome}
              >
                <ArrowLeft size={14} />
                <span>Welcome</span>
              </button>
            )}

            <button
              type="button"
              className={`auth-nav-btn ${!isLogin ? 'active' : ''}`}
              onClick={() => {
                setIsLogin(false);
                setToast(null);
              }}
            >
              <span>Sign Up</span>
            </button>

            <button
              type="button"
              className={`auth-nav-btn ${isLogin ? 'active' : ''}`}
              onClick={() => {
                setIsLogin(true);
                setToast(null);
              }}
            >
              <span>Log In</span>
            </button>
          </div>
        </header>

        <div className="auth-grid">
          <div className={`auth-left-panel ${shakeForm ? 'auth-shake' : ''}`}>
            <h1 className="auth-heading">
              {isLogin ? 'Welcome Back' : 'Create an Account'}
            </h1>

            {!isLogin && (
              <div className="stepper-bar">
                <div className={`step-item ${accountStepCompleted ? 'completed' : 'active'}`}>
                  <div className="step-circle">
                    {accountStepCompleted ? <Check size={15} strokeWidth={3} /> : '1'}
                  </div>
                  <span>Account</span>
                </div>
                <div className={`step-line ${accountStepCompleted ? 'filled' : ''}`}></div>
                <div
                  className={`step-item ${
                    goalStepCompleted ? 'completed' : accountStepCompleted ? 'active' : ''
                  }`}
                >
                  <div className="step-circle">
                    {goalStepCompleted ? <Check size={15} strokeWidth={3} /> : '2'}
                  </div>
                  <span>Goal</span>
                </div>
                <div className={`step-line ${goalStepCompleted ? 'filled' : ''}`}></div>
                <div className="step-item" title="Unlocks after account creation">
                  <div className="step-circle">3</div>
                  <span>Profile</span>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="auth-form" noValidate>
              {!isLogin && (
                <div className="field-block">
                  <div
                    className={`input-group ${
                      touched.fullName ? (nameValid ? 'valid' : 'invalid') : ''
                    }`}
                  >
                    <User size={18} className="input-icon" />
                    <input
                      type="text"
                      placeholder="Full Name"
                      value={fullName}
                      onBlur={() => setTouched((prev) => ({ ...prev, fullName: true }))}
                      onChange={(e) => {
                        setFullName(e.target.value);
                        if (!touched.fullName) setTouched((prev) => ({ ...prev, fullName: true }));
                      }}
                    />
                    {nameValid && <CheckCircle2 size={16} className="field-valid-badge" />}
                  </div>
                  {touched.fullName && !nameValid && (
                    <span className="field-error-text">
                      <AlertCircle size={12} /> Please enter your full name (min 2 characters).
                    </span>
                  )}
                </div>
              )}

              <div className="field-block">
                <div
                  className={`input-group ${
                    email.length > 0 || touched.email
                      ? emailCheck.valid
                        ? 'valid'
                        : 'invalid'
                      : ''
                  }`}
                >
                  <Mail size={18} className="input-icon" />
                  <input
                    type="email"
                    placeholder="Email Address"
                    value={email}
                    onBlur={() => setTouched((prev) => ({ ...prev, email: true }))}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (!touched.email) setTouched((prev) => ({ ...prev, email: true }));
                    }}
                  />
                  {emailCheck.valid && <CheckCircle2 size={16} className="field-valid-badge" />}
                </div>
                {(email.length > 0 || touched.email) && !emailCheck.valid && (
                  <span className="field-error-text">
                    <AlertCircle size={12} /> {emailCheck.msg}
                  </span>
                )}
                {isAcademicEmail && !isLogin && (
                  <span className="field-smart-hint">
                    <Sparkles size={12} /> Academic email detected — student internship tracks prioritized!
                  </span>
                )}
              </div>

              <div className="field-block">
                <div
                  className={`input-group ${
                    password.length > 0 || touched.password
                      ? passwordCheck.valid
                        ? 'valid'
                        : 'invalid'
                      : ''
                  }`}
                >
                  <Lock size={18} className="input-icon" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Password"
                    value={password}
                    onBlur={() => setTouched((prev) => ({ ...prev, password: true }))}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (!touched.password) setTouched((prev) => ({ ...prev, password: true }));
                    }}
                  />
                  <button
                    type="button"
                    className="toggle-password-btn"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>

                {password.length > 0 && (
                  <div className="pwd-meter-row">
                    <div className="pwd-bars">
                      <span className={`pwd-seg level-${passwordCheck.level} active`}></span>
                      <span
                        className={`pwd-seg level-${passwordCheck.level} ${
                          passwordCheck.level >= 2 ? 'active' : ''
                        }`}
                      ></span>
                      <span
                        className={`pwd-seg level-${passwordCheck.level} ${
                          passwordCheck.level >= 3 ? 'active' : ''
                        }`}
                      ></span>
                    </div>
                    <span className={`pwd-strength-label level-${passwordCheck.level}`}>
                      {passwordCheck.label}
                    </span>
                  </div>
                )}

                {(password.length > 0 || touched.password) && !passwordCheck.valid && (
                  <span className="field-error-text">
                    <AlertCircle size={12} /> {passwordCheck.msg}
                  </span>
                )}
              </div>

              {!isLogin && (
                <div className="field-block" ref={statusDropdownRef}>
                  <div
                    className={`custom-status-trigger ${statusMenuOpen ? 'open' : ''} ${
                      touched.currentStatus && !statusValid ? 'invalid' : statusValid ? 'valid' : ''
                    }`}
                    onClick={() => {
                      setStatusMenuOpen(!statusMenuOpen);
                      setTouched((prev) => ({ ...prev, currentStatus: true }));
                    }}
                    role="button"
                    tabIndex={0}
                  >
                    <div className="status-trigger-left">
                      {activeStatusObj ? (
                        <activeStatusObj.icon size={18} className="status-active-icon" />
                      ) : (
                        <GraduationCap size={18} className="status-placeholder-icon" />
                      )}
                      <span className={activeStatusObj ? 'status-chosen-text' : 'status-placeholder-text'}>
                        {activeStatusObj ? activeStatusObj.label : 'Current Status'}
                      </span>
                    </div>
                    <ChevronDown
                      size={17}
                      className={`status-chevron ${statusMenuOpen ? 'rotated' : ''}`}
                    />
                  </div>

                  {statusMenuOpen && (
                    <div className="custom-status-menu">
                      <button
                        type="button"
                        className="status-scroll-btn"
                        onClick={() => scrollStatusList('up')}
                        aria-label="Scroll up"
                      >
                        <ChevronUp size={15} />
                      </button>

                      <div className="custom-status-scroll-list" ref={statusListRef}>
                        {STATUS_OPTIONS.map((opt) => {
                          const OptIcon = opt.icon;
                          const isChosen = currentStatus === opt.value;
                          return (
                            <div
                              key={opt.value}
                              className={`status-menu-item ${isChosen ? 'chosen' : ''}`}
                              onClick={() => {
                                setCurrentStatus(opt.value);
                                setStatusMenuOpen(false);
                                if (!selectedGoal) {
                                  setSelectedGoal(opt.suggestedGoal);
                                }
                              }}
                            >
                              <div className="status-item-icon">
                                <OptIcon size={16} />
                              </div>
                              <div className="status-item-info">
                                <strong>{opt.label}</strong>
                                <span>{opt.desc}</span>
                              </div>
                              {isChosen && <Check size={15} className="status-check" />}
                            </div>
                          );
                        })}
                      </div>

                      <button
                        type="button"
                        className="status-scroll-btn"
                        onClick={() => scrollStatusList('down')}
                        aria-label="Scroll down"
                      >
                        <ChevronDown size={15} />
                      </button>
                    </div>
                  )}

                  {touched.currentStatus && !statusValid && !statusMenuOpen && (
                    <span className="field-error-text">
                      <AlertCircle size={12} /> Please select your current status.
                    </span>
                  )}
                </div>
              )}

              <button type="submit" className="btn-auth-submit">
                <span>
                  {isLogin
                    ? 'Log In to Dashboard'
                    : selectedGoal
                    ? `Create Account & Continue`
                    : 'Create Account & Next'}
                </span>
                <ArrowRight size={18} />
              </button>
            </form>

            <p className="auth-switch-text">
              {isLogin ? "Don't have an account? " : 'Already have an account? '}
              <button
                type="button"
                className="auth-switch-link"
                onClick={() => {
                  setIsLogin(!isLogin);
                  setToast(null);
                  setTouched({
                    fullName: false,
                    email: false,
                    password: false,
                    currentStatus: false
                  });
                }}
              >
                {isLogin ? 'Sign Up' : 'Log In'}
              </button>
            </p>
          </div>

          <div className="auth-right-panel">
            <div className="goals-header-row">
              <div>
                <h2 className="goals-heading">What is your main goal?</h2>
                <p className="goals-subtext">
                  Select the path that best matches your current ambition.
                </p>
              </div>
              {selectedGoal && (
                <span className="goal-selected-pill">
                  <Check size={12} /> Selected
                </span>
              )}
            </div>

            <div className="goals-list">
              {GOALS_LIST.map((goal) => {
                const IconComponent = goal.icon;
                const isSelected = selectedGoal === goal.id;
                const isRecommended =
                  !selectedGoal && activeStatusObj && activeStatusObj.suggestedGoal === goal.id;
                return (
                  <label
                    key={goal.id}
                    className={`goal-option-card ${isSelected ? 'selected' : ''} ${
                      isRecommended ? 'recommended' : ''
                    }`}
                    onClick={() => handleGoalPick(goal.id)}
                  >
                    <input
                      type="radio"
                      name="careerGoal"
                      value={goal.id}
                      checked={isSelected}
                      onChange={() => handleGoalPick(goal.id)}
                      className="hidden-radio"
                    />
                    <div className="goal-icon-box">
                      <IconComponent size={18} />
                    </div>
                    <div className="goal-text-wrap">
                      <span className="goal-label-text">{goal.label}</span>
                      <span className="goal-mini-tag">{goal.tag}</span>
                    </div>
                    <div className={`goal-radio-indicator ${isSelected ? 'checked' : ''}`}>
                      {isSelected && <Check size={13} strokeWidth={3} />}
                    </div>
                  </label>
                );
              })}
            </div>

            <div className={`ai-calibration-card ${activeGoalObj ? 'active' : ''}`}>
              <div className="ai-cal-top">
                <span className="ai-cal-badge">
                  <Cpu size={13} /> AI WORKSPACE CALIBRATION
                </span>
                {activeGoalObj && <span className="ai-cal-time">{activeGoalObj.timeline}</span>}
              </div>

              {activeGoalObj ? (
                <div className="ai-cal-body" key={activeGoalObj.id}>
                  <p className="ai-cal-module">{activeGoalObj.aiModule}</p>
                  <div className="ai-cal-tags">
                    {activeGoalObj.focusTags.map((tag) => (
                      <span key={tag} className="ai-cal-tag">{tag}</span>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="ai-cal-placeholder">
                  Pick any goal above to preview your personalized AI training track.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AuthPage;