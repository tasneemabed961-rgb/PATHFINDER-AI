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
import { getProfileApi } from './utils/api';
import { useLanguage } from './utils/i18n';

const PROTECTED_SCREENS = [
  'profile',
  'dashboard',
  'assessments',
  'interviews',
  'skilltree',
  'learning',
  'careers',
  'jobs',
  'portfolio',
  'settings',
  'admin'
];

function getStoredUser() {
  try {
    return JSON.parse(localStorage.getItem('pathfinder_user')) || null;
  } catch {
    return null;
  }
}

function App() {
  useLanguage();

  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return Boolean(localStorage.getItem('pathfinder_token'));
  });

  const [currentUser, setCurrentUser] = useState(getStoredUser);
  const isAdmin = currentUser?.role === 'admin';

  const [currentScreen, setCurrentScreen] = useState(() => {
    return localStorage.getItem('pathfinder_token') ? 'dashboard' : 'welcome';
  });

  useEffect(() => {
    const token = localStorage.getItem('pathfinder_token');
    if (!token) return;

    getProfileApi()
      .then((res) => {
        if (res?.user) {
          setCurrentUser(res.user);
          localStorage.setItem('pathfinder_user', JSON.stringify(res.user));
          if (currentScreen === 'admin' && res.user.role !== 'admin') {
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
      }
      if (currentScreen === 'admin' && userObj?.role !== 'admin') {
        setCurrentScreen('dashboard');
      }
    };
    window.addEventListener('storage', syncAuth);
    return () => window.removeEventListener('storage', syncAuth);
  }, [currentScreen]);

  const navigateTo = (screen) => {
    const hasToken = Boolean(localStorage.getItem('pathfinder_token'));
    const userObj = getStoredUser();
    setIsAuthenticated(hasToken);
    setCurrentUser(userObj);

    let target = screen === 'home' ? 'dashboard' : screen;
    if (target === 'auth') target = 'signup';

    if (PROTECTED_SCREENS.includes(target) && !hasToken) {
      setCurrentScreen('login');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (target === 'admin' && userObj?.role !== 'admin') {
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

  const showNavbar =
    isAuthenticated &&
    [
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
    ].includes(currentScreen);

  const showStepper = isAuthenticated && (showNavbar || (currentScreen === 'admin' && isAdmin));

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {showNavbar && (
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
              if (userObj?.role === 'admin') {
                setCurrentScreen('admin');
              } else {
                setCurrentScreen(nextTarget === 'profile' ? 'profile' : 'dashboard');
              }
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {isAuthenticated && currentScreen === 'profile' && (
          <Profile onNavigate={navigateTo} onLogout={handleLogout} />
        )}

        {isAuthenticated && currentScreen === 'dashboard' && (
          <Dashboard onNavigate={navigateTo} onLogout={handleLogout} />
        )}

        {isAuthenticated && currentScreen === 'assessments' && (
          <SkillTesting onNavigate={navigateTo} />
        )}

        {isAuthenticated && currentScreen === 'interviews' && (
          <InterviewSimulator onNavigate={navigateTo} />
        )}

        {isAuthenticated && currentScreen === 'skilltree' && (
          <SkillTree onNavigate={navigateTo} />
        )}

        {isAuthenticated && currentScreen === 'learning' && (
          <LearningRoadmap onNavigate={navigateTo} />
        )}

        {isAuthenticated && currentScreen === 'careers' && (
          <CareerSimulator onNavigate={navigateTo} />
        )}

        {isAuthenticated && currentScreen === 'jobs' && (
          <JobMatching onNavigate={navigateTo} />
        )}

        {isAuthenticated && currentScreen === 'portfolio' && (
          <DigitalPortfolio onNavigate={navigateTo} />
        )}

        {isAuthenticated && currentScreen === 'settings' && (
          <Settings onNavigate={navigateTo} onLogout={handleLogout} />
        )}

        {isAuthenticated && currentScreen === 'admin' && isAdmin && (
          <AdminDashboard onNavigate={navigateTo} onLogout={handleLogout} />
        )}

        {showStepper && (
          <ScreenStepperBar currentScreen={currentScreen} onNavigate={navigateTo} />
        )}
      </main>

      <Footer onNavigate={isAuthenticated ? navigateTo : null} />
    </div>
  );
}

export default App;