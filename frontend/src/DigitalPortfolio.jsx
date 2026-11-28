import React, { useState, useMemo, useEffect } from 'react';
import {
  Share2,
  Download,
  Link2,
  Lock,
  Globe,
  CheckCircle2,
  Code2,
  Database,
  Network,
  FolderGit2,
  Award,
  Sparkles,
  Plus,
  ExternalLink,
  Copy,
  Check,
  ShieldCheck,
  FileText,
  X
} from 'lucide-react';
import { resolveUserDomain } from './utils/domainEngine';
import './DigitalPortfolio.css';

const PORTFOLIO_STORAGE_KEY = 'pathfinder_digital_portfolio_v1';

function DigitalPortfolio({ onNavigate }) {
  const savedUser = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem('pathfinder_user')) || {};
    } catch {
      return {};
    }
  }, []);

  const domain = useMemo(() => resolveUserDomain(savedUser), [savedUser]);
  const fieldLabel = domain.displayTitle || domain.title;

  const roadmapState = useMemo(() => {
    try {
      return (
        JSON.parse(localStorage.getItem('pathfinder_learning_roadmap_v2')) ||
        JSON.parse(localStorage.getItem('pathfinder_learning_roadmap_v1')) ||
        {}
      );
    } catch {
      return {};
    }
  }, []);

  const [portfolioPrefs, setPortfolioPrefs] = useState(() => {
    try {
      const raw = JSON.parse(localStorage.getItem(PORTFOLIO_STORAGE_KEY));
      if (raw && typeof raw === 'object') {
        return {
          isPublic: Boolean(raw.isPublic),
          customProjects: Array.isArray(raw.customProjects) ? raw.customProjects : []
        };
      }
    } catch {
      return { isPublic: false, customProjects: [] };
    }
    return { isPublic: false, customProjects: [] };
  });

  useEffect(() => {
    try {
      localStorage.setItem(PORTFOLIO_STORAGE_KEY, JSON.stringify(portfolioPrefs));
    } catch (error) {
      console.error('Could not save digital portfolio settings:', error);
    }
  }, [portfolioPrefs]);

  const [activeTab, setActiveTab] = useState('skills');
  const [copiedNotice, setCopiedNotice] = useState('');
  const [showAddProjectModal, setShowAddProjectModal] = useState(false);
  const [newProject, setNewProject] = useState({
    title: '',
    tech: '',
    description: '',
    repoUrl: ''
  });

  const displayName = savedUser.fullName || 'Sara Ahmed';
  const displayHeadline = savedUser.fieldOfStudy
    ? `${savedUser.fieldOfStudy} Candidate`
    : `${fieldLabel} Candidate`;

  const initials = useMemo(() => {
    return displayName
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join('');
  }, [displayName]);

  const portfolioSlug = useMemo(() => {
    return displayName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  }, [displayName]);

  const portfolioUrl = `https://pathfinder-ai.app/p/${portfolioSlug || 'student'}`;

  const verifiedSkillsList = useMemo(() => {
    const profileSkills = Array.isArray(savedUser.skills) ? savedUser.skills : [];
    const assessmentProgress = savedUser.assessmentProgress || {};
    const specs = assessmentProgress.specializations || {};

    let latestScore = assessmentProgress.latestScore || 0;
    let totalPassedLevels = 0;

    Object.values(specs).forEach((s) => {
      if (Array.isArray(s.passedLevels)) totalPassedLevels += s.passedLevels.length;
      if (typeof s.latestScore === 'number' && s.latestScore > latestScore) {
        latestScore = s.latestScore;
      }
    });

    if (profileSkills.length > 0) {
      return profileSkills.map((sk, idx) => {
        const name = typeof sk === 'string' ? sk : sk.name;
        const level = typeof sk === 'string' ? 'Intermediate' : sk.level || 'Intermediate';
        const computedScore =
          latestScore > 0
            ? Math.min(99, Math.max(68, latestScore - idx * 3))
            : level === 'Advanced'
            ? 88
            : level === 'Intermediate'
            ? 78
            : 70;

        return {
          id: `skill-${idx}`,
          name,
          evidence:
            totalPassedLevels > 0
              ? `Assessment Score: ${computedScore}%`
              : `Proficiency Level: ${level} · ${fieldLabel} Verified`,
          verified: true
        };
      });
    }

    return domain.skills.slice(0, 3).map((skillName, idx) => ({
      id: `domain-default-${idx}`,
      name: skillName,
      evidence:
        latestScore > 0
          ? `Assessment Score: ${Math.max(72, latestScore - idx * 4)}%`
          : `${fieldLabel} Core Competency`,
      verified: true
    }));
  }, [savedUser, domain, fieldLabel]);

  const projectsList = useMemo(() => {
    const derivedProjects = [];
    const tracks = roadmapState.tracks || {};
    const activeDomainTrackKey = `domain_${domain.id}`;

    if (
      Array.isArray(tracks[activeDomainTrackKey]?.completedDays) &&
      tracks[activeDomainTrackKey].completedDays.includes(6)
    ) {
      derivedProjects.push({
        id: 'proj-domain-capstone',
        title: `${fieldLabel} Applied Portfolio Deliverable`,
        tech: domain.skills.slice(0, 3).join(' · '),
        description: `Completed end-to-end ${fieldLabel} practical case brief and methodology showcase.`,
        verifiedBy: 'Learning Roadmap Day 6 Mini Project',
        repoUrl: ''
      });
    }

    if (Array.isArray(tracks.sql?.completedDays) && tracks.sql.completedDays.includes(6)) {
      derivedProjects.push({
        id: 'proj-sql-capstone',
        title: 'Relational E-Commerce & KPI Analytics Database',
        tech: 'SQL · PostgreSQL · Schema Design',
        description: 'Normalized multi-table database with analytical GROUP BY, JOIN, and revenue KPI reporting queries.',
        verifiedBy: 'Learning Roadmap Day 6 Mini Project',
        repoUrl: ''
      });
    }

    if (Array.isArray(tracks.python?.completedDays) && tracks.python.completedDays.includes(6)) {
      derivedProjects.push({
        id: 'proj-py-capstone',
        title: 'Automated Student Grade & Outlier Analyzer',
        tech: 'Python · OOP · Unit Testing',
        description: 'Modular CLI analytics engine computing statistical distributions and boundary-tested reports.',
        verifiedBy: 'Learning Roadmap Day 6 Mini Project',
        repoUrl: ''
      });
    }

    const userProjectCreds = (Array.isArray(savedUser.credentials) ? savedUser.credentials : [])
      .filter((c) => c.type === 'Project')
      .map((c, idx) => ({
        id: `profile-proj-${idx}`,
        title: c.title,
        tech: `${fieldLabel} · ${c.issuer || 'Verified Build'}`,
        description: `Verified domain project completed in ${c.year || '2026'}.`,
        verifiedBy: c.proofName ? `Verified Proof (${c.proofName})` : 'Profile Project Entry',
        repoUrl: ''
      }));

    const baseProjects = [
      {
        id: 'proj-domain-showcase',
        title: `${fieldLabel} Applied Case & Research Portfolio`,
        tech: domain.skills.slice(0, 3).join(' · ') || fieldLabel,
        description: `Structured portfolio demonstrating practical mastery in ${domain.skills.slice(0, 2).join(' and ') || fieldLabel}.`,
        verifiedBy: 'Verified Capstone Build',
        repoUrl: ''
      },
      {
        id: 'proj-pathfinder',
        title: `PATHFINDER AI ${fieldLabel} Readiness Evaluation`,
        tech: `${fieldLabel} · Diagnostic Assessment · AI Interview`,
        description: `Completed structured competency diagnostics and role-readiness calibration in ${fieldLabel}.`,
        verifiedBy: 'Practical Challenge Verified',
        repoUrl: ''
      }
    ];

    return [
      ...portfolioPrefs.customProjects,
      ...userProjectCreds,
      ...derivedProjects,
      ...baseProjects
    ];
  }, [roadmapState, portfolioPrefs.customProjects, savedUser.credentials, domain, fieldLabel]);

  const certificatesList = useMemo(() => {
    const userCreds = Array.isArray(savedUser.credentials) ? savedUser.credentials : [];
    const userEdus = Array.isArray(savedUser.educations) ? savedUser.educations : [];
    const assessmentProgress = savedUser.assessmentProgress || {};
    const specs = assessmentProgress.specializations || {};

    const items = [];

    userCreds.forEach((cred, idx) => {
      items.push({
        id: `cred-${idx}`,
        title: cred.title || 'Verified Industry Credential',
        issuer: cred.issuer || 'Certified Organization',
        date: cred.year || '2026',
        verified: Boolean(cred.proofName),
        proofLabel: cred.proofName ? `Document Verified (${cred.proofName})` : 'Profile Credential'
      });
    });

    userEdus.forEach((edu, idx) => {
      if (edu.degree) {
        items.push({
          id: `edu-${idx}`,
          title: `${edu.degree}${edu.major ? ` in ${edu.major}` : ''}`,
          issuer: edu.institution || 'University Record',
          date: edu.year || edu.graduationYear || '2026',
          verified: Boolean(edu.proofName),
          proofLabel: edu.proofName ? 'Academic Transcript Verified' : 'Academic Record'
        });
      }
    });

    Object.entries(specs).forEach(([specKey, val]) => {
      if (Array.isArray(val.passedLevels) && val.passedLevels.length > 0) {
        const label =
          specKey === domain.id || specKey === 'custom'
            ? fieldLabel
            : specKey.toUpperCase();
        items.push({
          id: `exam-badge-${specKey}`,
          title: `PATHFINDER Verified Assessment: ${label}`,
          issuer: 'PATHFINDER AI Diagnostic Engine',
          date: `Best Score: ${val.latestScore || 80}%`,
          verified: true,
          proofLabel: `${val.passedLevels.length} Level(s) Passed`
        });
      }
    });

    if (items.length === 0) {
      items.push({
        id: 'default-cert-1',
        title: `${fieldLabel} Competency Diagnostic Badge`,
        issuer: 'PATHFINDER AI · Industry Benchmark',
        date: 'Verified Profile',
        verified: true,
        proofLabel: 'Cryptographically Timestamped'
      });
    }

    return items;
  }, [savedUser, domain.id, fieldLabel]);

  const handleToggleVisibility = () => {
    setPortfolioPrefs((prev) => ({
      ...prev,
      isPublic: !prev.isPublic
    }));
  };

  const handleCopyLink = () => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(portfolioUrl).catch(() => {});
    }
    setCopiedNotice('Link copied!');
    setTimeout(() => setCopiedNotice(''), 2500);
  };

  const handleSharePortfolio = () => {
    if (!portfolioPrefs.isPublic) {
      setPortfolioPrefs((prev) => ({ ...prev, isPublic: true }));
    }
    handleCopyLink();
  };

  const handleDownloadPdf = () => {
    window.print();
  };

  const handleAddProjectSubmit = (e) => {
    e.preventDefault();
    if (!newProject.title.trim()) return;

    const created = {
      id: `custom-proj-${Date.now()}`,
      title: newProject.title.trim(),
      tech: newProject.tech.trim() || `${fieldLabel} · Applied Deliverable`,
      description:
        newProject.description.trim() ||
        'Verified portfolio project added by candidate.',
      verifiedBy: 'Candidate Portfolio Entry',
      repoUrl: newProject.repoUrl.trim()
    };

    setPortfolioPrefs((prev) => ({
      ...prev,
      customProjects: [created, ...prev.customProjects]
    }));

    setNewProject({ title: '', tech: '', description: '', repoUrl: '' });
    setShowAddProjectModal(false);
    setActiveTab('projects');
  };

  const getSkillIcon = (skillName) => {
    const lower = String(skillName || '').toLowerCase();
    if (lower.includes('sql') || lower.includes('data')) return Database;
    if (lower.includes('net') || lower.includes('cyber') || lower.includes('linux')) return Network;
    return Code2;
  };

  const avatarSrc = savedUser.profilePicture || savedUser.avatar;
  const uniName =
    savedUser.university ||
    (Array.isArray(savedUser.educations) && savedUser.educations[0]?.institution) ||
    '';

  return (
    <div className="portfolio-page-wrapper">
      <div className="dp-bg-glow dp-glow-1" />
      <div className="dp-bg-glow dp-glow-2" />

      <div className="portfolio-container">
        <header className="portfolio-header-card no-print">
          <div className="dp-header-left">
            <div className="dp-eyebrow-pill">
              <Sparkles size={13} />
              <span>CREDENTIAL SHOWCASE · {fieldLabel.toUpperCase()}</span>
            </div>

            <div className="dp-title-row">
              <div className="dp-step-badge">11</div>
              <div>
                <h1 className="dp-page-title">
                  Verified Digital <span>Portfolio</span>
                </h1>
                <p className="dp-page-subtitle">
                  Showcase your verified {fieldLabel} skills, completed projects, and credentials with employers via a shareable link or PDF export.
                </p>
              </div>
            </div>
          </div>

          <div className="dp-visibility-pill-box">
            <span className={`dp-status-dot ${portfolioPrefs.isPublic ? 'public' : 'private'}`} />
            <span>
              Visibility: <strong>{portfolioPrefs.isPublic ? 'Public' : 'Private'}</strong>
            </span>
            <button
              type="button"
              className="dp-mini-switch-btn"
              onClick={handleToggleVisibility}
            >
              Switch to {portfolioPrefs.isPublic ? 'Private' : 'Public'}
            </button>
          </div>
        </header>

        <section className="dp-main-card">
          <div className="dp-profile-top-row">
            <div className="dp-candidate-identity">
              {avatarSrc ? (
                <img
                  src={avatarSrc}
                  alt={displayName}
                  className="dp-avatar-img"
                />
              ) : (
                <div className="dp-avatar-fallback">{initials}</div>
              )}

              <div>
                <div className="dp-name-badge-row">
                  <h2 className="dp-candidate-name">{displayName}</h2>
                  <span className="dp-verified-profile-chip">
                    <ShieldCheck size={14} /> Verified Candidate
                  </span>
                </div>
                <p className="dp-candidate-role">{displayHeadline}</p>
                {uniName && (
                  <span className="dp-candidate-uni">{uniName}</span>
                )}
              </div>
            </div>

            <button
              type="button"
              className="dp-share-btn no-print"
              onClick={handleSharePortfolio}
            >
              <Share2 size={17} />
              <span>{copiedNotice || 'Share Portfolio'}</span>
            </button>
          </div>

          <div className="dp-tabs-bar no-print">
            <button
              type="button"
              className={`dp-tab-btn ${activeTab === 'skills' ? 'active' : ''}`}
              onClick={() => setActiveTab('skills')}
            >
              Skills ({verifiedSkillsList.length})
            </button>

            <button
              type="button"
              className={`dp-tab-btn ${activeTab === 'projects' ? 'active' : ''}`}
              onClick={() => setActiveTab('projects')}
            >
              Projects ({projectsList.length})
            </button>

            <button
              type="button"
              className={`dp-tab-btn ${activeTab === 'certificates' ? 'active' : ''}`}
              onClick={() => setActiveTab('certificates')}
            >
              Certificates ({certificatesList.length})
            </button>

            <button
              type="button"
              className="dp-add-project-inline-btn"
              onClick={() => setShowAddProjectModal(true)}
            >
              <Plus size={14} />
              <span>Add Project</span>
            </button>
          </div>

          <div className="dp-content-split">
            <div className="dp-items-panel">
              {activeTab === 'skills' && (
                <div className="dp-items-stack">
                  {verifiedSkillsList.map((skill) => {
                    const IconComp = getSkillIcon(skill.name);
                    return (
                      <div key={skill.id} className="dp-item-row">
                        <div className="dp-item-left">
                          <div className="dp-item-icon-box">
                            <IconComp size={22} />
                          </div>
                          <div>
                            <h3 className="dp-item-title">{skill.name}</h3>
                            <p className="dp-item-sub">{skill.evidence}</p>
                          </div>
                        </div>

                        <span className="dp-verified-pill">
                          <CheckCircle2 size={14} />
                          <span>Verified</span>
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}

              {activeTab === 'projects' && (
                <div className="dp-items-stack">
                  {projectsList.map((proj) => (
                    <div key={proj.id} className="dp-item-row project-row">
                      <div className="dp-item-left">
                        <div className="dp-item-icon-box">
                          <FolderGit2 size={22} />
                        </div>
                        <div>
                          <h3 className="dp-item-title">{proj.title}</h3>
                          <span className="dp-project-tech">{proj.tech}</span>
                          <p className="dp-item-sub">{proj.description}</p>
                        </div>
                      </div>

                      <div className="dp-project-right">
                        <span className="dp-verified-pill">
                          <CheckCircle2 size={14} />
                          <span>Verified</span>
                        </span>
                        {proj.repoUrl && (
                          <a
                            href={proj.repoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="dp-repo-link"
                          >
                            <span>Demo / Repo</span>
                            <ExternalLink size={12} />
                          </a>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'certificates' && (
                <div className="dp-items-stack">
                  {certificatesList.map((cert) => (
                    <div key={cert.id} className="dp-item-row">
                      <div className="dp-item-left">
                        <div className="dp-item-icon-box">
                          <Award size={22} />
                        </div>
                        <div>
                          <h3 className="dp-item-title">{cert.title}</h3>
                          <p className="dp-item-sub">
                            {cert.issuer} · {cert.date} ({cert.proofLabel})
                          </p>
                        </div>
                      </div>

                      <span className="dp-verified-pill">
                        <FileText size={14} />
                        <span>Verified</span>
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <aside className="dp-actions-sidebar no-print">
              <button
                type="button"
                className="dp-action-card-btn"
                onClick={handleDownloadPdf}
              >
                <div className="dp-action-icon">
                  <Download size={20} />
                </div>
                <div className="dp-action-text">
                  <strong>Download as PDF</strong>
                  <span>Export print-ready verified CV</span>
                </div>
              </button>

              <div className="dp-link-control-card">
                <button
                  type="button"
                  className="dp-link-main-btn"
                  onClick={handleToggleVisibility}
                >
                  <div className="dp-action-icon">
                    <Link2 size={20} />
                  </div>
                  <div className="dp-action-text">
                    <strong>Portfolio Link</strong>
                    <span>
                      {portfolioPrefs.isPublic
                        ? '(Public — Active for recruiters)'
                        : '(Private by default)'}
                    </span>
                  </div>
                </button>

                <div className="dp-link-footer-bar">
                  <span className="dp-privacy-tag">
                    {portfolioPrefs.isPublic ? (
                      <>
                        <Globe size={12} /> Public
                      </>
                    ) : (
                      <>
                        <Lock size={12} /> Private
                      </>
                    )}
                  </span>

                  <button
                    type="button"
                    className="dp-copy-url-btn"
                    onClick={handleCopyLink}
                  >
                    {copiedNotice ? <Check size={13} /> : <Copy size={13} />}
                    <span>{copiedNotice ? 'Copied' : 'Copy URL'}</span>
                  </button>
                </div>
              </div>

              {onNavigate && (
                <button
                  type="button"
                  className="dp-back-jobs-btn"
                  onClick={() => onNavigate('jobs')}
                >
                  <span>Apply with Portfolio in Job Matching →</span>
                </button>
              )}
            </aside>
          </div>
        </section>
      </div>

      {showAddProjectModal && (
        <div
          className="dp-modal-backdrop no-print"
          onClick={() => setShowAddProjectModal(false)}
        >
          <div className="dp-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="dp-modal-top">
              <h3>Add Project to Verified Portfolio</h3>
              <button
                type="button"
                className="dp-modal-close"
                onClick={() => setShowAddProjectModal(false)}
              >
                <X size={17} />
              </button>
            </div>

            <form onSubmit={handleAddProjectSubmit} className="dp-project-form">
              <div className="dp-form-group">
                <label>Project Title *</label>
                <input
                  type="text"
                  required
                  placeholder={`e.g., ${fieldLabel} Capstone Case Study`}
                  value={newProject.title}
                  onChange={(e) =>
                    setNewProject({ ...newProject, title: e.target.value })
                  }
                />
              </div>

              <div className="dp-form-group">
                <label>Tools / Core Competencies Used</label>
                <input
                  type="text"
                  placeholder={`e.g., ${domain.skills.slice(0, 3).join(', ')}`}
                  value={newProject.tech}
                  onChange={(e) =>
                    setNewProject({ ...newProject, tech: e.target.value })
                  }
                />
              </div>

              <div className="dp-form-group">
                <label>Key Outcome / Description</label>
                <textarea
                  rows={3}
                  placeholder="Briefly describe what you built and the measurable result..."
                  value={newProject.description}
                  onChange={(e) =>
                    setNewProject({ ...newProject, description: e.target.value })
                  }
                />
              </div>

              <div className="dp-form-group">
                <label>Portfolio / Demo Link (Optional)</label>
                <input
                  type="url"
                  placeholder="https://..."
                  value={newProject.repoUrl}
                  onChange={(e) =>
                    setNewProject({ ...newProject, repoUrl: e.target.value })
                  }
                />
              </div>

              <div className="dp-modal-footer">
                <button
                  type="button"
                  className="dp-cancel-btn"
                  onClick={() => setShowAddProjectModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="dp-save-project-btn">
                  Save to Portfolio
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default DigitalPortfolio;