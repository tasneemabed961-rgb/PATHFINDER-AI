import React, { useState } from 'react';
import Welcome from './Welcome';
import AuthPage from './AuthPage';

function App() {
  const [currentScreen, setCurrentScreen] = useState('welcome');

  return (
    <>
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
          onComplete={(userData) => {
            console.log('User saved:', userData);
          }}
        />
      )}
    </>
  );
}

export default App;