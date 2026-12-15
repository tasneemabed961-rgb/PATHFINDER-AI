import React, { useState, useEffect } from 'react';
import Welcome from './pages/auth/Welcome';
import AuthPage from './pages/auth/AuthPage';
import Profile from './pages/account/Profile';
import Settings from './pages/account/Settings';
import Dashboard from './pages/dashboard/Dashboard';
import SkillTesting from './pages/assess/SkillTesting';
import InterviewSimulator from './pages/assess/InterviewSimulator';
import SkillTree from './pages/growth/SkillTree';
import LearningRoadmap from './pages/growth/LearningRoadmap';
import CareerSimulator from './pages/career/CareerSimulator';
import JobMatching from './pages/career/JobMatching';
import DigitalPortfolio from './pages/career/DigitalPortfolio';
import AdminDashboard from './pages/admin/AdminDashboard';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ScreenStepperBar from './components/ScreenStepperBar';
import { getProfileApi, trackActiveTimeApi } from './utils/api';
import { useLanguage } from './utils/i18n';

const AUTHORIZED_ADMIN_EMAIL = 'mariamzmoussa2003@gmail.com';

const STUDENT_SCREENS = [
  'profile',
  'dashboard',
  'assessments',
  'interviews',
  'skilltree',
  'learning',
  'careers',
  'jobs',
  'portfolio',
  'settings'
];

const PROTECTED_SCREENS = [...STUDENT_SCREENS, 'admin'];

function getStoredUser() {
  try {
    return JSON.parse(localStorage.getItem('pathfinder_user')) || null;
  } catch {
    return null;
  }
}

export function isAuthorizedAdmin(user) {
  if (!user) return false;
  const email = (user.email || '').trim().toLowerCase();
  return user.role === 'admin' && email === AUTHORIZED_ADMIN_EMAIL;
}

function App() {
  useLanguage();

  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return Boolean(localStorage.getItem('pathfinder_token'));
  });

  const [currentUser, setCurrentUser] = useState(getStoredUser);
  const isAdmin = isAuthorizedAdmin(currentUser);

  // Route directly to 'admin' for authorized admin accounts, or 'dashboard' for students
  const [currentScreen, setCurrentScreen] = useState(() => {
    const hasToken = Boolean(localStorage.getItem('pathfinder_token'));
    if (!hasToken) return 'welcome';
    const userObj = getStoredUser();
    return isAuthorizedAdmin(userObj) ? 'admin' : 'dashboard';
  });

  // Global Active Time Tracker: tracks active screen time in MySQL for student accounts only
  useEffect(() => {
    const timer = setInterval(() => {
      const token = localStorage.getItem('pathfinder_token');
      const userObj = getStoredUser();
      if (!token || isAuthorizedAdmin(userObj)) return;

      if (document.visibilityState === 'visible') {
        const prev = Number(localStorage.getItem('pathfinder_global_secs') || 0);
        const next = prev + 1;
        localStorage.setItem('pathfinder_global_secs', String(next));

        if (next % 60 === 0) {
          trackActiveTimeApi(1).catch(() => {});
        }
      }
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const token = localStorage.getItem('pathfinder_token');
    if (!token) return;

    getProfileApi()
      .then((res) => {
        if (res?.user) {
          setCurrentUser(res.user);
          localStorage.setItem('pathfinder_user', JSON.stringify(res.user));
          const adminCheck = isAuthorizedAdmin(res.user);
          if (adminCheck && currentScreen !== 'admin') {
            setCurrentScreen('admin');
          } else if (!adminCheck && currentScreen === 'admin') {
            setCurrentScreen('dashboard');
          }
        }
      })
      .catch(() => {});
  }, [isAuthenticated, currentScreen]);

  useEffect(() => {
    const syncAuth = () => {
      const hasToken = Boolean(localStorage.getItem('pathfinder_token'));
      const userObj = getStoredUser();
      setIsAuthenticated(hasToken);
      setCurrentUser(userObj);

      if (!hasToken && PROTECTED_SCREENS.includes(currentScreen)) {
        setCurrentScreen('login');
        return;
      }

      const adminCheck = isAuthorizedAdmin(userObj);
      if (hasToken && adminCheck && currentScreen !== 'admin') {
        setCurrentScreen('admin');
      } else if (hasToken && !adminCheck && currentScreen === 'admin') {
        setCurrentScreen('dashboard');
      }
    };
    window.addEventListener('storage', syncAuth);
    return () => window.removeEventListener('storage', syncAuth);
  }, [currentScreen]);

  const navigateTo = (screen) => {
    const hasToken = Boolean(localStorage.getItem('pathfinder_token'));
    const userObj = getStoredUser();
    const adminCheck = isAuthorizedAdmin(userObj);

    setIsAuthenticated(hasToken);
    setCurrentUser(userObj);

    let target = screen === 'home' ? (adminCheck ? 'admin' : 'dashboard') : screen;
    if (target === 'auth') target = 'signup';

    if (PROTECTED_SCREENS.includes(target) && !hasToken) {
      setCurrentScreen('login');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    // Strict Admin Isolation: admins stay exclusively inside the Admin Control Center
    if (hasToken && adminCheck) {
      setCurrentScreen('admin');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    // Strict Student Isolation: non-admin users cannot access the admin screen
    if (target === 'admin' && !adminCheck) {
      setCurrentScreen('dashboard');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (hasToken && ['welcome', 'login', 'signup'].includes(target)) {
      setCurrentScreen('dashboard');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setCurrentScreen(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogout = () => {
    Object.keys(localStorage).forEach((key) => {
      if (key.startsWith('pathfinder_')) {
        localStorage.removeItem(key);
      }
    });
    setIsAuthenticated(false);
    setCurrentUser(null);
    setCurrentScreen('welcome');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Student Navbar and StepperBar render only for students, completely hidden in Admin view
  const showStudentChrome =
    isAuthenticated &&
    !isAdmin &&
    STUDENT_SCREENS.includes(currentScreen);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {showStudentChrome && (
        <Navbar
          currentScreen={currentScreen}
          onNavigate={navigateTo}
          onLogout={handleLogout}
        />
      )}

      <main style={{ flex: 1 }}>
        {!isAuthenticated && currentScreen === 'welcome' && (
          <Welcome
            onGetStarted={() => navigateTo('signup')}
            onLogin={() => navigateTo('login')}
          />
        )}

        {!isAuthenticated && (currentScreen === 'signup' || currentScreen === 'login') && (
          <AuthPage
            initialMode={currentScreen}
            onBackToWelcome={() => {
              setCurrentScreen('welcome');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onComplete={(nextTarget) => {
              const userObj = getStoredUser();
              setIsAuthenticated(true);
              setCurrentUser(userObj);
              if (isAuthorizedAdmin(userObj)) {
                setCurrentScreen('admin');
              } else {
                setCurrentScreen(nextTarget === 'profile' ? 'profile' : 'dashboard');
              }
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {/* Dedicated Standalone Admin Workspace */}
        {isAuthenticated && isAdmin && (
          <AdminDashboard onNavigate={navigateTo} onLogout={handleLogout} />
        )}

        {/* Dedicated Student Workspace */}
        {isAuthenticated && !isAdmin && currentScreen === 'profile' && (
          <Profile onNavigate={navigateTo} onLogout={handleLogout} />
        )}

        {isAuthenticated && !isAdmin && currentScreen === 'dashboard' && (
          <Dashboard onNavigate={navigateTo} onLogout={handleLogout} />
        )}

        {isAuthenticated && !isAdmin && currentScreen === 'assessments' && (
          <SkillTesting onNavigate={navigateTo} />
        )}

        {isAuthenticated && !isAdmin && currentScreen === 'interviews' && (
          <InterviewSimulator onNavigate={navigateTo} />
        )}

        {isAuthenticated && !isAdmin && currentScreen === 'skilltree' && (
          <SkillTree onNavigate={navigateTo} />
        )}

        {isAuthenticated && !isAdmin && currentScreen === 'learning' && (
          <LearningRoadmap onNavigate={navigateTo} />
        )}

        {isAuthenticated && !isAdmin && currentScreen === 'careers' && (
          <CareerSimulator onNavigate={navigateTo} />
        )}

        {isAuthenticated && !isAdmin && currentScreen === 'jobs' && (
          <JobMatching onNavigate={navigateTo} />
        )}

        {isAuthenticated && !isAdmin && currentScreen === 'portfolio' && (
          <DigitalPortfolio onNavigate={navigateTo} />
        )}

        {isAuthenticated && !isAdmin && currentScreen === 'settings' && (
          <Settings onNavigate={navigateTo} onLogout={handleLogout} />
        )}

        {showStudentChrome && (
          <ScreenStepperBar currentScreen={currentScreen} onNavigate={navigateTo} />
        )}
      </main>

      {!isAdmin && (
        <Footer onNavigate={isAuthenticated ? navigateTo : null} />
      )}
    </div>
  );
}

export default App;