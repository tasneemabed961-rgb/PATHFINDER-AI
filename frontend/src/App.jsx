import React, { useState } from 'react';
import Welcome from './Welcome';
import AuthPage from './AuthPage';
import Profile from './Profile';
import Dashboard from './Dashboard';
import SkillTesting from './SkillTesting';
import InterviewSimulator from './InterviewSimulator';
import SkillTree from './SkillTree';
import LearningRoadmap from './LearningRoadmap';
import CareerSimulator from './CareerSimulator';
import JobMatching from './JobMatching';
import DigitalPortfolio from './DigitalPortfolio';
import Settings from './Settings';
import AdminDashboard from './AdminDashboard';
import Navbar from './components/Navbar';
import ScreenStepperBar from './components/ScreenStepperBar';

function App() {
  const [currentScreen, setCurrentScreen] = useState('welcome');

  const navigateTo = (screen) => {
    const target = screen === 'auth' ? 'signup' : screen;
    setCurrentScreen(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const showNavbar = [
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

  const showStepper = showNavbar || currentScreen === 'admin';

  return (
    <>
      {showNavbar && (
        <Navbar
          currentScreen={currentScreen}
          onNavigate={navigateTo}
        />
      )}

      {currentScreen === 'welcome' && (
        <Welcome
          onGetStarted={() => navigateTo('signup')}
          onLogin={() => navigateTo('login')}
          onGoToProfile={() => navigateTo('profile')}
        />
      )}

      {(currentScreen === 'signup' || currentScreen === 'login') && (
        <AuthPage
          initialMode={currentScreen}
          onBackToWelcome={() => navigateTo('welcome')}
          onGoToProfile={() => navigateTo('profile')}
          onComplete={() => navigateTo('profile')}
        />
      )}

      {currentScreen === 'profile' && (
        <Profile
          onNavigate={navigateTo}
          onBackToWelcome={() => navigateTo('welcome')}
          onBackToAuth={() => navigateTo('signup')}
        />
      )}

      {currentScreen === 'dashboard' && (
        <Dashboard
          onNavigate={navigateTo}
        />
      )}

      {currentScreen === 'assessments' && (
        <SkillTesting
          onNavigate={navigateTo}
        />
      )}

      {currentScreen === 'interviews' && (
        <InterviewSimulator
          onNavigate={navigateTo}
        />
      )}

      {currentScreen === 'skilltree' && (
        <SkillTree
          onNavigate={navigateTo}
        />
      )}

      {currentScreen === 'learning' && (
        <LearningRoadmap
          onNavigate={navigateTo}
        />
      )}

      {currentScreen === 'careers' && (
        <CareerSimulator
          onNavigate={navigateTo}
        />
      )}

      {currentScreen === 'jobs' && (
        <JobMatching
          onNavigate={navigateTo}
        />
      )}

      {currentScreen === 'portfolio' && (
        <DigitalPortfolio
          onNavigate={navigateTo}
        />
      )}

      {currentScreen === 'settings' && (
        <Settings
          onNavigate={navigateTo}
        />
      )}

      {currentScreen === 'admin' && (
        <AdminDashboard
          onNavigate={navigateTo}
        />
      )}

      {showStepper && (
        <ScreenStepperBar
          currentScreen={currentScreen}
          onNavigate={navigateTo}
        />
      )}
    </>
  );
}

export default App;