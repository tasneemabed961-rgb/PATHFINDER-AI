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
  LayoutDashboard
} from 'lucide-react';
import logoImg from './assets/logo.jpg';
import './Profile.css';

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

function Profile({ onNavigate, onSaveProfile }) {
  // 1. قراءة البيانات المحفوظة من AuthPage (بما فيها fullName و goal)
  const savedUser = JSON.parse(localStorage.getItem('pathfinder_user')) || {};

  const [activeSection, setActiveSection] = useState('profile');
  const [fullName, setFullName] = useState(savedUser.fullName || '');
  const [bio, setBio] = useState(
    savedUser.bio || 'Passionate learner building real-world career skills.'
  );
  const [profilePicture, setProfilePicture] = useState(
    savedUser.profilePicture || ''
  );
  const [fieldOfStudy, setFieldOfStudy] = useState(
    savedUser.fieldOfStudy || 'Information Technology'
  );
  const [customField, setCustomField] = useState('');

  // ربط مباشر مع مفتاح goal القادم من AuthPage
  const [careerGoal, setCareerGoal] = useState(
    savedUser.goal || savedUser.careerGoal || 'Improve My Skills'
  );

  // 2. وسوم الاهتمامات (Interests Tags)
  const [interests, setInterests] = useState(
    savedUser.interests || ['Networking', 'Cybersecurity']
  );
  const [newInterest, setNewInterest] = useState('');

  // 3. قائمة تقييم المهارات (My Skills)
  const [skills, setSkills] = useState(
    savedUser.skills || [
      { id: 1, name: 'Python', level: 'Intermediate' },
      { id: 2, name: 'SQL', level: 'Beginner' },
      { id: 3, name: 'Networking', level: 'Advanced' }
    ]
  );
  const [newSkillName, setNewSkillName] = useState('');
  const [newSkillLevel, setNewSkillLevel] = useState('Beginner');

  // 4. التعليم والخبرة
  const [education, setEducation] = useState(
    savedUser.education || {
      university: '',
      graduationYear: '2026'
    }
  );
  const [experience, setExperience] = useState(
    savedUser.experience || {
      role: '',
      organization: ''
    }
  );

  const [saveMessage, setSaveMessage] = useState('');

  // 5. حساب نسبة اكتمال الملف الشخصي تلقائياً
  const effectiveField =
    fieldOfStudy === 'Other' ? customField.trim() : fieldOfStudy.trim();

  const checklistItems = [
    {
      id: 'basic',
      label: 'Basic Information',
      completed: fullName.trim().length > 0 && bio.trim().length > 0
    },
    {
      id: 'field',
      label: 'Field of Study',
      completed: effectiveField.length > 0
    },
    {
      id: 'interests',
      label: 'Interests',
      completed: interests.length > 0
    },
    {
      id: 'skills',
      label: 'Skills',
      completed: skills.length > 0
    },
    {
      id: 'goal',
      label: 'Career Goal',
      completed: careerGoal.trim().length > 0
    },
    {
      id: 'picture',
      label: 'Profile Picture',
      completed: profilePicture.trim().length > 0
    }
  ];

  const completedCount = checklistItems.filter((item) => item.completed).length;
  const completionPercentage = Math.round(
    (completedCount / checklistItems.length) * 100
  );

  const circleRadius = 52;
  const circleCircumference = 2 * Math.PI * circleRadius;
  const strokeDashoffset =
    circleCircumference - (completionPercentage / 100) * circleCircumference;

  // --- التفاعلات ---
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

  // حفظ البيانات وتحديث localStorage بنفس بنية AuthPage
  const buildUpdatedUser = () => ({
    ...savedUser,
    fullName,
    bio,
    profilePicture,
    fieldOfStudy: effectiveField,
    goal: careerGoal,
    careerGoal,
    interests,
    skills,
    education,
    experience,
    completionPercentage
  });

  useEffect(() => {
    localStorage.setItem('pathfinder_user', JSON.stringify(buildUpdatedUser()));
  }, [
    fullName,
    bio,
    profilePicture,
    effectiveField,
    careerGoal,
    interests,
    skills,
    education,
    experience,
    completionPercentage
  ]);

  const handleSaveChanges = (goToDashboard = false) => {
    const updated = buildUpdatedUser();
    localStorage.setItem('pathfinder_user', JSON.stringify(updated));
    setSaveMessage('Profile saved!');
    setTimeout(() => setSaveMessage(''), 2500);

    if (onSaveProfile) onSaveProfile(updated);
    if (goToDashboard && onNavigate) onNavigate('dashboard');
  };

  const sidebarItems = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'skills', label: 'Skills', icon: Code2 },
    { id: 'interests', label: 'Interests', icon: Heart },
    { id: 'education', label: 'Education', icon: GraduationCap },
    { id: 'experience', label: 'Experience', icon: Briefcase },
    { id: 'settings', label: 'Settings', icon: Settings }
  ];

  return (
    <div className="profile-page-wrapper">
      <div className="profile-main-container">
        {/* العمود الأيسر: Sidebar ثابت بنفس شعار المشروع */}
        <aside className="profile-sidebar">
          <div className="sidebar-brand">
            <img src={logoImg} alt="PATHFINDER AI" className="sidebar-logo-img" />
            <div>
              <span className="sidebar-brand-text">PATHFINDER AI</span>
              <span className="sidebar-brand-sub">Step 3 of 3 • Profile</span>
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
              <span>Go to Dashboard</span>
            </button>
          </div>
        </aside>

        {/* العمود الأوسط: بطاقة معلومات الملف الشخصي */}
        <main className="profile-content-card">
          <div className="profile-card-header">
            <div>
              <h1 className="profile-title">Personal Profile</h1>
              <p className="profile-subtitle">
                Build your profile so PATHFINDER AI can personalize your assessments and roadmap.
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
                <label className="input-label">Field of Study</label>
                <select
                  className="profile-select"
                  value={fieldOfStudy}
                  onChange={(e) => setFieldOfStudy(e.target.value)}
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
                    placeholder="Type your major / field of study..."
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
              <label className="input-label">Short Bio</label>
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
            <label className="input-label">Interests</label>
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

            <form onSubmit={handleAddInterest} className="inline-add-form">
              <input
                type="text"
                className="profile-input"
                placeholder="Add an interest (e.g., AI, Cloud, UI/UX)..."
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
            <label className="input-label">My Skills (self-assessment)</label>

            <div className="skills-list">
              {skills.map((skill) => (
                <div key={skill.id} className="skill-row-item">
                  <span className="skill-name-cell">{skill.name}</span>
                  <div className="skill-controls-cell">
                    <select
                      className={`skill-level-select level-${skill.level.toLowerCase()}`}
                      value={skill.level}
                      onChange={(e) =>
                        handleSkillLevelChange(skill.id, e.target.value)
                      }
                    >
                      {SKILL_LEVELS.map((lvl) => (
                        <option key={lvl} value={lvl}>
                          {lvl}
                        </option>
                      ))}
                    </select>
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
              ))}
            </div>

            <form onSubmit={handleAddSkill} className="inline-add-form mt-12">
              <input
                type="text"
                className="profile-input"
                placeholder="Add a skill (e.g., React, Java, Linux)..."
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
            <label className="input-label">Education Details</label>
            <div className="two-col-inputs">
              <input
                type="text"
                className="profile-input"
                placeholder="University / Institution Name"
                value={education.university}
                onChange={(e) =>
                  setEducation({ ...education, university: e.target.value })
                }
              />
              <input
                type="text"
                className="profile-input"
                placeholder="Expected Graduation Year (e.g., 2026)"
                value={education.graduationYear}
                onChange={(e) =>
                  setEducation({
                    ...education,
                    graduationYear: e.target.value
                  })
                }
              />
            </div>
          </section>

          <section id="section-experience" className="profile-section-block">
            <label className="input-label">Experience / Training</label>
            <div className="two-col-inputs">
              <input
                type="text"
                className="profile-input"
                placeholder="Role / Internship Title (Optional)"
                value={experience.role}
                onChange={(e) =>
                  setExperience({ ...experience, role: e.target.value })
                }
              />
              <input
                type="text"
                className="profile-input"
                placeholder="Company / Organization"
                value={experience.organization}
                onChange={(e) =>
                  setExperience({
                    ...experience,
                    organization: e.target.value
                  })
                }
              />
            </div>
          </section>

          <div id="section-settings" className="profile-actions-footer">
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

        {/* العمود الثالث: بطاقة نسبة اكتمال الملف */}
        <aside className="profile-completion-card">
          <h2 className="completion-title">Profile Completion</h2>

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
                {item.completed ? (
                  <CheckCircle2 size={18} className="check-icon-green" />
                ) : (
                  <Circle size={18} className="check-icon-gray" />
                )}
                <span>{item.label}</span>
              </li>
            ))}
          </ul>

          <div className="completion-tip-box">
            {completionPercentage === 100
              ? 'Your profile is 100% ready for AI career & skill matching!'
              : 'Complete all items to unlock more accurate AI recommendations.'}
          </div>
        </aside>
      </div>
    </div>
  );
}

export default Profile;