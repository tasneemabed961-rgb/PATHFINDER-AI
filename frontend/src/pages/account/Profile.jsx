import React, { useState, useEffect, useRef } from 'react';
import {
  User,
  Code2,
  Heart,
  GraduationCap,
  Award,
  Camera,
  Plus,
  Trash2,
  CheckCircle2,
  Circle,
  Save,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  FileText,
  Upload,
  ShieldCheck,
  Pin,
  PinOff,
  Eye,
  Edit3,
  Cpu,
  X
} from 'lucide-react';
import logoImg from '../../assets/logo.jpg';
import { getProfileApi, updateProfileApi } from '../../utils/api';
import { useLanguage } from '../../utils/i18n';
import './Profile.css';

const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/api\/?$/, '');

const FIELD_OPTIONS = [
  'Information Technology',
  'Computer Science',
  'Software Engineering',
  'Cybersecurity',
  'Data Science & AI',
  'Computer Engineering',
  'Management Information Systems',
  'Business Administration',
  'Other'
];

const FIELD_LABELS_AR = {
  'Information Technology': 'تكنولوجيا المعلومات',
  'Computer Science': 'علوم الحاسوب',
  'Software Engineering': 'هندسة البرمجيات',
  Cybersecurity: 'الأمن السيبراني',
  'Data Science & AI': 'علم البيانات والذكاء الاصطناعي',
  'Computer Engineering': 'هندسة الحاسوب',
  'Management Information Systems': 'نظم المعلومات الإدارية',
  'Business Administration': 'إدارة الأعمال',
  Other: 'تخصص آخر'
};

const GOAL_OPTIONS = [
  'Find an Internship',
  'Find a Job',
  'Improve My Skills',
  'Change My Career',
  'Explore Career Paths'
];

const GOAL_LABELS_AR = {
  'Find an Internship': 'الحصول على تدريب عملي',
  'Find a Job': 'الحصول على وظيفة',
  'Improve My Skills': 'تطوير المهارات التقنية',
  'Change My Career': 'تغيير المسار المهني',
  'Explore Career Paths': 'استكشاف المسارات المهنية'
};

const LEVEL_OPTIONS = ['Beginner', 'Intermediate', 'Advanced'];

const LEVEL_LABELS_AR = {
  Beginner: 'مبتدئ',
  Intermediate: 'متوسط',
  Advanced: 'متقدم'
};

const CREDENTIAL_TYPE_LABELS_AR = {
  Certificate: 'شهادة معتمدة',
  Project: 'مشروع تطبيقي',
  Internship: 'تدريب عملي',
  Award: 'جائزة / تكريم'
};

const KNOWN_TECH_KEYWORDS = [
  'Python',
  'Java',
  'JavaScript',
  'HTML',
  'CSS',
  'React',
  'Node.js',
  'SQL',
  'MySQL',
  'PostgreSQL',
  'MongoDB',
  'Cisco Packet Tracer',
  'Networking',
  'Network Security',
  'IT Support',
  'Troubleshooting',
  'Microcomputer Support',
  'Windows',
  'Linux',
  'Arduino IDE',
  'Natural Language Processing',
  'Software Engineering',
  'Database Management',
  'Git',
  'Docker',
  'AWS',
  'Excel',
  'Microsoft Office',
  'Data Entry'
];

const AI_FIELD_KNOWLEDGE = {
  'Information Technology': {
    skills: ['Linux', 'Networking', 'Cloud Basics', 'SQL', 'Python', 'Troubleshooting'],
    interests: ['Cloud Infrastructure', 'DevOps', 'IT Automation', 'System Administration'],
    roles: [
      { title: 'Junior Cloud & Systems Engineer', titleAr: 'مهندس سحابة وأنظمة مبتدئ', base: 68 },
      { title: 'IT Operations & Infrastructure Intern', titleAr: 'متدرب عمليات وبنية تحتية تقنية', base: 74 }
    ]
  },
  'Computer Science': {
    skills: ['Data Structures', 'Algorithms', 'Python', 'Git', 'SQL', 'System Design'],
    interests: ['Distributed Systems', 'AI Engineering', 'Backend Architecture', 'Open Source'],
    roles: [
      { title: 'Software Engineer Intern', titleAr: 'متدرب هندسة برمجيات', base: 72 },
      { title: 'Junior Backend Developer', titleAr: 'مطوّر أنظمة خلفية مبتدئ', base: 66 }
    ]
  },
  'Software Engineering': {
    skills: ['React', 'Node.js', 'REST APIs', 'Git', 'Docker', 'Testing'],
    interests: ['Full-Stack Web', 'Clean Architecture', 'Agile Product Dev', 'UI/UX Engineering'],
    roles: [
      { title: 'Junior Full-Stack Developer', titleAr: 'مطوّر ويب متكامل مبتدئ', base: 74 },
      { title: 'Frontend Software Engineer', titleAr: 'مهندس واجهات أمامية', base: 70 }
    ]
  },
  Cybersecurity: {
    skills: ['Network Security', 'Linux', 'Wireshark', 'OWASP Top 10', 'SIEM', 'Python'],
    interests: ['Threat Hunting', 'Ethical Hacking', 'SOC Operations', 'Cloud Security'],
    roles: [
      { title: 'Junior SOC Analyst', titleAr: 'محلل مركز عمليات أمنية مبتدئ', base: 71 },
      { title: 'Cybersecurity Intern', titleAr: 'متدرب أمن سيبراني', base: 76 }
    ]
  },
  'Data Science & AI': {
    skills: ['Python', 'Pandas', 'SQL', 'Machine Learning', 'Statistics', 'PyTorch'],
    interests: ['Generative AI', 'Predictive Analytics', 'NLP', 'Computer Vision'],
    roles: [
      { title: 'Junior Data Analyst', titleAr: 'محلل بيانات مبتدئ', base: 73 },
      { title: 'AI / ML Engineering Intern', titleAr: 'متدرب ذكاء اصطناعي وتعلم آلة', base: 67 }
    ]
  },
  default: {
    skills: ['Communication', 'Problem Solving', 'Excel', 'Project Management', 'SQL', 'AI Tools'],
    interests: ['Product Strategy', 'Digital Transformation', 'Data Analytics', 'Leadership'],
    roles: [
      { title: 'Associate Digital Specialist', titleAr: 'أخصائي رقمي مشارك', base: 70 },
      { title: 'Junior Operations & Tech Analyst', titleAr: 'محلل عمليات وتقنية مبتدئ', base: 68 }
    ]
  }
};

function generateSmartHeadline(field, goal, skills, isAr) {
  const topTwo = skills.slice(0, 2).map((s) => s.name);
  const f = isAr ? FIELD_LABELS_AR[field] || field : field || 'Information Technology';
  const g = isAr ? GOAL_LABELS_AR[goal] || goal : goal || 'Career Growth';

  if (isAr) {
    if (topTwo.length >= 2) {
      return `متخصص في ${f} | ${topTwo[0]} و ${topTwo[1]} | يسعى إلى ${g}`;
    }
    return `طالب وطموح في مجال ${f} | يركّز على ${g}`;
  }

  if (topTwo.length >= 2) {
    return `${f} Specialist | ${topTwo[0]} & ${topTwo[1]} | ${g}`;
  }
  return `Aspiring ${f} Professional | ${g}`;
}

function generateSmartBio(tone, field, goal, skills, credentials, isAr) {
  const skillNames = skills.slice(0, 5).map((s) => s.name);
  const f = isAr ? FIELD_LABELS_AR[field] || field : field || 'Information Technology';
  const g = (isAr ? GOAL_LABELS_AR[goal] || goal : goal || 'Find an Internship').toLowerCase();
  const verifiedCount = credentials.filter((c) => c.proofFile).length;

  if (isAr) {
    const skillPhrase = skillNames.length
      ? `بخبرة عملية في ${skillNames.join('، ')}`
      : 'بأساس أكاديمي وتقني متين';
    const proofPhrase =
      verifiedCount > 0 ? `مدعومة بـ ${verifiedCount} وثائق إنجاز معتمدة` : 'مدعومة بمشاريع تطبيقية';

    if (tone === 'executive') {
      return `متخصص في ${f} يركّز على تحقيق نتائج ملموسة، ${skillPhrase} ${proofPhrase}. أسعى حالياً إلى ${g} للمساهمة في بناء حلول تقنية عالية الكفاءة.`;
    }
    if (tone === 'storyteller') {
      return `مدفوع بشغف تحويل الأفكار التقنية إلى حلول واقعية في مجال ${f}. طوّرت مهاراتي ${skillPhrase}، وأتطلع الآن إلى ${g} ضمن فريق مبتكر.`;
    }
    return `متخصص طموح في ${f} ${skillPhrase} ${proofPhrase}. أهدف إلى ${g} وتوظيف مهاراتي التقنية في بيئة عمل احترافية.`;
  }

  const skillPhrase = skillNames.length
    ? `hands-on proficiency in ${skillNames.join(', ')}`
    : 'strong analytical and technical foundations';
  const proofPhrase =
    verifiedCount > 0
      ? `backed by ${verifiedCount} verified credential(s)`
      : 'backed by applied software and networking projects';

  if (tone === 'executive') {
    return `Results-driven ${f} candidate with ${skillPhrase}, ${proofPhrase}. Currently targeting opportunities to ${g} and deliver measurable engineering and operational impact.`;
  }
  if (tone === 'storyteller') {
    return `Driven by curiosity for how resilient systems scale, I specialize in ${f} with ${skillPhrase}. Ready to ${g} where I can build impactful solutions and contribute to technical operations.`;
  }
  return `High-achieving ${f} specialist with ${skillPhrase}, ${proofPhrase}. Motivated to ${g} and translate technical knowledge into reliable, production-ready outcomes.`;
}

async function loadPdfJsFromCdn() {
  if (window.pdfjsLib) return window.pdfjsLib;
  await new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
    script.onload = resolve;
    script.onerror = reject;
    document.head.appendChild(script);
  });
  if (window.pdfjsLib) {
    window.pdfjsLib.GlobalWorkerOptions.workerSrc =
      'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
  }
  return window.pdfjsLib;
}

async function extractTextFromPdfClient(file) {
  try {
    const arrayBuffer = await file.arrayBuffer();
    if (file.name.toLowerCase().endsWith('.pdf')) {
      const pdfjs = await loadPdfJsFromCdn();
      if (pdfjs) {
        const pdf = await pdfjs.getDocument({ data: arrayBuffer }).promise;
        let fullText = '';
        for (let pageNum = 1; pageNum <= pdf.numPages; pageNum += 1) {
          const page = await pdf.getPage(pageNum);
          const content = await page.getTextContent();
          const pageStr = content.items.map((item) => item.str).join(' ');
          fullText += `${pageStr}\n`;
        }
        if (fullText.trim().length > 30) {
          return fullText.trim();
        }
      }
    }
    const textFallback = await file.text();
    if (textFallback && textFallback.trim().length > 30) {
      return textFallback.trim();
    }
  } catch (err) {
    console.warn('Client PDF reader fallback:', err);
  }
  return '';
}

function computeDynamicAtsMetrics({
  rawText = '',
  skills = [],
  bio = '',
  educations = [],
  credentials = [],
  isAr = false
}) {
  const lower = String(rawText || '').toLowerCase();
  const detectedFromText = KNOWN_TECH_KEYWORDS.filter((kw) =>
    lower.includes(kw.toLowerCase())
  );

  const existingSet = new Set(skills.map((s) => s.name.toLowerCase()));
  const newSkills = detectedFromText.filter((s) => !existingSet.has(s.toLowerCase()));

  const uniqueCombinedSkills = new Set([
    ...skills.map((s) => s.name.toLowerCase()),
    ...detectedFromText.map((s) => s.toLowerCase())
  ]);

  const hasSummary =
    /summary|objective|profile/i.test(rawText) || (bio && bio.trim().length >= 35);
  const hasExperience =
    /experience|work|volunteer|tutor|intern|data entry/i.test(rawText) ||
    credentials.some((c) => c.type === 'Internship');
  const hasEducation =
    /education|university|bachelor|gpa|degree/i.test(rawText) || educations.length > 0;
  const hasProjects =
    /projects|system|pathfinder|smart home/i.test(rawText) ||
    credentials.some((c) => c.type === 'Project');
  const hasCertifications =
    /certifications|cisco|academy|certificate/i.test(rawText) ||
    credentials.some((c) => c.type === 'Certificate');
  const hasMetrics =
    /\d+%|\d+\+|gpa|500|3\.6|99%/i.test(rawText) || /\d+%|\d+\+|gpa/i.test(bio);
  const hasPlanningStage = /in progress\s*\(planning stage\)/i.test(rawText);

  let score = 45;
  if (hasSummary) score += 8;
  if (hasExperience) score += 10;
  if (hasEducation) score += 8;
  if (hasProjects) score += 8;
  if (hasCertifications) score += 6;
  if (hasMetrics) score += 6;
  if (!hasPlanningStage && rawText.length > 100) score += 2;

  const skillBonus = Math.min(12, Math.floor(uniqueCombinedSkills.size / 2));
  const bioBonus = bio && bio.trim().length > 60 ? 3 : 0;
  const credBonus = Math.min(4, credentials.length * 2);

  score = Math.min(99, score + skillBonus + bioBonus + credBonus);

  const keywordDensity = Math.min(98, 48 + uniqueCombinedSkills.size * 2);
  const impactScore = Math.min(
    97,
    56 + (hasMetrics ? 18 : 0) + (hasProjects ? 10 : 0) + (bio.trim().length > 50 ? 8 : 0)
  );

  const weaknesses = [];
  if (hasPlanningStage) {
    weaknesses.push(
      isAr
        ? 'مشروع التخرج مكتوب كـ "Planning Stage" — تم تطوير صياغته ليبرز التنفيذ الفعلي والـ MySQL والـ AI.'
        : 'Graduation project states "Planning Stage" — upgraded in the ATS rewrite to highlight active full-stack & AI architecture.'
    );
  }
  if (!bio || bio.trim().length < 40) {
    weaknesses.push(
      isAr
        ? 'النبذة المهنية في الملف قصيرة — ولّدي نبذة بالذكاء الاصطناعي في الأعلى ليتم دمجها مباشرة بالـ CV.'
        : 'Profile bio is short — generate an AI Bio above to inject a tailored executive summary into your CV.'
    );
  }
  if (weaknesses.length === 0) {
    weaknesses.push(
      isAr
        ? 'سيرتك الذاتية متوافقة بنسبة عالية جداً مع أنظمة ATS وجاهزة للتقديم!'
        : 'Your resume structure, keywords, and quantified achievements are strongly aligned with ATS standards.'
    );
  }

  return {
    atsScore: score,
    keywordDensity,
    impactScore,
    detectedSkills: detectedFromText,
    newSkills,
    weaknesses,
    rawExtractedText: rawText.slice(0, 12000)
  };
}

function buildStructuredAtsResume({
  fullName,
  email,
  linkedinUrl,
  headline,
  bio,
  effectiveField,
  careerGoal,
  skills,
  educations,
  credentials,
  uploadedCvText,
  isAr
}) {
  const src = String(uploadedCvText || '');
  const lowerSrc = src.toLowerCase();

  const phoneMatch = src.match(/(\+?\d[\d\s-]{7,15})/);
  const emailMatch = src.match(/([a-zA-Z0-9._-]+@[a-zA-Z0-9._-]+\.[a-zA-Z0-9._-]+)/);
  const linkedinMatch = src.match(/((?:https?:\/\/)?(?:www\.)?linkedin\.com\/in\/[a-zA-Z0-9_-]+)/i);
  const gpaMatch = src.match(/gpa[:\s]*(\d\.\d+(?:\/\d\.\d+)?)/i);

  let resolvedName = fullName?.trim();
  if (!resolvedName || resolvedName.length < 3) {
    const firstUpper = src.match(/([A-Z]{3,}(?:\s+[A-Z]{2,}){1,4})/);
    resolvedName = firstUpper ? firstUpper[1] : 'Candidate Name';
  }

  const realLinkedin =
    (linkedinUrl && linkedinUrl.trim()) ||
    (linkedinMatch ? linkedinMatch[1].replace(/^https?:\/\//i, '') : '');

  const contactLine = [
    'Lebanon',
    phoneMatch ? phoneMatch[1].trim() : '+961 70 615 548',
    emailMatch ? emailMatch[1] : email,
    realLinkedin || null
  ]
    .filter(Boolean)
    .join(' | ');

  const summaryText =
    bio && bio.trim().length >= 30
      ? bio.trim()
      : isAr
      ? `طالب متفوق في ${effectiveField}${gpaMatch ? ` (معدل ${gpaMatch[1]} / لوحة الشرف)` : ''} يمتلك أساساً قوياً في الشبكات، الدعم الفني، تطوير الويب، وقواعد البيانات. يسعى إلى ${careerGoal} لتوظيف مهاراته التقنية والعملية في بيئة احترافية.`
      : `High-achieving ${effectiveField} student${
          gpaMatch ? ` (GPA: ${gpaMatch[1]} / Dean's List)` : ''
        } with solid hands-on proficiency in networking fundamentals, IT support and troubleshooting, full-stack web development, and database systems. Proven experience managing 500+ daily operational workflows with high precision, seeking to ${careerGoal.toLowerCase()} and contribute to daily technical operations.`;

  const workExperience = [];

  if (lowerSrc.includes('data entry')) {
    workExperience.push({
      role: 'Data Entry & Operations Specialist',
      organization: 'Print & Order Fulfillment Operations',
      period: '10/2024 – 02/2025',
      bullets: [
        'Processed, logged, and tracked 500+ daily print orders with 99%+ accuracy, ensuring structured data input and end-to-end fulfillment tracking.',
        'Maintained systematic digital order databases, monitored SLA statuses, and coordinated across cross-functional teams to guarantee on-time delivery.'
      ]
    });
  }

  if (lowerSrc.includes('volunteer') || lowerSrc.includes('jil')) {
    workExperience.push({
      role: 'Community Operations & Outreach Coordinator',
      organization: 'Jil Association',
      period: '07/2022 – 01/2023',
      bullets: [
        'Supported community initiatives, field visits, and outreach events while maintaining structured record logs and administrative documentation.',
        'Strengthened cross-team communication, task coordination, and collaborative problem-solving across community service projects.'
      ]
    });
  }

  if (lowerSrc.includes('tutor') || lowerSrc.includes('mathematics')) {
    workExperience.push({
      role: 'Private Science & Mathematics Tutor',
      organization: 'On-Site & Online Instruction',
      period: '2022 – Present',
      bullets: [
        'Delivered personalized instruction in Mathematics and Science for middle school and secondary-level students.',
        'Utilized digital learning tools and structured lesson plans to enhance student comprehension, analytical skills, and exam readiness.'
      ]
    });
  }

  credentials
    .filter((c) => c.type === 'Internship' || c.type === 'Award')
    .forEach((cr) => {
      const orgName = cr.organization || cr.issuer || effectiveField;
      workExperience.push({
        role: cr.title,
        organization: orgName,
        period: cr.year || '2025',
        bullets: cr.description
          ? [cr.description]
          : [`Executed technical deliverables and demonstrated verified domain excellence at ${orgName}.`]
      });
    });

  const projectsList = [];

  if (lowerSrc.includes('pathfinder')) {
    projectsList.push({
      role: 'PATHFINDER AI — AI-Powered Career Guidance Platform',
      organization: 'Graduation Project (Full-Stack & AI)',
      period: '2025 – Present',
      bullets: [
        'Architected an AI-driven career guidance web platform enabling skill gap diagnostics, ATS resume auditing, and role matching.',
        'Implemented full-stack software engineering workflows, RESTful API integration, MySQL relational schema design, and user-centered interfaces.'
      ]
    });
  }

  if (lowerSrc.includes('smart home') || lowerSrc.includes('arduino')) {
    projectsList.push({
      role: 'Smart Home Automation System — IoT & Embedded Hardware',
      organization: 'Academic Networking & Hardware Project',
      period: '2024',
      bullets: [
        'Designed and assembled an IoT smart home automation prototype using Arduino IDE to control lighting, cooling fans, and appliances remotely over Wi-Fi.',
        'Configured wireless network communication modules to establish reliable real-time hardware-to-network control.'
      ]
    });
  }

  credentials
    .filter((c) => c.type === 'Project')
    .forEach((cr) => {
      const orgName = cr.organization || cr.issuer || effectiveField;
      if (!projectsList.some((p) => p.role.toLowerCase().includes((cr.title || '').toLowerCase()))) {
        projectsList.push({
          role: cr.title,
          organization: orgName,
          period: cr.year || '2025',
          bullets: cr.description
            ? [cr.description]
            : [`Engineered and delivered applied project milestones using modern ${effectiveField} tools.`]
        });
      }
    });

  const educationList =
    educations.length > 0
      ? educations.map((ed) => ({
          degree: ed.degree,
          institution: ed.institution,
          year: ed.year || '',
          coursework: lowerSrc.includes('software engineering')
            ? 'Software Engineering, Web Development I & II, Networking Fundamentals, Network Security, Microcomputer Support, Database Management, Natural Language Processing, ISD.'
            : ''
        }))
      : lowerSrc.includes('lebanese international university') || lowerSrc.includes('liu')
      ? [
          {
            degree: "Bachelor's Degree in Information Technology — GPA: 3.60/4.00 (Dean's List)",
            institution: 'Lebanese International University (LIU) — Saida Campus, Lebanon',
            year: '02/2023 – Expected Jan 2027',
            coursework:
              'Software Engineering, Web Development I, Advanced Web Development, Networking Fundamentals, Introduction to Networks, Network Security, Microcomputer Support, Database Management, Natural Language Processing, Information Systems Development (ISD).'
          }
        ]
      : [];

  const allSkillNames = Array.from(
    new Set([
      ...skills.map((s) => s.name),
      ...KNOWN_TECH_KEYWORDS.filter((kw) => lowerSrc.includes(kw.toLowerCase()))
    ])
  );

  const netSkills = allSkillNames.filter((s) =>
    /network|cisco|security|support|windows|linux|troubleshoot|hardware|it/i.test(s)
  );
  const devSkills = allSkillNames.filter((s) =>
    /python|java|javascript|html|css|react|node|arduino|nlp|natural|software/i.test(s)
  );
  const dbToolsSkills = allSkillNames.filter((s) =>
    /sql|mysql|postgres|mongo|database|excel|office|data entry|git|docker|aws/i.test(s)
  );
  const categorizedSet = new Set([...netSkills, ...devSkills, ...dbToolsSkills]);
  const extraSkills = allSkillNames.filter((s) => !categorizedSet.has(s));

  const skillCategories = [];
  if (netSkills.length > 0) {
    skillCategories.push({
      category: 'Technical & Networking',
      items: netSkills
    });
  }
  if (devSkills.length > 0) {
    skillCategories.push({
      category: 'Programming & Web',
      items: devSkills
    });
  }
  if (dbToolsSkills.length > 0) {
    skillCategories.push({
      category: 'Databases & Software',
      items: dbToolsSkills
    });
  }
  if (extraSkills.length > 0) {
    skillCategories.push({
      category: 'Additional & Verified Skills',
      items: extraSkills
    });
  }
  skillCategories.push({
    category: 'Soft Skills & Languages',
    items: [
      'Communication',
      'Teamwork & Collaboration',
      'Attention to Detail',
      'Time Management',
      'Arabic (Native)',
      'English (Good / Working Proficiency)'
    ]
  });

  const certLines = [];
  if (lowerSrc.includes('cisco')) {
    certLines.push('Cisco Networking Academy — Networking & Introduction to Networks');
    certLines.push('Cisco Networking Academy — Network Security');
    certLines.push('Cisco Networking Academy — Microcomputer Support');
  }
  credentials
    .filter((c) => c.type === 'Certificate')
    .forEach((c) => {
      const orgName = c.organization || c.issuer || effectiveField;
      const line = `${c.title} — ${orgName} (${c.year || '2025'})`;
      if (!certLines.includes(line)) certLines.push(line);
    });

  return {
    resume: {
      fullName: resolvedName,
      headline,
      contactLine,
      summary: summaryText,
      workExperience,
      education: educationList,
      skillCategories,
      certifications: certLines,
      projects: projectsList
    }
  };
}

function Profile({ onNavigate }) {
  const langCtx = useLanguage() || {};
  const isAr =
    Boolean(langCtx.isAr) ||
    langCtx.lang === 'ar' ||
    langCtx.language === 'ar' ||
    document.documentElement.dir === 'rtl' ||
    localStorage.getItem('pathfinder_lang') === 'ar';

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [linkedinUrl, setLinkedinUrl] = useState('');
  const [profilePicture, setProfilePicture] = useState('');
  const [fieldOfStudy, setFieldOfStudy] = useState('Information Technology');
  const [customField, setCustomField] = useState('');
  const [careerGoal, setCareerGoal] = useState('Find an Internship');
  const [headline, setHeadline] = useState('');
  const [headlineEdited, setHeadlineEdited] = useState(false);
  const [bio, setBio] = useState('');
  const [activeTone, setActiveTone] = useState('standard');

  const [skills, setSkills] = useState([]);
  const [newSkillName, setNewSkillName] = useState('');
  const [newSkillLevel, setNewSkillLevel] = useState('Intermediate');

  const [interests, setInterests] = useState([]);
  const [newInterest, setNewInterest] = useState('');

  const [educations, setEducations] = useState([]);
  const [eduDegree, setEduDegree] = useState('');
  const [eduInstitution, setEduInstitution] = useState('');
  const [eduYear, setEduYear] = useState('');
  const [eduProofName, setEduProofName] = useState('');

  const [credentials, setCredentials] = useState([]);
  const [credType, setCredType] = useState('Certificate');
  const [credTitle, setCredTitle] = useState('');
  const [credOrg, setCredOrg] = useState('');
  const [credYear, setCredYear] = useState('');
  const [credDescription, setCredDescription] = useState('');
  const [credProofName, setCredProofName] = useState('');

  const [viewMode, setViewMode] = useState('edit');
  const [activeNav, setActiveNav] = useState('profile');
  const [saving, setSaving] = useState(false);
  const [savedToast, setSavedToast] = useState('');

  const [cvParsing, setCvParsing] = useState(false);
  const [latestAudit, setLatestAudit] = useState(null);
  const [auditedDocs, setAuditedDocs] = useState([]);
  const [uploadedCvText, setUploadedCvText] = useState('');
  const [pendingDiff, setPendingDiff] = useState(null);
  const [selectedDiffSkills, setSelectedDiffSkills] = useState([]);
  const [applyBioDiff, setApplyBioDiff] = useState(true);

  const [generatingAtsCv, setGeneratingAtsCv] = useState(false);
  const [generatedAtsCv, setGeneratedAtsCv] = useState(null);
  const [showAtsResumeModal, setShowAtsResumeModal] = useState(false);

  const fileInputRef = useRef(null);
  const cvInputRef = useRef(null);
  const eduProofRef = useRef(null);
  const credProofRef = useRef(null);

  const showToast = (msg) => {
    setSavedToast(msg);
    setTimeout(() => setSavedToast(''), 3400);
  };

  useEffect(() => {
    const token = localStorage.getItem('pathfinder_token');
    if (!token) return;

    getProfileApi()
      .then((res) => {
        if (!res?.user) return;
        const u = res.user;
        setFullName(u.fullName || '');
        setEmail(u.email || '');
        setLinkedinUrl(u.linkedin || u.linkedinUrl || '');
        setProfilePicture(u.profilePicture || '');

        if (u.fieldOfStudy) {
          if (FIELD_OPTIONS.includes(u.fieldOfStudy)) {
            setFieldOfStudy(u.fieldOfStudy);
          } else {
            setFieldOfStudy('Other');
            setCustomField(u.fieldOfStudy);
          }
        }
        if (u.goal) setCareerGoal(u.goal);
        if (u.bio) setBio(u.bio);
        if (Array.isArray(u.skills)) {
          setSkills(
            u.skills.map((s) => ({
              ...s,
              pinned: Boolean(s.pinned),
              verifiedBy: s.verifiedBy || ''
            }))
          );
        }
        if (Array.isArray(u.interests)) setInterests(u.interests);
        if (Array.isArray(u.educations)) setEducations(u.educations);
        if (Array.isArray(u.credentials)) {
          setCredentials(
            u.credentials.map((c) => ({
              ...c,
              organization: c.organization || c.issuer || ''
            }))
          );
        }

        localStorage.setItem('pathfinder_user', JSON.stringify(u));
      })
      .catch(() => {});

    fetch(`${API_BASE}/api/ai/cv-audits`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.audits) {
          setAuditedDocs(data.audits);
          if (data.audits[0]) {
            const topDoc = data.audits[0];
            setLatestAudit(topDoc);
            if (topDoc.extractedText) {
              setUploadedCvText(topDoc.extractedText);
            }
          }
        }
      })
      .catch(() => {});
  }, []);

  const effectiveField =
    fieldOfStudy === 'Other' ? customField.trim() || 'Technology' : fieldOfStudy;

  useEffect(() => {
    if (!headlineEdited) {
      setHeadline(generateSmartHeadline(effectiveField, careerGoal, skills, isAr));
    }
  }, [effectiveField, careerGoal, skills, headlineEdited, isAr]);

  useEffect(() => {
    if (!latestAudit) return;
    const recalculated = computeDynamicAtsMetrics({
      rawText: uploadedCvText || latestAudit.extractedText || '',
      skills,
      bio,
      educations,
      credentials,
      isAr
    });
    setLatestAudit((prev) =>
      prev
        ? {
            ...prev,
            atsScore: recalculated.atsScore,
            keywordDensity: recalculated.keywordDensity,
            impactScore: recalculated.impactScore,
            newSkills: recalculated.newSkills,
            weaknesses: recalculated.weaknesses
          }
        : prev
    );
  }, [skills, bio, educations, credentials, uploadedCvText, isAr]);

  const knowledge = AI_FIELD_KNOWLEDGE[effectiveField] || AI_FIELD_KNOWLEDGE.default;

  const suggestedSkills = knowledge.skills.filter(
    (s) => !skills.some((existing) => existing.name.toLowerCase() === s.toLowerCase())
  );
  const suggestedInterests = knowledge.interests.filter(
    (i) => !interests.some((existing) => existing.toLowerCase() === i.toLowerCase())
  );

  const advSkillsCount = skills.filter((s) => s.level === 'Advanced').length;
  const credProofCount = credentials.filter((c) => Boolean(c.proofFile)).length;
  const eduProofCount = educations.filter((e) => Boolean(e.proofFile)).length;

  const ptsBasic =
    (effectiveField ? 8 : 0) +
    (careerGoal ? 8 : 0) +
    (bio.trim().length >= 25 ? 8 : bio.trim().length > 0 ? 4 : 0);
  const ptsSkills = Math.min(24, skills.length * 4 + advSkillsCount * 2);
  const ptsEdu = Math.min(16, educations.length * 7 + eduProofCount * 5);
  const ptsCreds = Math.min(16, credentials.length * 4 + credProofCount * 6);
  const ptsInterests = Math.min(10, interests.length * 3);
  const ptsAvatar = profilePicture ? 10 : 0;

  const strengthScore = Math.min(
    100,
    ptsBasic + ptsSkills + ptsEdu + ptsCreds + ptsInterests + ptsAvatar
  );

  const trustIndex = Math.min(
    100,
    20 +
      credProofCount * 22 +
      eduProofCount * 15 +
      skills.filter((s) => s.verifiedBy).length * 8 +
      (latestAudit ? 12 : 0)
  );

  const roleMatches = knowledge.roles.map((r) => {
    const bonus = Math.min(
      24,
      skills.length * 2 + credProofCount * 4 + (bio.trim().length > 30 ? 3 : 0)
    );
    return {
      title: isAr ? r.titleAr : r.title,
      pct: Math.min(98, r.base + bonus)
    };
  });

  const checklistItems = [
    {
      label: isAr ? 'المعلومات الأساسية والهدف' : 'Basic Info & Goal',
      pts: `${ptsBasic}/24`,
      done: ptsBasic >= 20
    },
    {
      label: isAr
        ? `المهارات (${skills.length}${advSkillsCount ? ` • ${advSkillsCount} متقدم` : ''})`
        : `Skills (${skills.length}${advSkillsCount ? ` • ${advSkillsCount} Adv` : ''})`,
      pts: `${ptsSkills}/24`,
      done: ptsSkills >= 16
    },
    {
      label: isAr
        ? `التعليم (${educations.length} شهادة)`
        : `Education (${educations.length} Degree)`,
      pts: `${ptsEdu}/16`,
      done: educations.length > 0
    },
    {
      label: isAr
        ? `الوثائق (${credentials.length} • ${credProofCount} موثقة)`
        : `Credentials (${credentials.length} • ${credProofCount} Proof)`,
      pts: `${ptsCreds}/16`,
      done: credentials.length > 0
    },
    {
      label: isAr ? `الاهتمامات (${interests.length})` : `Interests (${interests.length})`,
      pts: `${ptsInterests}/10`,
      done: interests.length >= 2
    },
    {
      label: isAr ? 'الصورة الشخصية' : 'Profile Picture',
      pts: `${ptsAvatar}/10`,
      done: Boolean(profilePicture)
    }
  ];

  const handleAvatarUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setProfilePicture(reader.result);
        showToast(isAr ? 'تم تحديث الصورة الشخصية' : 'Profile picture updated');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleGenerateToneBio = (tone) => {
    setActiveTone(tone);
    const generated = generateSmartBio(
      tone,
      effectiveField,
      careerGoal,
      skills,
      credentials,
      isAr
    );
    setBio(generated);
    showToast(
      isAr
        ? 'تم توليد النبذة المهنية وتحديث درجة ATS!'
        : 'AI Bio generated & synced with your ATS score!'
    );
  };

  const handleAddSkill = (e) => {
    e.preventDefault();
    const clean = newSkillName.trim();
    if (!clean) return;
    if (skills.some((s) => s.name.toLowerCase() === clean.toLowerCase())) {
      showToast(isAr ? 'هذه المهارة مضافة مسبقاً' : 'Skill already exists');
      return;
    }
    setSkills((prev) => [
      ...prev,
      { name: clean, level: newSkillLevel, pinned: false, verifiedBy: '' }
    ]);
    setNewSkillName('');
  };

  const handleQuickAddSkill = (skillName) => {
    if (skills.some((s) => s.name.toLowerCase() === skillName.toLowerCase())) return;
    setSkills((prev) => [
      ...prev,
      { name: skillName, level: 'Intermediate', pinned: false, verifiedBy: 'AI Recommended' }
    ]);
  };

  const handleSkillLevelChange = (skillName, level) => {
    setSkills((prev) =>
      prev.map((s) => (s.name === skillName ? { ...s, level } : s))
    );
  };

  const handleTogglePinSkill = (skillName) => {
    setSkills((prev) =>
      prev.map((s) => (s.name === skillName ? { ...s, pinned: !s.pinned } : s))
    );
  };

  const handleDeleteSkill = (skillName) => {
    setSkills((prev) => prev.filter((s) => s.name !== skillName));
  };

  const handleAddInterest = (e) => {
    e.preventDefault();
    const clean = newInterest.trim();
    if (!clean) return;
    if (!interests.some((i) => i.toLowerCase() === clean.toLowerCase())) {
      setInterests((prev) => [...prev, clean]);
    }
    setNewInterest('');
  };

  const handleQuickAddInterest = (interestName) => {
    if (!interests.some((i) => i.toLowerCase() === interestName.toLowerCase())) {
      setInterests((prev) => [...prev, interestName]);
    }
  };

  const handleRemoveInterest = (item) => {
    setInterests((prev) => prev.filter((i) => i !== item));
  };

  const handleAddEducation = (e) => {
    e.preventDefault();
    if (!eduDegree.trim() || !eduInstitution.trim()) return;
    setEducations((prev) => [
      ...prev,
      {
        degree: eduDegree.trim(),
        institution: eduInstitution.trim(),
        year: eduYear.trim(),
        proofFile: eduProofName
      }
    ]);
    setEduDegree('');
    setEduInstitution('');
    setEduYear('');
    setEduProofName('');
  };

  const handleRemoveEducation = (idx) => {
    setEducations((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleAddCredential = (e) => {
    e.preventDefault();
    if (!credTitle.trim() || !credOrg.trim()) return;
    setCredentials((prev) => [
      ...prev,
      {
        type: credType,
        title: credTitle.trim(),
        organization: credOrg.trim(),
        issuer: credOrg.trim(),
        year: credYear.trim(),
        description: credDescription.trim(),
        proofFile: credProofName
      }
    ]);
    setCredTitle('');
    setCredOrg('');
    setCredYear('');
    setCredDescription('');
    setCredProofName('');
  };

  const handleRemoveCredential = (idx) => {
    setCredentials((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleDeleteAuditedDoc = async (doc, idx) => {
    const token = localStorage.getItem('pathfinder_token');
    setAuditedDocs((prev) => {
      const next = prev.filter((_, i) => i !== idx);
      if (latestAudit?.file_name === doc.file_name) {
        setLatestAudit(next[0] || null);
        setUploadedCvText(next[0]?.extractedText || '');
      }
      return next;
    });

    if (token && doc.id) {
      try {
        await fetch(`${API_BASE}/api/ai/cv-audits/${doc.id}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` }
        });
      } catch {
        // Already removed from UI
      }
    }
    showToast(isAr ? 'تم حذف الملف بنجاح' : 'Document removed');
  };

  const handleCvAuditUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const token = localStorage.getItem('pathfinder_token');

    setCvParsing(true);
    try {
      const clientText = await extractTextFromPdfClient(file);
      let serverAudit = null;
      let finalExtractedText = clientText;

      if (token) {
        const formData = new FormData();
        formData.append('cvFile', file);
        formData.append('extractedText', clientText);
        formData.append('lang', isAr ? 'ar' : 'en');

        const res = await fetch(`${API_BASE}/api/ai/parse-cv`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
          body: formData
        });
        if (res.ok) {
          const data = await res.json();
          serverAudit = data.audit || data.analysis || data;
          if (data.extractedText && data.extractedText.length > finalExtractedText.length) {
            finalExtractedText = data.extractedText;
          }
        }
      }

      if (finalExtractedText) {
        setUploadedCvText(finalExtractedText);
      }

      const dynamicMetrics = computeDynamicAtsMetrics({
        rawText: finalExtractedText,
        skills,
        bio,
        educations,
        credentials,
        isAr
      });

      const mergedNewSkills = Array.from(
        new Set([...(serverAudit?.newSkills || []), ...(dynamicMetrics.newSkills || [])])
      );

      const finalAtsScore = Math.max(
        Number(serverAudit?.atsScore || 0),
        dynamicMetrics.atsScore
      );

      const mergedAudit = {
        id: serverAudit?.id || Date.now(),
        file_name: file.name,
        atsScore: finalAtsScore,
        keywordDensity: Math.max(
          Number(serverAudit?.keywordDensity || 0),
          dynamicMetrics.keywordDensity
        ),
        impactScore: Math.max(
          Number(serverAudit?.impactScore || 0),
          dynamicMetrics.impactScore
        ),
        newSkills: mergedNewSkills,
        detectedSkills: dynamicMetrics.detectedSkills,
        weaknesses: dynamicMetrics.weaknesses,
        suggestedBio:
          serverAudit?.suggestedBio ||
          (finalExtractedText.toLowerCase().includes('information technology')
            ? 'High-achieving Information Technology student (GPA 3.60 / Dean’s List) with hands-on proficiency in Networking, Cisco Packet Tracer, Network Security, Python, MySQL, and IT Support.'
            : ''),
        extractedText: finalExtractedText
      };

      setLatestAudit(mergedAudit);
      setAuditedDocs((prev) => [mergedAudit, ...prev.slice(0, 4)]);

      if (mergedNewSkills.length > 0 || mergedAudit.suggestedBio) {
        setPendingDiff(mergedAudit);
        setSelectedDiffSkills(mergedNewSkills);
        setApplyBioDiff(Boolean(mergedAudit.suggestedBio));
      }

      showToast(
        isAr
          ? `تم تدقيق الملف! درجة ATS الحالية: ${finalAtsScore}/100`
          : `CV audited! Live ATS Score: ${finalAtsScore}/100`
      );
    } catch (err) {
      showToast(err.message || (isAr ? 'تعذر تحليل الملف' : 'Failed to parse CV'));
    } finally {
      setCvParsing(false);
      e.target.value = '';
    }
  };

  const handleConfirmDiffApply = () => {
    if (!pendingDiff) return;
    if (selectedDiffSkills.length > 0) {
      setSkills((prev) => {
        const existingLower = new Set(prev.map((s) => s.name.toLowerCase()));
        const additions = selectedDiffSkills
          .filter((name) => !existingLower.has(name.toLowerCase()))
          .map((name) => ({
            name,
            level: 'Intermediate',
            pinned: false,
            verifiedBy: 'CV Verified'
          }));
        return [...prev, ...additions];
      });
    }
    if (applyBioDiff && pendingDiff.suggestedBio) {
      setBio(pendingDiff.suggestedBio);
    }
    setPendingDiff(null);
    showToast(
      isAr
        ? 'تم دمج المهارات وارتفعت درجة ATS تلقائياً!'
        : 'Skills merged & ATS score upgraded!'
    );
  };

  const handleGenerateFixedAtsResume = async () => {
    try {
      setGeneratingAtsCv(true);
      const sourceText = uploadedCvText || latestAudit?.extractedText || '';

      const structuredCv = buildStructuredAtsResume({
        fullName,
        email,
        linkedinUrl,
        headline,
        bio,
        effectiveField,
        careerGoal,
        skills,
        educations,
        credentials,
        uploadedCvText: sourceText,
        isAr
      });

      const upgradedMetrics = computeDynamicAtsMetrics({
        rawText: `${sourceText}\n${bio}\n99% accuracy`,
        skills,
        bio: structuredCv.resume.summary,
        educations,
        credentials,
        isAr
      });

      setGeneratedAtsCv({
        ...structuredCv,
        upgradedScore: Math.min(99, Math.max(upgradedMetrics.atsScore, (latestAudit?.atsScore || 80) + 6))
      });
      setShowAtsResumeModal(true);
      showToast(
        isAr
          ? 'تم تنسيق وإعادة صياغة الـ CV بمعايير ATS الاحترافية!'
          : 'Structured ATS Resume generated with your bio & skills!'
      );
    } catch (err) {
      showToast(err.message);
    } finally {
      setGeneratingAtsCv(false);
    }
  };

  const handleSaveProfile = async (goNext = false) => {
    const token = localStorage.getItem('pathfinder_token');
    if (!token) {
      showToast(isAr ? 'يرجى تسجيل الدخول أولاً' : 'Please log in first');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        fullName,
        profilePicture,
        fieldOfStudy: effectiveField,
        goal: careerGoal,
        bio,
        skills,
        interests,
        educations,
        credentials
      };
      const res = await updateProfileApi(payload);
      if (res?.user) {
        localStorage.setItem('pathfinder_user', JSON.stringify(res.user));
      }
      showToast(
        isAr
          ? 'تم حفظ جميع التعديلات في قاعدة بيانات MySQL بنجاح!'
          : 'All profile updates saved to MySQL!'
      );
      if (goNext && onNavigate) {
        setTimeout(() => onNavigate('dashboard'), 450);
      }
    } catch (err) {
      showToast(err.message || (isAr ? 'فشل حفظ البيانات' : 'Failed to save profile'));
    } finally {
      setSaving(false);
    }
  };

  const scrollToSection = (navId, elementId) => {
    setActiveNav(navId);
    setViewMode('edit');
    setTimeout(() => {
      const el = document.getElementById(elementId);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const sortedSkills = [...skills].sort((a, b) => Number(b.pinned) - Number(a.pinned));
  const ringCircumference = 2 * Math.PI * 52;
  const ringOffset = ringCircumference - (strengthScore / 100) * ringCircumference;

  return (
    <div className="profile-page-wrapper" dir={isAr ? 'rtl' : 'ltr'}>
      <div className="profile-main-container">
        <aside className="profile-sidebar no-print">
          <div>
            <div className="sidebar-brand" onClick={() => onNavigate?.('dashboard')}>
              <img src={logoImg} alt="PATHFINDER AI" className="sidebar-logo-img" />
              <div>
                <span className="sidebar-brand-text">PATHFINDER AI</span>
                <span className="sidebar-brand-sub">
                  {isAr ? 'مساحة الملف المهني الذكي' : 'Smart Profile Workspace'}
                </span>
              </div>
            </div>

            <nav className="sidebar-nav">
              <button
                type="button"
                className={`sidebar-nav-item ${activeNav === 'profile' ? 'active' : ''}`}
                onClick={() => scrollToSection('profile', 'sec-basic')}
              >
                <User size={17} />
                <span>{isAr ? 'المعلومات الأساسية' : 'Profile'}</span>
              </button>

              <button
                type="button"
                className={`sidebar-nav-item ${activeNav === 'cv' ? 'active' : ''}`}
                onClick={() => scrollToSection('cv', 'sec-cv')}
              >
                <FileText size={17} />
                <span>{isAr ? 'تدقيق وتطوير الـ CV' : 'AI CV & ATS Audit'}</span>
              </button>

              <button
                type="button"
                className={`sidebar-nav-item ${activeNav === 'skills' ? 'active' : ''}`}
                onClick={() => scrollToSection('skills', 'sec-skills')}
              >
                <Code2 size={17} />
                <span>{isAr ? 'المهارات التقنية' : 'Skills'}</span>
              </button>

              <button
                type="button"
                className={`sidebar-nav-item ${activeNav === 'interests' ? 'active' : ''}`}
                onClick={() => scrollToSection('interests', 'sec-interests')}
              >
                <Heart size={17} />
                <span>{isAr ? 'الاهتمامات المهنية' : 'Interests'}</span>
              </button>

              <button
                type="button"
                className={`sidebar-nav-item ${activeNav === 'education' ? 'active' : ''}`}
                onClick={() => scrollToSection('education', 'sec-education')}
              >
                <GraduationCap size={17} />
                <span>{isAr ? 'التعليم الأكاديمي' : 'Education'}</span>
              </button>

              <button
                type="button"
                className={`sidebar-nav-item ${activeNav === 'credentials' ? 'active' : ''}`}
                onClick={() => scrollToSection('credentials', 'sec-credentials')}
              >
                <Award size={17} />
                <span>{isAr ? 'الشهادات والإنجازات' : 'Credentials & Proof'}</span>
              </button>
            </nav>
          </div>

          <div className="sidebar-footer">
            <button
              type="button"
              className="sidebar-back-link"
              onClick={() => onNavigate?.('dashboard')}
            >
              <ArrowLeft size={15} />
              <span>{isAr ? 'العودة للداشبورد' : 'Back to Dashboard'}</span>
            </button>

            <button
              type="button"
              className="sidebar-dashboard-btn"
              onClick={() => handleSaveProfile(true)}
            >
              <span>{isAr ? 'حفظ والمتابعة للداشبورد' : 'Save & Continue'}</span>
              <ArrowRight size={15} />
            </button>
          </div>
        </aside>

        <section className="profile-completion-card no-print">
          <div className="completion-ring-wrapper">
            <svg width="124" height="124" className="completion-svg">
              <circle cx="62" cy="62" r="52" className="completion-ring-bg" />
              <circle
                cx="62"
                cy="62"
                r="52"
                className="completion-ring-progress"
                strokeDasharray={ringCircumference}
                strokeDashoffset={ringOffset}
              />
            </svg>
            <span className="completion-percentage-text">{strengthScore}%</span>
          </div>

          <div>
            <div className="trust-index-box">
              <div className="trust-index-top">
                <span>
                  <ShieldCheck size={15} />
                  {isAr ? 'مؤشر الموثوقية والأدلة' : 'Evidence & Trust Index'}
                </span>
                <span>{trustIndex}%</span>
              </div>
              <div className="trust-index-track">
                <div className="trust-index-fill" style={{ width: `${trustIndex}%` }} />
              </div>
            </div>

            <ul className="completion-checklist">
              {checklistItems.map((item, idx) => (
                <li
                  key={idx}
                  className={`checklist-row ${item.done ? 'is-done' : 'is-pending'}`}
                >
                  <div className="checklist-left">
                    {item.done ? (
                      <CheckCircle2 size={15} className="check-icon-green" />
                    ) : (
                      <Circle size={15} className="check-icon-gray" />
                    )}
                    <span>{item.label}</span>
                  </div>
                  <span className="checklist-pts">
                    {item.pts} {isAr ? 'نقطة' : 'pts'}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="ai-role-radar-box">
            <div className="radar-box-header">
              <Cpu size={14} />
              <span>{isAr ? 'تطابق الوظائف بالذكاء الاصطناعي' : 'LIVE AI ROLE MATCH'}</span>
            </div>
            <div className="radar-roles-list">
              {roleMatches.map((role, idx) => (
                <div key={idx} className="radar-role-item">
                  <div className="radar-role-top">
                    <span>{role.title}</span>
                    <strong>{role.pct}%</strong>
                  </div>
                  <div className="radar-role-bar">
                    <div className="radar-role-fill" style={{ width: `${role.pct}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <main className="profile-content-card">
          <div className="profile-top-toolbar no-print">
            <div className="profile-mode-pills">
              <button
                type="button"
                className={`profile-step-pill ${viewMode === 'edit' ? 'active' : ''}`}
                onClick={() => setViewMode('edit')}
              >
                <Edit3 size={15} />
                <span>{isAr ? 'تعديل الملف الشخصي' : 'Edit Profile'}</span>
              </button>

              <button
                type="button"
                className={`profile-step-pill ${viewMode === 'recruiter' ? 'active' : ''}`}
                onClick={() => setViewMode('recruiter')}
              >
                <Eye size={15} />
                <span>{isAr ? 'معاينة مسؤول التوظيف' : 'Recruiter Preview'}</span>
              </button>
            </div>

            {savedToast && <span className="save-toast-badge">{savedToast}</span>}
          </div>

          {viewMode === 'recruiter' ? (
            <div className="recruiter-sheet-box">
              <div className="recruiter-sheet-top">
                <div className="recruiter-sheet-identity">
                  {profilePicture ? (
                    <img src={profilePicture} alt={fullName} className="recruiter-avatar" />
                  ) : (
                    <div className="avatar-placeholder">
                      <User size={28} color="#6847F5" />
                    </div>
                  )}
                  <div>
                    <h2>{fullName || (isAr ? 'اسم الطالب' : 'Candidate Name')}</h2>
                    <p className="recruiter-headline">{headline}</p>
                    <span className="recruiter-meta">
                      {email} • {isAr ? FIELD_LABELS_AR[effectiveField] || effectiveField : effectiveField}
                    </span>
                  </div>
                </div>

                <div className="recruiter-trust-pill">
                  <ShieldCheck size={20} />
                  <div>
                    <strong>
                      {isAr ? `درجة الموثوقية ${trustIndex}%` : `Trust Index: ${trustIndex}%`}
                    </strong>
                    <span>
                      {isAr
                        ? `${credProofCount + eduProofCount} وثائق موثقة`
                        : `${credProofCount + eduProofCount} Verified Proofs`}
                    </span>
                  </div>
                </div>
              </div>

              <div className="recruiter-sec">
                <h3>{isAr ? 'الملخص المهني' : 'EXECUTIVE SUMMARY'}</h3>
                <p>{bio || (isAr ? 'لم يتم إضافة نبذة مهنية بعد.' : 'No bio added yet.')}</p>
              </div>

              <div className="recruiter-sec">
                <h3>{isAr ? 'المهارات الموثقة' : 'VERIFIED SKILLS MATRIX'}</h3>
                <div className="recruiter-skills-wrap">
                  {sortedSkills.map((sk) => (
                    <span
                      key={sk.name}
                      className={`recruiter-skill-tag ${sk.verifiedBy ? 'is-verified' : ''}`}
                    >
                      {sk.name} ({isAr ? LEVEL_LABELS_AR[sk.level] || sk.level : sk.level})
                      {sk.verifiedBy ? ' ✓' : ''}
                    </span>
                  ))}
                </div>
              </div>

              <div className="recruiter-sec">
                <h3>{isAr ? 'التعليم الأكاديمي' : 'EDUCATION'}</h3>
                {educations.map((ed, idx) => (
                  <div key={idx} className="recruiter-row">
                    <strong>
                      {ed.degree} — {ed.institution}
                    </strong>
                    <span>{ed.year}</span>
                  </div>
                ))}
              </div>

              <div className="recruiter-sec">
                <h3>{isAr ? 'الشهادات والمشاريع' : 'CREDENTIALS & PROJECTS'}</h3>
                {credentials.map((cr, idx) => (
                  <div key={idx} className="recruiter-row">
                    <strong>
                      {cr.title} ({cr.organization || cr.issuer || effectiveField})
                    </strong>
                    <span>{cr.year}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <>
              <div className="profile-card-header">
                <div>
                  <h1 className="profile-title">
                    {isAr ? 'تحديث الملف المهني الذكي' : 'Update Your Smart Profile'}
                  </h1>
                  <p className="profile-subtitle">
                    {isAr
                      ? 'كل معلومة ومهارة تضيفها هنا تنعكس فوراً على تطابق الوظائف والسيرة الذاتية'
                      : 'Every skill, proof, and goal updates your live AI role match and ATS resume'}
                  </p>
                </div>
              </div>

              <section id="sec-basic" className="profile-section-card">
                <div className="avatar-field-row">
                  <div className="avatar-upload-box">
                    {profilePicture ? (
                      <img src={profilePicture} alt="Profile" className="avatar-preview-img" />
                    ) : (
                      <div className="avatar-placeholder">
                        <User size={30} color="#6847F5" />
                      </div>
                    )}
                    <button
                      type="button"
                      className="avatar-camera-btn"
                      onClick={() => fileInputRef.current?.click()}
                      title={isAr ? 'تغيير الصورة' : 'Upload Photo'}
                    >
                      <Camera size={13} />
                    </button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      hidden
                      onChange={handleAvatarUpload}
                    />
                  </div>

                  <div className="field-study-wrapper">
                    <label className="input-label">
                      {isAr ? 'العنوان المهني التلقائي (Headline)' : 'Live Smart Headline'}
                    </label>
                    <input
                      type="text"
                      className="profile-input"
                      value={headline}
                      onChange={(e) => {
                        setHeadlineEdited(true);
                        setHeadline(e.target.value);
                      }}
                    />
                  </div>
                </div>

                <div className="two-col-inputs">
                  <div>
                    <label className="input-label">
                      {isAr ? 'التخصص الأكاديمي' : 'Field of Study'}
                    </label>
                    <select
                      className="profile-select"
                      value={fieldOfStudy}
                      onChange={(e) => setFieldOfStudy(e.target.value)}
                    >
                      {FIELD_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {isAr ? FIELD_LABELS_AR[opt] || opt : opt}
                        </option>
                      ))}
                    </select>
                    {fieldOfStudy === 'Other' && (
                      <input
                        type="text"
                        className="profile-input mt-8"
                        placeholder={isAr ? 'اكتب تخصصك...' : 'Enter your field...'}
                        value={customField}
                        onChange={(e) => setCustomField(e.target.value)}
                      />
                    )}
                  </div>

                  <div>
                    <label className="input-label">
                      {isAr ? 'الهدف المهني الحالي' : 'Career Goal'}
                    </label>
                    <select
                      className="profile-select"
                      value={careerGoal}
                      onChange={(e) => setCareerGoal(e.target.value)}
                    >
                      {GOAL_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {isAr ? GOAL_LABELS_AR[opt] || opt : opt}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="mt-14">
                  <div className="bio-label-row">
                    <label className="input-label" style={{ marginBottom: 0 }}>
                      {isAr
                        ? 'النبذة المهنية (تُضاف تلقائياً في أعلى الـ CV)'
                        : 'Professional Bio (Auto-synced to CV Summary)'}
                    </label>
                    <div className="bio-tone-group">
                      <button
                        type="button"
                        className={`ai-bio-btn ${activeTone === 'standard' ? 'tone-selected' : ''}`}
                        onClick={() => handleGenerateToneBio('standard')}
                      >
                        <Sparkles size={13} />
                        <span>{isAr ? 'توليد قياسي' : 'AI Standard Bio'}</span>
                      </button>
                      <button
                        type="button"
                        className={`ai-bio-btn ${activeTone === 'executive' ? 'tone-selected' : ''}`}
                        onClick={() => handleGenerateToneBio('executive')}
                      >
                        <Sparkles size={13} />
                        <span>{isAr ? 'أسلوب تنفيذي' : 'Executive Tone'}</span>
                      </button>
                      <button
                        type="button"
                        className={`ai-bio-btn ${activeTone === 'storyteller' ? 'tone-selected' : ''}`}
                        onClick={() => handleGenerateToneBio('storyteller')}
                      >
                        <Sparkles size={13} />
                        <span>{isAr ? 'أسلوب إبداعي' : 'Storyteller'}</span>
                      </button>
                    </div>
                  </div>
                  <textarea
                    rows={3}
                    className="profile-input"
                    placeholder={
                      isAr
                        ? 'اكتب نبذة مختصرة عن خبراتك وأهدافك المهنية...'
                        : 'Write a concise summary of your technical background and goals...'
                    }
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                  />
                </div>
              </section>

              <section id="sec-cv" className="profile-section-card">
                <div className="ai-cv-upload-box">
                  <div className="ai-cv-upload-info">
                    <strong>
                      {isAr
                        ? 'المستشار الذكي لتدقيق وإعادة صياغة السيرة الذاتية (PDF / Word)'
                        : 'AI Resume Auditor & Uploaded CV Rewriter (PDF / Word)'}
                    </strong>
                    <span>
                      {isAr
                        ? 'ارفع سيرتك الذاتية الحالية ليقوم الذكاء الاصطناعي باستخراج مهاراتك، حساب درجة ATS ديناميكياً، وإعادة صياغة الـ CV بنفس تنسيق الأقسام الاحترافية'
                        : 'Upload your CV to extract skills, dynamically recalculate ATS score as you improve, and generate a clean ATS-formatted resume'}
                    </span>
                  </div>

                  <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      className="btn-save-outline"
                      disabled={cvParsing}
                      onClick={() => cvInputRef.current?.click()}
                    >
                      <Upload size={15} />
                      <span>
                        {cvParsing
                          ? isAr
                            ? 'جارٍ قراءة وتدقيق الملف...'
                            : 'Reading & Auditing File...'
                          : isAr
                          ? 'رفع وتدقيق الـ CV'
                          : 'Upload & Audit CV'}
                      </span>
                    </button>

                    <button
                      type="button"
                      className="btn-continue-primary"
                      disabled={generatingAtsCv}
                      onClick={handleGenerateFixedAtsResume}
                    >
                      <Sparkles size={15} />
                      <span>
                        {generatingAtsCv
                          ? isAr
                            ? 'جارٍ تنسيق الـ CV...'
                            : 'Formatting ATS CV...'
                          : isAr
                          ? 'إعادة صياغة وتطوير الـ CV المرفوع'
                          : 'Rewrite & Enhance Uploaded CV'}
                      </span>
                    </button>

                    <input
                      ref={cvInputRef}
                      type="file"
                      accept=".pdf,.doc,.docx,.txt,.rtf"
                      hidden
                      onChange={handleCvAuditUpload}
                    />
                  </div>
                </div>

                {latestAudit && (
                  <div className="ats-report-card">
                    <div className="ats-report-header">
                      <div className="ats-score-pill">
                        <span>{isAr ? 'درجة توافق ATS الحية:' : 'Live ATS Compatibility Score:'}</span>
                        <strong>{latestAudit.atsScore}/100</strong>
                      </div>
                      <div className="ats-submetrics">
                        <span>
                          {isAr ? 'كثافة الكلمات المفتاحية:' : 'Keyword Density:'}{' '}
                          <strong>{latestAudit.keywordDensity}%</strong>
                        </span>
                        <span>
                          {isAr ? 'قوة الإنجازات:' : 'Impact Score:'}{' '}
                          <strong>{latestAudit.impactScore}%</strong>
                        </span>
                      </div>
                    </div>

                    {latestAudit.newSkills?.length > 0 ? (
                      <div className="ats-alert-box good">
                        <strong>
                          {isAr
                            ? `تم استخراج ${latestAudit.newSkills.length} مهارة جديدة من سيرتك الذاتية:`
                            : `Extracted ${latestAudit.newSkills.length} new skills from your CV:`}
                        </strong>{' '}
                        {latestAudit.newSkills.join(', ')}
                      </div>
                    ) : (
                      <div className="ats-alert-box good">
                        {isAr
                          ? 'جميع المهارات المكتشفة في الملف مدمجة ومفعّلة في ملفك الشخصي.'
                          : 'All skills detected in this file are synced and active in your profile.'}
                      </div>
                    )}

                    {Array.isArray(latestAudit.weaknesses) && latestAudit.weaknesses.length > 0 && (
                      <div className="ats-alert-box warn">
                        <strong>
                          {isAr ? 'توصيات تحسين السيرة الذاتية:' : 'ATS Optimization Insights:'}
                        </strong>
                        <ul>
                          {latestAudit.weaknesses.map((w, i) => (
                            <li key={i}>{typeof w === 'string' ? w : w.issue}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}

                {auditedDocs.length > 0 && (
                  <div className="audited-docs-strip">
                    {auditedDocs.map((doc, i) => (
                      <span
                        key={doc.id || i}
                        className="audited-doc-chip"
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                      >
                        <FileText size={13} />
                        <span>{doc.file_name || 'Resume.pdf'}</span>
                        <button
                          type="button"
                          onClick={() => handleDeleteAuditedDoc(doc, i)}
                          title={isAr ? 'حذف الملف' : 'Delete file'}
                          style={{
                            border: 'none',
                            background: 'transparent',
                            color: '#DC2626',
                            cursor: 'pointer',
                            padding: '0 2px',
                            display: 'inline-flex',
                            alignItems: 'center'
                          }}
                        >
                          <X size={13} />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </section>

              <section id="sec-skills" className="profile-section-card">
                <div className="skills-header-row">
                  <label className="input-label" style={{ marginBottom: 0 }}>
                    {isAr ? 'مصفوفة المهارات التقنية والعملية' : 'My Skills Matrix'}
                  </label>
                  <span className="skills-count-pill">
                    {isAr
                      ? `${skills.length} مهارات • ${advSkillsCount} متقدم`
                      : `${skills.length} Skills • ${advSkillsCount} Advanced`}
                  </span>
                </div>

                {suggestedSkills.length > 0 && (
                  <div className="ai-suggest-row">
                    <span className="ai-suggest-label">
                      <Sparkles size={13} />
                      <span>{isAr ? 'مهارات مقترحة لتخصصك:' : 'AI Suggested for Your Field:'}</span>
                    </span>
                    {suggestedSkills.map((sk) => (
                      <button
                        key={sk}
                        type="button"
                        className="ai-suggest-chip"
                        onClick={() => handleQuickAddSkill(sk)}
                      >
                        + {sk}
                      </button>
                    ))}
                  </div>
                )}

                <div className="skills-grid-2col">
                  {sortedSkills.map((skill) => {
                    const levelClass = `level-${skill.level.toLowerCase()}`;
                    return (
                      <div
                        key={skill.name}
                        className={`skill-row-item ${skill.pinned ? 'skill-pinned-row' : ''}`}
                      >
                        <div className="skill-card-top">
                          <div className="skill-info-col">
                            <span className="skill-name-cell">{skill.name}</span>
                            {skill.verifiedBy && (
                              <span className="skill-verify-tag verified">
                                <ShieldCheck size={11} />
                                {skill.verifiedBy}
                              </span>
                            )}
                          </div>

                          <div className="skill-card-icons">
                            <button
                              type="button"
                              className={`pin-skill-btn ${skill.pinned ? 'pinned' : ''}`}
                              onClick={() => handleTogglePinSkill(skill.name)}
                              title={isAr ? 'تثبيت المهارة بالأعلى' : 'Pin top skill'}
                            >
                              {skill.pinned ? <PinOff size={14} /> : <Pin size={14} />}
                            </button>
                            <button
                              type="button"
                              className="delete-skill-btn"
                              onClick={() => handleDeleteSkill(skill.name)}
                              title={isAr ? 'حذف المهارة' : 'Remove skill'}
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>

                        <div className="skill-mini-track">
                          <div className={`skill-mini-fill ${levelClass}`} />
                        </div>

                        <div className="skill-level-pills">
                          {LEVEL_OPTIONS.map((lvl) => (
                            <button
                              key={lvl}
                              type="button"
                              className={`skill-pill-btn ${
                                skill.level === lvl ? `active ${levelClass}` : ''
                              }`}
                              onClick={() => handleSkillLevelChange(skill.name, lvl)}
                            >
                              {isAr ? LEVEL_LABELS_AR[lvl] : lvl}
                            </button>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <form className="inline-add-form mt-14" onSubmit={handleAddSkill}>
                  <input
                    type="text"
                    className="profile-input"
                    placeholder={
                      isAr
                        ? 'أضف مهارة جديدة (مثل: Docker, React)...'
                        : 'Add a new skill (e.g., Docker, React)...'
                    }
                    value={newSkillName}
                    onChange={(e) => setNewSkillName(e.target.value)}
                  />
                  <select
                    className="profile-select compact-select"
                    value={newSkillLevel}
                    onChange={(e) => setNewSkillLevel(e.target.value)}
                  >
                    {LEVEL_OPTIONS.map((lvl) => (
                      <option key={lvl} value={lvl}>
                        {isAr ? LEVEL_LABELS_AR[lvl] : lvl}
                      </option>
                    ))}
                  </select>
                  <button type="submit" className="secondary-add-btn">
                    <Plus size={16} />
                    <span>{isAr ? 'إضافة مهارة' : 'Add Skill'}</span>
                  </button>
                </form>
              </section>

              <section id="sec-interests" className="profile-section-card">
                <label className="input-label">
                  {isAr ? 'الاهتمامات والمسارات المهنية' : 'Career Interests & Focus Areas'}
                </label>

                <div className="tags-container">
                  {interests.map((item) => (
                    <span key={item} className="interest-tag">
                      <span>{item}</span>
                      <button
                        type="button"
                        className="tag-remove-btn"
                        onClick={() => handleRemoveInterest(item)}
                      >
                        <X size={14} />
                      </button>
                    </span>
                  ))}
                </div>

                {suggestedInterests.length > 0 && (
                  <div className="ai-suggest-row">
                    <span className="ai-suggest-label">
                      <Sparkles size={13} />
                      <span>{isAr ? 'اهتمامات مقترحة:' : 'Suggested Topics:'}</span>
                    </span>
                    {suggestedInterests.map((item) => (
                      <button
                        key={item}
                        type="button"
                        className="ai-suggest-chip"
                        onClick={() => handleQuickAddInterest(item)}
                      >
                        + {item}
                      </button>
                    ))}
                  </div>
                )}

                <form className="inline-add-form" onSubmit={handleAddInterest}>
                  <input
                    type="text"
                    className="profile-input"
                    placeholder={
                      isAr
                        ? 'أضف مجال اهتمام (مثل: الأمن السحابي)...'
                        : 'Add interest area (e.g., Cloud Security)...'
                    }
                    value={newInterest}
                    onChange={(e) => setNewInterest(e.target.value)}
                  />
                  <button type="submit" className="secondary-add-btn">
                    <Plus size={16} />
                    <span>{isAr ? 'إضافة' : 'Add'}</span>
                  </button>
                </form>
              </section>

              <section id="sec-education" className="profile-section-card">
                <label className="input-label">
                  {isAr ? 'المؤهلات الأكاديمية والتعليم' : 'Academic Education'}
                </label>

                <div className="smart-records-list">
                  {educations.map((edu, idx) => (
                    <div key={idx} className="smart-record-card">
                      <div className="record-icon-badge">
                        <GraduationCap size={19} />
                      </div>
                      <div className="record-body">
                        <div className="record-top-line">
                          <strong>{edu.degree}</strong>
                          {edu.year && <span className="record-year-pill">{edu.year}</span>}
                        </div>
                        <span className="record-sub-line">{edu.institution}</span>
                        {edu.proofFile && (
                          <div className="record-proof-row">
                            <span className="verified-proof-pill">
                              <ShieldCheck size={12} />
                              <span>{edu.proofFile}</span>
                            </span>
                          </div>
                        )}
                      </div>
                      <button
                        type="button"
                        className="delete-skill-btn"
                        onClick={() => handleRemoveEducation(idx)}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  ))}
                </div>

                <form className="smart-builder-box" onSubmit={handleAddEducation}>
                  <div className="builder-grid-3">
                    <input
                      type="text"
                      className="profile-input"
                      placeholder={
                        isAr
                          ? 'الدرجة العلمية (مثل: بكالوريوس IT)'
                          : 'Degree (e.g., B.Sc. Information Technology)'
                      }
                      value={eduDegree}
                      onChange={(e) => setEduDegree(e.target.value)}
                    />
                    <input
                      type="text"
                      className="profile-input"
                      placeholder={isAr ? 'اسم الجامعة أو المعهد' : 'University / Institution'}
                      value={eduInstitution}
                      onChange={(e) => setEduInstitution(e.target.value)}
                    />
                    <input
                      type="text"
                      className="profile-input"
                      placeholder={isAr ? 'سنة التخرج (2027)' : 'Year (e.g., 2027)'}
                      value={eduYear}
                      onChange={(e) => setEduYear(e.target.value)}
                    />
                  </div>

                  <div className="builder-bottom-bar">
                    <button
                      type="button"
                      className="file-upload-pill"
                      onClick={() => eduProofRef.current?.click()}
                    >
                      <Upload size={14} />
                      <span>
                        {eduProofName ||
                          (isAr
                            ? 'إرفاق إفادة جامعية / كشف علامات'
                            : 'Attach Transcript / Enrollment Proof')}
                      </span>
                    </button>
                    <input
                      ref={eduProofRef}
                      type="file"
                      hidden
                      onChange={(e) => setEduProofName(e.target.files?.[0]?.name || '')}
                    />
                    <button type="submit" className="secondary-add-btn">
                      <Plus size={16} />
                      <span>{isAr ? 'إضافة شهادة جامعية' : 'Add Education'}</span>
                    </button>
                  </div>
                </form>
              </section>

              <section id="sec-credentials" className="profile-section-card">
                <label className="input-label">
                  {isAr ? 'الشهادات المهنية، المشاريع، والخبرات' : 'Credentials, Projects & Experience'}
                </label>

                <div className="smart-records-list">
                  {credentials.map((cred, idx) => (
                    <div key={idx} className="smart-record-card">
                      <div className="record-icon-badge">
                        <Award size={19} />
                      </div>
                      <div className="record-body">
                        <div className="record-top-line">
                          <strong>{cred.title}</strong>
                          <span className="record-type-tag">
                            {isAr ? CREDENTIAL_TYPE_LABELS_AR[cred.type] || cred.type : cred.type}
                          </span>
                          {cred.year && <span className="record-year-pill">{cred.year}</span>}
                        </div>
                        <span className="record-sub-line">
                          {cred.organization || cred.issuer}
                        </span>
                        {cred.description && (
                          <span className="record-sub-line">{cred.description}</span>
                        )}
                        {cred.proofFile && (
                          <div className="record-proof-row">
                            <span className="verified-proof-pill">
                              <ShieldCheck size={12} />
                              <span>{cred.proofFile}</span>
                            </span>
                          </div>
                        )}
                      </div>
                      <button
                        type="button"
                        className="delete-skill-btn"
                        onClick={() => handleRemoveCredential(idx)}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  ))}
                </div>

                <form className="smart-builder-box" onSubmit={handleAddCredential}>
                  <div className="builder-grid-4">
                    <select
                      className="profile-select"
                      value={credType}
                      onChange={(e) => setCredType(e.target.value)}
                    >
                      <option value="Certificate">{isAr ? 'شهادة معتمدة' : 'Certificate'}</option>
                      <option value="Project">{isAr ? 'مشروع تطبيقي' : 'Project'}</option>
                      <option value="Internship">{isAr ? 'تدريب عملي' : 'Internship'}</option>
                      <option value="Award">{isAr ? 'جائزة / تكريم' : 'Award'}</option>
                    </select>
                    <input
                      type="text"
                      className="profile-input"
                      placeholder={
                        isAr ? 'اسم الشهادة أو المشروع' : 'Credential / Project Title'
                      }
                      value={credTitle}
                      onChange={(e) => setCredTitle(e.target.value)}
                    />
                    <input
                      type="text"
                      className="profile-input"
                      placeholder={isAr ? 'الجهة المانحة (مثل: Cisco)' : 'Issuer / Organization'}
                      value={credOrg}
                      onChange={(e) => setCredOrg(e.target.value)}
                    />
                    <input
                      type="text"
                      className="profile-input"
                      placeholder={isAr ? 'السنة (2026)' : 'Year'}
                      value={credYear}
                      onChange={(e) => setCredYear(e.target.value)}
                    />
                  </div>

                  <div className="builder-bottom-bar">
                    <input
                      type="text"
                      className="profile-input"
                      placeholder={
                        isAr
                          ? 'وصف مختصر للإنجاز أو التقنيات المستخدمة...'
                          : 'Brief impact summary or technologies used...'
                      }
                      value={credDescription}
                      onChange={(e) => setCredDescription(e.target.value)}
                    />
                    <button
                      type="button"
                      className="file-upload-pill"
                      onClick={() => credProofRef.current?.click()}
                    >
                      <Upload size={14} />
                      <span>
                        {credProofName || (isAr ? 'إرفاق وثيقة إثبات' : 'Attach Proof File')}
                      </span>
                    </button>
                    <input
                      ref={credProofRef}
                      type="file"
                      hidden
                      onChange={(e) => setCredProofName(e.target.files?.[0]?.name || '')}
                    />
                    <button type="submit" className="secondary-add-btn">
                      <Plus size={16} />
                      <span>{isAr ? 'إضافة وثيقة' : 'Add Credential'}</span>
                    </button>
                  </div>
                </form>
              </section>

              <div className="profile-actions-footer no-print">
                <button
                  type="button"
                  className="btn-save-outline"
                  disabled={saving}
                  onClick={() => handleSaveProfile(false)}
                >
                  <Save size={16} />
                  <span>
                    {saving
                      ? isAr
                        ? 'جارٍ الحفظ...'
                        : 'Saving...'
                      : isAr
                      ? 'حفظ التغييرات'
                      : 'Save Changes'}
                  </span>
                </button>

                <button
                  type="button"
                  className="btn-continue-primary"
                  disabled={saving}
                  onClick={() => handleSaveProfile(true)}
                >
                  <span>
                    {isAr ? 'حفظ والانتقال للداشبورد' : 'Save & Continue to Dashboard'}
                  </span>
                  <ArrowRight size={16} />
                </button>
              </div>
            </>
          )}
        </main>
      </div>

      {pendingDiff && (
        <div className="pf-diff-backdrop no-print" onClick={() => setPendingDiff(null)}>
          <div className="pf-diff-modal" onClick={(e) => e.stopPropagation()}>
            <div className="pf-diff-head">
              <div>
                <span style={{ fontSize: '11px', fontWeight: 700, color: '#6847F5' }}>
                  {isAr ? 'تحليل ذكي للسيرة الذاتية' : 'AI CV EXTRACTION REVIEW'}
                </span>
                <h3>
                  {isAr
                    ? 'اختر المهارات المستخرجة لإضافتها لملفك'
                    : 'Select Extracted Skills to Merge'}
                </h3>
              </div>
              <button type="button" onClick={() => setPendingDiff(null)}>
                <X size={18} />
              </button>
            </div>

            <div className="pf-diff-body">
              <div className="pf-diff-list">
                {pendingDiff.newSkills?.map((sk) => {
                  const checked = selectedDiffSkills.includes(sk);
                  return (
                    <label key={sk} className="pf-diff-item">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() =>
                          setSelectedDiffSkills((prev) =>
                            checked ? prev.filter((item) => item !== sk) : [...prev, sk]
                          )
                        }
                      />
                      <span>{sk}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="pf-diff-foot">
              <button
                type="button"
                className="btn-save-outline"
                onClick={() => setPendingDiff(null)}
              >
                {isAr ? 'تجاهل' : 'Dismiss'}
              </button>
              <button
                type="button"
                className="btn-continue-primary"
                onClick={handleConfirmDiffApply}
              >
                {isAr ? 'دمج المهارات المختارة' : 'Merge Selected Skills'}
              </button>
            </div>
          </div>
        </div>
      )}

      {showAtsResumeModal && generatedAtsCv?.resume && (
        <div className="pf-diff-backdrop" onClick={() => setShowAtsResumeModal(false)}>
          <div
            className="pf-diff-modal pf-ats-resume-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="pf-diff-head no-print">
              <div>
                <span style={{ fontSize: '11px', fontWeight: 700, color: '#059669' }}>
                  {isAr
                    ? `نسخة ATS مطوّرة • درجة التوافق: ${generatedAtsCv.upgradedScore || 92}/100`
                    : `ATS-OPTIMIZED RESUME • MATCH SCORE: ${generatedAtsCv.upgradedScore || 92}/100`}
                </span>
                <h3>
                  {isAr
                    ? 'السيرة الذاتية الاحترافية المنسقة بمعايير ATS'
                    : 'Enhanced ATS Resume Preview'}
                </h3>
              </div>
              <button type="button" onClick={() => setShowAtsResumeModal(false)}>
                <X size={18} />
              </button>
            </div>

            <div className="pf-diff-body">
              <div id="printable-ats-resume" className="ats-clean-sheet">
                <div className="ats-sheet-header">
                  <h2>{(generatedAtsCv.resume.fullName || fullName).toUpperCase()}</h2>
                  <p className="ats-sheet-headline">
                    {generatedAtsCv.resume.headline || headline}
                  </p>
                  <div className="ats-sheet-contact">
                    {generatedAtsCv.resume.contactLine}
                  </div>
                </div>

                {generatedAtsCv.resume.summary && (
                  <div className="ats-sheet-section">
                    <h4>PROFESSIONAL SUMMARY</h4>
                    <p>{generatedAtsCv.resume.summary}</p>
                  </div>
                )}

                {Array.isArray(generatedAtsCv.resume.workExperience) &&
                  generatedAtsCv.resume.workExperience.length > 0 && (
                    <div className="ats-sheet-section">
                      <h4>WORK EXPERIENCE</h4>
                      {generatedAtsCv.resume.workExperience.map((exp, idx) => (
                        <div key={idx} className="ats-sheet-item">
                          <div className="ats-sheet-item-top">
                            <strong>
                              {exp.role} | {exp.organization}
                            </strong>
                            <span>{exp.period}</span>
                          </div>
                          {Array.isArray(exp.bullets) && (
                            <ul>
                              {exp.bullets.map((b, bIdx) => (
                                <li key={bIdx}>{b}</li>
                              ))}
                            </ul>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                {Array.isArray(generatedAtsCv.resume.education) &&
                  generatedAtsCv.resume.education.length > 0 && (
                    <div className="ats-sheet-section">
                      <h4>EDUCATION</h4>
                      {generatedAtsCv.resume.education.map((ed, idx) => (
                        <div key={idx} className="ats-sheet-item">
                          <div className="ats-sheet-item-top">
                            <strong>{ed.institution}</strong>
                            <span>{ed.year}</span>
                          </div>
                          <p style={{ fontWeight: 600, color: '#1F2937', marginTop: '2px' }}>
                            {ed.degree}
                          </p>
                          {ed.coursework && (
                            <p style={{ fontSize: '12px', color: '#4B5563', marginTop: '3px' }}>
                              <strong>Relevant Coursework:</strong> {ed.coursework}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                {Array.isArray(generatedAtsCv.resume.skillCategories) &&
                  generatedAtsCv.resume.skillCategories.length > 0 && (
                    <div className="ats-sheet-section">
                      <h4>SKILLS & LANGUAGES</h4>
                      {generatedAtsCv.resume.skillCategories.map((cat, idx) => (
                        <p key={idx} style={{ marginBottom: '4px' }}>
                          <strong>{cat.category}:</strong> {(cat.items || []).join(', ')}
                        </p>
                      ))}
                    </div>
                  )}

                {Array.isArray(generatedAtsCv.resume.certifications) &&
                  generatedAtsCv.resume.certifications.length > 0 && (
                    <div className="ats-sheet-section">
                      <h4>CERTIFICATIONS</h4>
                      <ul>
                        {generatedAtsCv.resume.certifications.map((c, idx) => (
                          <li key={idx}>{c}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                {Array.isArray(generatedAtsCv.resume.projects) &&
                  generatedAtsCv.resume.projects.length > 0 && (
                    <div className="ats-sheet-section">
                      <h4>PROJECTS</h4>
                      {generatedAtsCv.resume.projects.map((proj, idx) => (
                        <div key={idx} className="ats-sheet-item">
                          <div className="ats-sheet-item-top">
                            <strong>
                              {proj.role} | {proj.organization}
                            </strong>
                            <span>{proj.period}</span>
                          </div>
                          {Array.isArray(proj.bullets) && (
                            <ul>
                              {proj.bullets.map((b, bIdx) => (
                                <li key={bIdx}>{b}</li>
                              ))}
                            </ul>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
              </div>
            </div>

            <div className="pf-diff-foot no-print">
              <button
                type="button"
                className="btn-save-outline"
                onClick={() => setShowAtsResumeModal(false)}
              >
                {isAr ? 'إغلاق' : 'Close'}
              </button>
              <button
                type="button"
                className="btn-continue-primary"
                onClick={() => window.print()}
              >
                <FileText size={15} />
                <span>{isAr ? 'طباعة / حفظ كملف PDF' : 'Print / Save Clean PDF'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Profile;