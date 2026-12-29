import React from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useLanguage } from '../utils/i18n';
import './ScreenStepperBar.css';

const AUTHORIZED_ADMIN_EMAIL = 'mariamzmoussa2003@gmail.com';

const ORDERED_JOURNEY = [
  { id: 'profile', step: 3, title: 'Profile Setup', titleAr: 'إعداد الملف الشخصي' },
  { id: 'dashboard', step: 4, title: 'Home Dashboard', titleAr: 'لوحة التحكم الرئيسية' },
  { id: 'assessments', step: 5, title: 'Skill Testing', titleAr: 'اختبار المهارات' },
  { id: 'interviews', step: 6, title: 'AI Interview Simulator', titleAr: 'محاكي المقابلات الذكية' },
  { id: 'skilltree', step: 7, title: 'Skill Tree', titleAr: 'شجرة المهارات' },
  { id: 'learning', step: 8, title: '7-Day Learning Roadmap', titleAr: 'خريطة التعلم (7 أيام)' },
  { id: 'careers', step: 9, title: 'Career Path Simulator', titleAr: 'محاكي المسار المهني' },
  { id: 'jobs', step: 10, title: 'Smart Job Matching', titleAr: 'مطابقة الوظائف والـ CV' },
  { id: 'portfolio', step: 11, title: 'Verified Digital Portfolio', titleAr: 'الملف المهني الرقمي' },
  { id: 'settings', step: 12, title: 'Profile & Settings', titleAr: 'الإعدادات والخصوصية' },
  { id: 'admin', step: 13, title: 'Admin Dashboard', titleAr: 'لوحة الإدارة' }
];

function ScreenStepperBar({ currentScreen, onNavigate }) {
  const { isAr } = useLanguage();

  const isAdmin = (() => {
    try {
      const u = JSON.parse(localStorage.getItem('pathfinder_user'));
      const email = (u?.email || '').trim().toLowerCase();
      return u?.role === 'admin' && email === AUTHORIZED_ADMIN_EMAIL;
    } catch {
      return false;
    }
  })();

  const visibleJourney = isAdmin
    ? ORDERED_JOURNEY
    : ORDERED_JOURNEY.filter((item) => item.id !== 'admin');

  const currentIndex = visibleJourney.findIndex((s) => s.id === currentScreen);
  if (currentIndex === -1) return null;

  const currentItem = visibleJourney[currentIndex];
  const prevItem = currentIndex > 0 ? visibleJourney[currentIndex - 1] : null;
  const nextItem =
    currentIndex < visibleJourney.length - 1
      ? visibleJourney[currentIndex + 1]
      : null;

  const totalSteps = isAdmin ? 13 : 12;

  return (
    <div className="stepper-bar-wrapper no-print" dir={isAr ? 'rtl' : 'ltr'}>
      <div className="stepper-bar-card">
        <div className="stepper-side">
          {prevItem ? (
            <button
              type="button"
              className="stepper-btn prev"
              onClick={() => onNavigate(prevItem.id)}
            >
              {isAr ? <ArrowRight size={16} /> : <ArrowLeft size={16} />}
              <div className="stepper-btn-text">
                <small>{isAr ? 'السابق' : 'Previous'}</small>
                <strong>{isAr ? prevItem.titleAr : prevItem.title}</strong>
              </div>
            </button>
          ) : (
            <div />
          )}
        </div>

        <div className="stepper-center">
          <span className="stepper-pill">
            {isAr
              ? `الشاشة ${currentItem.step} من ${totalSteps} · ${currentItem.titleAr}`
              : `Screen ${currentItem.step} of ${totalSteps} · ${currentItem.title}`}
          </span>
          <div className="stepper-dots">
            {visibleJourney.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                className={`stepper-dot ${idx === currentIndex ? 'active' : idx < currentIndex ? 'done' : ''}`}
                onClick={() => onNavigate(item.id)}
                title={isAr ? `الانتقال إلى ${item.titleAr}` : `Go to ${item.title}`}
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
                <small>{isAr ? 'الخطوة التالية' : 'Next Step'}</small>
                <strong>{isAr ? nextItem.titleAr : nextItem.title}</strong>
              </div>
              {isAr ? <ArrowLeft size={16} /> : <ArrowRight size={16} />}
            </button>
          ) : (
            <button
              type="button"
              className="stepper-btn next"
              onClick={() => onNavigate('dashboard')}
            >
              <div className="stepper-btn-text align-right">
                <small>{isAr ? 'مكتمل' : 'Completed'}</small>
                <strong>{isAr ? 'العودة للرئيسية' : 'Back to Dashboard'}</strong>
              </div>
              {isAr ? <ArrowLeft size={16} /> : <ArrowRight size={16} />}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default ScreenStepperBar;