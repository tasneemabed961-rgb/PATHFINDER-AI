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
    onNavigate={(screen) => setCurrentScreen(screen)}
  />
)}
    
      {currentScreen === 'welcome' && (
        <Welcome
          onGetStarted={() => setCurrentScreen('signup')}
          onLogin={() => setCurrentScreen('login')}
        />
      )}

      {(currentScreen === 'signup' || currentScreen === 'login') && (
        <AuthPage
          initialMode={currentScreen}
          onBackToWelcome={() => setCurrentScreen('welcome')}
          onComplete={() => setCurrentScreen('profile')}
        />
      )}

      {currentScreen === 'profile' && (
        <Profile
          onNavigate={(screen) => setCurrentScreen(screen)}
        />
      )}

      {currentScreen === 'dashboard' && (
        <Dashboard
          onNavigate={(screen) => setCurrentScreen(screen)}
        />
      )}

      {currentScreen === 'assessments' && (
        <SkillTesting
          onNavigate={(screen) => setCurrentScreen(screen)}
        />
      )}

      {currentScreen === 'interviews' && (
        <InterviewSimulator
          onNavigate={(screen) => setCurrentScreen(screen)}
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
            onClick={() => setCurrentScreen('dashboard')}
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