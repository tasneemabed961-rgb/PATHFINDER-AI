import React from 'react';
import {
  Sparkles,
  ArrowUp,
  Database,
  ShieldCheck,
  Code2,
  Briefcase,
  Brain,
  Target
} from 'lucide-react';
import { useLanguage } from '../utils/i18n';
import './Footer.css';

function Footer({ onNavigate }) {
  const { isAr } = useLanguage();

  const handleNav = (page) => {
    if (onNavigate) {
      onNavigate(page);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const linkStyle = {
    background: 'none',
    border: 'none',
    color: '#475569',
    fontSize: '0.84rem',
    fontWeight: 600,
    cursor: 'pointer',
    padding: '4px 0',
    textAlign: isAr ? 'right' : 'left',
    fontFamily: 'inherit',
    transition: 'color 0.2s ease'
  };

  const techBadgeStyle = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 5,
    padding: '4px 9px',
    borderRadius: 999,
    background: '#F8F7FF',
    border: '1px solid #E9E5FF',
    color: '#5B21B6',
    fontSize: '0.7rem',
    fontWeight: 700
  };

  return (
    <footer
      className="main-footer"
      dir={isAr ? 'rtl' : 'ltr'}
      style={{
        background: 'linear-gradient(180deg, #FFFFFF 0%, #F8F7FF 100%)',
        borderTop: '1px solid #E9E5FF',
        padding: '38px 20px 22px',
        marginTop: '40px'
      }}
    >
      <div
        style={{
          maxWidth: '1220px',
          margin: '0 auto',
          display: 'flex',
          flexDirection: 'column',
          gap: '28px'
        }}
      >
        {/* Top Multi-Column Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '28px',
            alignItems: 'start'
          }}
        >
          {/* Brand & Status Column */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: 9,
                  background: 'linear-gradient(135deg, #6847F5 0%, #8B6CFF 100%)',
                  color: '#FFFFFF',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <Sparkles size={15} />
              </span>
              <span
                style={{
                  fontWeight: 800,
                  fontSize: '1.05rem',
                  color: '#101F55',
                  letterSpacing: '-0.01em'
                }}
              >
                PATHFINDER <span style={{ color: '#6847F5' }}>AI</span>
              </span>
            </div>

            <p
              style={{
                margin: 0,
                fontSize: '0.83rem',
                lineHeight: 1.6,
                color: '#64748B',
                maxWidth: '300px'
              }}
            >
              {isAr
                ? 'منصة التوجيه المهني الذكي المبنية على الأدلة — من تشخيص المهارات والمقابلات الذكية إلى مطابقة الوظائف وبناء ملف إنجاز موثق.'
                : 'Evidence-based AI career guidance platform — from skill diagnostics and mock interviews to live job matching and verified portfolios.'}
            </p>

            {/* Live System Status Pill */}
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '7px',
                width: 'fit-content',
                padding: '5px 11px',
                borderRadius: 999,
                background: '#ECFDF5',
                border: '1px solid #A7F3D0',
                color: '#065F46',
                fontSize: '0.73rem',
                fontWeight: 700
              }}
            >
              <span
                style={{
                  width: 7,
                  height: 7,
                  borderRadius: '50%',
                  background: '#10B981',
                  boxShadow: '0 0 0 3px rgba(16, 185, 129, 0.2)'
                }}
              />
              <span>
                {isAr
                  ? 'النظام متصل · مزامنة MySQL فعّالة'
                  : 'System Online · MySQL Sync Active'}
              </span>
            </div>
          </div>

          {/* Column 2: Core AI Tools */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <h4
              style={{
                margin: '0 0 4px',
                fontSize: '0.78rem',
                fontWeight: 800,
                color: '#101F55',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                display: 'flex',
                alignItems: 'center',
                gap: 6
              }}
            >
              <Brain size={14} color="#6847F5" />
              <span>{isAr ? 'أدوات الذكاء الاصطناعي' : 'AI Career Suite'}</span>
            </h4>
            <button type="button" style={linkStyle} onClick={() => handleNav('assessments')}>
              {isAr ? 'اختبار المهارات التشخيصي' : 'Skill Testing & Diagnostics'}
            </button>
            <button type="button" style={linkStyle} onClick={() => handleNav('interviews')}>
              {isAr ? 'محاكي المقابلات الذكية' : 'AI Interview Simulator'}
            </button>
            <button type="button" style={linkStyle} onClick={() => handleNav('skills')}>
              {isAr ? 'شجرة المهارات التفاعلية' : 'Interactive Skill Tree'}
            </button>
            <button type="button" style={linkStyle} onClick={() => handleNav('learning')}>
              {isAr ? 'خريطة التعلم (7 أيام)' : '7-Day Learning Roadmap'}
            </button>
          </div>

          {/* Column 3: Career & Growth */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <h4
              style={{
                margin: '0 0 4px',
                fontSize: '0.78rem',
                fontWeight: 800,
                color: '#101F55',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                display: 'flex',
                alignItems: 'center',
                gap: 6
              }}
            >
              <Briefcase size={14} color="#6847F5" />
              <span>{isAr ? 'المسار والتوظيف' : 'Career & Opportunities'}</span>
            </h4>
            <button type="button" style={linkStyle} onClick={() => handleNav('careers')}>
              {isAr ? 'محاكي المسار المهني' : 'Career Path Simulator'}
            </button>
            <button type="button" style={linkStyle} onClick={() => handleNav('jobs')}>
              {isAr ? 'مطابقة الوظائف وتوليد CV' : 'Job Matching & CV Studio'}
            </button>
            <button type="button" style={linkStyle} onClick={() => handleNav('portfolio')}>
              {isAr ? 'الملف المهني الرقمي' : 'Verified Digital Portfolio'}
            </button>
            <button type="button" style={linkStyle} onClick={() => handleNav('settings')}>
              {isAr ? 'الإعدادات والخصوصية' : 'Profile & Settings'}
            </button>
          </div>

          {/* Column 4: Architecture & Stack */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <h4
              style={{
                margin: '0 0 2px',
                fontSize: '0.78rem',
                fontWeight: 800,
                color: '#101F55',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                display: 'flex',
                alignItems: 'center',
                gap: 6
              }}
            >
              <Target size={14} color="#6847F5" />
              <span>{isAr ? 'البنية التقنية' : 'Platform Stack'}</span>
            </h4>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
              <span style={techBadgeStyle}>
                <Code2 size={11} /> React
              </span>
              <span style={techBadgeStyle}>
                <Database size={11} /> MySQL Sync
              </span>
              <span style={techBadgeStyle}>
                <ShieldCheck size={11} /> JWT Auth
              </span>
              <span style={techBadgeStyle}>
                <Sparkles size={11} /> Live Jobs API
              </span>
            </div>
            <p style={{ margin: '2px 0 0', fontSize: '0.78rem', color: '#64748B', lineHeight: 1.5 }}>
              {isAr
                ? 'مصمّم ليعمل كنظام متكامل وآمن لحساب الجاهزية المهنية بدقة عالية.'
                : 'Engineered as a unified, secure ecosystem for evidence-based career readiness.'}
            </p>
          </div>
        </div>

        {/* Bottom Copyright & Back-to-Top Bar */}
        <div
          style={{
            borderTop: '1px solid #E2E8F0',
            paddingTop: '16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '12px'
          }}
        >
          <p
            style={{
              margin: 0,
              fontSize: '0.8rem',
              color: '#64748B',
              fontWeight: 600
            }}
          >
            {isAr
              ? '© 2026 منصة PATHFINDER AI — تطوير مريم وتسنيم | مشروع تخرج نظام التوجيه المهني الذكي'
              : '© 2026 PATHFINDER AI — Built by Mariam & Tasneem | Intelligent Career Guidance System'}
          </p>

          <button
            type="button"
            onClick={scrollToTop}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 12px',
              borderRadius: '10px',
              border: '1px solid #DDD6FE',
              background: '#FFFFFF',
              color: '#6847F5',
              fontSize: '0.78rem',
              fontWeight: 700,
              cursor: 'pointer',
              fontFamily: 'inherit'
            }}
          >
            <ArrowUp size={13} />
            <span>{isAr ? 'العودة للأعلى' : 'Back to Top'}</span>
          </button>
        </div>
      </div>
    </footer>
  );
}

export default Footer;