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
  Cpu,
  Home,
  UserCircle
} from 'lucide-react';
import logoImg from './assets/logo.jpg';
import './AuthPage.css';
import { registerUserApi, loginUserApi } from './utils/api';

// ★ Define the available academic and career statuses and suggest a suitable goal for each status.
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

// ★ Define the five career goals and the AI learning tracks associated with each goal.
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

// ★ Initialize the authentication page and manage all user inputs, selections, and interface states.
function AuthPage({ initialMode = 'signup', onBackToWelcome, onComplete, onGoToProfile }) {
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

  // ★ Restore previously saved user information from localStorage when the authentication page loads.
  useEffect(() => {
    try {
      const raw = localStorage.getItem('pathfinder_user');
      if (raw) {
        const saved = JSON.parse(raw);
        if (saved) {
          if (saved.fullName) setFullName(saved.fullName);
          if (saved.email) setEmail(saved.email);
          if (saved.currentStatus && saved.currentStatus !== 'Returning User') {
            setCurrentStatus(saved.currentStatus);
          }
          if (saved.goal) setSelectedGoal(saved.goal);
        }
      }
    } catch {
      setSelectedGoal('');
    }
  }, []);

  // ★ Close the status dropdown when the user clicks outside the dropdown area.
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (statusDropdownRef.current && !statusDropdownRef.current.contains(event.target)) {
        setStatusMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // ★ Automatically dismiss toast notifications after a short delay and clean up the timer.
  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 4200);
    return () => clearTimeout(timer);
  }, [toast]);

  // ★ Scroll the status options list smoothly upward or downward when the user clicks the navigation arrows.
  const scrollStatusList = (direction) => {
    if (!statusListRef.current) return;
    statusListRef.current.scrollBy({
      top: direction === 'up' ? -95 : 95,
      behavior: 'smooth'
    });
  };

  // ★ Create and display a toast notification with its type, title, message, and unique identifier.
  const triggerToast = (type, title, message) => {
    setToast({ type, title, message, id: Date.now() });
  };

  // ★ Save the user's current form information and selections to localStorage without removing existing user data.
  const persistDraftState = (nextGoal, nextStatus) => {
    try {
      const raw = localStorage.getItem('pathfinder_user');
      const existing = raw ? JSON.parse(raw) : {};
      const updated = {
        ...existing,
        fullName: fullName.trim() || existing.fullName || '',
        email: email.trim() || existing.email || '',
        currentStatus: nextStatus !== undefined ? nextStatus : currentStatus || existing.currentStatus || '',
        goal: nextGoal !== undefined ? nextGoal : selectedGoal || existing.goal || ''
      };
      localStorage.setItem('pathfinder_user', JSON.stringify(updated));
    } catch {
      return;
    }
  };

  // ★ Update the selected career goal and immediately save the new selection to localStorage.
  const handleGoalPick = (goalId) => {
    setSelectedGoal(goalId);
    persistDraftState(goalId, currentStatus);
  };

  // ★ Prepare a complete user data object, preserve existing profile information, save it, and navigate to the Profile page.
  const handleNavigateToProfile = () => {
    let existingUser = null;
    try {
      const raw = localStorage.getItem('pathfinder_user');
      if (raw) existingUser = JSON.parse(raw);
    } catch {
      existingUser = null;
    }

    const userPayload = {
      ...(existingUser || {}),
      fullName: fullName.trim() || (existingUser && existingUser.fullName) || 'Maryam',
      email: email.trim() || (existingUser && existingUser.email) || 'maryam@pathfinder.ai',
      currentStatus: currentStatus || (existingUser && existingUser.currentStatus) || 'University Student',
      goal: selectedGoal || (existingUser && existingUser.goal) || 'Improve My Skills',
      skills: (existingUser && existingUser.skills) || ['Python', 'SQL', 'Problem Solving']
    };

    localStorage.setItem('pathfinder_user', JSON.stringify(userPayload));

    if (onGoToProfile) {
      onGoToProfile(userPayload);
    } else if (onComplete) {
      onComplete(userPayload);
    }
  };

  const validateEmailStrict = (value) => {
    // ★ Validate the email address by checking required content, the @ symbol, username, domain, and domain extension.
    const trimmed = value.trim();
    if (!trimmed) return { valid: false, msg: 'Email address is required.' };
    if (!trimmed.includes('@')) {
      return { valid: false, msg: "Missing '@' symbol (e.g. maryam@university.edu)." };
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
    // ★ Analyze password length and character requirements, then return its validity level, strength label, and feedback message.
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

  // ★ Calculate field validity, detect academic email addresses, track step completion, and identify the selected status and goal objects.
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

  // ★ Handle form submission, validate inputs, authenticate with MySQL backend, and launch workspace.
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

      // ★ Store JWT token and normalized user object locally
      localStorage.setItem('pathfinder_token', response.token);
      localStorage.setItem('pathfinder_user', JSON.stringify(response.user));

      triggerToast(
        'success',
        isLogin ? 'Welcome Back!' : 'Workspace Calibrated!',
        isLogin
          ? 'Signing you into your AI career dashboard...'
          : `Account saved to MySQL! Launching your "${selectedGoal}" path...`
      );

      if (onComplete) {
        setTimeout(() => onComplete(response.user), 1000);
      }
    } catch (err) {
      setShakeForm(true);
      setTimeout(() => setShakeForm(false), 450);
      triggerToast(
        'error',
        isLogin ? 'Login Failed' : 'Registration Failed',
        err.message || 'Could not connect to server.'
      );
    }
  };

  // ★ Render the main authentication page wrapper and conditionally display success or error toast notifications.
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
        {/* ★ Render the PATHFINDER AI branding and navigation controls for returning home or proceeding to the Profile page. */}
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
                onClick={() => {
                  persistDraftState();
                  onBackToWelcome();
                }}
              >
                <ArrowLeft size={14} />
                <Home size={14} />
                <span>Home</span>
              </button>
            )}

            <span className="auth-nav-btn active">
              <span>Account & Goal</span>
            </span>

            <button
              type="button"
              className="auth-nav-btn next-step"
              onClick={handleNavigateToProfile}
            >
              <UserCircle size={14} />
              <span>Profile</span>
              <ArrowRight size={14} />
            </button>
          </div>
        </header>

        {/* ★ Divide the authentication interface into a left-side account form and a right-side career goal selection panel. */}
        <div className="auth-grid">
          <div className={`auth-left-panel ${shakeForm ? 'auth-shake' : ''}`}>
            {/* ★ Display a dynamic page heading and a three-step progress indicator during account creation. */}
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
                <div
                  className="step-item clickable-step"
                  onClick={handleNavigateToProfile}
                  title="Go to Profile"
                >
                  <div className="step-circle">3</div>
                  <span>Profile</span>
                </div>
              </div>
            )}

            {/* ★ Render the authentication form and connect its submission to the handleSubmit validation and processing function. */}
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
                  {/* ★ Render the email input field, validate its format dynamically, and display academic email feedback when applicable. */}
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
                  {/* ★ Render the password field with visibility control, dynamic strength indicators, and validation feedback. */}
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

              {/* ★ Display a custom dropdown for selecting the user's current academic or professional status. */}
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
                      {/* ★ Provide navigation buttons that smoothly scroll through the available status options. */}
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
                                const nextGoal = selectedGoal || opt.suggestedGoal;
                                if (!selectedGoal) {
                                  setSelectedGoal(opt.suggestedGoal);
                                }
                                persistDraftState(nextGoal, opt.value);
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

              {/* ★ Submit the authentication form and dynamically update the button label based on the selected mode and career goal. */}
              <button type="submit" className="btn-auth-submit">
                <span>
                  {isLogin
                    ? 'Log In to Workspace'
                    : selectedGoal
                    ? `Continue with "${selectedGoal}"`
                    : 'Create Account & Next'}
                </span>
                <ArrowRight size={18} />
              </button>
            </form>

            <p className="auth-switch-text">
              {isLogin ? "Don't have an account? " : 'Already have an account? '}
              {/* ★ Allow users to switch between sign-up and login modes while resetting notification and field-interaction states. */}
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

          {/* ★ Render the career goal selection panel and display the user's current selection status. */}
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
              {/* ★ Generate selectable career goal cards dynamically and visually distinguish selected and recommended goals. */}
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

            {/* ★ Display a personalized career track preview with its suggested AI modules, timeline, and focus areas based on the selected goal. */}
            <div className={`ai-calibration-card ${activeGoalObj ? 'active' : ''}`}>
              <div className="ai-cal-top">
                <span className="ai-cal-badge">
                  <Cpu size={13} /> AI WORKSPACE CALIBRATION
                </span>
                {activeGoalObj && <span className="ai-cal-time">{activeGoalObj.timeline}</span>}
              </div>

              {activeGoalObj ? (
                <div className="ai-cal-body" key={activeGoalObj.id}>
                  <p className="ai-cal-module">
                    <strong>Unlocked Track:</strong> {activeGoalObj.aiModule}
                  </p>
                  <div className="ai-cal-tags">
                    {activeGoalObj.focusTags.map((tag) => (
                      <span key={tag}>{tag}</span>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="ai-cal-placeholder">
                  Pick a goal above to preview the AI assessments, interview tracks, and roadmap
                  we will prepare for you.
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