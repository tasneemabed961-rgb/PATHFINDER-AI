{/* Import React hooks, icons, assets, styles, domain recommendations, and API service.*/}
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
  ArrowLeft,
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
  RefreshCw
} from 'lucide-react';
import logoImg from './assets/logo.jpg';
import './Profile.css';
import { resolveUserDomain } from './utils/domainEngine';
import { updateProfileApi } from './utils/api';

const FIELD_OPTIONS = [
  'Information Technology',
  'Computer Science',
  'Software Engineering',
  'Cybersecurity',
  'Data Science & AI',
  'Computer Engineering',
  'Management Information Systems',
  'Other'
];

const GOAL_OPTIONS = [
  'Find an Internship',
  'Find a Job',
  'Improve My Skills',
  'Change My Career',
  'Explore Career Paths'
];

const SKILL_LEVELS = ['Beginner', 'Intermediate', 'Advanced'];

const CREDENTIAL_TYPES = [
  { id: 'Experience', label: 'Experience / Internship', icon: Briefcase },
  { id: 'Course', label: 'Course / Workshop', icon: BookOpen },
  { id: 'Certificate', label: 'Certificate / License', icon: Award },
  { id: 'Project', label: 'Domain Project', icon: FolderGit2 }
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

{/* Define recommended skills, interests, and career roles for each academic field.*/}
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

{/* Resolve the user's academic field and return suitable recommendations.*/}
function getRecommendationsForField(fieldOption, rawCustomText) {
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
  if (!rawField) return 'Information Technology';
  const lower = rawField.toLowerCase();
  if (lower.includes('mis') || lower.includes('management information')) {
    return 'Management Information Systems';
  }
  const exact = FIELD_OPTIONS.find((f) => f.toLowerCase() === lower);
  return exact || 'Other';
}

function Profile({ onNavigate, onSaveProfile, onBackToWelcome, onBackToAuth }) {
  {/* Load saved profile data and initialize the component's state. */}
  const savedUser = JSON.parse(localStorage.getItem('pathfinder_user')) || {};

  const initialFieldOption = resolveFieldOption(savedUser.fieldOfStudy);
  const initialCustomText =
    initialFieldOption === 'Other' ? savedUser.fieldOfStudy || '' : '';
  const initialRecs = getRecommendationsForField(
    initialFieldOption,
    initialCustomText
  );

  const initialSkills =
    Array.isArray(savedUser.skills) && savedUser.skills.length > 0
      ? savedUser.skills.map((s, idx) =>
          typeof s === 'string'
            ? { id: idx + 1, name: s, level: 'Intermediate' }
            : s
        )
      : initialRecs.skills.slice(0, 3).map((name, idx) => ({
          id: idx + 1,
          name,
          level: idx === 0 ? 'Intermediate' : 'Beginner'
        }));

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
  const [bio, setBio] = useState(
    savedUser.bio || 'Passionate learner building real-world career skills.'
  );
  const [bioVariant, setBioVariant] = useState(0);
  const [profilePicture, setProfilePicture] = useState(
    savedUser.profilePicture || ''
  );
  const [fieldOfStudy, setFieldOfStudy] = useState(initialFieldOption);
  const [customField, setCustomField] = useState(initialCustomText);

  const [careerGoal, setCareerGoal] = useState(
    savedUser.goal || savedUser.careerGoal || 'Improve My Skills'
  );

  const [interests, setInterests] = useState(
    Array.isArray(savedUser.interests) && savedUser.interests.length > 0
      ? savedUser.interests
      : initialRecs.interests.slice(0, 2)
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

  {/* Update recommended skills and interests whenever the selected field changes.*/}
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
    const nextRecs = getRecommendationsForField(newField, customField);

    const allDefaultInterests = Object.values(FIELD_RECOMMENDATIONS).flatMap(
      (r) => r.interests
    );
    const hasOnlyPresetInterests = interests.every((item) =>
      allDefaultInterests.some((d) => d.toLowerCase() === item.toLowerCase())
    );
    if (hasOnlyPresetInterests) {
      setInterests(nextRecs.interests.slice(0, 2));
    }

    const allDefaultSkills = Object.values(FIELD_RECOMMENDATIONS).flatMap(
      (r) => r.skills
    );
    const hasOnlyPresetSkills = skills.every((sk) =>
      allDefaultSkills.some((d) => d.toLowerCase() === sk.name.toLowerCase())
    );
    if (hasOnlyPresetSkills) {
      setSkills(
        nextRecs.skills.slice(0, 3).map((name, idx) => ({
          id: Date.now() + idx,
          name,
          level: idx === 0 ? 'Intermediate' : 'Beginner'
        }))
      );
    }

    const displayField =
      newField === 'Other' ? customField.trim() || 'Custom Specialization' : newField;
    setSaveMessage(`Synced suggestions for ${displayField}`);
    setTimeout(() => setSaveMessage(''), 2200);
  };

  const handleApplyDomainPreset = () => {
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
    setSaveMessage(`Loaded ${displayLabel} starter kit!`);
    setTimeout(() => setSaveMessage(''), 2200);
  };

  {/* Calculate profile completion based on personal information, skills, education, and credentials.*/}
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
      label: 'Basic Info & Goal',
      detail: `${Math.round(basicScore + fieldGoalScore)}/24 pts`,
      completed: basicScore + fieldGoalScore >= 24
    },
    {
      id: 'skills',
      label: `Skills (${skills.length}${advancedSkillsCount ? ` • ${advancedSkillsCount} Adv` : ''})`,
      detail: `${Math.round(skillsScore)}/24 pts`,
      completed: skillsScore >= 20
    },
    {
      id: 'education',
      label: `Education (${educations.length} ${educations.length === 1 ? 'Degree' : 'Degrees'})`,
      detail: `${Math.round(educationScore)}/16 pts`,
      completed: educations.length > 0
    },
    {
      id: 'credentials',
      label: `Credentials (${credentials.length} • ${verifiedProofsCount} Proof)`,
      detail: `${Math.round(credentialsScore)}/16 pts`,
      completed: credentials.length > 0
    },
    {
      id: 'interests',
      label: `Interests (${interests.length})`,
      detail: `${Math.round(interestsScore)}/10 pts`,
      completed: interests.length >= 2
    },
    {
      id: 'picture',
      label: 'Profile Picture',
      detail: `${pictureScore}/10 pts`,
      completed: pictureScore > 0
    }
  ];

  const circleRadius = 52;
  const circleCircumference = 2 * Math.PI * circleRadius;
  const strokeDashoffset =
    circleCircumference - (completionPercentage / 100) * circleCircumference;

  {/* Calculate career role match scores using the user's skills, education, and credentials.*/}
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

  {/* Generate a professional bio using the user's education, skills, credentials, and career goal.*/}
  const handleGenerateSmartBio = () => {
    const latestEdu = educations[0];
    const majorText =
      (latestEdu && latestEdu.degree) || effectiveField || 'Professional Studies';
    const uniText =
      latestEdu && latestEdu.institution
        ? ` at ${latestEdu.institution} (Class of ${latestEdu.year})`
        : '';
    const topSkills = skills.slice(0, 3).map((s) => s.name);
    const skillsPhrase =
      topSkills.length > 0
        ? topSkills.join(', ')
        : 'modern domain problem-solving';
    const proofPhrase =
      verifiedProofsCount > 0
        ? ` backed by ${verifiedProofsCount} verified credential${verifiedProofsCount > 1 ? 's' : ''}`
        : '';
    const goalAction =
      careerGoal === 'Find an Internship'
        ? 'seeking an impactful internship opportunity'
        : careerGoal === 'Find a Job'
        ? 'ready to contribute to high-impact teams'
        : careerGoal === 'Change My Career'
        ? 'transitioning into a high-growth role'
        : 'focused on mastering production-grade skills';

    const templates = [
      `${majorText} specialist${uniText} skilled in ${skillsPhrase}${proofPhrase}, ${goalAction}.`,
      `Results-driven ${majorText} learner${uniText} building practical solutions with ${skillsPhrase}${proofPhrase} and ${goalAction}.`,
      `Analytical ${majorText} candidate${uniText} combining ${skillsPhrase}${proofPhrase} to solve real-world challenges while ${goalAction}.`
    ];

    const nextIdx = bioVariant % templates.length;
    setBio(templates[nextIdx]);
    setBioVariant(bioVariant + 1);
    setSaveMessage('AI Bio updated!');
    setTimeout(() => setSaveMessage(''), 2000);
  };

  {/* Provide functions to add, update, and remove profile skills, interests, education, and credentials.*/}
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
      degree: eduDegree.trim() || effectiveField || 'Bachelor Degree',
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
      issuer: credIssuer.trim() || 'Self / Verified Platform',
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

  {/* Handle profile image uploads and navigation between profile sections and application pages.*/}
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

  {/* Build the updated user object and save profile changes to localStorage.*/}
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

  const goToWelcome = () => {
    const updated = buildUpdatedUser();
    localStorage.setItem('pathfinder_user', JSON.stringify(updated));
    if (onBackToWelcome) {
      onBackToWelcome();
    } else if (onNavigate) {
      onNavigate('welcome');
    }
  };

  const goToAuth = () => {
    const updated = buildUpdatedUser();
    localStorage.setItem('pathfinder_user', JSON.stringify(updated));
    if (onBackToAuth) {
      onBackToAuth();
    } else if (onNavigate) {
      onNavigate('auth');
    }
  };

  // ★ Save profile changes locally and sync with MySQL database via API
  const handleSaveChanges = async (goToDashboard = false) => {
    const updated = buildUpdatedUser();
    localStorage.setItem('pathfinder_user', JSON.stringify(updated));

    try {
      const token = localStorage.getItem('pathfinder_token');
      if (token) {
        const res = await updateProfileApi(updated);
        localStorage.setItem('pathfinder_user', JSON.stringify(res.user));
        setSaveMessage('Saved to MySQL!');
        if (onSaveProfile) onSaveProfile(res.user);
      } else {
        setSaveMessage('Profile saved locally!');
        if (onSaveProfile) onSaveProfile(updated);
      }
    } catch (err) {
      setSaveMessage(err.message || 'Save failed');
    }

    setTimeout(() => setSaveMessage(''), 2500);
    if (goToDashboard && onNavigate) onNavigate('dashboard');
  };

  {/* Build the profile page layout with sidebar navigation and main content sections.*/}
  const sidebarItems = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'skills', label: 'Skills', icon: Code2 },
    { id: 'interests', label: 'Interests', icon: Heart },
    { id: 'education', label: 'Education', icon: GraduationCap },
    { id: 'experience', label: 'Credentials & Proof', icon: Award },
    { id: 'settings', label: 'Settings', icon: Settings }
  ];

  const activeFieldDisplay = effectiveField || fieldOfStudy;

  return (
    <div className="profile-page-wrapper">
      <div className="profile-main-container">
        <aside className="profile-sidebar">
          <div className="sidebar-brand" onClick={goToWelcome}>
            <img src={logoImg} alt="PATHFINDER AI" className="sidebar-logo-img" />
            <div>
              <span className="sidebar-brand-text">PATHFINDER AI</span>
              <span className="sidebar-brand-sub">Step 3 of 3 • Smart Profile</span>
            </div>
          </div>

          {/* Render the profile form, including personal information, interests, skills, education, and credentials.*/}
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
              className="sidebar-back-link"
              onClick={goToAuth}
            >
              <ArrowLeft size={15} />
              <span>Account & Goal</span>
            </button>

            <button
              type="button"
              className="sidebar-back-link"
              onClick={goToWelcome}
            >
              <Home size={15} />
              <span>Back to Home</span>
            </button>

            <button
              type="button"
              className="sidebar-dashboard-btn"
              onClick={() => handleSaveChanges(true)}
            >
              <LayoutDashboard size={16} />
              <span>Go to Dashboard</span>
            </button>
          </div>
        </aside>

        <main className="profile-content-card">
          <div className="profile-step-nav-bar">
            <button
              type="button"
              className="profile-step-pill"
              onClick={goToWelcome}
            >
              <Home size={14} />
              <span>Home</span>
            </button>

            <button
              type="button"
              className="profile-step-pill"
              onClick={goToAuth}
            >
              <ArrowLeft size={14} />
              <Sparkles size={14} />
              <span>Account & Goal</span>
            </button>

            <span className="profile-step-pill active">
              <User size={14} />
              <span>3. Profile</span>
            </span>
          </div>

          <div className="profile-card-header">
            <div>
              <h1 className="profile-title">Personal Profile</h1>
              <p className="profile-subtitle">
                Add your skills, degrees, courses, and proofs so PATHFINDER AI calibrates your score live.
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
                <label className="avatar-camera-btn" title="Upload Photo">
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
                    Primary Field of Study
                  </label>
                  <button
                    type="button"
                    className="ai-bio-btn"
                    onClick={handleApplyDomainPreset}
                    title="Auto-fill starter skills & interests for this major"
                  >
                    <RefreshCw size={12} />
                    <span>
                      Load {activeFieldDisplay === 'Management Information Systems' ? 'MIS' : activeFieldDisplay} Starter Kit
                    </span>
                  </button>
                </div>

                <select
                  className="profile-select"
                  value={fieldOfStudy}
                  onChange={(e) => handleFieldChange(e.target.value)}
                >
                  {FIELD_OPTIONS.map((field) => (
                    <option key={field} value={field}>
                      {field}
                    </option>
                  ))}
                </select>

                {fieldOfStudy === 'Other' && (
                  <input
                    type="text"
                    className="profile-input mt-8"
                    placeholder="Type your major / field of study (e.g., English Language, Marketing, Nursing)..."
                    value={customField}
                    onChange={(e) => setCustomField(e.target.value)}
                  />
                )}
              </div>
            </div>

            <div className="two-col-inputs">
              <div>
                <label className="input-label">Full Name</label>
                <input
                  type="text"
                  className="profile-input"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter your full name"
                />
              </div>

              <div>
                <label className="input-label">Career Goal</label>
                <select
                  className="profile-select"
                  value={careerGoal}
                  onChange={(e) => setCareerGoal(e.target.value)}
                >
                  <option value="">-- Select your main goal --</option>
                  {GOAL_OPTIONS.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-12">
              <div className="bio-label-row">
                <label className="input-label" style={{ marginBottom: 0 }}>
                  Short Bio
                </label>
                <button
                  type="button"
                  className="ai-bio-btn"
                  onClick={handleGenerateSmartBio}
                >
                  <Wand2 size={13} />
                  <span>AI Smart Bio</span>
                </button>
              </div>
              <input
                type="text"
                className="profile-input"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Briefly describe your background or ambition..."
              />
            </div>
          </section>

          <section id="section-interests" className="profile-section-block">
            <label className="input-label">Interests ({activeFieldDisplay})</label>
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
                  <Sparkles size={12} /> AI Suggested for {activeFieldDisplay}:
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
                placeholder={`Add an interest in ${activeFieldDisplay}...`}
                value={newInterest}
                onChange={(e) => setNewInterest(e.target.value)}
              />
              <button type="submit" className="secondary-add-btn">
                <Plus size={16} />
                <span>Add</span>
              </button>
            </form>
          </section>

          <section id="section-skills" className="profile-section-block">
            <div className="skills-header-row">
              <label className="input-label" style={{ marginBottom: 0 }}>
                My Skills (affects live score & role match)
              </label>
              <span className="skills-count-pill">
                {skills.length} Skills • +{Math.round(skillsScore)} pts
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
                            key={lvl}
                            type="button"
                            className={`skill-pill-btn ${
                              skill.level === lvl ? `active level-${lvl.toLowerCase()}` : ''
                            }`}
                            onClick={() => handleSkillLevelChange(skill.id, lvl)}
                          >
                            {lvl}
                          </button>
                        ))}
                      </div>
                      <button
                        type="button"
                        className="delete-skill-btn"
                        onClick={() => handleDeleteSkill(skill.id)}
                        title="Delete Skill"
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
                  <Sparkles size={12} /> Recommended for {activeFieldDisplay}:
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
                placeholder="Add a skill..."
                value={newSkillName}
                onChange={(e) => setNewSkillName(e.target.value)}
              />
              <select
                className="profile-select compact-select"
                value={newSkillLevel}
                onChange={(e) => setNewSkillLevel(e.target.value)}
              >
                {SKILL_LEVELS.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </select>
              <button type="submit" className="secondary-add-btn">
                <Plus size={16} />
                <span>Add</span>
              </button>
            </form>
          </section>

          <section id="section-education" className="profile-section-block">
            <div className="skills-header-row">
              <label className="input-label" style={{ marginBottom: 0 }}>
                Academic Degrees & Specializations
              </label>
              <span className="skills-count-pill">
                {educations.length} {educations.length === 1 ? 'Degree' : 'Degrees'}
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
                        <span className="record-year-pill">Class of {edu.year}</span>
                      </div>
                      <span className="record-sub-line">{edu.institution}</span>
                      <div className="record-proof-row">
                        {edu.proofName ? (
                          <span className="verified-proof-pill">
                            <FileCheck2 size={13} />
                            <span>Verified: {edu.proofName}</span>
                          </span>
                        ) : (
                          <label className="attach-proof-btn">
                            <Upload size={12} />
                            <span>Attach Transcript / Proof</span>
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
                      title="Remove Degree"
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
                  placeholder="University / Institution Name"
                  value={eduInstitution}
                  onChange={(e) => setEduInstitution(e.target.value)}
                />
                <input
                  type="text"
                  className="profile-input"
                  placeholder={`Major / Degree (e.g., B.A. / B.Sc. ${activeFieldDisplay})`}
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
                      Grad Year: {yr}
                    </option>
                  ))}
                </select>
              </div>

              <div className="builder-bottom-bar">
                <label className="file-upload-pill">
                  <Upload size={14} />
                  <span>
                    {eduProofName ? `Attached: ${eduProofName}` : 'Upload Degree / Proof (PDF or Image)'}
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
                  <span>Add Degree</span>
                </button>
              </div>
            </form>
          </section>

          <section id="section-experience" className="profile-section-block">
            <div className="skills-header-row">
              <label className="input-label" style={{ marginBottom: 0 }}>
                Experience, Courses, Certificates & Projects
              </label>
              <span className="skills-count-pill">
                {verifiedProofsCount} Verified Proof{verifiedProofsCount === 1 ? '' : 's'}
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
                          <span className="record-type-tag">{cred.type}</span>
                          <span className="record-year-pill">{cred.year}</span>
                        </div>
                        <span className="record-sub-line">{cred.issuer}</span>
                        <div className="record-proof-row">
                          {cred.proofName ? (
                            <span className="verified-proof-pill">
                              <FileCheck2 size={13} />
                              <span>Verified Proof: {cred.proofName}</span>
                            </span>
                          ) : (
                            <label className="attach-proof-btn">
                              <Upload size={12} />
                              <span>Upload Certificate / Proof</span>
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
                        title="Remove Item"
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
                      {t.label}
                    </option>
                  ))}
                </select>

                <input
                  type="text"
                  className="profile-input"
                  placeholder="Title (e.g., Internship, Workshop, Research Project)"
                  value={credTitle}
                  onChange={(e) => setCredTitle(e.target.value)}
                />

                <input
                  type="text"
                  className="profile-input"
                  placeholder="Company / Platform (e.g., Coursera, University)"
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
                      Year: {yr}
                    </option>
                  ))}
                </select>
              </div>

              <div className="builder-bottom-bar">
                <label className="file-upload-pill">
                  <Upload size={14} />
                  <span>
                    {credProofName
                      ? `Attached: ${credProofName}`
                      : 'Attach Certificate / Proof (PDF or Image)'}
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
                  <span>Add Credential</span>
                </button>
              </div>
            </form>
          </section>

          <div id="section-settings" className="profile-actions-footer">
            <button
              type="button"
              className="btn-save-outline"
              onClick={goToAuth}
            >
              <ArrowLeft size={16} />
              <span>Account & Goal</span>
            </button>

            <button
              type="button"
              className="btn-save-outline"
              onClick={() => handleSaveChanges(false)}
            >
              <Save size={16} />
              <span>Save Profile</span>
            </button>

            <button
              type="button"
              className="btn-continue-primary"
              onClick={() => handleSaveChanges(true)}
            >
              <span>Save & Continue</span>
              <ArrowRight size={17} />
            </button>
          </div>
        </main>

        {/* Display the live profile completion percentage, checklist, and estimated career role matches.*/}
        <aside className="profile-completion-card">
          <h2 className="completion-title">Live Profile Strength</h2>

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
              <span>LIVE AI ROLE MATCH</span>
            </div>

            <div className="radar-roles-list">
              {computedRoleMatches.map((role) => (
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
              ))}
            </div>
          </div>

          <div className="completion-tip-box">
            <Target size={14} style={{ verticalAlign: 'middle', marginRight: 5 }} />
            {completionPercentage >= 95
              ? 'Outstanding! Your verified skills & credentials are ready for AI matching.'
              : 'Add skills, degrees, or upload proof certificates to watch your score climb.'}
          </div>
        </aside>
      </div>
    </div>
  );
}

export default Profile;