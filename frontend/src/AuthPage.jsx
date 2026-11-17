import React, { useState } from 'react';
import {
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Briefcase,
  Heart,
  Compass,
  RefreshCw,
  GraduationCap,
  ArrowRight,
  AlertCircle,
  CheckCircle2
} from 'lucide-react';
import logoImg from './assets/logo.jpg';
import './AuthPage.css';

function AuthPage({ initialMode = 'signup', onBackToWelcome, onComplete }) {
  const [isLogin, setIsLogin] = useState(initialMode === 'login');
  const [showPassword, setShowPassword] = useState(false);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [currentStatus, setCurrentStatus] = useState('');
  const [selectedGoal, setSelectedGoal] = useState('Improve My Skills');

  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const goalsList = [
    { id: 'Find an Internship', label: 'Find an Internship', icon: GraduationCap },
    { id: 'Find a Job', label: 'Find a Job', icon: Briefcase },
    { id: 'Improve My Skills', label: 'Improve My Skills', icon: Heart },
    { id: 'Change My Career', label: 'Change My Career', icon: RefreshCw },
    { id: 'Explore Career Paths', label: 'Explore Career Paths', icon: Compass }
  ];

  const validateEmail = (emailValue) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailValue);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (!isLogin && !fullName.trim()) {
      setError('Please enter your Full Name.');
      return;
    }

    if (!email.trim() || !validateEmail(email)) {
      setError('Please enter a valid Email Address.');
      return;
    }

    if (!password || password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    if (!isLogin && !currentStatus) {
      setError('Please select your Current Status.');
      return;
    }

    if (!isLogin && !selectedGoal) {
      setError('Please choose your main career goal on the right.');
      return;
    }

    const userData = {
      fullName: isLogin ? email.split('@')[0] : fullName,
      email,
      currentStatus: isLogin ? 'Returning User' : currentStatus,
      goal: selectedGoal
    };
    localStorage.setItem('pathfinder_user', JSON.stringify(userData));

    setSuccessMsg(
      isLogin
        ? `Welcome back! Goal set to: ${selectedGoal}`
        : `Account created for ${fullName}! Goal saved: ${selectedGoal}`
    );

    if (onComplete) {
      setTimeout(() => onComplete(userData), 1000);
    }
  };

  return (
    <div className="auth-page-wrapper">
      <div className="auth-container-card">
        <header className="auth-top-bar">
          <div className="auth-brand" onClick={onBackToWelcome} title="Back to Welcome Page">
            <img src={logoImg} alt="PATHFINDER AI" className="auth-logo" />
            <div>
              <h2 className="auth-brand-title">PATHFINDER AI</h2>
              <span className="auth-brand-sub">Your Skills. Your Future.</span>
            </div>
          </div>

          {onBackToWelcome && (
            <button type="button" className="btn-back-home" onClick={onBackToWelcome}>
              ← Back to Home
            </button>
          )}
        </header>

        <div className="auth-grid">
          <div className="auth-left-panel">
            <h1 className="auth-heading">
              {isLogin ? 'Welcome Back' : 'Create an Account'}
            </h1>

            {!isLogin && (
              <div className="stepper-bar">
                <div className="step-item active">
                  <div className="step-circle">1</div>
                  <span>Account</span>
                </div>
                <div className="step-line"></div>
                <div className={`step-item ${selectedGoal ? 'completed' : ''}`}>
                  <div className="step-circle">2</div>
                  <span>Goal</span>
                </div>
                <div className="step-line"></div>
                <div className="step-item">
                  <div className="step-circle">3</div>
                  <span>Profile</span>
                </div>
              </div>
            )}

            {error && (
              <div className="auth-alert error">
                <AlertCircle size={16} />
                <span>{error}</span>
              </div>
            )}

            {successMsg && (
              <div className="auth-alert success">
                <CheckCircle2 size={16} />
                <span>{successMsg}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="auth-form" noValidate>
              {!isLogin && (
                <div className="input-group">
                  <User size={18} className="input-icon" />
                  <input
                    type="text"
                    placeholder="Full Name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                  />
                </div>
              )}

              <div className="input-group">
                <Mail size={18} className="input-icon" />
                <input
                  type="email"
                  placeholder="Email Address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className="input-group">
                <Lock size={18} className="input-icon" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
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

              {!isLogin && (
                <div className="input-group">
                  <GraduationCap size={18} className="input-icon" />
                  <select
                    value={currentStatus}
                    onChange={(e) => setCurrentStatus(e.target.value)}
                    className={!currentStatus ? 'placeholder-selected' : ''}
                  >
                    <option value="" disabled>
                      Current Status
                    </option>
                    <option value="University Student">University Student</option>
                    <option value="Fresh Graduate">Fresh Graduate</option>
                    <option value="Employed / Professional">Employed / Professional</option>
                    <option value="Job Seeker">Job Seeker</option>
                  </select>
                </div>
              )}

              <button type="submit" className="btn-auth-submit">
                <span>{isLogin ? 'Log In' : 'Create Account & Next'}</span>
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
                  setError('');
                  setSuccessMsg('');
                }}
              >
                {isLogin ? 'Sign Up' : 'Log In'}
              </button>
            </p>
          </div>

          <div className="auth-right-panel">
            <h2 className="goals-heading">What is your main goal?</h2>
            <p className="goals-subtext">
              Select the path that best matches your current ambition.
            </p>

            <div className="goals-list">
              {goalsList.map((goal) => {
                const IconComponent = goal.icon;
                const isSelected = selectedGoal === goal.id;
                return (
                  <label
                    key={goal.id}
                    className={`goal-option-card ${isSelected ? 'selected' : ''}`}
                    onClick={() => setSelectedGoal(goal.id)}
                  >
                    <input
                      type="radio"
                      name="careerGoal"
                      value={goal.id}
                      checked={isSelected}
                      onChange={() => setSelectedGoal(goal.id)}
                      className="hidden-radio"
                    />
                    <div className="goal-icon-box">
                      <IconComponent size={18} />
                    </div>
                    <span className="goal-label-text">{goal.label}</span>
                  </label>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AuthPage;