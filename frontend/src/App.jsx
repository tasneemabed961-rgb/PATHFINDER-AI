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
import EmployerPortal from './pages/employer/EmployerPortal';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ScreenStepperBar from './components/ScreenStepperBar';
import logoImg from './assets/logo.jpg';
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

const PROTECTED_SCREENS = [...STUDENT_SCREENS, 'admin', 'employer'];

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

export function isEmployerUser(user) {
  if (!user) return false;
  return user.role === 'employer' || user.currentStatus === 'Employer / Company';
}

function EmployerNavbar({ user, onLogout }) {
  const { isAr, toggleLang } = useLanguage();
  return (
    <header
      dir={isAr ? 'rtl' : 'ltr'}
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '12px 28px',
        background: '#ffffff',
        borderBottom: '1px solid #e5e7eb',
        boxShadow: '0 2px 10px rgba(79, 70, 229, 0.06)',
        position: 'sticky',
        top: 0,
        zIndex: 100
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <img
          src={logoImg}
          alt="PATHFINDER AI"
          style={{
            width: '40px',
            height: '40px',
            borderRadius: '10px',
            objectFit: 'cover',
            boxShadow: '0 2px 8px rgba(99, 102, 241, 0.25)'
          }}
        />
        <div>
          <div style={{ fontWeight: 800, fontSize: '16px', color: '#1e1b4b', lineHeight: 1.1 }}>
            PATHFINDER AI
          </div>
          <div style={{ fontSize: '12px', color: '#6366f1', fontWeight: 600 }}>
            {isAr ? 'بوابة الشركات والتوظيف' : 'Employer Portal'}
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        {user?.fullName && (
          <span style={{ fontSize: '14px', fontWeight: 600, color: '#374151' }}>
            {user.fullName}
          </span>
        )}
        <button
          type="button"
          onClick={toggleLang}
          style={{
            padding: '7px 14px',
            borderRadius: '8px',
            border: '1px solid #e5e7eb',
            background: '#f9fafb',
            color: '#374151',
            fontWeight: 600,
            fontSize: '13px',
            cursor: 'pointer'
          }}
        >
          {isAr ? 'EN' : 'AR'}
        </button>
        <button
          type="button"
          onClick={onLogout}
          style={{
            padding: '8px 16px',
            borderRadius: '8px',
            border: 'none',
            background: '#ef4444',
            color: '#ffffff',
            fontWeight: 600,
            fontSize: '13px',
            cursor: 'pointer'
          }}
        >
          {isAr ? 'تسجيل الخروج' : 'Log Out'}
        </button>
      </div>
    </header>
  );
}

function App() {
  useLanguage();

  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return Boolean(localStorage.getItem('pathfinder_token'));
  });

  const [currentUser, setCurrentUser] = useState(getStoredUser);
  const isAdmin = isAuthorizedAdmin(currentUser);
  const isEmployer = isEmployerUser(currentUser);

  const getHomeScreen = (userObj) => {
    if (isAuthorizedAdmin(userObj)) return 'admin';
    if (isEmployerUser(userObj)) return 'employer';
    return 'dashboard';
  };

  const [currentScreen, setCurrentScreen] = useState(() => {
    const hasToken = Boolean(localStorage.getItem('pathfinder_token'));
    if (!hasToken) return 'welcome';
    return getHomeScreen(getStoredUser());
  });

  // Global Active Time Tracker: student accounts only
  useEffect(() => {
    const timer = setInterval(() => {
      const token = localStorage.getItem('pathfinder_token');
      const userObj = getStoredUser();
      if (!token || isAuthorizedAdmin(userObj) || isEmployerUser(userObj)) return;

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

          if (isAuthorizedAdmin(res.user) && currentScreen !== 'admin') {
            setCurrentScreen('admin');
          } else if (isEmployerUser(res.user) && currentScreen !== 'employer') {
            setCurrentScreen('employer');
          } else if (
            !isAuthorizedAdmin(res.user) &&
            !isEmployerUser(res.user) &&
            ['admin', 'employer'].includes(currentScreen)
          ) {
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

      if (hasToken && isAuthorizedAdmin(userObj) && currentScreen !== 'admin') {
        setCurrentScreen('admin');
      } else if (hasToken && isEmployerUser(userObj) && currentScreen !== 'employer') {
        setCurrentScreen('employer');
      } else if (
        hasToken &&
        !isAuthorizedAdmin(userObj) &&
        !isEmployerUser(userObj) &&
        ['admin', 'employer'].includes(currentScreen)
      ) {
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
    const employerCheck = isEmployerUser(userObj);

    setIsAuthenticated(hasToken);
    setCurrentUser(userObj);

    let target = screen === 'home' ? getHomeScreen(userObj) : screen;
    if (target === 'auth') target = 'signup';

    if (PROTECTED_SCREENS.includes(target) && !hasToken) {
      setCurrentScreen('login');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (hasToken && adminCheck) {
      setCurrentScreen('admin');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (hasToken && employerCheck) {
      setCurrentScreen('employer');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if ((target === 'admin' && !adminCheck) || (target === 'employer' && !employerCheck)) {
      setCurrentScreen('dashboard');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (hasToken && ['welcome', 'login', 'signup'].includes(target)) {
      setCurrentScreen(getHomeScreen(userObj));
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

  const showStudentChrome =
    isAuthenticated &&
    !isAdmin &&
    !isEmployer &&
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

      {isAuthenticated && !isAdmin && isEmployer && (
        <EmployerNavbar user={currentUser} onLogout={handleLogout} />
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
              } else if (isEmployerUser(userObj) || nextTarget === 'employer') {
                setCurrentScreen('employer');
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

        {/* Dedicated Standalone Employer Portal */}
        {isAuthenticated && !isAdmin && isEmployer && (
          <EmployerPortal onNavigate={navigateTo} onLogout={handleLogout} />
        )}

        {/* Dedicated Student Workspace */}
        {isAuthenticated && !isAdmin && !isEmployer && currentScreen === 'profile' && (
          <Profile onNavigate={navigateTo} onLogout={handleLogout} />
        )}

        {isAuthenticated && !isAdmin && !isEmployer && currentScreen === 'dashboard' && (
          <Dashboard onNavigate={navigateTo} onLogout={handleLogout} />
        )}

        {isAuthenticated && !isAdmin && !isEmployer && currentScreen === 'assessments' && (
          <SkillTesting onNavigate={navigateTo} />
        )}

        {isAuthenticated && !isAdmin && !isEmployer && currentScreen === 'interviews' && (
          <InterviewSimulator onNavigate={navigateTo} />
        )}

        {isAuthenticated && !isAdmin && !isEmployer && currentScreen === 'skilltree' && (
          <SkillTree onNavigate={navigateTo} />
        )}

        {isAuthenticated && !isAdmin && !isEmployer && currentScreen === 'learning' && (
          <LearningRoadmap onNavigate={navigateTo} />
        )}

        {isAuthenticated && !isAdmin && !isEmployer && currentScreen === 'careers' && (
          <CareerSimulator onNavigate={navigateTo} />
        )}

        {isAuthenticated && !isAdmin && !isEmployer && currentScreen === 'jobs' && (
          <JobMatching onNavigate={navigateTo} />
        )}

        {isAuthenticated && !isAdmin && !isEmployer && currentScreen === 'portfolio' && (
          <DigitalPortfolio onNavigate={navigateTo} />
        )}

        {isAuthenticated && !isAdmin && !isEmployer && currentScreen === 'settings' && (
          <Settings onNavigate={navigateTo} onLogout={handleLogout} />
        )}

        {showStudentChrome && (
          <ScreenStepperBar currentScreen={currentScreen} onNavigate={navigateTo} />
        )}
      </main>

      {!isAdmin && !isEmployer && (
        <Footer onNavigate={isAuthenticated ? navigateTo : null} />
      )}
    </div>
  );
}

export default App;