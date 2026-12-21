import React from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import './ScreenStepperBar.css';

const ORDERED_JOURNEY = [
  { id: 'profile', step: 3, title: 'Profile Setup' },
  { id: 'dashboard', step: 4, title: 'Home Dashboard' },
  { id: 'assessments', step: 5, title: 'Skill Testing' },
  { id: 'interviews', step: 6, title: 'AI Interview Simulator' },
  { id: 'skilltree', step: 7, title: 'Skill Tree' },
  { id: 'learning', step: 8, title: '7-Day Learning Roadmap' },
  { id: 'careers', step: 9, title: 'Career Path Simulator' },
  { id: 'jobs', step: 10, title: 'Smart Job Matching' },
  { id: 'portfolio', step: 11, title: 'Verified Digital Portfolio' },
  { id: 'settings', step: 12, title: 'Profile & Settings' },
  { id: 'admin', step: 13, title: 'Admin Dashboard' }
];

function ScreenStepperBar({ currentScreen, onNavigate }) {
  const currentIndex = ORDERED_JOURNEY.findIndex((s) => s.id === currentScreen);
  if (currentIndex === -1) return null;

  const currentItem = ORDERED_JOURNEY[currentIndex];
  const prevItem = currentIndex > 0 ? ORDERED_JOURNEY[currentIndex - 1] : null;
  const nextItem =
    currentIndex < ORDERED_JOURNEY.length - 1
      ? ORDERED_JOURNEY[currentIndex + 1]
      : null;

  return (
    <div className="stepper-bar-wrapper no-print">
      <div className="stepper-bar-card">
        <div className="stepper-side">
          {prevItem ? (
            <button
              type="button"
              className="stepper-btn prev"
              onClick={() => onNavigate(prevItem.id)}
            >
              <ArrowLeft size={16} />
              <div className="stepper-btn-text">
                <small>Previous</small>
                <strong>{prevItem.title}</strong>
              </div>
            </button>
          ) : (
            <div />
          )}
        </div>

        <div className="stepper-center">
          <span className="stepper-pill">
            Screen {currentItem.step} of 13 · {currentItem.title}
          </span>
          <div className="stepper-dots">
            {ORDERED_JOURNEY.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                className={`stepper-dot ${idx === currentIndex ? 'active' : idx < currentIndex ? 'done' : ''}`}
                onClick={() => onNavigate(item.id)}
                title={`Go to ${item.title}`}
              />
            ))}
          </div>
        </div>

        <div className="stepper-side right">
          {nextItem ? (
            <button
              type="button"
              className="stepper-btn next"
              onClick={() => onNavigate(nextItem.id)}
            >
              <div className="stepper-btn-text align-right">
                <small>Next Step</small>
                <strong>{nextItem.title}</strong>
              </div>
              <ArrowRight size={16} />
            </button>
          ) : (
            <button
              type="button"
              className="stepper-btn next"
              onClick={() => onNavigate('dashboard')}
            >
              <div className="stepper-btn-text align-right">
                <small>Completed</small>
                <strong>Back to Dashboard</strong>
              </div>
              <ArrowRight size={16} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default ScreenStepperBar;