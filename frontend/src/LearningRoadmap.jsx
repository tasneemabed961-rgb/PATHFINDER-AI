import React, { useState, useMemo, useEffect } from 'react';
import {
  BookOpen,
  Play,
  Code2,
  CheckCircle2,
  Circle,
  ChevronRight,
  Sparkles,
  Calendar,
  ExternalLink,
  Award,
  ArrowRight,
  RotateCcw,
  Target,
  Clock,
  Layers
} from 'lucide-react';
import { resolveUserDomain } from './utils/domainEngine';
import './LearningRoadmap.css';

const STATIC_ROADMAP_TRACKS = {
  sql: {
    id: 'sql',
    title: 'SQL Basics & Databases',
    tag: 'COURSERA · IBM · CISCO',
    duration: '7 Days · 35 mins/day',
    description: 'Master relational querying, filtering, aggregations, and table joins using certified industry resources.',
    days: [
      {
        day: 1,
        title: 'Introduction to SQL',
        summary: 'Understand relational tables, primary keys, data types, and basic SELECT queries.',
        task: 'Write 5 basic SELECT queries to retrieve specific columns from a Users and Orders table.',
        duration: '30 mins',
        resources: [
          { title: 'Databases and SQL for Data Science', type: 'Coursera · IBM', tag: 'Certified Course', url: 'https://www.coursera.org/learn/sql-data-science' },
          { title: 'SQL Essentials & Relational Concepts', type: 'Cisco Networking Academy', tag: 'Cisco Skills For All', url: 'https://www.netacad.com/catalogs/learn/data-science' },
          { title: 'Introduction to Transact-SQL', type: 'Microsoft Learn', tag: 'Official Sandbox Lab', url: 'https://learn.microsoft.com/en-us/training/modules/introduction-to-transact-sql/' }
        ]
      },
      {
        day: 2,
        title: 'Filtering and Sorting',
        summary: 'Filter rows using WHERE, AND/OR, IN, LIKE, and organize results with ORDER BY and LIMIT.',
        task: 'Filter high-value customer orders from the last 30 days and sort them from highest to lowest.',
        duration: '35 mins',
        resources: [
          { title: 'SQL for Data Science (UC Davis)', type: 'Coursera', tag: 'Filtering Module', url: 'https://www.coursera.org/learn/sql-for-data-science' },
          { title: 'Sort and Filter Query Results', type: 'Microsoft Learn', tag: 'Interactive Module', url: 'https://learn.microsoft.com/en-us/training/modules/sort-filter-queries/' },
          { title: 'Relational Database Certification', type: 'freeCodeCamp', tag: 'Hands-on SQL Lab', url: 'https://www.freecodecamp.org/learn/relational-database/' }
        ]
      },
      {
        day: 3,
        title: 'Aggregate Functions (GROUP BY)',
        summary: 'Summarize datasets with COUNT, SUM, AVG, MIN, MAX, and filter groups using HAVING.',
        task: 'Calculate total revenue and average order size per product category using GROUP BY and HAVING.',
        duration: '40 mins',
        resources: [
          { title: 'Data Analysis with SQL', type: 'Coursera · Google', tag: 'Google Data Analytics', url: 'https://www.coursera.org/professional-certificates/google-data-analytics' },
          { title: 'Data Analytics Essentials', type: 'Cisco Networking Academy', tag: 'Cisco Certified Path', url: 'https://www.netacad.com/courses/data-analytics-essentials' },
          { title: 'Summarize Data with Aggregations', type: 'Microsoft Learn', tag: 'Guided Practice', url: 'https://learn.microsoft.com/en-us/training/modules/write-subqueries-transact-sql/' }
        ]
      },
      {
        day: 4,
        title: 'Joins and Relationships',
        summary: 'Combine normalized tables cleanly using INNER JOIN, LEFT JOIN, and foreign key relationships.',
        task: 'Join Students, Enrollments, and Courses tables to generate a complete student transcript report.',
        duration: '45 mins',
        resources: [
          { title: 'Relational Database Design & Joins', type: 'Coursera · IBM', tag: 'IBM Data Engineering', url: 'https://www.coursera.org/professional-certificates/ibm-data-engineer' },
          { title: 'Query Multiple Tables with Joins', type: 'Microsoft Learn', tag: 'Official Documentation', url: 'https://learn.microsoft.com/en-us/training/modules/query-multiple-tables-with-joins/' },
          { title: 'CS50 Introduction to Databases with SQL', type: 'edX · Harvard', tag: 'Harvard University Lab', url: 'https://cs50.harvard.edu/sql/' }
        ]
      },
      {
        day: 5,
        title: 'Practice Exercises',
        summary: 'Apply subqueries, CASE statements, and multi-condition filtering on realistic business datasets.',
        task: 'Solve 6 mixed interview-style SQL queries combining joins, grouping, and conditional logic.',
        duration: '40 mins',
        resources: [
          { title: 'SQL for Data Analysis', type: 'Udacity', tag: 'Industry Case Studies', url: 'https://www.udacity.com/course/sql-for-data-analysis--ud198' },
          { title: 'IBM SkillsBuild Data Fundamentals', type: 'IBM SkillsBuild', tag: 'Verified Credential', url: 'https://skillsbuild.org/students/course-catalog/data-analytics' },
          { title: 'SQL Technical Assessment Prep', type: 'HackerRank', tag: 'Certified Skill Test', url: 'https://www.hackerrank.com/domains/sql' }
        ]
      },
      {
        day: 6,
        title: 'Mini Project',
        summary: 'Design a compact E-Commerce or University database schema and run analytical KPI queries.',
        task: 'Create 3 linked tables, insert sample records, and write 4 analytical queries for top customers.',
        duration: '50 mins',
        resources: [
          { title: 'Capstone: Analyzing Real-World Datasets', type: 'Coursera · IBM', tag: 'Guided Project', url: 'https://www.coursera.org/learn/sql-data-science' },
          { title: 'Build a Celestial Bodies Database', type: 'freeCodeCamp', tag: 'PostgreSQL Project', url: 'https://www.freecodecamp.org/learn/relational-database/' },
          { title: 'CS50 SQL Final Project Guide', type: 'edX · Harvard', tag: 'Schema Architecture', url: 'https://cs50.harvard.edu/sql/project/' }
        ]
      },
      {
        day: 7,
        title: 'Retake Skill Assessment',
        summary: 'Validate your progress in Skill Testing and unlock higher mastery levels on your Skill Tree.',
        task: 'Complete your diagnostic assessment in Skill Testing and verify your radar chart boost.',
        duration: '20 mins',
        isAssessmentDay: true,
        resources: [
          { title: 'Cisco Data Analytics Badge Overview', type: 'Cisco Networking Academy', tag: 'Career Credential', url: 'https://www.netacad.com/courses/data-analytics-essentials' },
          { title: 'Google Data Analytics Certificate', type: 'Coursera · Google', tag: 'Portfolio Credential', url: 'https://www.coursera.org/professional-certificates/google-data-analytics' },
          { title: 'PATHFINDER Diagnostic Skill Test', type: 'PATHFINDER Assessment', tag: 'Verify Radar Score', isInternalTest: true }
        ]
      }
    ]
  },

  python: {
    id: 'python',
    title: 'Python & Problem Solving',
    tag: 'CISCO · COURSERA · HARVARD CS50',
    duration: '7 Days · 40 mins/day',
    description: 'Sharpen functions, data structures, OOP, and clean Python coding with official Cisco and university courses.',
    days: [
      {
        day: 1,
        title: 'Functions & Control Flow',
        summary: 'Write clean modular functions using conditionals, loops, and defensive input validation.',
        task: 'Build 4 utility functions handling edge cases like empty lists and invalid inputs.',
        duration: '35 mins',
        resources: [
          { title: 'Python Essentials 1 (PCAP Aligned)', type: 'Cisco Networking Academy', tag: 'Official Cisco Course', url: 'https://www.netacad.com/courses/python-essentials-1' },
          { title: 'Programming for Everybody (Python)', type: 'Coursera · U. of Michigan', tag: 'Dr. Charles Severance', url: 'https://www.coursera.org/learn/python' },
          { title: 'CS50 Introduction to Programming with Python', type: 'edX · Harvard', tag: 'Harvard Lecture & Lab', url: 'https://cs50.harvard.edu/python/' }
        ]
      },
      {
        day: 2,
        title: 'Lists, Tuples & Dictionaries',
        summary: 'Choose optimal built-in data structures for fast lookups, frequency counting, and grouping.',
        task: 'Implement a character frequency counter and a category total aggregator using dictionaries.',
        duration: '40 mins',
        resources: [
          { title: 'Python Data Structures', type: 'Coursera · U. of Michigan', tag: 'Certified Specialization', url: 'https://www.coursera.org/learn/python-data' },
          { title: 'Python Essentials 1: Data Collections', type: 'Cisco Networking Academy', tag: 'Interactive Labs', url: 'https://www.netacad.com/courses/python-essentials-1' },
          { title: 'Scientific Computing with Python', type: 'freeCodeCamp', tag: 'Data Structures Track', url: 'https://www.freecodecamp.org/learn/scientific-computing-with-python/' }
        ]
      },
      {
        day: 3,
        title: 'Object-Oriented Design',
        summary: 'Structure reusable classes with __init__, encapsulation, and clear domain methods.',
        task: 'Create a TaskManager class supporting adding, completing, and filtering active tasks.',
        duration: '45 mins',
        resources: [
          { title: 'Python Essentials 2 (OOP & Modules)', type: 'Cisco Networking Academy', tag: 'Cisco Badge Track', url: 'https://www.netacad.com/courses/python-essentials-2' },
          { title: 'Object-Oriented Python Programming', type: 'Coursera · U. of London', tag: 'University Course', url: 'https://www.coursera.org/specializations/object-oriented-programming' },
          { title: 'CS50P Object-Oriented Programming', type: 'edX · Harvard', tag: 'Problem Set 8', url: 'https://cs50.harvard.edu/python/weeks/8/' }
        ]
      },
      {
        day: 4,
        title: 'Error Handling & Testing',
        summary: 'Protect functions with try/except blocks and write automated assert unit tests.',
        task: 'Write unit tests with assert statements covering normal and boundary test cases.',
        duration: '35 mins',
        resources: [
          { title: 'Crash Course on Python', type: 'Coursera · Google', tag: 'Google IT Automation', url: 'https://www.coursera.org/learn/python-crash-course' },
          { title: 'CS50P Exceptions & Unit Tests', type: 'edX · Harvard', tag: 'Pytest & Assertions', url: 'https://cs50.harvard.edu/python/weeks/5/' },
          { title: 'Python Essentials 2: Exceptions', type: 'Cisco Networking Academy', tag: 'Cisco Lab Environment', url: 'https://www.netacad.com/courses/python-essentials-2' }
        ]
      },
      {
        day: 5,
        title: 'Algorithmic Problem Solving',
        summary: 'Apply two-pointer merging, set-based pair lookup, and dynamic programming memoization.',
        task: 'Optimize a target-sum pair finder from O(n²) nested loops to O(n) using a Python set.',
        duration: '45 mins',
        resources: [
          { title: 'Algorithms Specialization (Stanford)', type: 'Coursera · Stanford', tag: 'Stanford University', url: 'https://www.coursera.org/specializations/algorithms' },
          { title: 'Data Structures & Algorithms in Python', type: 'IBM SkillsBuild', tag: 'IBM Developer Track', url: 'https://skillsbuild.org/' },
          { title: 'Python Problem Solving Drills', type: 'HackerRank', tag: 'Certified Challenges', url: 'https://www.hackerrank.com/domains/python' }
        ]
      },
      {
        day: 6,
        title: 'Mini Project',
        summary: 'Combine data parsing, classes, and summary statistics into a complete Python application.',
        task: 'Build a Student Grade Analyzer that computes averages, outliers, and passing distributions.',
        duration: '50 mins',
        resources: [
          { title: 'Python Project for Data Science', type: 'Coursera · IBM', tag: 'IBM Hands-on Project', url: 'https://www.coursera.org/learn/python-project-for-data-science' },
          { title: 'CS50P Final Project Specification', type: 'edX · Harvard', tag: 'Capstone Guidelines', url: 'https://cs50.harvard.edu/python/project/' },
          { title: 'Python Capstone Projects', type: 'freeCodeCamp', tag: 'Certification Projects', url: 'https://www.freecodecamp.org/learn/scientific-computing-with-python/' }
        ]
      },
      {
        day: 7,
        title: 'Retake Skill Assessment',
        summary: 'Test your upgraded Python skills in Skill Testing and unlock the next proficiency tier.',
        task: 'Take your specialization coding exam in Skill Testing and track your new score.',
        duration: '20 mins',
        isAssessmentDay: true,
        resources: [
          { title: 'Cisco Python Institute Prep', type: 'Cisco Networking Academy', tag: 'PCEP / PCAP Track', url: 'https://www.netacad.com/courses/python-essentials-2' },
          { title: 'Google IT Automation with Python', type: 'Coursera · Google', tag: 'Professional Certificate', url: 'https://www.coursera.org/professional-certificates/google-it-automation' },
          { title: 'PATHFINDER Diagnostic Skill Test', type: 'PATHFINDER Assessment', tag: 'Verify Radar Score', isInternalTest: true }
        ]
      }
    ]
  },

  interview: {
    id: 'interview',
    title: 'Career Communication & STAR Prep',
    tag: 'COURSERA · IBM SKILLSBUILD · LINKEDIN',
    duration: '7 Days · 35 mins/day',
    description: 'Strengthen structured communication, portfolio storytelling, and interview readiness across any domain.',
    days: [
      {
        day: 1,
        title: 'Core Domain Pitch & Positioning',
        summary: 'Craft a clear 60-second professional introduction highlighting your strengths and specialization.',
        task: 'Write and rehearse a concise introduction tailored to your target role and field of study.',
        duration: '35 mins',
        resources: [
          { title: 'Successful Career Development', type: 'Coursera · U. System of Georgia', tag: 'Interview Mastery', url: 'https://www.coursera.org/learn/career-success' },
          { title: 'Professional Skills & Communication', type: 'IBM SkillsBuild', tag: 'Workplace Readiness', url: 'https://skillsbuild.org/students/course-catalog/professional-skills' },
          { title: 'HR Mock Interview Practice', type: 'PATHFINDER Simulator', tag: 'Test Your Introduction', isInternalInterview: true }
        ]
      },
      {
        day: 2,
        title: 'STAR Behavioral Storytelling',
        summary: 'Structure teamwork, leadership, and problem-solving stories with Situation, Task, Action, Result.',
        task: 'Outline 3 real examples from university projects or coursework showing measurable impact.',
        duration: '35 mins',
        resources: [
          { title: 'Interviewing and Resume Writing', type: 'Coursera · U. of Maryland', tag: 'Career Specialization', url: 'https://www.coursera.org/specializations/resume-writing-interviewing' },
          { title: 'LinkedIn Career & Interview Prep', type: 'LinkedIn Learning', tag: 'Expert Frameworks', url: 'https://www.linkedin.com/learning/topics/job-interviewing' },
          { title: 'HR Mock Interview Session', type: 'PATHFINDER Simulator', tag: 'Practice STAR Answers', isInternalInterview: true }
        ]
      },
      {
        day: 3,
        title: 'Critical Thinking & Case Scenarios',
        summary: 'Break down ambiguous problems into clear diagnostic steps and actionable recommendations.',
        task: 'Complete 3 domain-specific questions in the AI Interview Simulator with structured reasoning.',
        duration: '40 mins',
        resources: [
          { title: 'Critical Thinking Skills for the Professional', type: 'Coursera · UC Davis', tag: 'Analytical Frameworks', url: 'https://www.coursera.org/learn/critical-thinking-skills' },
          { title: 'Problem Solving & Decision Making', type: 'IBM SkillsBuild', tag: 'Verified Credential', url: 'https://skillsbuild.org/' },
          { title: 'Domain Interview Practice', type: 'PATHFINDER Simulator', tag: 'Written or Voice Mode', isInternalInterview: true }
        ]
      },
      {
        day: 4,
        title: 'Workplace Collaboration & Feedback',
        summary: 'Communicate clearly across diverse teams, manage deadlines, and respond constructively to feedback.',
        task: 'Practice answering conflict resolution and deadline prioritization questions in Voice mode.',
        duration: '30 mins',
        resources: [
          { title: 'Teamwork Skills: Communicating Effectively', type: 'Coursera · U. of Colorado', tag: 'Collaboration Track', url: 'https://www.coursera.org/learn/teamwork-skills-effective-communication' },
          { title: 'Agile & Cross-Functional Workflows', type: 'IBM SkillsBuild', tag: 'Modern Workplace', url: 'https://skillsbuild.org/' },
          { title: 'Voice Interview Practice', type: 'PATHFINDER Simulator', tag: 'Mic & Transcript Mode', isInternalInterview: true }
        ]
      },
      {
        day: 5,
        title: 'Practice Exercises: Written & Voice',
        summary: 'Combine written and voice mock questions under realistic clarity and concept criteria.',
        task: 'Score 75+ on at least 3 consecutive questions in the AI Interview Simulator.',
        duration: '40 mins',
        resources: [
          { title: 'The Art of Job Interviewing', type: 'edX', tag: 'Interactive Practice', url: 'https://www.edx.org/learn/job-interviews' },
          { title: 'Communication Strategies for a Virtual Age', type: 'Coursera · U. of Toronto', tag: 'Executive Presence', url: 'https://www.coursera.org/learn/communication-strategies-virtual-age' },
          { title: 'Full Mock Interview Run', type: 'PATHFINDER Simulator', tag: 'Complete 5 Questions', isInternalInterview: true }
        ]
      },
      {
        day: 6,
        title: 'Mini Project: Portfolio & Case Pitch',
        summary: 'Present methodology, challenges solved, and outcomes in your academic or personal portfolio.',
        task: 'Deliver a 5-question full simulation run covering both domain depth and teamwork.',
        duration: '40 mins',
        resources: [
          { title: 'Personal Branding & Portfolio Building', type: 'Coursera · U. of Virginia', tag: 'Portfolio Showcase', url: 'https://www.coursera.org/learn/personal-branding' },
          { title: 'Coursera Career Academy', type: 'Coursera', tag: 'Role-Based Certificates', url: 'https://www.coursera.org/career-academy' },
          { title: 'Verified Digital Portfolio', type: 'PATHFINDER Portfolio', tag: 'Review Your Credentials', isInternalTest: true }
        ]
      },
      {
        day: 7,
        title: 'Retake Skill Assessment',
        summary: 'Re-evaluate your overall readiness across Skill Testing and Skill Tree benchmarks.',
        task: 'Complete your assessment check and review your updated Radar Chart scores.',
        duration: '20 mins',
        isAssessmentDay: true,
        resources: [
          { title: 'Coursera Career Academy', type: 'Coursera', tag: 'Role-Based Certificates', url: 'https://www.coursera.org/career-academy' },
          { title: 'IBM SkillsBuild Credentials', type: 'IBM SkillsBuild', tag: 'Digital Badges', url: 'https://skillsbuild.org/' },
          { title: 'PATHFINDER Diagnostic Skill Test', type: 'PATHFINDER Assessment', tag: 'Verify Radar Score', isInternalTest: true }
        ]
      }
    ]
  }
};

function buildCustomDomainTrack(domain) {
  const fieldLabel = domain.displayTitle || domain.title;
  const s1 = domain.skills[0] || `${fieldLabel} Foundations`;
  const s2 = domain.skills[1] || `${fieldLabel} Methodology`;
  const s3 = domain.skills[2] || `${fieldLabel} Analysis`;
  const s4 = domain.skills[3] || 'Professional Communication';
  const queryEncoded = encodeURIComponent(fieldLabel);

  return {
    id: `domain_${domain.id}`,
    title: `${fieldLabel} Mastery Track`,
    tag: `TAILORED FOR ${fieldLabel.toUpperCase()}`,
    duration: '7 Days · 35 mins/day',
    description: `Build core competencies in ${fieldLabel}, practice applied case tasks, and validate your readiness.`,
    days: [
      {
        day: 1,
        title: `${s1} Foundations`,
        summary: `Review key terminology, core principles, and foundational frameworks in ${fieldLabel}.`,
        task: `Summarize 3 essential principles in ${s1} and write a practical real-world example for each.`,
        duration: '35 mins',
        resources: [
          { title: `${fieldLabel} Specialization Courses`, type: 'Coursera', tag: 'University & Industry', url: `https://www.coursera.org/search?query=${queryEncoded}` },
          { title: `${fieldLabel} Professional Courses`, type: 'edX', tag: 'Academic Track', url: `https://www.edx.org/search?q=${queryEncoded}` },
          { title: `Beginner ${fieldLabel} Assessment`, type: 'PATHFINDER Assessment', tag: 'Diagnostic Check', isInternalTest: true }
        ]
      },
      {
        day: 2,
        title: `${s2} & Applied Techniques`,
        summary: `Deepen your practical execution in ${s2} using standard workflows and quality criteria.`,
        task: `Complete a structured exercise applying ${s2} to a realistic ${fieldLabel} scenario.`,
        duration: '40 mins',
        resources: [
          { title: `Applied ${s2} Workshops`, type: 'Coursera', tag: 'Hands-On Module', url: `https://www.coursera.org/search?query=${encodeURIComponent(s2)}` },
          { title: `${fieldLabel} Essential Training`, type: 'LinkedIn Learning', tag: 'Industry Skills', url: `https://www.linkedin.com/learning/search?keywords=${queryEncoded}` },
          { title: `${fieldLabel} Mock Interview`, type: 'PATHFINDER Simulator', tag: 'Practice Explaining Concepts', isInternalInterview: true }
        ]
      },
      {
        day: 3,
        title: `${s3} & Case Evaluation`,
        summary: `Learn how specialists in ${fieldLabel} evaluate evidence, diagnose issues, and justify decisions.`,
        task: `Analyze a sample ${fieldLabel} case study and outline 3 clear, evidence-backed recommendations.`,
        duration: '40 mins',
        resources: [
          { title: `Critical Analysis in ${fieldLabel}`, type: 'Coursera', tag: 'Analytical Track', url: `https://www.coursera.org/search?query=${encodeURIComponent(s3)}` },
          { title: 'Critical Thinking & Problem Solving', type: 'IBM SkillsBuild', tag: 'Verified Credential', url: 'https://skillsbuild.org/' },
          { title: `Intermediate ${fieldLabel} Exam`, type: 'PATHFINDER Assessment', tag: 'Level 2 Challenge', isInternalTest: true }
        ]
      },
      {
        day: 4,
        title: `${s4} & Stakeholder Clarity`,
        summary: `Translate specialized ${fieldLabel} insights into clear, persuasive written and spoken communication.`,
        task: `Practice answering 3 ${fieldLabel} questions in Voice mode focusing on clarity and structure.`,
        duration: '35 mins',
        resources: [
          { title: 'Effective Professional Communication', type: 'Coursera', tag: 'Communication Track', url: 'https://www.coursera.org/learn/wharton-communication-skills' },
          { title: 'Professional Skills & Workplace Readiness', type: 'IBM SkillsBuild', tag: 'Digital Badge', url: 'https://skillsbuild.org/students/course-catalog/professional-skills' },
          { title: 'Voice Interview Simulator', type: 'PATHFINDER Simulator', tag: 'Mic & Transcript Practice', isInternalInterview: true }
        ]
      },
      {
        day: 5,
        title: `Practice Drills in ${fieldLabel}`,
        summary: `Reinforce speed, accuracy, and domain depth across mixed conceptual and practical scenarios.`,
        task: `Complete a full set of ${fieldLabel} questions in the Interview Simulator and aim for 75%+ average.`,
        duration: '40 mins',
        resources: [
          { title: `Advanced ${fieldLabel} Topics`, type: 'edX', tag: 'University Modules', url: `https://www.edx.org/search?q=${queryEncoded}` },
          { title: `${fieldLabel} Career Pathways`, type: 'Coursera Career Academy', tag: 'Role Preparation', url: 'https://www.coursera.org/career-academy' },
          { title: `${fieldLabel} Interview Practice`, type: 'PATHFINDER Simulator', tag: 'Written & Voice', isInternalInterview: true }
        ]
      },
      {
        day: 6,
        title: `Mini Project: ${fieldLabel} Portfolio Piece`,
        summary: `Synthesize your skills into a concrete deliverable you can showcase in your Verified Digital Portfolio.`,
        task: `Draft a complete ${fieldLabel} case brief or project summary and add it to your Profile credentials.`,
        duration: '50 mins',
        resources: [
          { title: `${fieldLabel} Guided Projects`, type: 'Coursera', tag: 'Portfolio Project', url: `https://www.coursera.org/search?query=${queryEncoded}%20project` },
          { title: 'Personal Branding & Portfolio Showcase', type: 'Coursera', tag: 'Career Readiness', url: 'https://www.coursera.org/learn/personal-branding' },
          { title: `Advanced ${fieldLabel} Exam`, type: 'PATHFINDER Assessment', tag: 'Level 3 Challenge', isInternalTest: true }
        ]
      },
      {
        day: 7,
        title: 'Retake Skill Assessment',
        summary: `Validate your ${fieldLabel} progress in Skill Testing and unlock higher mastery tiers on your Skill Tree.`,
        task: `Complete your diagnostic assessment in Skill Testing and verify your updated radar chart score.`,
        duration: '20 mins',
        isAssessmentDay: true,
        resources: [
          { title: `${fieldLabel} Professional Certificates`, type: 'Coursera', tag: 'Career Credential', url: `https://www.coursera.org/search?query=${queryEncoded}` },
          { title: 'IBM SkillsBuild Credentials', type: 'IBM SkillsBuild', tag: 'Digital Badges', url: 'https://skillsbuild.org/' },
          { title: 'PATHFINDER Diagnostic Skill Test', type: 'PATHFINDER Assessment', tag: 'Verify Radar Score', isInternalTest: true }
        ]
      }
    ]
  };
}

const STORAGE_KEY = 'pathfinder_learning_roadmap_v2';

function LearningRoadmap({ onNavigate }) {
  const savedUser = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem('pathfinder_user')) || {};
    } catch {
      return {};
    }
  }, []);

  const domain = useMemo(() => resolveUserDomain(savedUser), [savedUser]);

  const roadmapTracks = useMemo(() => {
    const customDomainTrack = buildCustomDomainTrack(domain);
    const isTechDomain = [
      'softwareEngineering',
      'data',
      'cybersecurity',
      'informationTechnology'
    ].includes(domain.id);

    if (isTechDomain) {
      return {
        [customDomainTrack.id]: customDomainTrack,
        sql: STATIC_ROADMAP_TRACKS.sql,
        python: STATIC_ROADMAP_TRACKS.python,
        interview: STATIC_ROADMAP_TRACKS.interview
      };
    }

    return {
      [customDomainTrack.id]: customDomainTrack,
      interview: STATIC_ROADMAP_TRACKS.interview
    };
  }, [domain]);

  const defaultTrackId = useMemo(() => {
    if (domain.id === 'data' || domain.id === 'managementInformationSystems') {
      return roadmapTracks.sql ? 'sql' : `domain_${domain.id}`;
    }
    if (domain.id === 'softwareEngineering') {
      return 'python';
    }
    return `domain_${domain.id}`;
  }, [domain, roadmapTracks]);

  const [savedState, setSavedState] = useState(() => {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (raw && raw.tracks) return raw;
    } catch {
      return null;
    }
    return {
      activeTrack: defaultTrackId,
      tracks: {
        [defaultTrackId]: { completedDays: [1], selectedDay: 2 },
        sql: { completedDays: [1], selectedDay: 2 },
        python: { completedDays: [1], selectedDay: 2 },
        interview: { completedDays: [1], selectedDay: 2 }
      }
    };
  });

  const activeTrackId =
    savedState.activeTrack && roadmapTracks[savedState.activeTrack]
      ? savedState.activeTrack
      : defaultTrackId;

  const currentTrack =
    roadmapTracks[activeTrackId] || Object.values(roadmapTracks)[0];

  const trackProgress = savedState.tracks?.[activeTrackId] || {
    completedDays: [],
    selectedDay: 1
  };

  const completedDays = trackProgress.completedDays || [];
  const selectedDayNum = trackProgress.selectedDay || 1;

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(savedState));
    } catch (error) {
      console.error('Could not save learning roadmap:', error);
    }
  }, [savedState]);

  const handleSelectTrack = (trackId) => {
    setSavedState((prev) => ({
      ...prev,
      activeTrack: trackId
    }));
  };

  const handleSelectDay = (dayNum) => {
    setSavedState((prev) => ({
      ...prev,
      tracks: {
        ...prev.tracks,
        [activeTrackId]: {
          ...trackProgress,
          selectedDay: dayNum
        }
      }
    }));
  };

  const handleToggleDayComplete = (dayNum, event) => {
    if (event) event.stopPropagation();

    const exists = completedDays.includes(dayNum);
    const updatedCompleted = exists
      ? completedDays.filter((d) => d !== dayNum)
      : [...completedDays, dayNum].sort((a, b) => a - b);

    const nextUnfinished = currentTrack.days.find(
      (d) => !updatedCompleted.includes(d.day)
    );

    setSavedState((prev) => ({
      ...prev,
      tracks: {
        ...prev.tracks,
        [activeTrackId]: {
          completedDays: updatedCompleted,
          selectedDay:
            !exists && nextUnfinished ? nextUnfinished.day : dayNum
        }
      }
    }));
  };

  const handleResetTrack = () => {
    setSavedState((prev) => ({
      ...prev,
      tracks: {
        ...prev.tracks,
        [activeTrackId]: {
          completedDays: [],
          selectedDay: 1
        }
      }
    }));
  };

  const activeDayObj =
    currentTrack.days.find((d) => d.day === selectedDayNum) || currentTrack.days[0];

  const completionPercent = Math.round(
    (completedDays.length / currentTrack.days.length) * 100
  );

  const getResourceIcon = (res) => {
    if (res.isInternalTest || res.isInternalInterview) return Code2;
    const provider = String(res.type || '').toLowerCase();
    if (provider.includes('coursera') || provider.includes('edx') || provider.includes('udacity')) {
      return Play;
    }
    return BookOpen;
  };

  const handleOpenResource = (res) => {
    if (res.isInternalTest && onNavigate) {
      onNavigate('assessments');
      return;
    }
    if (res.isInternalInterview && onNavigate) {
      onNavigate('interviews');
      return;
    }
    if (res.url) {
      window.open(res.url, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <div className="roadmap-page-wrapper">
      <div className="rm-bg-glow rm-glow-1" />
      <div className="rm-bg-glow rm-glow-2" />

      <div className="roadmap-container">
        <header className="roadmap-header-card">
          <div className="rm-header-left">
            <div className="rm-eyebrow-pill">
              <Sparkles size={13} />
              <span>PERSONALIZED STUDY PLAN · {(domain.displayTitle || domain.title).toUpperCase()}</span>
            </div>

            <div className="rm-title-row">
              <div className="rm-step-badge">8</div>
              <div>
                <h1 className="rm-page-title">
                  Learning <span>Roadmap</span>
                </h1>
                <p className="rm-page-subtitle">
                  Complete daily tasks tailored to {domain.displayTitle || domain.title} backed by certified courses and hands-on assessments.
                </p>
              </div>
            </div>
          </div>

          <div className="rm-header-right">
            <div className="rm-progress-box">
              <div className="rm-progress-labels">
                <span>PLAN COMPLETION</span>
                <strong>
                  {completedDays.length} / {currentTrack.days.length} Days ({completionPercent}%)
                </strong>
              </div>
              <div className="rm-progress-track">
                <div
                  className="rm-progress-fill"
                  style={{ width: `${completionPercent}%` }}
                />
              </div>
            </div>

            {onNavigate && (
              <button
                type="button"
                className="rm-primary-btn"
                onClick={() => onNavigate('assessments')}
              >
                <Target size={15} />
                <span>Skill Testing</span>
              </button>
            )}
          </div>
        </header>

        <div className="rm-track-switcher-bar">
          <div className="rm-switcher-label">
            <Layers size={15} />
            <span>Focus Track:</span>
          </div>

          <div className="rm-track-pills">
            {Object.values(roadmapTracks).map((track) => (
              <button
                key={track.id}
                type="button"
                className={`rm-track-pill ${activeTrackId === track.id ? 'active' : ''}`}
                onClick={() => handleSelectTrack(track.id)}
              >
                <span>{track.title}</span>
              </button>
            ))}
          </div>

          <button
            type="button"
            className="rm-reset-track-btn"
            onClick={handleResetTrack}
            title="Reset 7-day progress"
          >
            <RotateCcw size={13} />
            <span>Reset</span>
          </button>
        </div>

        <section className="rm-plan-shell">
          <div className="rm-plan-banner">
            <div>
              <span className="rm-plan-tag">{currentTrack.tag}</span>
              <h2 className="rm-plan-heading">
                Your 7-Day Learning Plan – {currentTrack.title}
              </h2>
              <p className="rm-plan-desc">{currentTrack.description}</p>
            </div>

            <div className="rm-plan-meta-pill">
              <Calendar size={14} />
              <span>{currentTrack.duration}</span>
            </div>
          </div>

          <div className="rm-main-grid">
            <div className="rm-days-column">
              <div className="rm-days-list">
                {currentTrack.days.map((item) => {
                  const isDone = completedDays.includes(item.day);
                  const isSelected = item.day === selectedDayNum;

                  return (
                    <div
                      key={item.day}
                      className={`rm-day-row ${isSelected ? 'selected' : ''} ${
                        isDone ? 'completed' : ''
                      }`}
                      onClick={() => handleSelectDay(item.day)}
                    >
                      <button
                        type="button"
                        className="rm-day-check-btn"
                        onClick={(e) => handleToggleDayComplete(item.day, e)}
                        aria-label={`Mark Day ${item.day} as ${
                          isDone ? 'incomplete' : 'complete'
                        }`}
                      >
                        {isDone ? (
                          <CheckCircle2 size={22} className="icon-done" />
                        ) : isSelected ? (
                          <span className="icon-current-dot" />
                        ) : (
                          <Circle size={22} className="icon-pending" />
                        )}
                      </button>

                      <div className="rm-day-text">
                        <span className="rm-day-number">Day {item.day}</span>
                        <strong className="rm-day-title">{item.title}</strong>
                      </div>

                      <div className="rm-day-right">
                        <span className="rm-day-time">
                          <Clock size={12} /> {item.duration}
                        </span>
                        <ChevronRight
                          size={18}
                          className={`rm-day-arrow ${isSelected ? 'active' : ''}`}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="rm-day-detail-card">
                <div className="rm-detail-top">
                  <div>
                    <span className="rm-detail-kicker">
                      DAY {activeDayObj.day} FOCUS · {activeDayObj.duration}
                    </span>
                    <h3>{activeDayObj.title}</h3>
                  </div>

                  <button
                    type="button"
                    className={`rm-complete-toggle-btn ${
                      completedDays.includes(activeDayObj.day) ? 'is-done' : ''
                    }`}
                    onClick={(e) => handleToggleDayComplete(activeDayObj.day, e)}
                  >
                    <CheckCircle2 size={15} />
                    <span>
                      {completedDays.includes(activeDayObj.day)
                        ? 'Completed'
                        : 'Mark Day Complete'}
                    </span>
                  </button>
                </div>

                <p className="rm-detail-summary">{activeDayObj.summary}</p>

                <div className="rm-daily-task-box">
                  <strong>Today's Action Task:</strong>
                  <span>{activeDayObj.task}</span>
                </div>

                {activeDayObj.isAssessmentDay && onNavigate && (
                  <button
                    type="button"
                    className="rm-retake-cta-btn"
                    onClick={() => onNavigate('assessments')}
                  >
                    <Award size={16} />
                    <span>Launch Skill Assessment Now</span>
                    <ArrowRight size={15} />
                  </button>
                )}
              </div>
            </div>

            <aside className="rm-resources-column">
              <div className="rm-resources-card">
                <div className="rm-resources-header">
                  <h3>Recommended Resources</h3>
                  <span>Day {activeDayObj.day}</span>
                </div>

                <div className="rm-resources-list">
                  {activeDayObj.resources.map((res, index) => {
                    const IconComp = getResourceIcon(res);
                    return (
                      <button
                        key={index}
                        type="button"
                        className="rm-resource-item"
                        onClick={() => handleOpenResource(res)}
                      >
                        <div className="rm-res-icon">
                          <IconComp size={19} />
                        </div>

                        <div className="rm-res-info">
                          <strong>{res.title}</strong>
                          <span className="rm-res-type">{res.type}</span>
                          <small>{res.tag}</small>
                        </div>

                        <ExternalLink size={15} className="rm-res-ext" />
                      </button>
                    );
                  })}
                </div>

                <div className="rm-resources-footer-note">
                  <Sparkles size={15} />
                  <span>
                    Verified courses from Coursera, edX, IBM SkillsBuild, LinkedIn Learning & PATHFINDER Assessments.
                  </span>
                </div>

                {onNavigate && (
                  <div className="rm-quick-nav-stack">
                    <button
                      type="button"
                      className="rm-secondary-nav-btn"
                      onClick={() => onNavigate('skilltree')}
                    >
                      <span>View Skill Tree Progress</span>
                      <ArrowRight size={14} />
                    </button>

                    <button
                      type="button"
                      className="rm-secondary-nav-btn"
                      onClick={() => onNavigate('dashboard')}
                    >
                      <span>Back to Dashboard</span>
                      <ArrowRight size={14} />
                    </button>
                  </div>
                )}
              </div>
            </aside>
          </div>
        </section>
      </div>
    </div>
  );
}

export default LearningRoadmap;