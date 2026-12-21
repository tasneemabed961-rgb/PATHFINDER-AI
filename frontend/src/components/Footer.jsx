import React from 'react';
import { useLanguage } from '../utils/i18n';
import './Footer.css';

function Footer({ onNavigate }) {
  const { isAr } = useLanguage();

  return (
    <footer className="main-footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <span className="footer-dot" />
          <span>PATHFINDER AI</span>
        </div>

        <p className="footer-copy">
          {isAr
            ? '© 2026 منصة PATHFINDER AI — تطوير مريم وتسنيم | نظام التوجيه المهني الذكي'
            : '© 2026 PATHFINDER AI — Built by Mariam & Tasneem | Intelligent Career Guidance'}
        </p>

        {onNavigate && (
          <div className="footer-links">
            <button type="button" onClick={() => onNavigate('dashboard')}>
              {isAr ? 'الرئيسية' : 'Dashboard'}
            </button>
            <button type="button" onClick={() => onNavigate('learning')}>
              {isAr ? 'خطة التعلم' : 'Roadmap'}
            </button>
            <button type="button" onClick={() => onNavigate('portfolio')}>
              {isAr ? 'ملف الإنجاز' : 'Portfolio'}
            </button>
          </div>
        )}
      </div>
    </footer>
  );
}

export default Footer;