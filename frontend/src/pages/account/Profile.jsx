import React, { useState, useEffect } from 'react';
import {
  User,
  Code2,
  Heart,
  GraduationCap,
  Briefcase,
  Settings,
  Plus,
  X,
  Trash2,
  CheckCircle2,
  Circle,
  Camera,
  Save,
  ArrowRight,
  Home,
  Sparkles,
  LayoutDashboard,
  Wand2,
  Target,
  Cpu,
  FileCheck2,
  Upload,
  Award,
  BookOpen,
  FolderGit2,
  RefreshCw,
  LogOut,
  Globe
} from 'lucide-react';
import logoImg from '../../assets/logo.jpg';
import './Profile.css';
import { resolveUserDomain } from '../../utils/domainEngine';
import { getProfileApi, updateProfileApi } from '../../utils/api';
import { useLanguage } from '../../utils/i18n';

const FIELD_OPTIONS = [
  { value: 'Information Technology', ar: 'تكنولوجيا المعلومات (IT)' },
  { value: 'Computer Science', ar: 'علوم الحاسوب (Computer Science)' },
  { value: 'Software Engineering', ar: 'هندسة البرمجيات (Software Engineering)' },
  { value: 'Cybersecurity', ar: 'الأمن السيبراني (Cybersecurity)' },
  { value: 'Data Science & AI', ar: 'علم البيانات والذكاء الاصطناعي' },
  { value: 'Computer Engineering', ar: 'هندسة الحاسوب' },
  { value: 'Management Information Systems', ar: 'نظم المعلومات الإدارية (MIS)' },
  { value: 'Other', ar: 'تخصص آخر' }
];

const GOAL_OPTIONS = [
  { value: 'Find an Internship', ar: 'الحصول على تدريب عملي (Internship)' },
  { value: 'Find a Job', ar: 'الحصول على وظيفة' },
  { value: 'Improve My Skills', ar: 'تطوير مهاراتي التقنية' },
  { value: 'Change My Career', ar: 'تغيير مساري المهني' },
  { value: 'Explore Career Paths', ar: 'استكشاف المسارات المهنية' }
];

const SKILL_LEVELS = [
  { value: 'Beginner', ar: 'مبتدئ' },
  { value: 'Intermediate', ar: 'متوسط' },
  { value: 'Advanced', ar: 'متقدم' }
];

const CREDENTIAL_TYPES = [
  { id: 'Experience', labelEn: 'Experience / Internship', labelAr: 'خبرة عملية / تدريب', icon: Briefcase },
  { id: 'Course', labelEn: 'Course / Workshop', labelAr: 'دورة تدريبية / ورشة عمل', icon: BookOpen },
  { id: 'Certificate', labelEn: 'Certificate / License', labelAr: 'شهادة معتمدة / رخصة', icon: Award },
  { id: 'Project', labelEn: 'Domain Project', labelAr: 'مشروع تطبيقي', icon: FolderGit2 }
];

const GRADUATION_YEARS = [
  '2022',
  '2023',
  '2024',
  '2025',
  '2026',
  '2027',
  '2028',
  '2029',
  '2030'
];

const FIELD_RECOMMENDATIONS = {
  'Information Technology': {
    skills: ['Linux', 'Cloud Computing', 'Docker', 'Technical Support', 'Bash', 'Networking'],
    interests: ['Cloud Infrastructure', 'DevOps', 'IT Security', 'Enterprise Systems'],
    roles: [
      { title: 'Junior Cloud & Systems Engineer', base: 62, keywords: ['linux', 'cloud', 'networking', 'docker'] },
      { title: 'IT Operations & Infrastructure Intern', base: 65, keywords: ['networking', 'linux', 'python', 'sql'] }
    ]
  },
  'Computer Science': {
    skills: ['Data Structures', 'Algorithms', 'Python', 'Java', 'C++', 'Git'],
    interests: ['Distributed Systems', 'AI Research', 'Backend Architecture', 'Software Engineering'],
    roles: [
      { title: 'Software Engineer Intern', base: 64, keywords: ['python', 'java', 'algorithms', 'data structures', 'git'] },
      { title: 'Backend Systems Developer', base: 60, keywords: ['python', 'sql', 'java', 'c++'] }
    ]
  },
  'Software Engineering': {
    skills: ['React', 'Node.js', 'TypeScript', 'REST APIs', 'Git', 'SQL'],
    interests: ['Full-Stack Web', 'UI/UX Engineering', 'System Design', 'Scalable Web Apps'],
    roles: [
      { title: 'Full-Stack Web Developer', base: 64, keywords: ['react', 'node.js', 'typescript', 'sql', 'python'] },
      { title: 'Frontend Software Engineer', base: 62, keywords: ['react', 'typescript', 'ui/ux', 'git'] }
    ]
  },
  Cybersecurity: {
    skills: ['Network Security', 'Linux', 'Wireshark', 'Penetration Testing', 'Cryptography', 'SIEM'],
    interests: ['Ethical Hacking', 'SOC Analysis', 'Zero-Trust Security', 'Incident Response'],
    roles: [
      { title: 'Junior SOC / Security Analyst', base: 65, keywords: ['networking', 'network security', 'linux', 'wireshark', 'python'] },
      { title: 'Penetration Testing Intern', base: 61, keywords: ['penetration testing', 'linux', 'cryptography', 'networking'] }
    ]
  },
  'Data Science & AI': {
    skills: ['Python', 'Machine Learning', 'Pandas', 'TensorFlow', 'Data Visualization', 'Statistics'],
    interests: ['Generative AI', 'Deep Learning', 'Predictive Analytics', 'NLP'],
    roles: [
      { title: 'Junior AI / ML Engineer', base: 64, keywords: ['python', 'machine learning', 'pandas', 'tensorflow', 'sql'] },
      { title: 'Data Analyst Intern', base: 66, keywords: ['python', 'sql', 'pandas', 'data visualization'] }
    ]
  },
  'Computer Engineering': {
    skills: ['Embedded C', 'Microcontrollers', 'Verilog', 'Linux', 'IoT', 'C++'],
    interests: ['Embedded Systems', 'Robotics', 'Hardware Acceleration', 'Edge Computing'],
    roles: [
      { title: 'Embedded Systems Engineer', base: 63, keywords: ['embedded c', 'microcontrollers', 'linux', 'iot', 'python'] },
      { title: 'IoT Solutions Developer', base: 61, keywords: ['iot', 'networking', 'python', 'linux'] }
    ]
  },
  'Management Information Systems': {
    skills: [
      'SQL & Business Intelligence',
      'ERP Systems (SAP / Oracle)',
      'Power BI',
      'Business Analysis',
      'Systems Analysis & SDLC',
      'Excel Advanced Analytics',
      'Agile Project Management'
    ],
    interests: [
      'Enterprise Digital Transformation',
      'Business Intelligence & KPI Dashboards',
      'Product Management',
      'ERP Implementation & Consulting',
      'IT Governance & Strategy'
    ],
    roles: [
      { title: 'Junior Business & Data Analyst', base: 66, keywords: ['sql', 'sql & business intelligence', 'power bi', 'business analysis', 'excel'] },
      { title: 'ERP & Systems Analyst', base: 64, keywords: ['erp systems (sap / oracle)', 'systems analysis & sdlc', 'business analysis', 'sql'] },
      { title: 'Associate Product Manager', base: 61, keywords: ['agile', 'agile project management', 'business analysis', 'product management'] }
    ]
  }
};

function getRecommendationsForField(fieldOption, rawCustomText) {
  if (!fieldOption) {
    return { skills: [], interests: [], roles: [] };
  }
  if (fieldOption !== 'Other' && FIELD_RECOMMENDATIONS[fieldOption]) {
    return FIELD_RECOMMENDATIONS[fieldOption];
  }
  const resolved = resolveUserDomain({
    fieldOfStudy: rawCustomText || fieldOption
  });
  return {
    skills: resolved.skills,
    interests: resolved.interests,
    roles: resolved.roles
  };
}

function resolveFieldOption(rawField) {
  if (!rawField || !rawField.trim()) return '';
  const lower = rawField.toLowerCase();
  if (lower.includes('mis') || lower.includes('management information')) {
    return 'Management Information Systems';
  }
  const exact = FIELD_OPTIONS.find((f) => f.value.toLowerCase() === lower);
  return exact ? exact.value : 'Other';
}

function Profile({ onNavigate, onSaveProfile, onLogout }) {
  const { isAr, toggleLang } = useLanguage();
  const savedUser = JSON.parse(localStorage.getItem('pathfinder_user')) || {};

  const initialFieldOption = resolveFieldOption(savedUser.fieldOfStudy);
  const initialCustomText =
    initialFieldOption === 'Other' ? savedUser.fieldOfStudy || '' : '';

  const initialSkills =
    Array.isArray(savedUser.skills) && savedUser.skills.length > 0
      ? savedUser.skills.map((s, idx) =>
          typeof s === 'string'
            ? { id: idx + 1, name: s, level: 'Intermediate' }
            : s
        )
      : [];

  const initialEducations =
    Array.isArray(savedUser.educations)
      ? savedUser.educations
      : savedUser.education && savedUser.education.university
      ? [
          {
            id: 1,
            institution: savedUser.education.university,
            degree: savedUser.fieldOfStudy || initialFieldOption,
            year: savedUser.education.graduationYear || '2026',
            proofName: ''
          }
        ]
      : [];

  const initialCredentials =
    Array.isArray(savedUser.credentials)
      ? savedUser.credentials
      : savedUser.experience && savedUser.experience.role
      ? [
          {
            id: 1,
            type: 'Experience',
            title: savedUser.experience.role,
            issuer: savedUser.experience.organization || '',
            year: '2026',
            proofName: ''
          }
        ]
      : [];

  const [activeSection, setActiveSection] = useState('profile');
  const [fullName, setFullName] = useState(savedUser.fullName || '');
  const [bio, setBio] = useState(savedUser.bio || '');
  const [bioVariant, setBioVariant] = useState(0);
  const [profilePicture, setProfilePicture] = useState(
    savedUser.profilePicture || ''
  );
  const [fieldOfStudy, setFieldOfStudy] = useState(initialFieldOption);
  const [customField, setCustomField] = useState(initialCustomText);

  const [careerGoal, setCareerGoal] = useState(
    savedUser.goal || savedUser.careerGoal || ''
  );

  const [interests, setInterests] = useState(
    Array.isArray(savedUser.interests) ? savedUser.interests : []
  );
  const [newInterest, setNewInterest] = useState('');

  const [skills, setSkills] = useState(initialSkills);
  const [newSkillName, setNewSkillName] = useState('');
  const [newSkillLevel, setNewSkillLevel] = useState('Beginner');

  const [educations, setEducations] = useState(initialEducations);
  const [eduInstitution, setEduInstitution] = useState('');
  const [eduDegree, setEduDegree] = useState('');
  const [eduYear, setEduYear] = useState('2026');
  const [eduProofName, setEduProofName] = useState('');

  const [credentials, setCredentials] = useState(initialCredentials);
  const [credType, setCredType] = useState('Course');
  const [credTitle, setCredTitle] = useState('');
  const [credIssuer, setCredIssuer] = useState('');
  const [credYear, setCredYear] = useState('2026');
  const [credProofName, setCredProofName] = useState('');

  const [saveMessage, setSaveMessage] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('pathfinder_token');
    if (!token) return;
    getProfileApi()
      .then((res) => {
        if (res?.user) {
          const u = res.user;
          if (u.fullName) setFullName(u.fullName);
          if (u.bio !== undefined) setBio(u.bio || '');
          if (u.profilePicture) setProfilePicture(u.profilePicture);
          const opt = resolveFieldOption(u.fieldOfStudy);
          setFieldOfStudy(opt);
          setCustomField(opt === 'Other' ? u.fieldOfStudy || '' : '');
          setCareerGoal(u.goal || u.careerGoal || '');
          setInterests(Array.isArray(u.interests) ? u.interests : []);
          setSkills(Array.isArray(u.skills) ? u.skills : []);
          setEducations(Array.isArray(u.educations) ? u.educations : []);
          setCredentials(Array.isArray(u.credentials) ? u.credentials : []);
          localStorage.setItem('pathfinder_user', JSON.stringify(u));
        }
      })
      .catch(() => {});
  }, []);

  const effectiveField =
    fieldOfStudy === 'Other' ? customField.trim() : fieldOfStudy.trim();

  const currentRecs = getRecommendationsForField(fieldOfStudy, customField);

  const suggestedSkills = currentRecs.skills.filter(
    (rec) => !skills.some((s) => s.name.toLowerCase() === rec.toLowerCase())
  );

  const suggestedInterests = currentRecs.interests.filter(
    (rec) => !interests.some((i) => i.toLowerCase() === rec.toLowerCase())
  );

  const handleFieldChange = (newField) => {
    setFieldOfStudy(newField);
    if (!newField) return;
    const nextRecs = getRecommendationsForField(newField, customField);

    const allDefaultInterests = Object.values(FIELD_RECOMMENDATIONS).flatMap(
      (r) => r.interests
    );
    const hasOnlyPresetInterests =
      interests.length === 0 ||
      interests.every((item) =>
        allDefaultInterests.some((d) => d.toLowerCase() === item.toLowerCase())
      );
    if (hasOnlyPresetInterests && nextRecs.interests.length > 0) {
      setInterests(nextRecs.interests.slice(0, 2));
    }

    const allDefaultSkills = Object.values(FIELD_RECOMMENDATIONS).flatMap(
      (r) => r.skills
    );
    const hasOnlyPresetSkills =
      skills.length === 0 ||
      skills.every((sk) =>
        allDefaultSkills.some((d) => d.toLowerCase() === sk.name.toLowerCase())
      );
    if (hasOnlyPresetSkills && nextRecs.skills.length > 0) {
      setSkills(
        nextRecs.skills.slice(0, 3).map((name, idx) => ({
          id: Date.now() + idx,
          name,
          level: idx === 0 ? 'Intermediate' : 'Beginner'
        }))
      );
    }

    const displayField =
      newField === 'Other'
        ? customField.trim() || (isAr ? 'تخصص مخصص' : 'Custom Specialization')
        : newField;
    setSaveMessage(
      isAr ? `تمت مزامنة اقتراحات ${displayField}` : `Synced suggestions for ${displayField}`
    );
    setTimeout(() => setSaveMessage(''), 2200);
  };

  const handleApplyDomainPreset = () => {
    if (!fieldOfStudy) {
      setSaveMessage(
        isAr ? 'يرجى اختيار التخصص الدراسي أولاً.' : 'Please select your field of study first.'
      );
      setTimeout(() => setSaveMessage(''), 2200);
      return;
    }
    const nextRecs = getRecommendationsForField(fieldOfStudy, customField);
    const displayLabel = effectiveField || fieldOfStudy;
    setInterests(nextRecs.interests.slice(0, 3));
    setSkills(
      nextRecs.skills.slice(0, 4).map((name, idx) => ({
        id: Date.now() + idx,
        name,
        level: idx < 2 ? 'Intermediate' : 'Beginner'
      }))
    );
    setSaveMessage(
      isAr
        ? `تم تحميل حزمة مهارات ${displayLabel}!`
        : `Loaded ${displayLabel} starter kit!`
    );
    setTimeout(() => setSaveMessage(''), 2200);
  };

  const verifiedProofsCount =
    educations.filter((e) => Boolean(e.proofName)).length +
    credentials.filter((c) => Boolean(c.proofName)).length;

  const advancedSkillsCount = skills.filter((s) => s.level === 'Advanced').length;

  const basicScore =
    (fullName.trim().length > 0 ? 6 : 0) + (bio.trim().length > 10 ? 6 : 0);
  const pictureScore = profilePicture.trim().length > 0 ? 10 : 0;
  const fieldGoalScore =
    (effectiveField.length > 0 ? 6 : 0) + (careerGoal.trim().length > 0 ? 6 : 0);
  const interestsScore = Math.min(10, interests.length * 3.5);
  const rawSkillPoints = skills.reduce(
    (acc, sk) =>
      acc + (sk.level === 'Advanced' ? 7 : sk.level === 'Intermediate' ? 5 : 3),
    0
  );
  const skillsScore = Math.min(24, rawSkillPoints);
  const educationScore = Math.min(
    16,
    educations.reduce((acc, ed) => acc + (ed.proofName ? 10 : 7), 0)
  );
  const credentialsScore = Math.min(
    16,
    credentials.reduce((acc, cr) => acc + (cr.proofName ? 7 : 4), 0)
  );

  const completionPercentage = Math.min(
    100,
    Math.round(
      basicScore +
        pictureScore +
        fieldGoalScore +
        interestsScore +
        skillsScore +
        educationScore +
        credentialsScore
    )
  );

  const checklistItems = [
    {
      id: 'basic',
      label: isAr ? 'المعلومات الأساسية والهدف' : 'Basic Info & Goal',
      detail: `${Math.round(basicScore + fieldGoalScore)}/24 ${isAr ? 'نقطة' : 'pts'}`,
      completed: basicScore + fieldGoalScore >= 24
    },
    {
      id: 'skills',
      label: isAr
        ? `المهارات (${skills.length}${advancedSkillsCount ? ` • ${advancedSkillsCount} متقدمة` : ''})`
        : `Skills (${skills.length}${advancedSkillsCount ? ` • ${advancedSkillsCount} Adv` : ''})`,
      detail: `${Math.round(skillsScore)}/24 ${isAr ? 'نقطة' : 'pts'}`,
      completed: skillsScore >= 20
    },
    {
      id: 'education',
      label: isAr
        ? `التعليم (${educations.length} شهادة)`
        : `Education (${educations.length} ${educations.length === 1 ? 'Degree' : 'Degrees'})`,
      detail: `${Math.round(educationScore)}/16 ${isAr ? 'نقطة' : 'pts'}`,
      completed: educations.length > 0
    },
    {
      id: 'credentials',
      label: isAr
        ? `الخبرات والشهادات (${credentials.length} • ${verifiedProofsCount} موثقة)`
        : `Credentials (${credentials.length} • ${verifiedProofsCount} Proof)`,
      detail: `${Math.round(credentialsScore)}/16 ${isAr ? 'نقطة' : 'pts'}`,
      completed: credentials.length > 0
    },
    {
      id: 'interests',
      label: isAr ? `الاهتمامات (${interests.length})` : `Interests (${interests.length})`,
      detail: `${Math.round(interestsScore)}/10 ${isAr ? 'نقطة' : 'pts'}`,
      completed: interests.length >= 2
    },
    {
      id: 'picture',
      label: isAr ? 'الصورة الشخصية' : 'Profile Picture',
      detail: `${pictureScore}/10 ${isAr ? 'نقطة' : 'pts'}`,
      completed: pictureScore > 0
    }
  ];

  const circleRadius = 52;
  const circleCircumference = 2 * Math.PI * circleRadius;
  const strokeDashoffset =
    circleCircumference - (completionPercentage / 100) * circleCircumference;

  const computedRoleMatches = currentRecs.roles.map((role) => {
    let bonus = 0;
    skills.forEach((sk) => {
      const lower = sk.name.toLowerCase();
      if (role.keywords.some((kw) => lower.includes(kw) || kw.includes(lower))) {
        bonus += sk.level === 'Advanced' ? 7 : sk.level === 'Intermediate' ? 5 : 3;
      } else {
        bonus += 1;
      }
    });
    bonus += Math.min(8, educations.length * 3);
    bonus += Math.min(10, credentials.length * 2 + verifiedProofsCount * 3);
    const score = Math.min(99, Math.max(45, role.base + bonus));
    return { title: role.title, score };
  });

  const handleGenerateSmartBio = () => {
    const latestEdu = educations[0];
    const majorText =
      (latestEdu && latestEdu.degree) ||
      effectiveField ||
      (isAr ? 'الدراسات التقنية' : 'Professional Studies');
    const uniText =
      latestEdu && latestEdu.institution
        ? isAr
          ? ` في ${latestEdu.institution} (دفعة ${latestEdu.year})`
          : ` at ${latestEdu.institution} (Class of ${latestEdu.year})`
        : '';
    const topSkills = skills.slice(0, 3).map((s) => s.name);
    const skillsPhrase =
      topSkills.length > 0
        ? topSkills.join(', ')
        : isAr
        ? 'حل المشكلات التقنية الحديثة'
        : 'modern domain problem-solving';
    const proofPhrase =
      verifiedProofsCount > 0
        ? isAr
          ? ` مدعوم بـ ${verifiedProofsCount} وثائق إنجاز معتمدة`
          : ` backed by ${verifiedProofsCount} verified credential${verifiedProofsCount > 1 ? 's' : ''}`
        : '';
    const goalAction =
      careerGoal === 'Find an Internship'
        ? isAr
          ? 'أسعى للحصول على فرصة تدريب عملي مؤثرة'
          : 'seeking an impactful internship opportunity'
        : careerGoal === 'Find a Job'
        ? isAr
          ? 'جاهز للمساهمة في فرق عمل احترافية'
          : 'ready to contribute to high-impact teams'
        : careerGoal === 'Change My Career'
        ? isAr
          ? 'أنتقل نحو مسار مهني عالي النمو'
          : 'transitioning into a high-growth role'
        : isAr
        ? 'أركز على إتقان المهارات العملية المطلوبة في سوق العمل'
        : 'focused on mastering production-grade skills';

    const templates = isAr
      ? [
          `متخصص في ${majorText}${uniText} أمتلك خبرة في ${skillsPhrase}${proofPhrase}، و${goalAction}.`,
          `طالب وباحث شغوف في مجال ${majorText}${uniText} أبني حلولاً عملية باستخدام ${skillsPhrase}${proofPhrase}، و${goalAction}.`,
          `مرشح طموح في ${majorText}${uniText} أجمع بين ${skillsPhrase}${proofPhrase} لحل التحديات الواقعية، و${goalAction}.`
        ]
      : [
          `${majorText} specialist${uniText} skilled in ${skillsPhrase}${proofPhrase}, ${goalAction}.`,
          `Results-driven ${majorText} learner${uniText} building practical solutions with ${skillsPhrase}${proofPhrase} and ${goalAction}.`,
          `Analytical ${majorText} candidate${uniText} combining ${skillsPhrase}${proofPhrase} to solve real-world challenges while ${goalAction}.`
        ];

    const nextIdx = bioVariant % templates.length;
    setBio(templates[nextIdx]);
    setBioVariant(bioVariant + 1);
    setSaveMessage(isAr ? 'تم توليد النبذة الذكية!' : 'AI Bio updated!');
    setTimeout(() => setSaveMessage(''), 2000);
  };

  const handleQuickAddSkill = (skillName) => {
    if (skills.some((s) => s.name.toLowerCase() === skillName.toLowerCase())) return;
    setSkills([
      ...skills,
      { id: Date.now() + Math.random(), name: skillName, level: 'Intermediate' }
    ]);
  };

  const handleQuickAddInterest = (interestName) => {
    if (interests.some((i) => i.toLowerCase() === interestName.toLowerCase())) return;
    setInterests([...interests, interestName]);
  };

  const handleAddSkill = (e) => {
    e.preventDefault();
    const trimmed = newSkillName.trim();
    if (!trimmed) return;

    const exists = skills.some(
      (s) => s.name.toLowerCase() === trimmed.toLowerCase()
    );
    if (exists) {
      setNewSkillName('');
      return;
    }

    setSkills([
      ...skills,
      { id: Date.now(), name: trimmed, level: newSkillLevel }
    ]);
    setNewSkillName('');
    setNewSkillLevel('Beginner');
  };

  const handleDeleteSkill = (id) => {
    setSkills(skills.filter((skill) => skill.id !== id));
  };

  const handleSkillLevelChange = (id, updatedLevel) => {
    setSkills(
      skills.map((skill) =>
        skill.id === id ? { ...skill, level: updatedLevel } : skill
      )
    );
  };

  const handleAddInterest = (e) => {
    e.preventDefault();
    const trimmed = newInterest.trim();
    if (!trimmed) return;

    if (!interests.some((i) => i.toLowerCase() === trimmed.toLowerCase())) {
      setInterests([...interests, trimmed]);
    }
    setNewInterest('');
  };

  const handleRemoveInterest = (interestToRemove) => {
    setInterests(interests.filter((item) => item !== interestToRemove));
  };

  const handleAddEducation = (e) => {
    e.preventDefault();
    if (!eduInstitution.trim()) return;
    const newEdu = {
      id: Date.now(),
      institution: eduInstitution.trim(),
      degree:
        eduDegree.trim() ||
        effectiveField ||
        (isAr ? 'درجة البكالوريوس' : 'Bachelor Degree'),
      year: eduYear,
      proofName: eduProofName
    };
    setEducations([...educations, newEdu]);
    setEduInstitution('');
    setEduDegree('');
    setEduYear('2026');
    setEduProofName('');
  };

  const handleDeleteEducation = (id) => {
    setEducations(educations.filter((item) => item.id !== id));
  };

  const handleAttachEducationProof = (id, file) => {
    if (!file) return;
    setEducations(
      educations.map((item) =>
        item.id === id ? { ...item, proofName: file.name } : item
      )
    );
  };

  const handleAddCredential = (e) => {
    e.preventDefault();
    if (!credTitle.trim()) return;
    const newItem = {
      id: Date.now(),
      type: credType,
      title: credTitle.trim(),
      issuer:
        credIssuer.trim() ||
        (isAr ? 'جهة معتمدة / تعلم ذاتي' : 'Self / Verified Platform'),
      year: credYear,
      proofName: credProofName
    };
    setCredentials([...credentials, newItem]);
    setCredTitle('');
    setCredIssuer('');
    setCredYear('2026');
    setCredProofName('');
  };

  const handleDeleteCredential = (id) => {
    setCredentials(credentials.filter((item) => item.id !== id));
  };

  const handleAttachCredentialProof = (id, file) => {
    if (!file) return;
    setCredentials(
      credentials.map((item) =>
        item.id === id ? { ...item, proofName: file.name } : item
      )
    );
  };

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      setProfilePicture(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSidebarClick = (sectionId) => {
    setActiveSection(sectionId);
    const element = document.getElementById(`section-${sectionId}`);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const buildUpdatedUser = () => {
    const latestStorage = JSON.parse(localStorage.getItem('pathfinder_user')) || {};
    return {
      ...latestStorage,
      fullName,
      bio,
      profilePicture,
      fieldOfStudy: effectiveField,
      goal: careerGoal,
      careerGoal,
      interests,
      skills,
      educations,
      credentials,
      education: educations[0]
        ? {
            university: educations[0].institution,
            graduationYear: educations[0].year
          }
        : { university: '', graduationYear: '2026' },
      experience: credentials[0]
        ? {
            role: credentials[0].title,
            organization: credentials[0].issuer
          }
        : { role: '', organization: '' },
      completionPercentage
    };
  };

  useEffect(() => {
    localStorage.setItem('pathfinder_user', JSON.stringify(buildUpdatedUser()));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    fullName,
    bio,
    profilePicture,
    effectiveField,
    careerGoal,
    interests,
    skills,
    educations,
    credentials,
    completionPercentage
  ]);

  const goToDashboardHome = () => {
    const updated = buildUpdatedUser();
    localStorage.setItem('pathfinder_user', JSON.stringify(updated));
    if (onNavigate) {
      onNavigate('dashboard');
    }
  };

  const handleLogoutClick = () => {
    if (onLogout) {
      onLogout();
    } else {
      Object.keys(localStorage).forEach((k) => {
        if (k.startsWith('pathfinder_')) localStorage.removeItem(k);
      });
      if (onNavigate) onNavigate('welcome');
    }
  };

  const handleSaveChanges = async (goToDashboard = false) => {
    const updated = buildUpdatedUser();
    localStorage.setItem('pathfinder_user', JSON.stringify(updated));

    try {
      const token = localStorage.getItem('pathfinder_token');
      if (token) {
        const res = await updateProfileApi(updated);
        localStorage.setItem('pathfinder_user', JSON.stringify(res.user));
        setSaveMessage(isAr ? 'تم الحفظ في MySQL بنجاح!' : 'Saved to MySQL!');
        if (onSaveProfile) onSaveProfile(res.user);
      } else {
        setSaveMessage(isAr ? 'تم الحفظ محلياً!' : 'Profile saved locally!');
        if (onSaveProfile) onSaveProfile(updated);
      }
    } catch (err) {
      setSaveMessage(err.message || (isAr ? 'فشل الحفظ' : 'Save failed'));
    }

    setTimeout(() => setSaveMessage(''), 2500);
    if (goToDashboard && onNavigate) onNavigate('dashboard');
  };

  const sidebarItems = [
    { id: 'profile', label: isAr ? 'الملف الشخصي' : 'Profile', icon: User },
    { id: 'skills', label: isAr ? 'المهارات' : 'Skills', icon: Code2 },
    { id: 'interests', label: isAr ? 'الاهتمامات' : 'Interests', icon: Heart },
    { id: 'education', label: isAr ? 'التعليم' : 'Education', icon: GraduationCap },
    { id: 'experience', label: isAr ? 'الخبرات والوثائق' : 'Credentials & Proof', icon: Award },
    { id: 'settings', label: isAr ? 'الحفظ والإعدادات' : 'Settings', icon: Settings }
  ];

  const activeFieldDisplay =
    effectiveField || fieldOfStudy || (isAr ? 'تخصصك الدراسي' : 'Your Specialization');

  return (
    <div className="profile-page-wrapper" dir={isAr ? 'rtl' : 'ltr'}>
      <div className="profile-main-container">
        <aside className="profile-sidebar">
          <div
            className="sidebar-brand"
            onClick={goToDashboardHome}
            title={isAr ? 'الانتقال إلى لوحة التحكم' : 'Go to Dashboard Home'}
          >
            <img src={logoImg} alt="PATHFINDER AI" className="sidebar-logo-img" />
            <div>
              <span className="sidebar-brand-text">PATHFINDER AI</span>
              <span className="sidebar-brand-sub">
                {isAr ? 'مساحة الملف الشخصي الذكية' : 'Smart Profile Workspace'}
              </span>
            </div>
          </div>

          <nav className="sidebar-nav">
            {sidebarItems.map((item) => {
              const IconComponent = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`sidebar-nav-item ${
                    activeSection === item.id ? 'active' : ''
                  }`}
                  onClick={() => handleSidebarClick(item.id)}
                >
                  <IconComponent size={17} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="sidebar-footer">
            <button
              type="button"
              className="sidebar-dashboard-btn"
              onClick={() => handleSaveChanges(true)}
            >
              <LayoutDashboard size={16} />
              <span>{isAr ? 'الرئيسية (لوحة التحكم)' : 'Home (Dashboard)'}</span>
            </button>

            <button
              type="button"
              className="sidebar-back-link"
              onClick={handleLogoutClick}
              style={{ color: '#ef4444' }}
            >
              <LogOut size={15} />
              <span>{isAr ? 'تسجيل الخروج' : 'Log Out'}</span>
            </button>
          </div>
        </aside>

        <main className="profile-content-card">
          <div className="profile-step-nav-bar">
            <button
              type="button"
              className="profile-step-pill"
              onClick={goToDashboardHome}
            >
              <Home size={14} />
              <span>{isAr ? 'الرئيسية (لوحة التحكم)' : 'Home (Dashboard)'}</span>
            </button>

            <span className="profile-step-pill active">
              <User size={14} />
              <span>{isAr ? 'ملفي الشخصي' : 'My Profile'}</span>
            </span>

            <button
              type="button"
              className="profile-step-pill"
              onClick={toggleLang}
              style={{ marginInlineStart: 'auto' }}
            >
              <Globe size={14} />
              <span>{isAr ? 'EN' : 'AR'}</span>
            </button>
          </div>

          <div className="profile-card-header">
            <div>
              <h1 className="profile-title">
                {isAr ? 'الملف الشخصي' : 'Personal Profile'}
              </h1>
              <p className="profile-subtitle">
                {isAr
                  ? 'اختر تخصصك الدراسي وأضف مهاراتك وشهاداتك ليقوم PATHFINDER AI بمعايرة نقاط جاهزيتك مباشرة.'
                  : 'Choose your field of study and add your skills, degrees, and credentials so PATHFINDER AI calibrates your score live.'}
              </p>
            </div>
            {saveMessage && (
              <span className="save-toast-badge">{saveMessage}</span>
            )}
          </div>

          <section id="section-profile" className="profile-section-block">
            <div className="avatar-field-row">
              <div className="avatar-upload-box">
                {profilePicture ? (
                  <img
                    src={profilePicture}
                    alt="Profile"
                    className="avatar-preview-img"
                  />
                ) : (
                  <div className="avatar-placeholder">
                    <User size={32} color="#64748b" />
                  </div>
                )}
                <label className="avatar-camera-btn" title={isAr ? 'رفع صورة' : 'Upload Photo'}>
                  <Camera size={14} />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    hidden
                  />
                </label>
              </div>

              <div className="field-study-wrapper">
                <div className="bio-label-row">
                  <label className="input-label" style={{ marginBottom: 0 }}>
                    {isAr ? 'التخصص الدراسي الرئيسي' : 'Primary Field of Study'}
                  </label>
                  {fieldOfStudy && (
                    <button
                      type="button"
                      className="ai-bio-btn"
                      onClick={handleApplyDomainPreset}
                      title={isAr ? 'تعبئة تلقائية لمهارات واهتمامات التخصص' : 'Auto-fill starter skills & interests for this major'}
                    >
                      <RefreshCw size={12} />
                      <span>
                        {isAr
                          ? `تحميل حزمة ${activeFieldDisplay === 'Management Information Systems' ? 'MIS' : activeFieldDisplay}`
                          : `Load ${activeFieldDisplay === 'Management Information Systems' ? 'MIS' : activeFieldDisplay} Starter Kit`}
                      </span>
                    </button>
                  )}
                </div>

                <select
                  className="profile-select"
                  value={fieldOfStudy}
                  onChange={(e) => handleFieldChange(e.target.value)}
                >
                  <option value="">
                    {isAr ? '-- اختر تخصصك الدراسي --' : '-- Select your field of study --'}
                  </option>
                  {FIELD_OPTIONS.map((field) => (
                    <option key={field.value} value={field.value}>
                      {isAr ? field.ar : field.value}
                    </option>
                  ))}
                </select>

                {fieldOfStudy === 'Other' && (
                  <input
                    type="text"
                    className="profile-input mt-8"
                    placeholder={
                      isAr
                        ? 'اكتب اسم تخصصك (مثال: تسويق، تمريض، لغة إنجليزية)...'
                        : 'Type your major / field of study (e.g., English Language, Marketing, Nursing)...'
                    }
                    value={customField}
                    onChange={(e) => setCustomField(e.target.value)}
                  />
                )}
              </div>
            </div>

            <div className="two-col-inputs">
              <div>
                <label className="input-label">
                  {isAr ? 'الاسم الكامل' : 'Full Name'}
                </label>
                <input
                  type="text"
                  className="profile-input"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder={isAr ? 'أدخل اسمك الكامل' : 'Enter your full name'}
                />
              </div>

              <div>
                <label className="input-label">
                  {isAr ? 'الهدف المهني' : 'Career Goal'}
                </label>
                <select
                  className="profile-select"
                  value={careerGoal}
                  onChange={(e) => setCareerGoal(e.target.value)}
                >
                  <option value="">
                    {isAr ? '-- اختر هدفك الرئيسي --' : '-- Select your main goal --'}
                  </option>
                  {GOAL_OPTIONS.map((g) => (
                    <option key={g.value} value={g.value}>
                      {isAr ? g.ar : g.value}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-12">
              <div className="bio-label-row">
                <label className="input-label" style={{ marginBottom: 0 }}>
                  {isAr ? 'نبذة مختصرة' : 'Short Bio'}
                </label>
                <button
                  type="button"
                  className="ai-bio-btn"
                  onClick={handleGenerateSmartBio}
                >
                  <Wand2 size={13} />
                  <span>{isAr ? 'توليد نبذة ذكية (AI)' : 'AI Smart Bio'}</span>
                </button>
              </div>
              <input
                type="text"
                className="profile-input"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder={
                  isAr
                    ? 'اكتب نبذة موجزة عن خلفيتك العلمية وطموحك المهني...'
                    : 'Briefly describe your background or ambition...'
                }
              />
            </div>
          </section>

          <section id="section-interests" className="profile-section-block">
            <label className="input-label">
              {isAr ? `الاهتمامات (${activeFieldDisplay})` : `Interests (${activeFieldDisplay})`}
            </label>
            <div className="tags-container">
              {interests.map((interest) => (
                <span key={interest} className="interest-tag">
                  <span>{interest}</span>
                  <button
                    type="button"
                    className="tag-remove-btn"
                    onClick={() => handleRemoveInterest(interest)}
                    aria-label={`Remove ${interest}`}
                  >
                    <X size={14} />
                  </button>
                </span>
              ))}
            </div>

            {suggestedInterests.length > 0 && (
              <div className="ai-suggest-row">
                <span className="ai-suggest-label">
                  <Sparkles size={12} />{' '}
                  {isAr
                    ? `اقتراحات الذكاء الاصطناعي لتخصص ${activeFieldDisplay}:`
                    : `AI Suggested for ${activeFieldDisplay}:`}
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

            <form onSubmit={handleAddInterest} className="inline-add-form">
              <input
                type="text"
                className="profile-input"
                placeholder={isAr ? 'أضف اهتماماً جديداً...' : 'Add an interest...'}
                value={newInterest}
                onChange={(e) => setNewInterest(e.target.value)}
              />
              <button type="submit" className="secondary-add-btn">
                <Plus size={16} />
                <span>{isAr ? 'إضافة' : 'Add'}</span>
              </button>
            </form>
          </section>

          <section id="section-skills" className="profile-section-block">
            <div className="skills-header-row">
              <label className="input-label" style={{ marginBottom: 0 }}>
                {isAr
                  ? 'مهاراتي (تؤثر مباشرة على نقاط الجاهزية ومطابقة الوظائف)'
                  : 'My Skills (affects live score & role match)'}
              </label>
              <span className="skills-count-pill">
                {isAr
                  ? `${skills.length} مهارات • +${Math.round(skillsScore)} نقطة`
                  : `${skills.length} Skills • +${Math.round(skillsScore)} pts`}
              </span>
            </div>

            <div className="skills-list">
              {skills.map((skill) => {
                const levelKey = skill.level.toLowerCase();
                return (
                  <div key={skill.id} className="skill-row-item">
                    <div className="skill-info-col">
                      <span className="skill-name-cell">{skill.name}</span>
                      <div className="skill-mini-track">
                        <div className={`skill-mini-fill level-${levelKey}`}></div>
                      </div>
                    </div>

                    <div className="skill-controls-cell">
                      <div className="skill-level-pills">
                        {SKILL_LEVELS.map((lvl) => (
                          <button
                            key={lvl.value}
                            type="button"
                            className={`skill-pill-btn ${
                              skill.level === lvl.value ? `active level-${lvl.value.toLowerCase()}` : ''
                            }`}
                            onClick={() => handleSkillLevelChange(skill.id, lvl.value)}
                          >
                            {isAr ? lvl.ar : lvl.value}
                          </button>
                        ))}
                      </div>
                      <button
                        type="button"
                        className="delete-skill-btn"
                        onClick={() => handleDeleteSkill(skill.id)}
                        title={isAr ? 'حذف المهارة' : 'Delete Skill'}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {suggestedSkills.length > 0 && (
              <div className="ai-suggest-row mt-10">
                <span className="ai-suggest-label">
                  <Sparkles size={12} />{' '}
                  {isAr
                    ? `مهارات موصى بها لتخصص ${activeFieldDisplay}:`
                    : `Recommended for ${activeFieldDisplay}:`}
                </span>
                {suggestedSkills.map((recSkill) => (
                  <button
                    key={recSkill}
                    type="button"
                    className="ai-suggest-chip"
                    onClick={() => handleQuickAddSkill(recSkill)}
                  >
                    + {recSkill}
                  </button>
                ))}
              </div>
            )}

            <form onSubmit={handleAddSkill} className="inline-add-form mt-12">
              <input
                type="text"
                className="profile-input"
                placeholder={isAr ? 'أضف مهارة...' : 'Add a skill...'}
                value={newSkillName}
                onChange={(e) => setNewSkillName(e.target.value)}
              />
              <select
                className="profile-select compact-select"
                value={newSkillLevel}
                onChange={(e) => setNewSkillLevel(e.target.value)}
              >
                {SKILL_LEVELS.map((lvl) => (
                  <option key={lvl.value} value={lvl.value}>
                    {isAr ? lvl.ar : lvl.value}
                  </option>
                ))}
              </select>
              <button type="submit" className="secondary-add-btn">
                <Plus size={16} />
                <span>{isAr ? 'إضافة' : 'Add'}</span>
              </button>
            </form>
          </section>

          <section id="section-education" className="profile-section-block">
            <div className="skills-header-row">
              <label className="input-label" style={{ marginBottom: 0 }}>
                {isAr ? 'الشهادات الجامعية والتخصصات' : 'Academic Degrees & Specializations'}
              </label>
              <span className="skills-count-pill">
                {isAr
                  ? `${educations.length} شهادة`
                  : `${educations.length} ${educations.length === 1 ? 'Degree' : 'Degrees'}`}
              </span>
            </div>

            {educations.length > 0 && (
              <div className="smart-records-list">
                {educations.map((edu) => (
                  <div key={edu.id} className="smart-record-card">
                    <div className="record-icon-badge edu">
                      <GraduationCap size={17} />
                    </div>
                    <div className="record-body">
                      <div className="record-top-line">
                        <strong>{edu.degree}</strong>
                        <span className="record-year-pill">
                          {isAr ? `دفعة ${edu.year}` : `Class of ${edu.year}`}
                        </span>
                      </div>
                      <span className="record-sub-line">{edu.institution}</span>
                      <div className="record-proof-row">
                        {edu.proofName ? (
                          <span className="verified-proof-pill">
                            <FileCheck2 size={13} />
                            <span>
                              {isAr ? `موثّق: ${edu.proofName}` : `Verified: ${edu.proofName}`}
                            </span>
                          </span>
                        ) : (
                          <label className="attach-proof-btn">
                            <Upload size={12} />
                            <span>
                              {isAr ? 'إرفاق كشف علامات / إثبات' : 'Attach Transcript / Proof'}
                            </span>
                            <input
                              type="file"
                              accept="image/*,.pdf"
                              onChange={(e) =>
                                handleAttachEducationProof(edu.id, e.target.files?.[0])
                              }
                              hidden
                            />
                          </label>
                        )}
                      </div>
                    </div>
                    <button
                      type="button"
                      className="delete-skill-btn"
                      onClick={() => handleDeleteEducation(edu.id)}
                      title={isAr ? 'حذف الشهادة' : 'Remove Degree'}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <form onSubmit={handleAddEducation} className="smart-builder-box">
              <div className="builder-grid-3">
                <input
                  type="text"
                  className="profile-input"
                  placeholder={isAr ? 'اسم الجامعة / المؤسسة التعليمية' : 'University / Institution Name'}
                  value={eduInstitution}
                  onChange={(e) => setEduInstitution(e.target.value)}
                />
                <input
                  type="text"
                  className="profile-input"
                  placeholder={isAr ? 'التخصص / الدرجة (مثال: بكالوريوس علوم حاسوب)' : 'Major / Degree (e.g., B.Sc. Computer Science)'}
                  value={eduDegree}
                  onChange={(e) => setEduDegree(e.target.value)}
                />
                <select
                  className="profile-select"
                  value={eduYear}
                  onChange={(e) => setEduYear(e.target.value)}
                >
                  {GRADUATION_YEARS.map((yr) => (
                    <option key={yr} value={yr}>
                      {isAr ? `سنة التخرج: ${yr}` : `Grad Year: ${yr}`}
                    </option>
                  ))}
                </select>
              </div>

              <div className="builder-bottom-bar">
                <label className="file-upload-pill">
                  <Upload size={14} />
                  <span>
                    {eduProofName
                      ? (isAr ? `مرفق: ${eduProofName}` : `Attached: ${eduProofName}`)
                      : (isAr ? 'رفع وثيقة التخرج / الإثبات (PDF أو صورة)' : 'Upload Degree / Proof (PDF or Image)')}
                  </span>
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    onChange={(e) => setEduProofName(e.target.files?.[0]?.name || '')}
                    hidden
                  />
                </label>

                <button type="submit" className="secondary-add-btn builder-submit">
                  <Plus size={16} />
                  <span>{isAr ? 'إضافة شهادة' : 'Add Degree'}</span>
                </button>
              </div>
            </form>
          </section>

          <section id="section-experience" className="profile-section-block">
            <div className="skills-header-row">
              <label className="input-label" style={{ marginBottom: 0 }}>
                {isAr
                  ? 'الخبرات، الدورات، الشهادات والمشاريع'
                  : 'Experience, Courses, Certificates & Projects'}
              </label>
              <span className="skills-count-pill">
                {isAr
                  ? `${verifiedProofsCount} وثائق موثقة`
                  : `${verifiedProofsCount} Verified Proof${verifiedProofsCount === 1 ? '' : 's'}`}
              </span>
            </div>

            {credentials.length > 0 && (
              <div className="smart-records-list">
                {credentials.map((cred) => {
                  const TypeMeta =
                    CREDENTIAL_TYPES.find((t) => t.id === cred.type) ||
                    CREDENTIAL_TYPES[0];
                  const TypeIcon = TypeMeta.icon;
                  return (
                    <div key={cred.id} className="smart-record-card">
                      <div className={`record-icon-badge type-${cred.type.toLowerCase()}`}>
                        <TypeIcon size={17} />
                      </div>
                      <div className="record-body">
                        <div className="record-top-line">
                          <strong>{cred.title}</strong>
                          <span className="record-type-tag">
                            {isAr ? TypeMeta.labelAr : cred.type}
                          </span>
                          <span className="record-year-pill">{cred.year}</span>
                        </div>
                        <span className="record-sub-line">{cred.issuer}</span>
                        <div className="record-proof-row">
                          {cred.proofName ? (
                            <span className="verified-proof-pill">
                              <FileCheck2 size={13} />
                              <span>
                                {isAr ? `إثبات موثق: ${cred.proofName}` : `Verified Proof: ${cred.proofName}`}
                              </span>
                            </span>
                          ) : (
                            <label className="attach-proof-btn">
                              <Upload size={12} />
                              <span>
                                {isAr ? 'رفع شهادة / إثبات' : 'Upload Certificate / Proof'}
                              </span>
                              <input
                                type="file"
                                accept="image/*,.pdf"
                                onChange={(e) =>
                                  handleAttachCredentialProof(cred.id, e.target.files?.[0])
                                }
                                hidden
                              />
                            </label>
                          )}
                        </div>
                      </div>
                      <button
                        type="button"
                        className="delete-skill-btn"
                        onClick={() => handleDeleteCredential(cred.id)}
                        title={isAr ? 'حذف العنصر' : 'Remove Item'}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            <form onSubmit={handleAddCredential} className="smart-builder-box">
              <div className="builder-grid-4">
                <select
                  className="profile-select"
                  value={credType}
                  onChange={(e) => setCredType(e.target.value)}
                >
                  {CREDENTIAL_TYPES.map((t) => (
                    <option key={t.id} value={t.id}>
                      {isAr ? t.labelAr : t.labelEn}
                    </option>
                  ))}
                </select>

                <input
                  type="text"
                  className="profile-input"
                  placeholder={isAr ? 'العنوان (مثال: تدريب عملي، دورة، مشروع)' : 'Title (e.g., Internship, Workshop, Research Project)'}
                  value={credTitle}
                  onChange={(e) => setCredTitle(e.target.value)}
                />

                <input
                  type="text"
                  className="profile-input"
                  placeholder={isAr ? 'الشركة / المنصة (مثال: Coursera، الجامعة)' : 'Company / Platform (e.g., Coursera, University)'}
                  value={credIssuer}
                  onChange={(e) => setCredIssuer(e.target.value)}
                />

                <select
                  className="profile-select"
                  value={credYear}
                  onChange={(e) => setCredYear(e.target.value)}
                >
                  {GRADUATION_YEARS.map((yr) => (
                    <option key={yr} value={yr}>
                      {isAr ? `السنة: ${yr}` : `Year: ${yr}`}
                    </option>
                  ))}
                </select>
              </div>

              <div className="builder-bottom-bar">
                <label className="file-upload-pill">
                  <Upload size={14} />
                  <span>
                    {credProofName
                      ? (isAr ? `مرفق: ${credProofName}` : `Attached: ${credProofName}`)
                      : (isAr ? 'إرفاق شهادة / إثبات (PDF أو صورة)' : 'Attach Certificate / Proof (PDF or Image)')}
                  </span>
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    onChange={(e) => setCredProofName(e.target.files?.[0]?.name || '')}
                    hidden
                  />
                </label>

                <button type="submit" className="secondary-add-btn builder-submit">
                  <Plus size={16} />
                  <span>{isAr ? 'إضافة وثيقة' : 'Add Credential'}</span>
                </button>
              </div>
            </form>
          </section>

          <div id="section-settings" className="profile-actions-footer">
            <button
              type="button"
              className="btn-save-outline"
              onClick={() => handleSaveChanges(false)}
            >
              <Save size={16} />
              <span>{isAr ? 'حفظ الملف الشخصي' : 'Save Profile'}</span>
            </button>

            <button
              type="button"
              className="btn-continue-primary"
              onClick={() => handleSaveChanges(true)}
            >
              <span>{isAr ? 'حفظ والانتقال للوحة التحكم' : 'Save & Go to Dashboard'}</span>
              <ArrowRight size={17} />
            </button>
          </div>
        </main>

        <aside className="profile-completion-card">
          <h2 className="completion-title">
            {isAr ? 'قوة الملف الشخصي المباشرة' : 'Live Profile Strength'}
          </h2>

          <div className="completion-ring-wrapper">
            <svg className="completion-svg" width="130" height="130">
              <circle
                className="completion-ring-bg"
                cx="65"
                cy="65"
                r={circleRadius}
              />
              <circle
                className="completion-ring-progress"
                cx="65"
                cy="65"
                r={circleRadius}
                strokeDasharray={circleCircumference}
                strokeDashoffset={strokeDashoffset}
              />
            </svg>
            <div className="completion-percentage-text">
              {completionPercentage}%
            </div>
          </div>

          <ul className="completion-checklist">
            {checklistItems.map((item) => (
              <li
                key={item.id}
                className={`checklist-row ${
                  item.completed ? 'is-done' : 'is-pending'
                }`}
              >
                <div className="checklist-left">
                  {item.completed ? (
                    <CheckCircle2 size={16} className="check-icon-green" />
                  ) : (
                    <Circle size={16} className="check-icon-gray" />
                  )}
                  <span>{item.label}</span>
                </div>
                <span className="checklist-pts">{item.detail}</span>
              </li>
            ))}
          </ul>

          <div className="ai-role-radar-box">
            <div className="radar-box-header">
              <Cpu size={14} />
              <span>
                {isAr ? 'مطابقة الوظائف الذكية المباشرة' : 'LIVE AI ROLE MATCH'}
              </span>
            </div>

            <div className="radar-roles-list">
              {computedRoleMatches.length === 0 ? (
                <p style={{ fontSize: '0.78rem', color: '#64748b', margin: 0 }}>
                  {isAr
                    ? 'اختر تخصصك الدراسي لعرض نسبة التوافق الوظيفي المباشرة.'
                    : 'Select your field of study to see live AI role matching.'}
                </p>
              ) : (
                computedRoleMatches.map((role) => (
                  <div key={role.title} className="radar-role-item">
                    <div className="radar-role-top">
                      <span>{role.title}</span>
                      <strong>{role.score}%</strong>
                    </div>
                    <div className="radar-role-bar">
                      <div
                        className="radar-role-fill"
                        style={{ width: `${role.score}%` }}
                      ></div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="completion-tip-box">
            <Target size={14} style={{ verticalAlign: 'middle', marginInlineEnd: 5 }} />
            {completionPercentage >= 95
              ? (isAr
                  ? 'ممتاز! مهاراتك ووثائقك المعتمدة جاهزة للمطابقة الذكية.'
                  : 'Outstanding! Your verified skills & credentials are ready for AI matching.')
              : (isAr
                  ? 'اختر تخصصك وأضف مهاراتك أو ارفع شهادات إثبات لترتفع نسبة جاهزيتك.'
                  : 'Select your major, add skills, or upload proof certificates to watch your score climb.')}
          </div>
        </aside>
      </div>
    </div>
  );
}

export default Profile;