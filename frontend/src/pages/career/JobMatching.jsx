import React, { useState, useMemo, useEffect } from 'react';
import {
  Briefcase,
  CheckCircle2,
  Bookmark,
  Lightbulb,
  Search,
  Sparkles,
  MapPin,
  Clock,
  DollarSign,
  X,
  BookOpen,
  Building2,
  Check,
  Copy,
  FileText,
  Download,
  Video,
  Globe,
  ExternalLink,
  RefreshCw
} from 'lucide-react';
import { resolveUserDomain } from '../../utils/domainEngine';
import {
  getProfileApi,
  getAssessmentsApi,
  getInterviewsApi,
  getJobsApi,
  applyJobApi,
  getPortfolioApi,
  savePortfolioApi
} from '../../utils/api';
import { useLanguage } from '../../utils/i18n';
import './JobMatching.css';

const JOBS_CATALOG = [
  {
    id: 'job-it-support-intern',
    title: 'IT Support Intern',
    titleAr: 'متدرب دعم فني لتقنية المعلومات (IT Support)',
    company: 'Cisco Partner Cloud Solutions',
    type: 'Internship',
    workMode: 'Hybrid',
    location: 'Beirut / Remote Hybrid',
    locationAr: 'بيروت / عمل هجين عن بُعد',
    salary: '$900 – $1,200 / mo',
    posted: '2 days ago',
    postedAr: 'منذ يومين',
    domain: 'informationTechnology',
    requiredSkills: ['troubleshooting', 'networking', 'linux', 'windows server', 'technical support', 'tcp/ip'],
    growthSkills: ['Ticketing systems (Jira / ServiceNow)', 'Advanced network monitoring tools'],
    growthSkillsAr: ['أنظمة التذاكر التقنية (Jira / ServiceNow)', 'أدوات مراقبة الشبكات المتقدمة'],
    preferredExamTrack: 'informationTechnology',
    description: 'Assist enterprise infrastructure engineers in diagnosing network connectivity, configuring workstations, and resolving Tier-1/Tier-2 technical tickets.',
    descriptionAr: 'مساعدة مهندسي البنية التحتية في تشخيص أعطال الشبكات، وتهيئة محطات العمل، وحل التذاكر التقنية من المستوى الأول والثاني.',
    responsibilities: [
      'Diagnose and resolve hardware, OS, and TCP/IP connectivity incidents.',
      'Document troubleshooting steps and escalate complex routing issues.',
      'Assist in onboarding users, configuring VPN access, and maintaining asset logs.'
    ],
    responsibilitiesAr: [
      'تشخيص وحل أعطال العتاد وأنظمة التشغيل واتصال الشبكات TCP/IP.',
      'توثيق خطوات استكشاف الأخطاء وإصلاحها وتصعيد مشكلات التوجيه المعقدة.',
      'المساعدة في تهيئة حسابات المستخدمين وإعدادات VPN وسجلات الأصول التقنية.'
    ],
    applyUrl: 'https://www.linkedin.com/jobs/search/?keywords=IT%20Support%20Intern',
    isLiveApi: false
  },
  {
    id: 'job-junior-net-eng',
    title: 'Junior Network & Systems Engineer',
    titleAr: 'مهندس شبكات وأنظمة مبتدئ',
    company: 'NetCore Telecommunications',
    type: 'Full-Time',
    workMode: 'On-Site',
    location: 'Beirut Digital District',
    locationAr: 'منطقة بيروت الرقمية (BDD)',
    salary: '$1,600 – $2,200 / mo',
    posted: '3 days ago',
    postedAr: 'منذ 3 أيام',
    domain: 'informationTechnology',
    requiredSkills: ['networking', 'linux', 'cloud', 'cloud computing', 'wireshark', 'routing', 'firewall'],
    growthSkills: ['BGP / OSPF Dynamic Routing', 'Automated Ansible Playbooks'],
    growthSkillsAr: ['بروتوكولات التوجيه الديناميكي BGP / OSPF', 'أتمتة الخوادم عبر Ansible'],
    preferredExamTrack: 'informationTechnology',
    description: 'Maintain high-availability LAN/WAN infrastructure, monitor packet traffic, and support hybrid cloud migrations.',
    descriptionAr: 'إدارة البنية التحتية للشبكات عالية التوافر LAN/WAN، ومراقبة حزم البيانات، ودعم الانتقال إلى السحابة الهجينة.',
    responsibilities: [
      'Configure VLANs, switches, firewalls, and secure site-to-site VPN tunnels.',
      'Analyze network latency using Wireshark and diagnostic telemetry.',
      'Collaborate with security teams on patch management and access audits.'
    ],
    responsibilitiesAr: [
      'تهيئة الشبكات الافتراضية VLANs والمبدلات وجدران الحماية وأنفاق VPN الآمنة.',
      'تحليل زمن استجابة الشبكة باستخدام Wireshark وأدوات القياس التشخيصية.',
      'التعاون مع فرق الأمن السيبراني لتحديث الأنظمة وتدقيق صلاحيات الوصول.'
    ],
    applyUrl: 'https://www.linkedin.com/jobs/search/?keywords=Junior%20Network%20Engineer',
    isLiveApi: false
  },
  {
    id: 'job-soc-intern',
    title: 'Cybersecurity & SOC Analyst Intern',
    titleAr: 'متدرب محلل أمن سيبراني ومركز عمليات الأمن (SOC)',
    company: 'CyberShield Defense Lab',
    type: 'Internship',
    workMode: 'Remote',
    location: 'Remote (MENA / Global)',
    locationAr: 'عن بُعد (الشرق الأوسط / عالمي)',
    salary: '$1,000 – $1,400 / mo',
    posted: '1 day ago',
    postedAr: 'منذ يوم واحد',
    domain: 'cybersecurity',
    requiredSkills: ['cybersecurity', 'network security', 'linux', 'wireshark', 'security', 'threat analysis'],
    growthSkills: ['SIEM Alert Triage (Splunk)', 'Incident Response Playbooks'],
    growthSkillsAr: ['فرز تنبيهات SIEM (Splunk)', 'خطط الاستجابة للحوادث الأمنية'],
    preferredExamTrack: 'cybersecurity',
    description: 'Monitor real-time security alerts, investigate suspicious network traffic, and assist in vulnerability assessments.',
    descriptionAr: 'مراقبة التنبيهات الأمنية في الوقت الفعلي، والتحقيق في حركة الشبكة المشبوهة، والمساعدة في تقييم الثغرات.',
    responsibilities: [
      'Triage SIEM security events and escalate confirmed anomalies.',
      'Perform packet inspection and verify firewall access control policies.',
      'Assist in drafting weekly threat intelligence and vulnerability summaries.'
    ],
    responsibilitiesAr: [
      'فرز الأحداث الأمنية في أنظمة SIEM وتصعيد الأنشطة الشاذة المؤكدة.',
      'فحص حزم البيانات والتحقق من سياسات التحكم في الوصول لجدران الحماية.',
      'المساعدة في إعداد الملخصات الأسبوعية للتهديدات والثغرات الأمنية.'
    ],
    applyUrl: 'https://www.linkedin.com/jobs/search/?keywords=SOC%20Analyst%20Intern',
    isLiveApi: false
  },
  {
    id: 'job-data-analyst-ft',
    title: 'Junior Data & BI Analyst',
    titleAr: 'محلل بيانات وذكاء أعمال مبتدئ (BI)',
    company: 'InsightPulse Analytics',
    type: 'Full-Time',
    workMode: 'Remote',
    location: 'Remote',
    locationAr: 'عن بُعد',
    salary: '$1,800 – $2,500 / mo',
    posted: '4 days ago',
    postedAr: 'منذ 4 أيام',
    domain: 'data',
    requiredSkills: ['sql', 'database', 'python', 'pandas', 'power bi', 'data analysis', 'statistics', 'excel'],
    growthSkills: ['Automated ETL Pipelines', 'A/B Experimentation Modeling'],
    growthSkillsAr: ['خطوط أنابيب البيانات الآلية ETL', 'نمذجة اختبارات A/B الإحصائية'],
    preferredExamTrack: 'data',
    description: 'Transform raw operational databases into executive KPI dashboards and actionable growth insights.',
    descriptionAr: 'تحويل قواعد البيانات التشغيلية الخام إلى لوحات مؤشرات أداء تنفيذية (KPIs) ورؤى قابلة للتنفيذ لدعم النمو.',
    responsibilities: [
      'Write optimized SQL queries with joins and aggregations across multi-million row tables.',
      'Build interactive Power BI dashboards tracking retention and revenue KPIs.',
      'Clean and analyze datasets in Python (Pandas) to uncover customer trends.'
    ],
    responsibilitiesAr: [
      'كتابة استعلامات SQL محسّنة باستخدام الربط والتجميع عبر جداول ضخمة.',
      'بناء لوحات معلومات تفاعلية في Power BI لتتبع مؤشرات الإيرادات والاحتفاظ بالعملاء.',
      'تنظيف وتحليل مجموعات البيانات باستخدام Python (Pandas) لاكتشاف اتجاهات السوق.'
    ],
    applyUrl: 'https://www.linkedin.com/jobs/search/?keywords=Junior%20Data%20Analyst',
    isLiveApi: false
  },
  {
    id: 'job-frontend-react-ft',
    title: 'Frontend React & UI Developer',
    titleAr: 'مطور واجهات أمامية React وتجربة مستخدم',
    company: 'NovaStack Digital',
    type: 'Full-Time',
    workMode: 'Remote',
    location: 'Remote',
    locationAr: 'عن بُعد',
    salary: '$1,900 – $2,700 / mo',
    posted: '1 day ago',
    postedAr: 'منذ يوم واحد',
    domain: 'softwareEngineering',
    requiredSkills: ['react', 'javascript', 'typescript', 'css', 'git', 'rest apis', 'ui/ux', 'html'],
    growthSkills: ['Next.js Server Components', 'End-to-End Playwright Testing'],
    growthSkillsAr: ['مكونات الخادم في Next.js', 'الاختبارات الشاملة باستخدام Playwright'],
    preferredExamTrack: 'softwareEngineering',
    description: 'Build responsive, accessible web applications in React and integrate real-time REST APIs.',
    descriptionAr: 'بناء تطبيقات ويب متجاوبة وسهلة الاستخدام باستخدام React وربطها بواجهات برمجة التطبيقات REST APIs.',
    responsibilities: [
      'Develop reusable, high-performance UI components with clean state management.',
      'Integrate frontend views with backend REST APIs and authentication flows.',
      'Collaborate with designers and backend engineers in Agile sprints.'
    ],
    responsibilitiesAr: [
      'تطوير مكونات واجهة مستخدم قابلة لإعادة الاستخدام وعالية الأداء مع إدارة حالة نظيفة.',
      'ربط الواجهات الأمامية بواجهات REST APIs ومسارات المصادقة في الخلفية.',
      'التعاون مع المصممين ومهندسي الخلفية ضمن سباقات عمل Agile.'
    ],
    applyUrl: 'https://www.linkedin.com/jobs/search/?keywords=Frontend%20React%20Developer',
    isLiveApi: false
  }
];

function stripHtmlTags(html) {
  if (!html) return '';
  return html
    .replace(/<[^>]*>?/gm, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ')
    .trim();
}

function mapCategoryToDomain(category = '', title = '') {
  const text = `${category} ${title}`.toLowerCase();
  if (text.includes('data') || text.includes('analyst') || text.includes('bi') || text.includes('machine learning')) return 'data';
  if (text.includes('security') || text.includes('cyber') || text.includes('soc')) return 'cybersecurity';
  if (text.includes('devops') || text.includes('sysadmin') || text.includes('cloud') || text.includes('support') || text.includes('network')) return 'informationTechnology';
  if (text.includes('frontend') || text.includes('react') || text.includes('software') || text.includes('full stack') || text.includes('backend')) return 'softwareEngineering';
  if (text.includes('product') || text.includes('business') || text.includes('project')) return 'managementInformationSystems';
  return 'computerScience';
}

function buildDynamicDomainJobs(domain) {
  const fieldLabel = domain.displayTitle || domain.title;
  const domainSkillsLower = domain.skills.map((s) => s.toLowerCase());
  const roleTitles =
    Array.isArray(domain.roles) && domain.roles.length > 0
      ? domain.roles.map((r) => (typeof r === 'string' ? r : r.title))
      : [
          `Junior ${fieldLabel} Specialist`,
          `${fieldLabel} Intern`
        ];

  const templates = [
    {
      company: 'CedarBridge Global Partners',
      type: 'Internship',
      workMode: 'Hybrid',
      location: 'Beirut / Hybrid',
      locationAr: 'بيروت / عمل هجين',
      salary: '$850 – $1,250 / mo',
      posted: '1 day ago',
      postedAr: 'منذ يوم واحد'
    },
    {
      company: 'Horizon MENA Advisory',
      type: 'Full-Time',
      workMode: 'Remote',
      location: 'Remote (MENA / Global)',
      locationAr: 'عن بُعد (الشرق الأوسط / عالمي)',
      salary: '$1,500 – $2,200 / mo',
      posted: '2 days ago',
      postedAr: 'منذ يومين'
    }
  ];

  return roleTitles.slice(0, 2).map((title, idx) => {
    const tpl = templates[idx % templates.length];
    const s1 = domain.skills[0] || `${fieldLabel} Core`;
    const s2 = domain.skills[1] || 'Analytical Research';
    const s3 = domain.skills[2] || 'Stakeholder Communication';

    return {
      id: `job-domain-${domain.id}-${idx}`,
      title,
      titleAr: title,
      company: tpl.company,
      type: tpl.type,
      workMode: tpl.workMode,
      location: tpl.location,
      locationAr: tpl.locationAr,
      salary: tpl.salary,
      posted: tpl.posted,
      postedAr: tpl.postedAr,
      domain: domain.id,
      requiredSkills: [
        ...domainSkillsLower,
        fieldLabel.toLowerCase(),
        'communication',
        'analysis'
      ],
      growthSkills: [
        `Advanced ${s2} workflows`,
        `Cross-functional ${fieldLabel} reporting`
      ],
      growthSkillsAr: [
        `سير العمل المتقدم في ${s2}`,
        `إعداد التقارير التخصصية في ${fieldLabel}`
      ],
      preferredExamTrack: domain.id,
      description: `Join our ${fieldLabel} team to apply ${s1}, ${s2}, and structured problem-solving on real client and organizational deliverables.`,
      descriptionAr: `انضم إلى فريق ${fieldLabel} لتطبيق مهارات ${s1} و${s2} وحل المشكلات المنهجي في مشاريع ومخرجات حقيقية للعملاء.`,
      responsibilities: [
        `Execute core ${fieldLabel} tasks leveraging ${s1} and ${s2}.`,
        `Collaborate with cross-functional teams to maintain high quality in ${s3}.`,
        `Prepare structured reports, documentation, and actionable recommendations.`
      ],
      responsibilitiesAr: [
        `تنفيذ المهام الأساسية في ${fieldLabel} بالاعتماد على ${s1} و${s2}.`,
        `التعاون مع الفرق متعددة التخصصات للحفاظ على الجودة في ${s3}.`,
        `إعداد تقارير منظمة ووثائق وتوصيات قابلة للتنفيذ.`
      ],
      applyUrl: `https://www.linkedin.com/jobs/search/?keywords=${encodeURIComponent(title)}`,
      isLiveApi: false
    };
  });
}

const APPLICATION_STATUSES = [
  'Not Applied',
  'Applied',
  'Interviewing',
  'Offer Received'
];

const TRACKER_STORAGE_KEY = 'pathfinder_job_tracker_v1';
const JOB_TRACKER_STORAGE_KEY = 'pathfinder_job_applications_v1';
const PORTFOLIO_STORAGE_KEY = 'pathfinder_digital_portfolio_v2';
export const ACTIVE_JOB_INTERVIEW_KEY = 'pathfinder_active_job_interview';

function JobMatching({ onNavigate }) {
  const langCtx = useLanguage() || {};
  const isAr =
    Boolean(langCtx.isAr) ||
    langCtx.lang === 'ar' ||
    langCtx.language === 'ar' ||
    document.documentElement.dir === 'rtl' ||
    localStorage.getItem('pathfinder_lang') === 'ar';

  const [userProfile, setUserProfile] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('pathfinder_user')) || {};
    } catch {
      return {};
    }
  });

  const [portfolioPrefs, setPortfolioPrefs] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(PORTFOLIO_STORAGE_KEY)) || {};
    } catch {
      return {};
    }
  });

  const [linkedinQuickInput, setLinkedinQuickInput] = useState('');
  const [linkedinSavedNotice, setLinkedinSavedNotice] = useState(false);

  const [dbAssessments, setDbAssessments] = useState(null);
  const [dbInterviews, setDbInterviews] = useState(null);
  const [liveJobs, setLiveJobs] = useState([]);
  const [employerJobs, setEmployerJobs] = useState([]);
  const [oneClickApplyingId, setOneClickApplyingId] = useState(null);
  const [oneClickMessage, setOneClickMessage] = useState('');
  const [loadingLiveJobs, setLoadingLiveJobs] = useState(true);
  const [liveApiConnected, setLiveApiConnected] = useState(false);

  const [copiedPitch, setCopiedPitch] = useState(false);
  const [copiedCv, setCopiedCv] = useState(false);
  const [modalTab, setModalTab] = useState('cv');

  const [trackerState, setTrackerState] = useState(() => {
    try {
      const raw = JSON.parse(localStorage.getItem(TRACKER_STORAGE_KEY));
      if (raw && typeof raw === 'object') {
        return {
          savedIds: Array.isArray(raw.savedIds) ? raw.savedIds : [],
          applications: raw.applications && typeof raw.applications === 'object' ? raw.applications : {}
        };
      }
    } catch {
      return { savedIds: [], applications: {} };
    }
    return { savedIds: [], applications: {} };
  });

  useEffect(() => {
    const token = localStorage.getItem('pathfinder_token');
    if (!token) return;

    Promise.allSettled([
      getProfileApi(),
      getAssessmentsApi(),
      getInterviewsApi(),
      getJobsApi(),
      getPortfolioApi()
    ]).then(([profRes, assessRes, intRes, jobsRes, portRes]) => {
      if (profRes.status === 'fulfilled' && profRes.value?.user) {
        setUserProfile(profRes.value.user);
        localStorage.setItem('pathfinder_user', JSON.stringify(profRes.value.user));
      }
      if (assessRes.status === 'fulfilled' && assessRes.value) {
        setDbAssessments(assessRes.value);
      }
      if (intRes.status === 'fulfilled' && intRes.value) {
        setDbInterviews(intRes.value);
      }
      if (jobsRes.status === 'fulfilled' && Array.isArray(jobsRes.value?.applications)) {
        const dbApps = jobsRes.value.applications;
        localStorage.setItem(JOB_TRACKER_STORAGE_KEY, JSON.stringify(dbApps));
        setTrackerState((prev) => {
          const mergedApps = { ...prev.applications };
          dbApps.forEach((app) => {
            if (app.id && app.status) {
              mergedApps[app.id] = app.status;
            }
          });
          return { ...prev, applications: mergedApps };
        });
      }
      if (portRes.status === 'fulfilled' && portRes.value?.portfolio) {
        setPortfolioPrefs((prev) => {
          const merged = { ...prev, ...portRes.value.portfolio };
          localStorage.setItem(PORTFOLIO_STORAGE_KEY, JSON.stringify(merged));
          return merged;
        });
      }
    });
  }, []);

  const fetchRealJobsFromInternet = async () => {
    setLoadingLiveJobs(true);
    try {
      const response = await fetch('https://remotive.com/api/remote-jobs?limit=24');
      if (!response.ok) throw new Error('Live API unavailable');
      const data = await response.json();
      const rawJobs = Array.isArray(data?.jobs) ? data.jobs : [];

      if (rawJobs.length > 0) {
        const mapped = rawJobs.map((rj) => {
          const isIntern =
            String(rj.job_type || '').toLowerCase().includes('intern') ||
            String(rj.title || '').toLowerCase().includes('intern');
          const mappedDomain = mapCategoryToDomain(rj.category, rj.title);
          const tags = Array.isArray(rj.tags) && rj.tags.length > 0
            ? rj.tags.slice(0, 6).map((t) => String(t).toLowerCase())
            : ['communication', 'problem solving', 'git', 'agile'];
          const cleanDesc = stripHtmlTags(rj.description).slice(0, 320) + '...';

          return {
            id: `live-remotive-${rj.id}`,
            title: rj.title,
            titleAr: rj.title,
            company: rj.company_name || 'Global Tech Employer',
            type: isIntern ? 'Internship' : 'Full-Time',
            workMode: 'Remote',
            location: rj.candidate_required_location || 'Worldwide / Remote',
            locationAr: rj.candidate_required_location || 'عن بُعد / عالمي',
            salary: rj.salary || (isIntern ? '$1,000 – $1,500 / mo' : '$2,200 – $3,800 / mo'),
            posted: rj.publication_date ? rj.publication_date.slice(0, 10) : 'Recent',
            postedAr: rj.publication_date ? rj.publication_date.slice(0, 10) : 'حديث',
            domain: mappedDomain,
            requiredSkills: tags,
            growthSkills: [
              `Production ${tags[0] || 'System'} Architecture`,
              'Cross-functional Remote Collaboration'
            ],
            growthSkillsAr: [
              `بناء الأنظمة الإنتاجية في ${tags[0] || 'التقنية'}`,
              'التعاون عن بُعد ضمن فرق دولية'
            ],
            preferredExamTrack: mappedDomain,
            description: cleanDesc,
            descriptionAr: cleanDesc,
            responsibilities: [
              `Deliver high-quality ${rj.category || 'technical'} features and solutions for ${rj.company_name}.`,
              `Apply ${tags.slice(0, 3).join(', ')} in real-world production workflows.`,
              'Participate in code/design reviews and agile sprint milestones.'
            ],
            responsibilitiesAr: [
              `تطوير حلول وميزات عالية الجودة في مجال ${rj.category || 'التقنية'} لصالح شركة ${rj.company_name}.`,
              `تطبيق مهارات ${tags.slice(0, 3).join('، ')} في بيئة عمل حقيقية.`,
              'المشاركة في مراجعات الجودة وتخطيط مهام الفريق.'
            ],
            applyUrl: rj.url,
            isLiveApi: true
          };
        });
        setLiveJobs(mapped);
        setLiveApiConnected(true);
      } else {
        setLiveApiConnected(false);
      }
    } catch {
      setLiveApiConnected(false);
    } finally {
      setLoadingLiveJobs(false);
    }
  };

  useEffect(() => {
    fetchRealJobsFromInternet();
  }, []);

  const fetchApprovedEmployerListings = async () => {
    try {
      const rawApiUrl =
        (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_API_URL) ||
        'http://localhost:5000/api';
      const cleanBase = rawApiUrl.replace(/\/+$/, '');
      const apiBase = cleanBase.endsWith('/api') ? cleanBase : `${cleanBase}/api`;

      const res = await fetch(`${apiBase}/employer/listings/approved`);
      if (!res.ok) return;
      const data = await res.json();
      const rows = Array.isArray(data?.listings) ? data.listings : [];

      const mapped = rows.map((row) => {
        const skillsArr = String(row.required_skills || '')
          .split(',')
          .map((s) => s.trim().toLowerCase())
          .filter(Boolean);

        return {
          id: `employer-listing-${row.id}`,
          employerListingId: row.id,
          isEmployerVerified: true,
          title: row.title,
          titleAr: row.title,
          company: row.company_name || 'Verified Partner Company',
          type: row.type === 'internship' ? 'Internship' : 'Full-Time',
          workMode: 'Hybrid',
          location: 'Partner Employer',
          locationAr: 'شريك توظيف معتمد',
          salary: row.type === 'internship' ? 'Paid Internship' : 'Competitive Package',
          posted: row.created_at ? String(row.created_at).slice(0, 10) : 'Active',
          postedAr: row.created_at ? String(row.created_at).slice(0, 10) : 'نشط',
          domain: mapCategoryToDomain(row.title, row.required_skills),
          requiredSkills: skillsArr.length > 0 ? skillsArr : ['problem solving', 'communication'],
          growthSkills: ['Verified Portfolio Evidence', 'Role-Specific Mock Interview'],
          growthSkillsAr: ['ملف إنجاز موثق بـ QR', 'محاكاة مقابلة مخصصة للدور'],
          preferredExamTrack: mapCategoryToDomain(row.title, row.required_skills),
          description: row.description || '',
          descriptionAr: row.description || '',
          responsibilities: [
            `Collaborate with ${row.company_name} team on real deliverables.`,
            `Apply ${skillsArr.slice(0, 3).join(', ') || 'core domain skills'} effectively.`
          ],
          responsibilitiesAr: [
            `التعاون مع فريق ${row.company_name} لتنفيذ مشاريع حقيقية.`,
            `تطبيق مهارات ${skillsArr.slice(0, 3).join('، ') || 'التخصص'} بكفاءة.`
          ],
          applyUrl: '',
          isLiveApi: false
        };
      });

      setEmployerJobs(mapped);
    } catch (err) {
      console.error('Failed to fetch approved employer listings:', err);
    }
  };

  useEffect(() => {
    fetchApprovedEmployerListings();
  }, []);

  const handleOneClickEmployerApply = async (job) => {
    const token = localStorage.getItem('pathfinder_token');
    if (!token) {
      setOneClickMessage(
        isAr ? 'يرجى تسجيل الدخول أولاً للتقديم.' : 'Please log in first to apply.'
      );
      return;
    }

    setOneClickApplyingId(job.id);
    setOneClickMessage('');
    try {
      const rawApiUrl =
        (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_API_URL) ||
        'http://localhost:5000/api';
      const cleanBase = rawApiUrl.replace(/\/+$/, '');
      const apiBase = cleanBase.endsWith('/api') ? cleanBase : `${cleanBase}/api`;

      const res = await fetch(`${apiBase}/employer/listings/${job.employerListingId}/apply`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ match_score: job.matchPercent })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.message || 'Application failed');
      }

      handleSetApplicationStatus(job.id, 'Applied');
      setOneClickMessage(
        isAr
          ? `تم إرسال طلبك الموثق بنجاح إلى ${job.company} بنسبة تطابق ${job.matchPercent}%!`
          : `One-Click verified application sent to ${job.company} (${job.matchPercent}% match)!`
      );
    } catch (err) {
      setOneClickMessage(err.message);
    } finally {
      setOneClickApplyingId(null);
    }
  };

  const domain = useMemo(() => resolveUserDomain(userProfile), [userProfile]);

  const handleSaveQuickLinkedin = async (e) => {
    e.preventDefault();
    if (!linkedinQuickInput.trim()) return;
    let formattedUrl = linkedinQuickInput.trim();
    if (!formattedUrl.startsWith('http')) {
      formattedUrl = `https://${formattedUrl}`;
    }
    const updatedPrefs = { ...portfolioPrefs, linkedinUrl: formattedUrl };
    setPortfolioPrefs(updatedPrefs);
    localStorage.setItem(PORTFOLIO_STORAGE_KEY, JSON.stringify(updatedPrefs));
    setLinkedinQuickInput('');
    setLinkedinSavedNotice(true);
    setTimeout(() => setLinkedinSavedNotice(false), 3000);

    const token = localStorage.getItem('pathfinder_token');
    if (token) {
      try {
        await savePortfolioApi(updatedPrefs);
      } catch (err) {
        console.error('MySQL LinkedIn sync warning:', err);
      }
    }
  };

  const translateJobType = (t) => {
    if (!isAr) return t;
    if (t === 'Internship') return 'تدريب عملي (Internship)';
    if (t === 'Full-Time') return 'دوام كامل (Full-Time)';
    return t;
  };

  const translateWorkMode = (m) => {
    if (!isAr) return m;
    if (m === 'Remote') return 'عن بُعد';
    if (m === 'Hybrid') return 'هجين';
    if (m === 'On-Site') return 'حضوري';
    return m;
  };

  const translateAppStatus = (st) => {
    if (!isAr) return st;
    if (st === 'Not Applied') return 'لم يتم التقديم';
    if (st === 'Applied') return 'تم التقديم';
    if (st === 'Interviewing') return 'مرحلة المقابلة';
    if (st === 'Offer Received') return 'تم استلام عرض';
    return st;
  };

  useEffect(() => {
    try {
      localStorage.setItem(TRACKER_STORAGE_KEY, JSON.stringify(trackerState));
    } catch (error) {
      console.error('Could not save job tracker state:', error);
    }
  }, [trackerState]);

  const [activeFilter, setActiveFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedJobId, setSelectedJobId] = useState(null);

  const matchedJobs = useMemo(() => {
    const userSkills = Array.isArray(userProfile.skills) ? userProfile.skills : [];
    const userDomain = domain.id;

    const specs =
      dbAssessments?.specializations ||
      userProfile.assessmentProgress?.specializations ||
      {};

    let totalPassedLevels = dbAssessments?.summary
      ? Number(dbAssessments.summary.totalPassed || 0)
      : 0;

    if (!dbAssessments?.summary) {
      Object.values(specs).forEach((s) => {
        if (Array.isArray(s.passedLevels)) totalPassedLevels += s.passedLevels.length;
      });
    }

    const totalInterviewsDb = dbInterviews?.summary
      ? Number(dbInterviews.summary.totalAnswered || 0)
      : Array.isArray(userProfile.interviewResults)
      ? userProfile.interviewResults.length
      : 0;

    const dynamicJobs = buildDynamicDomainJobs(domain);
    const existingTitles = new Set(JOBS_CATALOG.map((j) => j.title.toLowerCase()));
    const baseCatalog = [
      ...dynamicJobs.filter((j) => !existingTitles.has(j.title.toLowerCase())),
      ...JOBS_CATALOG
    ];

    const combinedCatalog = [
      ...employerJobs,
      ...(liveJobs.length > 0 ? liveJobs : []),
      ...baseCatalog
    ];

    return combinedCatalog.map((job) => {
      const matchedUserSkills = [];
      const missingUserSkills = [];
      let skillPoints = 0;

      job.requiredSkills.forEach((req) => {
        const found = userSkills.find((sk) => {
          const name = (typeof sk === 'string' ? sk : sk.name || '').toLowerCase();
          return name && (name.includes(req) || req.includes(name));
        });

        if (found) {
          const displayName = typeof found === 'string' ? found : found.name;
          const level = typeof found === 'string' ? 'Intermediate' : found.level || 'Beginner';
          if (!matchedUserSkills.some((m) => m.toLowerCase() === displayName.toLowerCase())) {
            matchedUserSkills.push(displayName);
          }
          skillPoints += level === 'Advanced' ? 8 : level === 'Intermediate' ? 6 : 4;
        } else {
          missingUserSkills.push(req);
        }
      });

      const domainBonus =
        userDomain === job.domain
          ? 20
          : userDomain === 'general'
          ? 8
          : 2;

      const trackSpec = specs[job.preferredExamTrack] || {};
      const trackPassed = Array.isArray(trackSpec.passedLevels)
        ? trackSpec.passedLevels.length
        : 0;

      const challengeBonus = Math.min(
        14,
        trackPassed * 4 + Math.min(6, totalPassedLevels * 2) + (totalInterviewsDb > 0 ? 4 : 0)
      );

      const baseline = 34;
      const matchPercent = Math.max(
        42,
        Math.min(98, baseline + Math.min(34, skillPoints) + domainBonus + challengeBonus)
      );

      const whyItMatches = [];
      if (matchedUserSkills.length > 0) {
        whyItMatches.push(
          isAr
            ? `مهارات موثقة في MySQL: ${matchedUserSkills.slice(0, 3).join('، ')}`
            : `Verified MySQL skills: ${matchedUserSkills.slice(0, 3).join(', ')}`
        );
      } else {
        whyItMatches.push(
          isAr
            ? `توافق أساسي قوي مع مسار ${job.type === 'Internship' ? 'التدريب العملي' : 'العمل'}`
            : `Foundational alignment with ${job.type} track`
        );
      }

      if (userDomain === job.domain && (userProfile.fieldOfStudy || domain.displayTitle)) {
        whyItMatches.push(
          isAr
            ? `تخصص أكاديمي مطابق (${userProfile.fieldOfStudy || domain.displayTitle})`
            : `${userProfile.fieldOfStudy || domain.displayTitle} domain specialization`
        );
      } else {
        whyItMatches.push(
          isAr
            ? 'مهارات حل المشكلات وسير العمل المهني القابلة للنقل'
            : 'Transferable problem-solving & professional workflow'
        );
      }

      if (totalPassedLevels > 0 || totalInterviewsDb > 0) {
        whyItMatches.push(
          isAr
            ? `جاهزية موثقة (اجتياز ${totalPassedLevels} مستوى اختبار · ${totalInterviewsDb} إجابة مقابلة)`
            : `Verified readiness (${totalPassedLevels} exam level(s) passed · ${totalInterviewsDb} interview answers)`
        );
      } else {
        whyItMatches.push(
          isAr
            ? 'ملاءمة عالية للتحديات العملية ومتطلبات الدور'
            : 'Relevant practical challenge & role readiness'
        );
      }

      const activeGrowthSkills = isAr ? job.growthSkillsAr || job.growthSkills : job.growthSkills;
      const skillsToImprove =
        missingUserSkills.length > 0
          ? [
              ...missingUserSkills.slice(0, 1).map((s) => s.charAt(0).toUpperCase() + s.slice(1)),
              activeGrowthSkills[0]
            ]
          : activeGrowthSkills;

      return {
        ...job,
        displayTitle: isAr ? job.titleAr || job.title : job.title,
        displayLocation: isAr ? job.locationAr || job.location : job.location,
        displayPosted: isAr ? job.postedAr || job.posted : job.posted,
        displayDescription: isAr ? job.descriptionAr || job.description : job.description,
        displayResponsibilities: isAr
          ? job.responsibilitiesAr || job.responsibilities
          : job.responsibilities,
        matchPercent,
        whyItMatches,
        skillsToImprove,
        matchedUserSkills
      };
    }).sort((a, b) => b.matchPercent - a.matchPercent);
  }, [userProfile, domain, dbAssessments, dbInterviews, liveJobs, employerJobs, isAr]);

  const filteredJobs = useMemo(() => {
    return matchedJobs.filter((job) => {
      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        job.title.toLowerCase().includes(q) ||
        job.displayTitle.toLowerCase().includes(q) ||
        job.company.toLowerCase().includes(q) ||
        job.requiredSkills.some((s) => s.includes(q));

      if (!matchesQuery) return false;

      if (activeFilter === 'All') return true;
      if (activeFilter === 'Live') return Boolean(job.isLiveApi);
      if (activeFilter === 'TopFit') return job.matchPercent >= 75;
      if (activeFilter === 'Internship') return job.type === 'Internship';
      if (activeFilter === 'Full-Time') return job.type === 'Full-Time';
      if (activeFilter === 'Remote') return job.workMode === 'Remote';
      if (activeFilter === 'Saved') return trackerState.savedIds.includes(job.id);
      if (activeFilter === 'Tracked') {
        const st = trackerState.applications[job.id];
        return Boolean(st && st !== 'Not Applied');
      }
      return true;
    });
  }, [matchedJobs, activeFilter, searchQuery, trackerState]);

  const syncJobApplicationToMysql = async (jobId, status) => {
    const targetJob = matchedJobs.find((j) => j.id === jobId);
    const token = localStorage.getItem('pathfinder_token');
    if (!token || !targetJob) return;

    try {
      const res = await applyJobApi({
        jobId: targetJob.id,
        title: targetJob.displayTitle || targetJob.title,
        company: targetJob.company,
        location: targetJob.displayLocation || targetJob.location,
        matchScore: targetJob.matchPercent,
        status,
        remove: status === 'Not Applied'
      });
      if (Array.isArray(res?.applications)) {
        localStorage.setItem(JOB_TRACKER_STORAGE_KEY, JSON.stringify(res.applications));
      }
    } catch (err) {
      console.error('MySQL job tracker sync warning:', err);
    }
  };

  const handleToggleSave = (jobId) => {
    setTrackerState((prev) => {
      const exists = prev.savedIds.includes(jobId);
      return {
        ...prev,
        savedIds: exists
          ? prev.savedIds.filter((id) => id !== jobId)
          : [...prev.savedIds, jobId]
      };
    });
  };

  const handleCycleApplicationStatus = (jobId) => {
    const current = trackerState.applications[jobId] || 'Not Applied';
    const idx = APPLICATION_STATUSES.indexOf(current);
    const next = APPLICATION_STATUSES[(idx + 1) % APPLICATION_STATUSES.length];

    setTrackerState((prev) => ({
      ...prev,
      applications: {
        ...prev.applications,
        [jobId]: next
      }
    }));

    syncJobApplicationToMysql(jobId, next);
  };

  const handleSetApplicationStatus = (jobId, status) => {
    setTrackerState((prev) => ({
      ...prev,
      applications: {
        ...prev.applications,
        [jobId]: status
      }
    }));

    syncJobApplicationToMysql(jobId, status);
  };

  const selectedJobModal = useMemo(() => {
    if (!selectedJobId) return null;
    return matchedJobs.find((j) => j.id === selectedJobId) || null;
  }, [selectedJobId, matchedJobs]);

  const handleApplyAndStartInterview = (job) => {
    handleSetApplicationStatus(job.id, 'Interviewing');
    const payload = {
      id: job.id,
      title: job.title,
      displayTitle: job.displayTitle,
      company: job.company,
      type: job.type,
      requiredSkills: job.requiredSkills,
      matchedUserSkills: job.matchedUserSkills,
      description: job.description,
      applyUrl: job.applyUrl,
      startedAt: new Date().toISOString()
    };
    localStorage.setItem(ACTIVE_JOB_INTERVIEW_KEY, JSON.stringify(payload));
    setSelectedJobId(null);
    if (onNavigate) {
      onNavigate('interviews');
    }
  };

  const generatedTailoredCv = useMemo(() => {
    if (!selectedJobModal) return null;

    const candidateName = userProfile.fullName || (isAr ? 'المرشح المهني' : 'Candidate Name');
    const email = userProfile.email || 'candidate@pathfinder-ai.app';
    const fieldName = userProfile.fieldOfStudy || domain.displayTitle || 'Information Technology';
    const university =
      userProfile.university ||
      (Array.isArray(userProfile.educations) && userProfile.educations[0]?.institution) ||
      'Lebanese International University (LIU)';
    const slug = candidateName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const portfolioLink = `https://pathfinder-ai.app/p/${slug || 'candidate'}`;
    const linkedinLink = portfolioPrefs.linkedinUrl || '';

    const userSkills = Array.isArray(userProfile.skills)
      ? userProfile.skills.map((s) => (typeof s === 'string' ? s : s.name))
      : [];

    const prioritizedSkills = [
      ...selectedJobModal.matchedUserSkills,
      ...userSkills.filter(
        (s) => !selectedJobModal.matchedUserSkills.some((m) => m.toLowerCase() === s.toLowerCase())
      ),
      ...selectedJobModal.requiredSkills
        .slice(0, 3)
        .map((r) => `${r.toUpperCase()} (ATS Keyword)`)
    ];

    const passedExams = Number(dbAssessments?.summary?.totalPassed || 0);
    const examAvg = Number(dbAssessments?.summary?.averageScore || 0);

    const tailoredSummary = isAr
      ? `مرشح متخصص في ${fieldName} يستهدف وظيفة "${selectedJobModal.displayTitle}" في شركة ${selectedJobModal.company}. يمتلك خبرة عملية في ${prioritizedSkills.slice(0, 4).join('، ')}${passedExams > 0 ? ` مع اجتياز ${passedExams} تقييم مهارات موثق بمتوسط ${examAvg}%` : ''}، ويسعى لتقديم حلول عالية الجودة متوافقة مع متطلبات الفريق.`
      : `Results-driven ${fieldName} candidate tailored for the ${selectedJobModal.title} role at ${selectedJobModal.company}. Proficient in ${prioritizedSkills.slice(0, 4).join(', ')}${passedExams > 0 ? ` with ${passedExams} verified technical assessment(s) averaging ${examAvg}%` : ''}, ready to deliver measurable engineering and operational impact.`;

    const experienceBullets = isAr
      ? [
          `تطبيق مهارات ${selectedJobModal.requiredSkills.slice(0, 3).join(' و')} في مشاريع عملية متوافقة مع متطلبات وظيفة ${selectedJobModal.displayTitle}.`,
          passedExams > 0
            ? `اجتياز ${passedExams} اختبارات مهارات تخصصية موثقة عبر منصة PATHFINDER AI بنسبة نجاح ${examAvg}%.`
            : `إتمام تدريبات ومهام عملية منظمة في مجال ${fieldName}.`,
          `توثيق المخرجات التقنية في الملف المهني الرقمي (${portfolioLink}) لتمكين مسؤولي التوظيف من التحقق المباشر.`
        ]
      : [
          `Applied ${selectedJobModal.requiredSkills.slice(0, 3).join(', ')} in hands-on deliverables aligned with ${selectedJobModal.title} responsibilities.`,
          passedExams > 0
            ? `Validated technical proficiency across ${passedExams} verified assessment(s) on PATHFINDER AI (${examAvg}% average score).`
            : `Completed structured practical milestones and domain workflows in ${fieldName}.`,
          `Maintained a verified Digital Portfolio (${portfolioLink}) showcasing real project outcomes and skills.`
        ];

    const credentials = Array.isArray(userProfile.credentials) ? userProfile.credentials : [];

    return {
      candidateName,
      email,
      fieldName,
      university,
      portfolioLink,
      linkedinLink,
      tailoredSummary,
      prioritizedSkills: [...new Set(prioritizedSkills)].slice(0, 10),
      experienceBullets,
      credentials,
      targetRole: selectedJobModal.displayTitle,
      targetCompany: selectedJobModal.company
    };
  }, [selectedJobModal, userProfile, domain, portfolioPrefs.linkedinUrl, dbAssessments, isAr]);

  const generatedCoverNote = useMemo(() => {
    if (!selectedJobModal) return '';
    const candidateName = userProfile.fullName || (isAr ? 'المرشح' : 'Candidate');
    const fieldName = userProfile.fieldOfStudy || domain.displayTitle || 'Technology';
    const topSkillsText =
      selectedJobModal.matchedUserSkills.length > 0
        ? selectedJobModal.matchedUserSkills.slice(0, 3).join(', ')
        : selectedJobModal.requiredSkills.slice(0, 3).join(', ');
    const passedCount = Number(dbAssessments?.summary?.totalPassed || 0);
    const linkedinLine = portfolioPrefs.linkedinUrl
      ? `\nLinkedIn: ${portfolioPrefs.linkedinUrl}`
      : '';

    if (isAr) {
      return `السادة فريق التوظيف في شركة ${selectedJobModal.company} المحترمين،\n\nأنا ${candidateName}، خريج/طالب في تخصص ${fieldName}، ويسعدني التقدم لوظيفة ${selectedJobModal.displayTitle} (بنسبة تطابق ${selectedJobModal.matchPercent}% بناءً على تقييم المهارات). من خلال المشاريع العملية${passedCount > 0 ? ` واجتياز ${passedCount} مستوى تقني موثق` : ''}، اكتسبت خبرة تطبيقية قوية في ${topSkillsText}.\n\nأتطلع بشغف للمساهمة في فريق ${selectedJobModal.company} ومناقشة كيف يمكن لخبراتي دعم أهدافكم.${linkedinLine}\n\nمع أطيب التحيات،\n${candidateName}`;
    }

    return `Dear ${selectedJobModal.company} Hiring Team,\n\nI am ${candidateName}, a ${fieldName} graduate/student excited to apply for the ${selectedJobModal.title} position (${selectedJobModal.matchPercent}% AI profile match). Through hands-on projects${passedCount > 0 ? ` and ${passedCount} verified technical assessment level(s)` : ''}, I have built strong practical experience in ${topSkillsText}.\n\nI would welcome the opportunity to contribute to ${selectedJobModal.company} and discuss how my background aligns with your team's goals.${linkedinLine}\n\nBest regards,\n${candidateName}`;
  }, [selectedJobModal, userProfile, domain, dbAssessments, portfolioPrefs.linkedinUrl, isAr]);

  const handleCopyCoverNote = () => {
    if (!generatedCoverNote) return;
    navigator.clipboard?.writeText(generatedCoverNote);
    setCopiedPitch(true);
    setTimeout(() => setCopiedPitch(false), 2000);
  };

  const handleCopyFullCvText = () => {
    if (!generatedTailoredCv) return;
    const text = `${generatedTailoredCv.candidateName}
${generatedTailoredCv.targetRole} | ${generatedTailoredCv.email} | ${generatedTailoredCv.university}
${generatedTailoredCv.linkedinLink ? `LinkedIn: ${generatedTailoredCv.linkedinLink}\n` : ''}Portfolio: ${generatedTailoredCv.portfolioLink}

PROFESSIONAL SUMMARY
${generatedTailoredCv.tailoredSummary}

CORE & ATS-MATCHED SKILLS
${generatedTailoredCv.prioritizedSkills.join(' • ')}

RELEVANT EXPERIENCE & VERIFIED EVIDENCE
${generatedTailoredCv.experienceBullets.map((b) => `- ${b}`).join('\n')}

EDUCATION
${generatedTailoredCv.fieldName} — ${generatedTailoredCv.university}`;

    navigator.clipboard?.writeText(text);
    setCopiedCv(true);
    setTimeout(() => setCopiedCv(false), 2000);
  };

  const handlePrintTailoredCv = () => {
    if (!generatedTailoredCv) return;
    const printWindow = window.open('', '_blank', 'width=850,height=950');
    if (!printWindow) {
      window.print();
      return;
    }
    printWindow.document.write(`
      <html dir="${isAr ? 'rtl' : 'ltr'}">
        <head>
          <title>${generatedTailoredCv.candidateName} - ${generatedTailoredCv.targetRole} CV</title>
          <style>
            body { font-family: 'Segoe UI', Tahoma, Arial, sans-serif; color: #1e293b; padding: 36px 44px; line-height: 1.55; }
            .header { border-bottom: 2px solid #6847F5; padding-bottom: 14px; margin-bottom: 18px; }
            h1 { margin: 0; font-size: 26px; color: #0f172a; }
            .sub { color: #475569; font-size: 13px; margin-top: 4px; }
            .links { color: #6847F5; font-size: 12.5px; margin-top: 6px; font-weight: 600; }
            h2 { font-size: 13px; text-transform: uppercase; letter-spacing: 0.06em; color: #6847F5; border-bottom: 1px solid #e2e8f0; padding-bottom: 4px; margin-top: 20px; }
            .skills { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; }
            .skill-tag { background: #f1f5f9; border: 1px solid #cbd5e1; padding: 3px 10px; border-radius: 6px; font-size: 12px; font-weight: 600; }
            ul { padding-inline-start: 20px; margin-top: 8px; }
            li { margin-bottom: 6px; font-size: 13.5px; }
            p { font-size: 13.5px; margin-top: 8px; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>${generatedTailoredCv.candidateName}</h1>
            <div class="sub">${generatedTailoredCv.targetRole} · ${generatedTailoredCv.fieldName} · ${generatedTailoredCv.email}</div>
            <div class="links">
              ${generatedTailoredCv.linkedinLink ? `LinkedIn: ${generatedTailoredCv.linkedinLink} &nbsp;|&nbsp; ` : ''}
              Digital Portfolio: ${generatedTailoredCv.portfolioLink}
            </div>
          </div>

          <h2>${isAr ? 'الملخص المهني المخصص للوظيفة' : 'Tailored Professional Summary'}</h2>
          <p>${generatedTailoredCv.tailoredSummary}</p>

          <h2>${isAr ? 'المهارات الأساسية والمتوافقة مع ATS' : 'Core & ATS-Matched Skills'}</h2>
          <div class="skills">
            ${generatedTailoredCv.prioritizedSkills.map((s) => `<span class="skill-tag">${s}</span>`).join('')}
          </div>

          <h2>${isAr ? 'الخبرة العملية والإنجازات الموثقة' : 'Relevant Experience & Verified Evidence'}</h2>
          <ul>
            ${generatedTailoredCv.experienceBullets.map((b) => `<li>${b}</li>`).join('')}
          </ul>

          <h2>${isAr ? 'التعليم والمؤهلات' : 'Education'}</h2>
          <p><strong>${generatedTailoredCv.fieldName}</strong> — ${generatedTailoredCv.university}</p>

          ${
            generatedTailoredCv.credentials.length > 0
              ? `<h2>${isAr ? 'الشهادات والدورات' : 'Certifications & Credentials'}</h2>
                 <ul>${generatedTailoredCv.credentials.map((c) => `<li><strong>${c.title}</strong> — ${c.issuer || ''} (${c.year || '2026'})</li>`).join('')}</ul>`
              : ''
          }
          <script>window.onload = function() { window.print(); }</script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  const trackedCount = Object.values(trackerState.applications).filter(
    (st) => st && st !== 'Not Applied'
  ).length;

  return (
    <div className="jobs-page-wrapper" dir={isAr ? 'rtl' : 'ltr'}>
      <div className="jm-bg-glow jm-glow-1" />
      <div className="jm-bg-glow jm-glow-2" />

      <div className="jobs-container">
        <header className="jobs-header-card">
          <div className="jm-header-left">
            <div className="jm-eyebrow-pill">
              <Sparkles size={13} />
              <span>
                {liveApiConnected
                  ? isAr
                    ? `وظائف وتدريبات حقيقية مباشرة · ${domain.displayTitle || domain.title}`
                    : `LIVE REAL JOBS & INTERNSHIPS · ${(domain.displayTitle || domain.title).toUpperCase()}`
                  : isAr
                  ? `محرك الفرص الذكي · ${domain.displayTitle || domain.title}`
                  : `SMART OPPORTUNITY ENGINE · ${(domain.displayTitle || domain.title).toUpperCase()}`}
              </span>
            </div>

            <div className="jm-title-row">
              <div className="jm-step-badge">
                <Briefcase size={20} />
              </div>
              <div>
                <h1 className="jm-page-title">
                  {isAr ? (
                    <>
                      الوظائف الحقيقية <span>وتوليد السيرة الذاتية</span>
                    </>
                  ) : (
                    <>
                      Job <span>Matching & CV Studio</span>
                    </>
                  )}
                </h1>
                <p className="jm-page-subtitle">
                  {isAr
                    ? `فرص وظيفية وتدريبية حقيقية لتخصص ${domain.displayTitle || domain.title} مع توليد سيرة ذاتية كاملة وخطاب تقديم لكل شركة والتحويل الفوري للمقابلة.`
                    : `Real opportunities for ${domain.displayTitle || domain.title} with tailored CV & Cover Letter generation and instant AI Interview transition.`}
                </p>
              </div>
            </div>
          </div>

          <div className="jm-header-kpis">
            <div className="jm-kpi-box">
              <span>{isAr ? 'الوظائف المحفوظة' : 'SAVED ROLES'}</span>
              <strong>{trackerState.savedIds.length}</strong>
            </div>

            <div className="jm-kpi-box">
              <span>{isAr ? 'طلبات التقديم' : 'APPLICATIONS'}</span>
              <strong>{trackedCount}</strong>
            </div>
          </div>
        </header>

        {/* Smart LinkedIn Advisor Banner */}
        {!portfolioPrefs.linkedinUrl ? (
          <div
            style={{
              background: 'linear-gradient(135deg, #EFF6FF 0%, #F5F3FF 100%)',
              border: '1.5px solid #BFDBFE',
              borderRadius: 16,
              padding: '15px 20px',
              marginBottom: 18,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 14
            }}
          >
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, flex: 1, minWidth: 260 }}>
              <div
                style={{
                  background: '#0A66C2',
                  color: '#fff',
                  width: 38,
                  height: 38,
                  borderRadius: 10,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  fontWeight: 800,
                  fontSize: '1rem'
                }}
              >
                in
              </div>
              <div>
                <strong style={{ color: '#1E3A8A', fontSize: '0.94rem', display: 'block' }}>
                  {isAr
                    ? 'نصيحة مهنية: أنشئ أو اربط حسابك على LinkedIn ليظهر تلقائياً على سيرتك الذاتية!'
                    : 'Career Tip: Create or link your LinkedIn profile to auto-embed it on your generated CV!'}
                </strong>
                <span style={{ color: '#475569', fontSize: '0.82rem' }}>
                  {isAr
                    ? '87% من مسؤولي التوظيف يفحصون LinkedIn قبل المقابلة. أضف رابط حسابك الآن ليُدرج في ترويسة السيرة الذاتية وخطاب التقديم.'
                    : '87% of recruiters review LinkedIn before interviewing. Add your profile URL now so our AI CV Generator embeds it automatically.'}
                </span>
              </div>
            </div>

            <form
              onSubmit={handleSaveQuickLinkedin}
              style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}
            >
              <input
                type="text"
                dir="ltr"
                value={linkedinQuickInput}
                onChange={(e) => setLinkedinQuickInput(e.target.value)}
                placeholder="https://linkedin.com/in/your-name"
                style={{
                  padding: '9px 12px',
                  borderRadius: 10,
                  border: '1.5px solid #93C5FD',
                  fontSize: '0.84rem',
                  minWidth: 215
                }}
              />
              <button
                type="submit"
                style={{
                  background: '#0A66C2',
                  color: '#fff',
                  border: 'none',
                  borderRadius: 10,
                  padding: '9px 14px',
                  fontWeight: 700,
                  fontSize: '0.83rem',
                  cursor: 'pointer'
                }}
              >
                {isAr ? 'ربط LinkedIn بالـ CV' : 'Link LinkedIn to CV'}
              </button>
              <a
                href="https://www.linkedin.com/signup"
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  color: '#0A66C2',
                  fontSize: '0.81rem',
                  fontWeight: 700,
                  textDecoration: 'underline',
                  padding: '0 6px'
                }}
              >
                {isAr ? 'إنشاء حساب جديد ↗' : 'Create Account ↗'}
              </a>
            </form>
          </div>
        ) : (
          linkedinSavedNotice && (
            <div
              style={{
                background: '#F0FDF4',
                border: '1px solid #86EFAC',
                color: '#15803D',
                borderRadius: 12,
                padding: '10px 16px',
                marginBottom: 16,
                fontSize: '0.85rem',
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                gap: 8
              }}
            >
              <CheckCircle2 size={16} />
              <span>
                {isAr
                  ? `تم ربط حساب LinkedIn بنجاح وحفظه في MySQL (${portfolioPrefs.linkedinUrl}) وسيظهر تلقائياً في كل سيرة ذاتية تولّدها!`
                  : `LinkedIn saved to MySQL (${portfolioPrefs.linkedinUrl}) and will auto-appear on every generated CV!`}
              </span>
            </div>
          )
        )}

        <section className="jm-main-shell">
          <div className="jm-toolbar-top">
            <div>
              <h2 className="jm-section-title">
                {isAr ? 'الوظائف والتدريبات المطابقة لملفك' : 'Jobs & Internships Matched to You'}
              </h2>
              <p className="jm-section-subtitle">
                {isAr
                  ? `عرض ${filteredJobs.length} فرصة حقيقية ومخصصة مرتّبة حسب نسبة التطابق مع أدلة مهاراتك في MySQL.`
                  : `Showing ${filteredJobs.length} real & personalized opportunities sorted by live MySQL evidence match percentage.`}
              </p>
            </div>

            <div className="jm-search-box">
              <Search size={16} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  isAr
                    ? 'ابحث بالمسمى الوظيفي، الشركة، أو المهارة...'
                    : 'Search role, company, or skill...'
                }
              />
            </div>
          </div>

          <div className="jm-filters-bar">
            <div className="jm-filter-pills">
              {[
                { id: 'All', label: isAr ? 'جميع المطابقات' : 'All Matches' },
                { id: 'Live', label: isAr ? 'وظائف حية من الإنترنت' : 'Live Internet Jobs' },
                { id: 'TopFit', label: isAr ? 'تطابق 75%+' : 'Top 75%+ Fit' },
                { id: 'Internship', label: isAr ? 'تدريب عملي' : 'Internship' },
                { id: 'Full-Time', label: isAr ? 'دوام كامل' : 'Full-Time' },
                { id: 'Remote', label: isAr ? 'عن بُعد' : 'Remote' },
                {
                  id: 'Saved',
                  label: isAr
                    ? `المحفوظة (${trackerState.savedIds.length})`
                    : `Saved (${trackerState.savedIds.length})`
                },
                {
                  id: 'Tracked',
                  label: isAr ? `المتتبعة (${trackedCount})` : `Tracked (${trackedCount})`
                }
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  className={`jm-filter-pill ${activeFilter === tab.id ? 'active' : ''}`}
                  onClick={() => setActiveFilter(tab.id)}
                >
                  {tab.id === 'Live' && <Globe size={13} />}
                  <span>{tab.label}</span>
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={fetchRealJobsFromInternet}
              className="jm-filter-indicator"
              style={{ border: 'none', cursor: 'pointer' }}
              title={isAr ? 'تحديث الوظائف الحية' : 'Refresh Live Jobs'}
            >
              <RefreshCw size={14} className={loadingLiveJobs ? 'spin' : ''} />
              <span>{isAr ? 'تحديث الوظائف الحية' : 'Refresh Live'}</span>
            </button>
          </div>

          {oneClickMessage && (
            <div
              style={{
                background: '#F6FEF9',
                border: '1.5px solid #A7F3D0',
                color: '#059669',
                borderRadius: 12,
                padding: '11px 16px',
                marginBottom: 16,
                fontSize: '0.86rem',
                fontWeight: 700
              }}
            >
              {oneClickMessage}
            </div>
          )}

          {filteredJobs.length === 0 ? (
            <div className="jm-empty-state">
              <Briefcase size={34} />
              <h3>
                {isAr
                  ? 'لا توجد وظائف تطابق هذا الفلتر'
                  : 'No jobs match this filter'}
              </h3>
              <p>
                {isAr
                  ? 'جرّب العودة إلى "جميع المطابقات" أو مسح نص البحث.'
                  : 'Try switching back to "All Matches" or clearing your search query.'}
              </p>
              <button
                type="button"
                className="jm-primary-btn"
                onClick={() => {
                  setActiveFilter('All');
                  setSearchQuery('');
                }}
              >
                {isAr ? 'عرض جميع الفرص' : 'Show All Opportunities'}
              </button>
            </div>
          ) : (
            <div className="jm-jobs-list">
              {filteredJobs.map((job) => {
                const isSaved = trackerState.savedIds.includes(job.id);
                const appStatus = trackerState.applications[job.id] || 'Not Applied';
                const isTracked = appStatus !== 'Not Applied';

                return (
                  <article key={job.id} className="jm-job-card">
                    <div className="jm-job-card-header">
                      <div className="jm-job-identity">
                        <div className="jm-briefcase-box">
                          <Briefcase size={24} />
                        </div>

                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                            <h3 className="jm-job-title">{job.displayTitle}</h3>
                            {job.isEmployerVerified && (
                              <span
                                style={{
                                  background: '#F2F0FF',
                                  color: '#6847F5',
                                  border: '1px solid #C4B5FD',
                                  fontSize: '0.7rem',
                                  fontWeight: 800,
                                  padding: '2px 8px',
                                  borderRadius: 999,
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: 4
                                }}
                              >
                                <CheckCircle2 size={11} />{' '}
                                {isAr ? 'شركة معتمدة' : 'VERIFIED EMPLOYER'}
                              </span>
                            )}
                            {job.isLiveApi && (
                              <span
                                style={{
                                  background: '#ECFDF5',
                                  color: '#047857',
                                  border: '1px solid #A7F3D0',
                                  fontSize: '0.7rem',
                                  fontWeight: 800,
                                  padding: '2px 8px',
                                  borderRadius: 999,
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: 4
                                }}
                              >
                                <Globe size={11} /> {isAr ? 'وظيفة حقيقية LIVE' : 'LIVE JOB'}
                              </span>
                            )}
                          </div>
                          <p className="jm-job-meta">
                            <span>{job.company}</span>
                            <span className="jm-dot">•</span>
                            <span>{translateJobType(job.type)}</span>
                            <span className="jm-dot">•</span>
                            <span className="jm-workmode-tag">
                              {translateWorkMode(job.workMode)}
                            </span>
                          </p>
                        </div>
                      </div>

                      <div className="jm-match-badge">
                        {isAr ? `تطابق ${job.matchPercent}%` : `${job.matchPercent}% Match`}
                      </div>
                    </div>

                    <div className="jm-job-details-grid">
                      <div className="jm-why-col">
                        <h4>{isAr ? 'أسباب التطابق:' : 'Why it matches:'}</h4>
                        <ul>
                          {job.whyItMatches.map((reason, idx) => (
                            <li key={idx}>
                              <CheckCircle2 size={16} className="jm-check-icon" />
                              <span>{reason}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="jm-improve-col">
                        <h4>{isAr ? 'مهارات يُنصح بتطويرها:' : 'Skills to Improve:'}</h4>
                        <ul>
                          {job.skillsToImprove.map((skill, idx) => (
                            <li key={idx}>
                              <span className="jm-bullet-dot" />
                              <span>{skill}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="jm-job-card-footer">
                      {job.isEmployerVerified && (
                        <button
                          type="button"
                          className="jm-view-details-btn"
                          style={{
                            background: 'linear-gradient(135deg, #6847F5, #8B6CFF)',
                            color: '#FFFFFF',
                            border: 'none'
                          }}
                          disabled={oneClickApplyingId === job.id}
                          onClick={() => handleOneClickEmployerApply(job)}
                        >
                          <Sparkles size={15} style={{ marginInlineEnd: 5, verticalAlign: 'middle' }} />
                          <span>
                            {oneClickApplyingId === job.id
                              ? isAr
                                ? 'جارٍ الإرسال...'
                                : 'Applying...'
                              : isAr
                              ? 'تقديم موثق بنقرة واحدة'
                              : 'One-Click Verified Apply'}
                          </span>
                        </button>
                      )}

                      <button
                        type="button"
                        className="jm-view-details-btn"
                        onClick={() => {
                          setCopiedPitch(false);
                          setCopiedCv(false);
                          setModalTab('cv');
                          setSelectedJobId(job.id);
                        }}
                      >
                        <FileText size={15} style={{ marginInlineEnd: 5, verticalAlign: 'middle' }} />
                        <span>
                          {isAr
                            ? 'توليد CV كامل + Cover Letter'
                            : 'Generate Tailored CV & Cover'}
                        </span>
                      </button>

                      <button
                        type="button"
                        className="jm-view-details-btn"
                        style={{ background: '#F5F3FF', color: '#5B21B6', border: '1.5px solid #6847F5' }}
                        onClick={() => handleApplyAndStartInterview(job)}
                      >
                        <Video size={15} style={{ marginInlineEnd: 5, verticalAlign: 'middle' }} />
                        <span>
                          {isAr
                            ? 'قدّم وانتقل للمقابلة الآن'
                            : 'Apply & Start Interview'}
                        </span>
                      </button>

                      <button
                        type="button"
                        className={`jm-secondary-btn ${isSaved ? 'saved' : ''}`}
                        onClick={() => handleToggleSave(job.id)}
                      >
                        <Bookmark size={16} />
                        <span>
                          {isSaved
                            ? isAr
                              ? 'محفوظة'
                              : 'Saved'
                            : isAr
                            ? 'حفظ'
                            : 'Save'}
                        </span>
                      </button>

                      <button
                        type="button"
                        className={`jm-secondary-btn track-btn ${isTracked ? 'tracked' : ''}`}
                        onClick={() => handleCycleApplicationStatus(job.id)}
                        title={
                          isAr
                            ? 'انقر لتحديث حالة التقديم وحفظها في MySQL'
                            : 'Click to update application status in MySQL'
                        }
                      >
                        <Lightbulb size={16} />
                        <span>
                          {isTracked
                            ? isAr
                              ? `الحالة: ${translateAppStatus(appStatus)}`
                              : `Status: ${appStatus}`
                            : isAr
                            ? 'تتبع التقديم'
                            : 'Track Application'}
                        </span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {selectedJobModal && generatedTailoredCv && (
        <div className="jm-modal-backdrop" onClick={() => setSelectedJobId(null)}>
          <div
            className="jm-modal-card"
            style={{ maxWidth: 780, width: '95%' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="jm-modal-top">
              <div className="jm-modal-title-wrap">
                <span className="jm-modal-match-pill">
                  {isAr
                    ? `نسبة التطابق الموثقة: ${selectedJobModal.matchPercent}%`
                    : `${selectedJobModal.matchPercent}% Evidence Match`}
                </span>
                <h2>{selectedJobModal.displayTitle}</h2>
                <p>
                  <Building2 size={14} /> {selectedJobModal.company} ·{' '}
                  {translateJobType(selectedJobModal.type)}
                </p>
              </div>

              <button
                type="button"
                className="jm-modal-close"
                onClick={() => setSelectedJobId(null)}
              >
                <X size={18} />
              </button>
            </div>

            {/* Studio Tabs */}
            <div
              style={{
                display: 'flex',
                gap: 8,
                borderBottom: '1px solid #E2E8F0',
                paddingBottom: 12,
                marginBottom: 16,
                flexWrap: 'wrap'
              }}
            >
              <button
                type="button"
                onClick={() => setModalTab('cv')}
                style={{
                  padding: '8px 14px',
                  borderRadius: 10,
                  border: modalTab === 'cv' ? 'none' : '1px solid #CBD5E1',
                  background: modalTab === 'cv' ? '#6847F5' : '#F8FAFC',
                  color: modalTab === 'cv' ? '#fff' : '#334155',
                  fontWeight: 700,
                  fontSize: '0.84rem',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6
                }}
              >
                <FileText size={15} />
                <span>
                  {isAr ? '1. السيرة الذاتية المعدّلة (CV)' : '1. Full Tailored CV'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setModalTab('cover')}
                style={{
                  padding: '8px 14px',
                  borderRadius: 10,
                  border: modalTab === 'cover' ? 'none' : '1px solid #CBD5E1',
                  background: modalTab === 'cover' ? '#6847F5' : '#F8FAFC',
                  color: modalTab === 'cover' ? '#fff' : '#334155',
                  fontWeight: 700,
                  fontSize: '0.84rem',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6
                }}
              >
                <Sparkles size={15} />
                <span>
                  {isAr ? '2. خطاب التقديم (Cover Letter)' : '2. Tailored Cover Letter'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setModalTab('details')}
                style={{
                  padding: '8px 14px',
                  borderRadius: 10,
                  border: modalTab === 'details' ? 'none' : '1px solid #CBD5E1',
                  background: modalTab === 'details' ? '#6847F5' : '#F8FAFC',
                  color: modalTab === 'details' ? '#fff' : '#334155',
                  fontWeight: 700,
                  fontSize: '0.84rem',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6
                }}
              >
                <Briefcase size={15} />
                <span>
                  {isAr ? '3. تفاصيل الوظيفة' : '3. Role Details'}
                </span>
              </button>
            </div>

            {/* TAB 1: FULL TAILORED CV */}
            {modalTab === 'cv' && (
              <div style={{ marginBottom: 14 }}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: 10,
                    flexWrap: 'wrap',
                    gap: 8
                  }}
                >
                  <span style={{ fontSize: '0.84rem', color: '#475569', fontWeight: 600 }}>
                    {isAr
                      ? 'تم توليد هذه السيرة الذاتية من بياناتك الحقيقية ومواءمتها مع كلمات ATS لهذه الوظيفة:'
                      : 'Generated from your real profile data & ATS-optimized for this exact role:'}
                  </span>

                  <div style={{ display: 'flex', gap: 8 }}>
                    <button
                      type="button"
                      onClick={handleCopyFullCvText}
                      style={{
                        padding: '7px 12px',
                        borderRadius: 8,
                        border: '1px solid #CBD5E1',
                        background: '#fff',
                        fontSize: '0.8rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 5
                      }}
                    >
                      {copiedCv ? <Check size={14} color="#16A34A" /> : <Copy size={14} />}
                      <span>{copiedCv ? (isAr ? 'تم النسخ' : 'Copied') : (isAr ? 'نسخ النص' : 'Copy CV')}</span>
                    </button>

                    <button
                      type="button"
                      onClick={handlePrintTailoredCv}
                      style={{
                        padding: '7px 14px',
                        borderRadius: 8,
                        border: 'none',
                        background: '#101F55',
                        color: '#fff',
                        fontSize: '0.8rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 5
                      }}
                    >
                      <Download size={14} />
                      <span>{isAr ? 'تحميل كـ PDF' : 'Download PDF CV'}</span>
                    </button>
                  </div>
                </div>

                <div
                  style={{
                    background: '#FFFFFF',
                    border: '1.5px solid #DDD6FE',
                    borderRadius: 14,
                    padding: 18,
                    maxHeight: 340,
                    overflowY: 'auto'
                  }}
                >
                  <div style={{ borderBottom: '2px solid #6847F5', paddingBottom: 10, marginBottom: 12 }}>
                    <h3 style={{ margin: 0, fontSize: '1.2rem', color: '#0F172A' }}>
                      {generatedTailoredCv.candidateName}
                    </h3>
                    <div style={{ fontSize: '0.81rem', color: '#475569', marginTop: 3 }}>
                      {generatedTailoredCv.targetRole} · {generatedTailoredCv.email} · {generatedTailoredCv.university}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: '#6847F5', marginTop: 4, fontWeight: 700 }}>
                      {generatedTailoredCv.linkedinLink && (
                        <span>LinkedIn: {generatedTailoredCv.linkedinLink} &nbsp;|&nbsp; </span>
                      )}
                      <span>Portfolio: {generatedTailoredCv.portfolioLink}</span>
                    </div>
                  </div>

                  <div style={{ marginBottom: 12 }}>
                    <strong style={{ fontSize: '0.76rem', color: '#6847F5', textTransform: 'uppercase' }}>
                      {isAr ? 'الملخص المهني المخصص' : 'Tailored Professional Summary'}
                    </strong>
                    <p style={{ margin: '4px 0 0', fontSize: '0.85rem', color: '#1E293B', lineHeight: 1.55 }}>
                      {generatedTailoredCv.tailoredSummary}
                    </p>
                  </div>

                  <div style={{ marginBottom: 12 }}>
                    <strong style={{ fontSize: '0.76rem', color: '#6847F5', textTransform: 'uppercase' }}>
                      {isAr ? 'المهارات والكلمات المفتاحية (ATS)' : 'Core & ATS-Matched Skills'}
                    </strong>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 6 }}>
                      {generatedTailoredCv.prioritizedSkills.map((sk, i) => (
                        <span
                          key={i}
                          style={{
                            background: '#F2F0FF',
                            border: '1px solid #DDD6FE',
                            color: '#4C1D95',
                            padding: '3px 9px',
                            borderRadius: 6,
                            fontSize: '0.75rem',
                            fontWeight: 700
                          }}
                        >
                          {sk}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <strong style={{ fontSize: '0.76rem', color: '#6847F5', textTransform: 'uppercase' }}>
                      {isAr ? 'الخبرة والإنجازات الموثقة' : 'Relevant Experience & Verified Evidence'}
                    </strong>
                    <ul style={{ margin: '6px 0 0', paddingInlineStart: 18, fontSize: '0.83rem', color: '#334155' }}>
                      {generatedTailoredCv.experienceBullets.map((b, i) => (
                        <li key={i} style={{ marginBottom: 4 }}>{b}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: TAILORED COVER LETTER */}
            {modalTab === 'cover' && (
              <div
                style={{
                  background: '#F8F7FF',
                  border: '1.5px solid #DDD6FE',
                  borderRadius: '14px',
                  padding: '14px 16px',
                  marginBottom: '14px'
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '8px'
                  }}
                >
                  <strong
                    style={{
                      fontSize: '12.5px',
                      color: '#6847F5',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px'
                    }}
                  >
                    <Sparkles size={14} />{' '}
                    {isAr
                      ? `خطاب التقديم المخصص لشركة ${selectedJobModal.company}`
                      : `Tailored Cover Letter for ${selectedJobModal.company}`}
                  </strong>
                  <button
                    type="button"
                    onClick={handleCopyCoverNote}
                    style={{
                      border: '1px solid #C4B5FD',
                      background: '#FFFFFF',
                      color: '#6847F5',
                      borderRadius: '8px',
                      padding: '5px 11px',
                      fontSize: '11.5px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px'
                    }}
                  >
                    <Copy size={12} />
                    <span>
                      {copiedPitch
                        ? isAr
                          ? 'تم النسخ!'
                          : 'Copied!'
                        : isAr
                        ? 'نسخ الخطاب'
                        : 'Copy Letter'}
                    </span>
                  </button>
                </div>
                <pre
                  style={{
                    margin: 0,
                    whiteSpace: 'pre-wrap',
                    fontFamily: 'inherit',
                    fontSize: '12.5px',
                    lineHeight: 1.6,
                    color: '#334155'
                  }}
                >
                  {generatedCoverNote}
                </pre>
              </div>
            )}

            {/* TAB 3: ROLE DETAILS */}
            {modalTab === 'details' && (
              <div>
                <div className="jm-modal-info-strip">
                  <span>
                    <MapPin size={14} /> {selectedJobModal.displayLocation}
                  </span>
                  <span dir="ltr">
                    <DollarSign size={14} /> {selectedJobModal.salary}
                  </span>
                  <span>
                    <Clock size={14} />{' '}
                    {isAr
                      ? `نُشرت ${selectedJobModal.displayPosted}`
                      : `Posted ${selectedJobModal.posted}`}
                  </span>
                </div>

                <p className="jm-modal-desc">{selectedJobModal.displayDescription}</p>

                <div className="jm-modal-section">
                  <h4>{isAr ? 'المسؤوليات الرئيسية' : 'Key Responsibilities'}</h4>
                  <ul>
                    {selectedJobModal.displayResponsibilities.map((item, idx) => (
                      <li key={idx}>
                        <Check size={15} />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            <div className="jm-modal-tracker-box">
              <label>
                {isAr ? 'حالة تتبع طلب التقديم (محفوظة في MySQL):' : 'Application Tracking Status (Synced to MySQL):'}
              </label>
              <div className="jm-status-pills-row">
                {APPLICATION_STATUSES.map((status) => {
                  const active =
                    (trackerState.applications[selectedJobModal.id] || 'Not Applied') ===
                    status;
                  return (
                    <button
                      key={status}
                      type="button"
                      className={`jm-status-choice ${active ? 'active' : ''}`}
                      onClick={() =>
                        handleSetApplicationStatus(selectedJobModal.id, status)
                      }
                    >
                      {translateAppStatus(status)}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="jm-modal-actions">
              {selectedJobModal.applyUrl && (
                <a
                  href={selectedJobModal.applyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="jm-modal-outline-btn"
                  onClick={() => handleSetApplicationStatus(selectedJobModal.id, 'Applied')}
                  style={{ textDecoration: 'none' }}
                >
                  <ExternalLink size={15} />
                  <span>
                    {isAr
                      ? 'فتح رابط التقديم الرسمي'
                      : 'Official Company Link'}
                  </span>
                </a>
              )}

              {onNavigate && (
                <button
                  type="button"
                  className="jm-modal-outline-btn"
                  onClick={() => {
                    setSelectedJobId(null);
                    onNavigate('learning');
                  }}
                >
                  <BookOpen size={15} />
                  <span>
                    {isAr
                      ? 'خطة سد الفجوات (7 أيام)'
                      : '7-Day Gap Plan'}
                  </span>
                </button>
              )}

              <button
                type="button"
                className="jm-modal-apply-btn"
                onClick={() => handleApplyAndStartInterview(selectedJobModal)}
              >
                <Video size={15} />
                <span>
                  {isAr
                    ? 'تقديم وانتقال فوري للمقابلة الذكية'
                    : 'Apply & Start Tailored Interview'}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default JobMatching;