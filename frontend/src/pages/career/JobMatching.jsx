import React, { useState, useMemo, useEffect } from 'react';
import {
  Briefcase,
  CheckCircle2,
  Bookmark,
  Lightbulb,
  Search,
  Filter,
  Sparkles,
  MapPin,
  Clock,
  DollarSign,
  X,
  ArrowRight,
  BookOpen,
  Target,
  Building2,
  Check,
  Copy
} from 'lucide-react';
import { resolveUserDomain } from '../../utils/domainEngine';
import {
  getProfileApi,
  getAssessmentsApi,
  getInterviewsApi
} from '../../utils/api';
import './JobMatching.css';

const JOBS_CATALOG = [
  {
    id: 'job-it-support-intern',
    title: 'IT Support Intern',
    company: 'Cisco Partner Cloud Solutions',
    type: 'Internship',
    workMode: 'Hybrid',
    location: 'Beirut / Remote Hybrid',
    salary: '$900 – $1,200 / mo',
    posted: '2 days ago',
    domain: 'informationTechnology',
    requiredSkills: ['troubleshooting', 'networking', 'linux', 'windows server', 'technical support', 'tcp/ip'],
    growthSkills: ['Ticketing systems (Jira / ServiceNow)', 'Advanced network monitoring tools'],
    preferredExamTrack: 'informationTechnology',
    description: 'Assist enterprise infrastructure engineers in diagnosing network connectivity, configuring workstations, and resolving Tier-1/Tier-2 technical tickets.',
    responsibilities: [
      'Diagnose and resolve hardware, OS, and TCP/IP connectivity incidents.',
      'Document troubleshooting steps and escalate complex routing issues.',
      'Assist in onboarding users, configuring VPN access, and maintaining asset logs.'
    ]
  },
  {
    id: 'job-junior-net-eng',
    title: 'Junior Network & Systems Engineer',
    company: 'NetCore Telecommunications',
    type: 'Full-Time',
    workMode: 'On-Site',
    location: 'Beirut Digital District',
    salary: '$1,600 – $2,200 / mo',
    posted: '3 days ago',
    domain: 'informationTechnology',
    requiredSkills: ['networking', 'linux', 'cloud', 'cloud computing', 'wireshark', 'routing', 'firewall'],
    growthSkills: ['BGP / OSPF Dynamic Routing', 'Automated Ansible Playbooks'],
    preferredExamTrack: 'informationTechnology',
    description: 'Maintain high-availability LAN/WAN infrastructure, monitor packet traffic, and support hybrid cloud migrations.',
    responsibilities: [
      'Configure VLANs, switches, firewalls, and secure site-to-site VPN tunnels.',
      'Analyze network latency using Wireshark and diagnostic telemetry.',
      'Collaborate with security teams on patch management and access audits.'
    ]
  },
  {
    id: 'job-soc-intern',
    title: 'Cybersecurity & SOC Analyst Intern',
    company: 'CyberShield Defense Lab',
    type: 'Internship',
    workMode: 'Remote',
    location: 'Remote (MENA / Global)',
    salary: '$1,000 – $1,400 / mo',
    posted: '1 day ago',
    domain: 'cybersecurity',
    requiredSkills: ['cybersecurity', 'network security', 'linux', 'wireshark', 'security', 'threat analysis'],
    growthSkills: ['SIEM Alert Triage (Splunk)', 'Incident Response Playbooks'],
    preferredExamTrack: 'cybersecurity',
    description: 'Monitor real-time security alerts, investigate suspicious network traffic, and assist in vulnerability assessments.',
    responsibilities: [
      'Triage SIEM security events and escalate confirmed anomalies.',
      'Perform packet inspection and verify firewall access control policies.',
      'Assist in drafting weekly threat intelligence and vulnerability summaries.'
    ]
  },
  {
    id: 'job-data-analyst-ft',
    title: 'Junior Data & BI Analyst',
    company: 'InsightPulse Analytics',
    type: 'Full-Time',
    workMode: 'Remote',
    location: 'Remote',
    salary: '$1,800 – $2,500 / mo',
    posted: '4 days ago',
    domain: 'data',
    requiredSkills: ['sql', 'database', 'python', 'pandas', 'power bi', 'data analysis', 'statistics', 'excel'],
    growthSkills: ['Automated ETL Pipelines', 'A/B Experimentation Modeling'],
    preferredExamTrack: 'data',
    description: 'Transform raw operational databases into executive KPI dashboards and actionable growth insights.',
    responsibilities: [
      'Write optimized SQL queries with joins and aggregations across multi-million row tables.',
      'Build interactive Power BI dashboards tracking retention and revenue KPIs.',
      'Clean and analyze datasets in Python (Pandas) to uncover customer trends.'
    ]
  },
  {
    id: 'job-data-intern',
    title: 'Data Science & SQL Intern',
    company: 'FinMetric Technologies',
    type: 'Internship',
    workMode: 'Remote',
    location: 'Remote',
    salary: '$950 – $1,300 / mo',
    posted: '2 days ago',
    domain: 'data',
    requiredSkills: ['sql', 'python', 'data analysis', 'machine learning', 'statistics', 'database'],
    growthSkills: ['Feature Engineering at Scale', 'Cloud Data Warehousing (BigQuery)'],
    preferredExamTrack: 'data',
    description: 'Support data scientists in cleaning financial datasets, writing SQL validation checks, and prototyping predictive models.',
    responsibilities: [
      'Query relational databases to extract clean training and validation datasets.',
      'Build exploratory visualizations and statistical summaries in Python.',
      'Document data schemas and quality metrics for engineering stakeholders.'
    ]
  },
  {
    id: 'job-frontend-react-ft',
    title: 'Frontend React & UI Developer',
    company: 'NovaStack Digital',
    type: 'Full-Time',
    workMode: 'Remote',
    location: 'Remote',
    salary: '$1,900 – $2,700 / mo',
    posted: '1 day ago',
    domain: 'softwareEngineering',
    requiredSkills: ['react', 'javascript', 'typescript', 'css', 'git', 'rest apis', 'ui/ux', 'html'],
    growthSkills: ['Next.js Server Components', 'End-to-End Playwright Testing'],
    preferredExamTrack: 'softwareEngineering',
    description: 'Build responsive, accessible web applications in React and integrate real-time REST APIs.',
    responsibilities: [
      'Develop reusable, high-performance UI components with clean state management.',
      'Integrate frontend views with backend REST APIs and authentication flows.',
      'Collaborate with designers and backend engineers in Agile sprints.'
    ]
  },
  {
    id: 'job-swe-intern',
    title: 'Software Engineering Intern (Python / Full-Stack)',
    company: 'ApexCore Systems',
    type: 'Internship',
    workMode: 'Hybrid',
    location: 'Beirut / Remote',
    salary: '$1,000 – $1,350 / mo',
    posted: '3 days ago',
    domain: 'computerScience',
    requiredSkills: ['python', 'algorithms', 'data structures', 'git', 'sql', 'programming', 'react', 'javascript'],
    growthSkills: ['Docker Containerization', 'CI/CD Automated Workflows'],
    preferredExamTrack: 'computerScience',
    description: 'Join an agile product squad to build backend APIs, optimize algorithms, and ship customer-facing features.',
    responsibilities: [
      'Implement clean, modular Python services and unit tests.',
      'Optimize database queries and refactor legacy code paths.',
      'Participate in code reviews and sprint planning ceremonies.'
    ]
  },
  {
    id: 'job-embedded-iot',
    title: 'Embedded Systems & IoT Associate',
    company: 'SmartGrid Robotics',
    type: 'Full-Time',
    workMode: 'On-Site',
    location: 'Beirut Innovation Hub',
    salary: '$1,750 – $2,400 / mo',
    posted: '5 days ago',
    domain: 'computerEngineering',
    requiredSkills: ['embedded systems', 'embedded c', 'c++', 'iot', 'hardware', 'python', 'microcontrollers'],
    growthSkills: ['RTOS Task Scheduling', 'MQTT Edge Telemetry'],
    preferredExamTrack: 'computerEngineering',
    description: 'Develop firmware for connected industrial sensors and optimize hardware-software communication protocols.',
    responsibilities: [
      'Write deterministic Embedded C/C++ firmware for ARM microcontrollers.',
      'Validate sensor calibration, interrupt handlers, and power consumption.',
      'Build Python diagnostic scripts for automated hardware testing.'
    ]
  },
  {
    id: 'job-mis-analyst',
    title: 'Business Systems & ERP Analyst',
    company: 'EnterpriseFlow Consulting',
    type: 'Full-Time',
    workMode: 'Hybrid',
    location: 'Beirut / Hybrid',
    salary: '$1,650 – $2,300 / mo',
    posted: '4 days ago',
    domain: 'managementInformationSystems',
    requiredSkills: ['business analysis', 'sql', 'database systems', 'project management', 'agile', 'communication', 'data analysis'],
    growthSkills: ['ERP Process Mapping', 'Automated Workflow Governance'],
    preferredExamTrack: 'managementInformationSystems',
    description: 'Bridge business operations and IT engineering by translating stakeholder needs into structured system specifications.',
    responsibilities: [
      'Gather business requirements and design relational data models.',
      'Run SQL validation reports and support ERP module rollouts.',
      'Coordinate UAT testing and stakeholder training workshops.'
    ]
  }
];

function buildDynamicDomainJobs(domain) {
  const fieldLabel = domain.displayTitle || domain.title;
  const domainSkillsLower = domain.skills.map((s) => s.toLowerCase());
  const roleTitles =
    Array.isArray(domain.roles) && domain.roles.length > 0
      ? domain.roles.map((r) => (typeof r === 'string' ? r : r.title))
      : [
          `Junior ${fieldLabel} Specialist`,
          `${fieldLabel} Intern`,
          `${fieldLabel} Coordinator`,
          `${fieldLabel} Consultant`
        ];

  const extras = [
    `${fieldLabel} Research & Operations Intern`,
    `Associate ${fieldLabel} Analyst`
  ];
  while (roleTitles.length < 4) {
    roleTitles.push(extras[roleTitles.length % extras.length]);
  }

  const templates = [
    {
      company: 'CedarBridge Global Partners',
      type: 'Internship',
      workMode: 'Hybrid',
      location: 'Beirut / Hybrid',
      salary: '$850 – $1,250 / mo',
      posted: '1 day ago'
    },
    {
      company: 'Horizon MENA Advisory',
      type: 'Full-Time',
      workMode: 'Remote',
      location: 'Remote (MENA / Global)',
      salary: '$1,500 – $2,200 / mo',
      posted: '2 days ago'
    },
    {
      company: 'Levant Talent & Innovation Hub',
      type: 'Full-Time',
      workMode: 'Hybrid',
      location: 'Beirut Digital District',
      salary: '$1,650 – $2,400 / mo',
      posted: '3 days ago'
    },
    {
      company: 'Atlas Knowledge Solutions',
      type: 'Internship',
      workMode: 'Remote',
      location: 'Remote',
      salary: '$900 – $1,300 / mo',
      posted: '4 days ago'
    }
  ];

  return roleTitles.slice(0, 4).map((title, idx) => {
    const tpl = templates[idx % templates.length];
    const s1 = domain.skills[0] || `${fieldLabel} Core`;
    const s2 = domain.skills[1] || 'Analytical Research';
    const s3 = domain.skills[2] || 'Stakeholder Communication';

    return {
      id: `job-domain-${domain.id}-${idx}`,
      title,
      company: tpl.company,
      type: tpl.type,
      workMode: tpl.workMode,
      location: tpl.location,
      salary: tpl.salary,
      posted: tpl.posted,
      domain: domain.id,
      requiredSkills: [
        ...domainSkillsLower,
        fieldLabel.toLowerCase(),
        'communication',
        'analysis',
        'research'
      ],
      growthSkills: [
        `Advanced ${s2} workflows`,
        `Cross-functional ${fieldLabel} reporting`
      ],
      preferredExamTrack: domain.id,
      description: `Join our ${fieldLabel} team to apply ${s1}, ${s2}, and structured problem-solving on real client and organizational deliverables.`,
      responsibilities: [
        `Execute core ${fieldLabel} tasks leveraging ${s1} and ${s2}.`,
        `Collaborate with cross-functional teams to maintain high quality and clarity in ${s3}.`,
        `Prepare structured reports, documentation, and actionable recommendations.`
      ]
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

function JobMatching({ onNavigate }) {
  const [userProfile, setUserProfile] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('pathfinder_user')) || {};
    } catch {
      return {};
    }
  });

  const [dbAssessments, setDbAssessments] = useState(null);
  const [dbInterviews, setDbInterviews] = useState(null);
  const [copiedPitch, setCopiedPitch] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('pathfinder_token');
    if (!token) return;

    Promise.allSettled([
      getProfileApi(),
      getAssessmentsApi(),
      getInterviewsApi()
    ]).then(([profRes, assessRes, intRes]) => {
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
    });
  }, []);

  const domain = useMemo(() => resolveUserDomain(userProfile), [userProfile]);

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
    const combinedCatalog = [
      ...dynamicJobs.filter((j) => !existingTitles.has(j.title.toLowerCase())),
      ...JOBS_CATALOG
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
          `Verified MySQL skills: ${matchedUserSkills.slice(0, 3).join(', ')}`
        );
      } else {
        whyItMatches.push(`Strong foundational alignment with ${job.type} track`);
      }

      if (userDomain === job.domain && (userProfile.fieldOfStudy || domain.displayTitle)) {
        whyItMatches.push(`${userProfile.fieldOfStudy || domain.displayTitle} domain specialization`);
      } else {
        whyItMatches.push(`Transferable problem-solving & professional workflow`);
      }

      if (totalPassedLevels > 0 || totalInterviewsDb > 0) {
        whyItMatches.push(
          `Verified readiness (${totalPassedLevels} exam level(s) passed · ${totalInterviewsDb} interview answers)`
        );
      } else {
        whyItMatches.push(`Relevant practical challenge & role readiness`);
      }

      const skillsToImprove =
        missingUserSkills.length > 0
          ? [
              ...missingUserSkills.slice(0, 1).map((s) => s.charAt(0).toUpperCase() + s.slice(1)),
              job.growthSkills[0]
            ]
          : job.growthSkills;

      return {
        ...job,
        matchPercent,
        whyItMatches,
        skillsToImprove,
        matchedUserSkills
      };
    }).sort((a, b) => b.matchPercent - a.matchPercent);
  }, [userProfile, domain, dbAssessments, dbInterviews]);

  const filteredJobs = useMemo(() => {
    return matchedJobs.filter((job) => {
      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        job.title.toLowerCase().includes(q) ||
        job.company.toLowerCase().includes(q) ||
        job.requiredSkills.some((s) => s.includes(q));

      if (!matchesQuery) return false;

      if (activeFilter === 'All') return true;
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
    setTrackerState((prev) => {
      const current = prev.applications[jobId] || 'Not Applied';
      const idx = APPLICATION_STATUSES.indexOf(current);
      const next = APPLICATION_STATUSES[(idx + 1) % APPLICATION_STATUSES.length];
      return {
        ...prev,
        applications: {
          ...prev.applications,
          [jobId]: next
        }
      };
    });
  };

  const handleSetApplicationStatus = (jobId, status) => {
    setTrackerState((prev) => ({
      ...prev,
      applications: {
        ...prev.applications,
        [jobId]: status
      }
    }));
  };

  const selectedJobModal = useMemo(() => {
    if (!selectedJobId) return null;
    return matchedJobs.find((j) => j.id === selectedJobId) || null;
  }, [selectedJobId, matchedJobs]);

  const generatedCoverNote = useMemo(() => {
    if (!selectedJobModal) return '';
    const candidateName = userProfile.fullName || 'Candidate';
    const fieldName = userProfile.fieldOfStudy || domain.displayTitle || 'Technology';
    const topSkillsText =
      selectedJobModal.matchedUserSkills.length > 0
        ? selectedJobModal.matchedUserSkills.slice(0, 3).join(', ')
        : selectedJobModal.requiredSkills.slice(0, 3).join(', ');
    const passedCount = Number(dbAssessments?.summary?.totalPassed || 0);

    return `Dear ${selectedJobModal.company} Hiring Team,\n\nI am ${candidateName}, a ${fieldName} graduate/student excited to apply for the ${selectedJobModal.title} position (${selectedJobModal.matchPercent}% AI profile match). Through hands-on projects${passedCount > 0 ? ` and ${passedCount} verified technical assessment level(s)` : ''}, I have built strong practical experience in ${topSkillsText}.\n\nI would welcome the opportunity to contribute to ${selectedJobModal.company} and discuss how my background aligns with your team's goals.\n\nBest regards,\n${candidateName}`;
  }, [selectedJobModal, userProfile, domain, dbAssessments]);

  const handleCopyCoverNote = () => {
    if (!generatedCoverNote) return;
    navigator.clipboard?.writeText(generatedCoverNote);
    setCopiedPitch(true);
    setTimeout(() => setCopiedPitch(false), 2000);
  };

  const trackedCount = Object.values(trackerState.applications).filter(
    (st) => st && st !== 'Not Applied'
  ).length;

  return (
    <div className="jobs-page-wrapper">
      <div className="jm-bg-glow jm-glow-1" />
      <div className="jm-bg-glow jm-glow-2" />

      <div className="jobs-container">
        <header className="jobs-header-card">
          <div className="jm-header-left">
            <div className="jm-eyebrow-pill">
              <Sparkles size={13} />
              <span>SMART OPPORTUNITY ENGINE · {(domain.displayTitle || domain.title).toUpperCase()}</span>
            </div>

            <div className="jm-title-row">
              <div className="jm-step-badge">
                <Briefcase size={20} />
              </div>
              <div>
                <h1 className="jm-page-title">
                  Job <span>Matching</span>
                </h1>
                <p className="jm-page-subtitle">
                  Opportunities ranked live for {domain.displayTitle || domain.title} from your MySQL skills, exam scores, and interview readiness.
                </p>
              </div>
            </div>
          </div>

          <div className="jm-header-kpis">
            <div className="jm-kpi-box">
              <span>SAVED ROLES</span>
              <strong>{trackerState.savedIds.length}</strong>
            </div>

            <div className="jm-kpi-box">
              <span>APPLICATIONS</span>
              <strong>{trackedCount}</strong>
            </div>
          </div>
        </header>

        <section className="jm-main-shell">
          <div className="jm-toolbar-top">
            <div>
              <h2 className="jm-section-title">Jobs Matched to You</h2>
              <p className="jm-section-subtitle">
                Showing {filteredJobs.length} personalized opportunities sorted by live MySQL evidence match percentage.
              </p>
            </div>

            <div className="jm-search-box">
              <Search size={16} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search role, company, or skill..."
              />
            </div>
          </div>

          <div className="jm-filters-bar">
            <div className="jm-filter-pills">
              {[
                { id: 'All', label: 'All Matches' },
                { id: 'TopFit', label: 'Top 75%+ Fit' },
                { id: 'Internship', label: 'Internship' },
                { id: 'Full-Time', label: 'Full-Time' },
                { id: 'Remote', label: 'Remote' },
                { id: 'Saved', label: `Saved (${trackerState.savedIds.length})` },
                { id: 'Tracked', label: `Tracked (${trackedCount})` }
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  className={`jm-filter-pill ${activeFilter === tab.id ? 'active' : ''}`}
                  onClick={() => setActiveFilter(tab.id)}
                >
                  {tab.id === 'Remote' && <Search size={13} />}
                  <span>{tab.label}</span>
                </button>
              ))}
            </div>

            <div className="jm-filter-indicator">
              <Filter size={15} />
              <span>AI Ranked</span>
            </div>
          </div>

          {filteredJobs.length === 0 ? (
            <div className="jm-empty-state">
              <Briefcase size={34} />
              <h3>No jobs match this filter</h3>
              <p>Try switching back to "All Matches" or clearing your search query.</p>
              <button
                type="button"
                className="jm-primary-btn"
                onClick={() => {
                  setActiveFilter('All');
                  setSearchQuery('');
                }}
              >
                Show All Opportunities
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
                          <h3 className="jm-job-title">{job.title}</h3>
                          <p className="jm-job-meta">
                            <span>{job.company}</span>
                            <span className="jm-dot">•</span>
                            <span>{job.type}</span>
                            <span className="jm-dot">•</span>
                            <span className="jm-workmode-tag">{job.workMode}</span>
                          </p>
                        </div>
                      </div>

                      <div className="jm-match-badge">
                        {job.matchPercent}% Match
                      </div>
                    </div>

                    <div className="jm-job-details-grid">
                      <div className="jm-why-col">
                        <h4>Why it matches:</h4>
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
                        <h4>Skills to Improve:</h4>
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
                      <button
                        type="button"
                        className="jm-view-details-btn"
                        onClick={() => {
                          setCopiedPitch(false);
                          setSelectedJobId(job.id);
                        }}
                      >
                        View Details
                      </button>

                      <button
                        type="button"
                        className={`jm-secondary-btn ${isSaved ? 'saved' : ''}`}
                        onClick={() => handleToggleSave(job.id)}
                      >
                        <Bookmark size={16} />
                        <span>{isSaved ? 'Saved' : 'Save'}</span>
                      </button>

                      <button
                        type="button"
                        className={`jm-secondary-btn track-btn ${isTracked ? 'tracked' : ''}`}
                        onClick={() => handleCycleApplicationStatus(job.id)}
                        title="Click to update application status"
                      >
                        <Lightbulb size={16} />
                        <span>
                          {isTracked ? `Status: ${appStatus}` : 'Track Application'}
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

      {selectedJobModal && (
        <div className="jm-modal-backdrop" onClick={() => setSelectedJobId(null)}>
          <div className="jm-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="jm-modal-top">
              <div className="jm-modal-title-wrap">
                <span className="jm-modal-match-pill">
                  {selectedJobModal.matchPercent}% Evidence Match
                </span>
                <h2>{selectedJobModal.title}</h2>
                <p>
                  <Building2 size={14} /> {selectedJobModal.company} · {selectedJobModal.type}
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

            <div className="jm-modal-info-strip">
              <span>
                <MapPin size={14} /> {selectedJobModal.location}
              </span>
              <span>
                <DollarSign size={14} /> {selectedJobModal.salary}
              </span>
              <span>
                <Clock size={14} /> Posted {selectedJobModal.posted}
              </span>
            </div>

            <p className="jm-modal-desc">{selectedJobModal.description}</p>

            <div className="jm-modal-section">
              <h4>Key Responsibilities</h4>
              <ul>
                {selectedJobModal.responsibilities.map((item, idx) => (
                  <li key={idx}>
                    <Check size={15} />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* AI-Generated Tailored Application Note */}
            <div
              style={{
                background: '#F8F7FF',
                border: '1.5px solid #DDD6FE',
                borderRadius: '14px',
                padding: '12px 14px',
                marginBottom: '14px'
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '6px'
                }}
              >
                <strong style={{ fontSize: '12px', color: '#6847F5', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                  <Sparkles size={13} /> AI-Drafted Application Pitch
                </strong>
                <button
                  type="button"
                  onClick={handleCopyCoverNote}
                  style={{
                    border: '1px solid #C4B5FD',
                    background: '#FFFFFF',
                    color: '#6847F5',
                    borderRadius: '8px',
                    padding: '4px 10px',
                    fontSize: '11px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}
                >
                  <Copy size={12} />
                  <span>{copiedPitch ? 'Copied!' : 'Copy Pitch'}</span>
                </button>
              </div>
              <pre
                style={{
                  margin: 0,
                  whiteSpace: 'pre-wrap',
                  fontFamily: 'inherit',
                  fontSize: '11.5px',
                  lineHeight: 1.5,
                  color: '#334155'
                }}
              >
                {generatedCoverNote}
              </pre>
            </div>

            <div className="jm-modal-tracker-box">
              <label>Application Tracking Status:</label>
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
                      {status}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="jm-modal-actions">
              {onNavigate && (
                <>
                  <button
                    type="button"
                    className="jm-modal-outline-btn"
                    onClick={() => {
                      setSelectedJobId(null);
                      onNavigate('learning');
                    }}
                  >
                    <BookOpen size={15} />
                    <span>Close Skill Gaps (7-Day Plan)</span>
                  </button>

                  <button
                    type="button"
                    className="jm-modal-outline-btn"
                    onClick={() => {
                      setSelectedJobId(null);
                      onNavigate('interviews');
                    }}
                  >
                    <Target size={15} />
                    <span>Practice Interview</span>
                  </button>
                </>
              )}

              <button
                type="button"
                className="jm-modal-apply-btn"
                onClick={() => {
                  handleSetApplicationStatus(selectedJobModal.id, 'Applied');
                  setSelectedJobId(null);
                }}
              >
                <span>Mark as Applied</span>
                <ArrowRight size={15} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default JobMatching;