import React, { useState } from 'react';
import Welcome from './Welcome';
import AuthPage from './AuthPage';
import Profile from './Profile';
import Dashboard from './Dashboard';
import SkillTesting from './SkillTesting';
import InterviewSimulator from './InterviewSimulator';
import Navbar from './components/Navbar';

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
    'learning',
    'careers'
  ].includes(currentScreen);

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

      {(currentScreen === 'learning' ||
        currentScreen === 'careers') && (
        <div
          style={{
            minHeight: '100vh',
            background: '#F2F0FF',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            fontFamily: 'Poppins, sans-serif',
            color: '#101F55'
          }}
        >
          <h2 style={{ textTransform: 'capitalize' }}>
            {currentScreen} Screen
          </h2>

          <button
            onClick={() => navigateTo('dashboard')}
            style={{
              marginTop: '12px',
              padding: '10px 22px',
              background: '#6847F5',
              color: '#FFFFFF',
              border: 'none',
              borderRadius: '10px',
              fontWeight: '600',
              cursor: 'pointer'
            }}
          >
            ← Back to Dashboard
          </button>
        </div>
      )}
    </>
  );
}

export default App;