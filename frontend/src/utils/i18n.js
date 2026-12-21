import { useState, useEffect } from 'react';

export const LANG_STORAGE_KEY = 'pathfinder_lang';

export function getSavedLang() {
  const saved = localStorage.getItem(LANG_STORAGE_KEY);
  return saved === 'ar' ? 'ar' : 'en';
}

export function setAppLang(lang) {
  const clean = lang === 'ar' ? 'ar' : 'en';
  localStorage.setItem(LANG_STORAGE_KEY, clean);
  document.documentElement.lang = clean;
  document.documentElement.dir = clean === 'ar' ? 'rtl' : 'ltr';
  window.dispatchEvent(new Event('pathfinder-lang-change'));
}

export function useLanguage() {
  const [lang, setLang] = useState(getSavedLang);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';

    const handler = () => setLang(getSavedLang());
    window.addEventListener('pathfinder-lang-change', handler);
    return () => window.removeEventListener('pathfinder-lang-change', handler);
  }, [lang]);

  const toggleLang = () => setAppLang(lang === 'en' ? 'ar' : 'en');
  return { lang, isAr: lang === 'ar', setLang: setAppLang, toggleLang };
}

export const UI_TEXT = {
  en: {
    home: 'Home',
    assessGroup: 'Assess & Practice',
    skillTesting: 'Skill Testing',
    skillTestingDesc: 'Adaptive exams by specialization',
    interviewSim: 'AI Interview Simulator',
    interviewSimDesc: 'Mock technical & HR interviews',
    growthGroup: 'Growth & Roadmap',
    skillTree: 'Interactive Skill Tree',
    skillTreeDesc: 'Track unlocked & next skill nodes',
    learningRoadmap: '7-Day Learning Roadmap',
    learningRoadmapDesc: 'Daily tasks, courses & mini projects',
    careerGroup: 'Career & Showcase',
    careerSim: 'Career Path Simulator',
    careerSimDesc: 'Evidence-based career matching',
    jobMatching: 'Smart Job Matching',
    jobMatchingDesc: 'Ranked roles & application tracker',
    digitalPortfolio: 'Verified Digital Portfolio',
    digitalPortfolioDesc: 'Shareable credentials & PDF export',
    account: 'Account',
    myProfile: 'My Profile',
    myProfileDesc: 'Skills, education & credentials',
    settings: 'Profile & Settings',
    settingsDesc: 'Privacy, notifications & data',
    logout: 'Log Out',
    logoutDesc: 'Sign out & return to Welcome',
    adminPanel: 'Admin',
    notifications: 'Smart Notifications',
    markAllRead: 'Mark all read',
    noNotifications: 'No new notifications right now.',
    langSwitchLabel: 'عربي'
  },
  ar: {
    home: 'الرئيسية',
    assessGroup: 'التقييم والتدريب',
    skillTesting: 'اختبار المهارات',
    skillTestingDesc: 'اختبارات تفاعلية حسب التخصص',
    interviewSim: 'محاكي المقابلات الذكي',
    interviewSimDesc: 'تدريب على المقابلات التقنية والشخصية',
    growthGroup: 'التطوير وخطة التعلم',
    skillTree: 'شجرة المهارات التفاعلية',
    skillTreeDesc: 'تتبع المهارات المكتسبة والقادمة',
    learningRoadmap: 'خطة التعلم لـ 7 أيام',
    learningRoadmapDesc: 'مهام يومية وكورسات ومشاريع مصغرة',
    careerGroup: 'المسار المهني والملف',
    careerSim: 'محاكي المسار المهني',
    careerSimDesc: 'مطابقة المسارات بناءً على مهاراتك',
    jobMatching: 'مطابقة الوظائف الذكية',
    jobMatchingDesc: 'وظائف مناسبة لمهاراتك ومتابعة التقديم',
    digitalPortfolio: 'البورتفوليو الرقمي الموثق',
    digitalPortfolioDesc: 'رابط مشاركة وتصدير سيرة ذاتية PDF',
    account: 'الحساب',
    myProfile: 'ملفي الشخصي',
    myProfileDesc: 'المهارات، التعليم والشهادات',
    settings: 'الملف والإعدادات',
    settingsDesc: 'الخصوصية، الإشعارات والبيانات',
    logout: 'تسجيل الخروج',
    logoutDesc: 'الخروج والعودة للصفحة الرئيسية',
    adminPanel: 'لوحة المدير',
    notifications: 'الإشعارات الذكية',
    markAllRead: 'تحديد الكل كمقروء',
    noNotifications: 'لا توجد إشعارات جديدة حالياً.',
    langSwitchLabel: 'EN'
  }
};