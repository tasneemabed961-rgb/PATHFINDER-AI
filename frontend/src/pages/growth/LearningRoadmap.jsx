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
  Layers,
  Brain,
  FileText,
  ShieldCheck,
  HelpCircle
} from 'lucide-react';
import { resolveUserDomain } from '../../utils/domainEngine';
import {
  getProfileApi,
  getAssessmentsApi,
  getInterviewsApi,
  getRoadmapApi,
  saveRoadmapApi
} from '../../utils/api';
import { useLanguage } from '../../utils/i18n';
import './LearningRoadmap.css';

const REQUIRED_WATCH_SECONDS = 30;

async function translateRoadmapTextAr(text) {
  if (!text) return '';
  const key = `pf_rm_ar_${text}`;
  const cached = sessionStorage.getItem(key);
  if (cached) return cached;

  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=ar&dt=t&q=${encodeURIComponent(text)}`;
    const res = await fetch(url);
    const data = await res.json();
    const translated = Array.isArray(data?.[0])
      ? data[0].map((part) => part[0]).join('')
      : text;
    if (translated) {
      sessionStorage.setItem(key, translated);
      return translated;
    }
  } catch {
    // Fallback to original text
  }
  return text;
}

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
        checkpoint: {
          question: 'Which SQL clause specifies which columns to retrieve from a table?',
          options: ['SELECT', 'UPDATE', 'GROUP BY'],
          correctIndex: 0
        },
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
        checkpoint: {
          question: 'How do you sort query results from highest value to lowest value in SQL?',
          options: ['SORT BY price HIGH', 'ORDER BY price DESC', 'FILTER BY price TOP'],
          correctIndex: 1
        },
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
        checkpoint: {
          question: 'Which clause filters aggregated groups created by GROUP BY?',
          options: ['WHERE', 'HAVING', 'DISTINCT'],
          correctIndex: 1
        },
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
        checkpoint: {
          question: 'Which JOIN returns all rows from the left table even if there is no match in the right table?',
          options: ['INNER JOIN', 'LEFT JOIN', 'CROSS JOIN'],
          correctIndex: 1
        },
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
        checkpoint: {
          question: 'Which SQL expression allows conditional if/else logic inside a SELECT statement?',
          options: ['CASE WHEN ... THEN ... END', 'IF_SWITCH()', 'LOOP UNTIL'],
          correctIndex: 0
        },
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
        checkpoint: {
          question: 'What enforces referential integrity between a child table and a parent table?',
          options: ['FOREIGN KEY', 'AUTO_INCREMENT', 'VARCHAR(255)'],
          correctIndex: 0
        },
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
        checkpoint: {
          question: 'What is the primary goal of retaking your diagnostic skill test after a 7-day sprint?',
          options: ['Measure verified competency growth on your Skill Radar', 'Delete previous profile skills', 'Reset account XP'],
          correctIndex: 0
        },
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
        checkpoint: {
          question: 'Which keyword is used to define a reusable function in Python?',
          options: ['func', 'def', 'define'],
          correctIndex: 1
        },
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
        checkpoint: {
          question: 'Which Python data structure stores key-value pairs with O(1) average lookup time?',
          options: ['list', 'tuple', 'dict'],
          correctIndex: 2
        },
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
        checkpoint: {
          question: 'What is the special constructor method called automatically when instantiating a Python class?',
          options: ['__init__', '__start__', '__newclass__'],
          correctIndex: 0
        },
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
        checkpoint: {
          question: 'Which block catches and handles runtime exceptions gracefully in Python?',
          options: ['catch', 'except', 'rescue'],
          correctIndex: 1
        },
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
        checkpoint: {
          question: 'What is the time complexity of checking membership (`x in seen_set`) in a Python set?',
          options: ['O(1) average', 'O(n²)', 'O(n log n)'],
          correctIndex: 0
        },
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
        checkpoint: {
          question: 'Why should core logic be separated into functions/classes in a capstone project?',
          options: ['Easier testing, reuse, and maintainability', 'It makes files larger', 'Python forbids global code'],
          correctIndex: 0
        },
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
        checkpoint: {
          question: 'What happens on your Skill Tree when you pass higher assessment tiers?',
          options: ['Your radar proficiency & readiness score increase', 'Your badges are locked', 'Your roadmap resets'],
          correctIndex: 0
        },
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
        checkpoint: {
          question: 'What makes a 60-second professional pitch effective in an interview?',
          options: ['Connecting your background, key skills, and measurable impact to the role', 'Reciting your entire birth history', 'Speaking as fast as possible without structure'],
          correctIndex: 0
        },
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
        checkpoint: {
          question: 'What does the "R" stand for in the STAR behavioral interview framework?',
          options: ['Result (quantifiable outcome)', 'Reason', 'Requirement'],
          correctIndex: 0
        },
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
        checkpoint: {
          question: 'When facing an unfamiliar technical or business case in an interview, what is the best first step?',
          options: ['Clarify constraints, state assumptions, and break down the problem systematically', 'Say "I do not know" immediately', 'Guess randomly without explaining'],
          correctIndex: 0
        },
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
        checkpoint: {
          question: 'How should you frame a past team disagreement during an HR interview?',
          options: ['Focus on active listening, objective compromise, and shared project delivery', 'Blame your teammates entirely', 'Claim you never work with others'],
          correctIndex: 0
        },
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
        checkpoint: {
          question: 'Why is practicing both Written and Voice interview modes valuable?',
          options: ['Builds both structured conciseness and real-time spoken fluency', 'They use identical grading without rubric checks', 'Only written mode matters'],
          correctIndex: 0
        },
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
        checkpoint: {
          question: 'What transforms a university project into a strong recruiter-ready portfolio case?',
          options: ['Documenting the problem, architecture/method, challenges overcome, and measurable results', 'Only pasting raw unformatted code', 'Leaving out your personal contribution'],
          correctIndex: 0
        },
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
        checkpoint: {
          question: 'How does completing the 7-day communication sprint impact your PATHFINDER profile?',
          options: ['Boosts Communication & Adaptability scores on your Skill Radar', 'Removes your certificates', 'Resets your interview history'],
          correctIndex: 0
        },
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
        checkpoint: {
          question: `Why is mastering ${s1} foundational before tackling advanced ${fieldLabel} tasks?`,
          options: [
            'It establishes core standards, terminology, and reliable troubleshooting habits',
            'Foundations are optional in professional roles',
            'It replaces practical projects'
          ],
          correctIndex: 0
        },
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
        checkpoint: {
          question: `What best demonstrates real competency in ${s2}?`,
          options: [
            'Applying structured workflows to solve a realistic scenario with verifiable output',
            'Memorizing definitions without hands-on application',
            'Skipping validation steps'
          ],
          correctIndex: 0
        },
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
        checkpoint: {
          question: `How do senior ${fieldLabel} specialists justify technical or operational decisions?`,
          options: [
            'By comparing trade-offs using measurable evidence and risk analysis',
            'By choosing the fastest option without testing',
            'By ignoring edge cases'
          ],
          correctIndex: 0
        },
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
        checkpoint: {
          question: 'What makes a specialist explanation effective for non-technical stakeholders?',
          options: [
            'Connecting technical findings directly to business impact and clear next steps',
            'Using heavy jargon without context',
            'Avoiding clear recommendations'
          ],
          correctIndex: 0
        },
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
        checkpoint: {
          question: 'Why are timed practice drills essential before real job interviews?',
          options: [
            'They sharpen structured recall and reduce hesitation under pressure',
            'They replace building real projects',
            'They are only useful for beginners'
          ],
          correctIndex: 0
        },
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
        checkpoint: {
          question: 'What gives recruiters immediate confidence in a portfolio deliverable?',
          options: [
            'Clear problem statement, documented implementation, and verified results',
            'A blank repository link',
            'Unverified claims without evidence'
          ],
          correctIndex: 0
        },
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
        checkpoint: {
          question: 'How is your updated Skill Readiness calculated after completing this 7-day plan?',
          options: [
            'Combined from verified exam levels, interview scores, and profile skills',
            'Chosen randomly',
            'Fixed permanently at 50%'
          ],
          correctIndex: 0
        },
        resources: [
          { title: `${fieldLabel} Professional Certificates`, type: 'Coursera', tag: 'Career Credential', url: `https://www.coursera.org/search?query=${queryEncoded}` },
          { title: 'IBM SkillsBuild Credentials', type: 'IBM SkillsBuild', tag: 'Digital Badges', url: 'https://skillsbuild.org/' },
          { title: 'PATHFINDER Diagnostic Skill Test', type: 'PATHFINDER Assessment', tag: 'Verify Radar Score', isInternalTest: true }
        ]
      }
    ]
  };
}

const STORAGE_KEY = 'pathfinder_learning_roadmap_v5';

function LearningRoadmap({ onNavigate }) {
  const { isAr } = useLanguage();

  const [userProfile, setUserProfile] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('pathfinder_user')) || {};
    } catch {
      return {};
    }
  });

  const [aiGapInsight, setAiGapInsight] = useState({
    recommendedTrackId: null,
    reason: ''
  });

  const domain = useMemo(() => resolveUserDomain(userProfile), [userProfile]);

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
    if (aiGapInsight.recommendedTrackId && roadmapTracks[aiGapInsight.recommendedTrackId]) {
      return aiGapInsight.recommendedTrackId;
    }
    if (domain.id === 'data' || domain.id === 'managementInformationSystems') {
      return roadmapTracks.sql ? 'sql' : `domain_${domain.id}`;
    }
    if (domain.id === 'softwareEngineering') {
      return 'python';
    }
    return `domain_${domain.id}`;
  }, [domain, roadmapTracks, aiGapInsight]);

  const [savedState, setSavedState] = useState(() => {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (raw && raw.tracks) return raw;
    } catch {
      return null;
    }
    return {
      activeTrack: null,
      tracks: {},
      notes: {},
      watchSeconds: {},
      quizAnswers: {}
    };
  });

  const [openedResources, setOpenedResources] = useState({});
  const [activeWatchKey, setActiveWatchKey] = useState(null);
  const [validationAlert, setValidationAlert] = useState('');
  const [translatedTrackContent, setTranslatedTrackContent] = useState(null);

  useEffect(() => {
    if (!activeWatchKey) return;
    const timer = setInterval(() => {
      setSavedState((prev) => ({
        ...prev,
        watchSeconds: {
          ...(prev.watchSeconds || {}),
          [activeWatchKey]: Math.min(300, (prev.watchSeconds?.[activeWatchKey] || 0) + 1)
        }
      }));
    }, 1000);
    return () => clearInterval(timer);
  }, [activeWatchKey]);

  useEffect(() => {
    const token = localStorage.getItem('pathfinder_token');
    if (!token) return;

    Promise.allSettled([
      getProfileApi(),
      getAssessmentsApi(),
      getInterviewsApi(),
      getRoadmapApi()
    ]).then(([profRes, assessRes, intRes, roadRes]) => {
      let currentProf = userProfile;
      if (profRes.status === 'fulfilled' && profRes.value?.user) {
        currentProf = profRes.value.user;
        setUserProfile(currentProf);
        localStorage.setItem('pathfinder_user', JSON.stringify(currentProf));
      }

      const resolvedDom = resolveUserDomain(currentProf);
      const customId = `domain_${resolvedDom.id}`;
      const passedExams = assessRes.status === 'fulfilled' ? Number(assessRes.value?.summary?.totalPassed || 0) : 0;
      const interviewAnswered = intRes.status === 'fulfilled' ? Number(intRes.value?.summary?.totalAnswered || 0) : 0;
      const interviewAvg = intRes.status === 'fulfilled' ? Number(intRes.value?.summary?.averageScore || 0) : 0;

      const userSkillsLower = (Array.isArray(currentProf.skills) ? currentProf.skills : [])
        .map((s) => (typeof s === 'string' ? s : s.name || '').toLowerCase());
      const hasSqlSkill = userSkillsLower.some((s) => s.includes('sql') || s.includes('database'));

      if (interviewAnswered === 0 || interviewAvg < 70) {
        setAiGapInsight({
          recommendedTrackId: 'interview',
          reason:
            interviewAnswered === 0
              ? 'AI Gap Diagnosis: 0 AI Interview sessions recorded. Complete this sprint to close your Communication gap.'
              : `AI Gap Diagnosis: Your Interview average is ${interviewAvg}%. Master STAR & Voice clarity to hit 85%.`
        });
      } else if (passedExams < 2) {
        setAiGapInsight({
          recommendedTrackId: customId,
          reason: `AI Gap Diagnosis: ${passedExams} exam level(s) passed. Complete this track to unlock higher ${resolvedDom.displayTitle || resolvedDom.title} tiers.`
        });
      } else if (!hasSqlSkill && STATIC_ROADMAP_TRACKS.sql) {
        setAiGapInsight({
          recommendedTrackId: 'sql',
          reason: 'AI Gap Diagnosis: Strengthening SQL & Database querying will boost your technical readiness score.'
        });
      } else {
        setAiGapInsight({
          recommendedTrackId: customId,
          reason: `AI Career Coach: Tailored daily mastery plan for ${resolvedDom.displayTitle || resolvedDom.title}.`
        });
      }

      if (roadRes.status === 'fulfilled' && roadRes.value?.tracks && Object.keys(roadRes.value.tracks).length > 0) {
        setSavedState((prev) => ({
          ...prev,
          tracks: {
            ...prev.tracks,
            ...roadRes.value.tracks
          }
        }));
      }
    });
  }, []);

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

  const activeDayObj =
    currentTrack.days.find((d) => d.day === selectedDayNum) || currentTrack.days[0];

  // Auto-translate active track & day content when Arabic is active
  useEffect(() => {
    if (!isAr || !currentTrack || !activeDayObj) {
      setTranslatedTrackContent(null);
      return;
    }

    let cancelled = false;
    Promise.all([
      translateRoadmapTextAr(currentTrack.title),
      translateRoadmapTextAr(currentTrack.description),
      Promise.all(currentTrack.days.map((d) => translateRoadmapTextAr(d.title))),
      translateRoadmapTextAr(activeDayObj.summary),
      translateRoadmapTextAr(activeDayObj.task),
      activeDayObj.checkpoint
        ? translateRoadmapTextAr(activeDayObj.checkpoint.question)
        : Promise.resolve(''),
      activeDayObj.checkpoint
        ? Promise.all(activeDayObj.checkpoint.options.map((o) => translateRoadmapTextAr(o)))
        : Promise.resolve([]),
      aiGapInsight.reason ? translateRoadmapTextAr(aiGapInsight.reason) : Promise.resolve('')
    ]).then(([trackTitleAr, trackDescAr, dayTitlesAr, summaryAr, taskAr, cpQAr, cpOptsAr, reasonAr]) => {
      if (!cancelled) {
        setTranslatedTrackContent({
          trackTitle: trackTitleAr,
          trackDesc: trackDescAr,
          dayTitles: dayTitlesAr,
          summary: summaryAr,
          task: taskAr,
          checkpointQuestion: cpQAr,
          checkpointOptions: cpOptsAr,
          reason: reasonAr
        });
      }
    });

    return () => {
      cancelled = true;
    };
  }, [isAr, currentTrack.id, selectedDayNum, aiGapInsight.reason]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(savedState));
    } catch (error) {
      console.error('Could not save learning roadmap:', error);
    }
  }, [savedState]);

  const handleSelectTrack = (trackId) => {
    setValidationAlert('');
    setActiveWatchKey(null);
    setSavedState((prev) => ({
      ...prev,
      activeTrack: trackId
    }));
  };

  const handleSelectDay = (dayNum) => {
    setValidationAlert('');
    setActiveWatchKey(null);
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

  const currentDayKey = `${activeTrackId}_${selectedDayNum}`;
  const currentDayNote = savedState.notes?.[currentDayKey] || '';
  const watchedSecondsToday = savedState.watchSeconds?.[currentDayKey] || 0;
  const selectedQuizAnswer = savedState.quizAnswers?.[currentDayKey];

  const handleNoteChange = (val) => {
    setValidationAlert('');
    setSavedState((prev) => ({
      ...prev,
      notes: {
        ...(prev.notes || {}),
        [currentDayKey]: val
      }
    }));
  };

  const handleSelectQuizOption = (optionIdx) => {
    setValidationAlert('');
    setSavedState((prev) => ({
      ...prev,
      quizAnswers: {
        ...(prev.quizAnswers || {}),
        [currentDayKey]: optionIdx
      }
    }));
  };

  const handleToggleDayComplete = (dayNum, event) => {
    if (event) event.stopPropagation();

    const exists = completedDays.includes(dayNum);

    if (!exists) {
      const dayKey = `${activeTrackId}_${dayNum}`;
      const dayObj = currentTrack.days.find((d) => d.day === dayNum);
      const secondsSpent = savedState.watchSeconds?.[dayKey] || 0;
      const noteText = (savedState.notes?.[dayKey] || '').trim();
      const quizPick = savedState.quizAnswers?.[dayKey];
      const quizPassed = dayObj?.checkpoint ? quizPick === dayObj.checkpoint.correctIndex : true;

      if (secondsSpent < REQUIRED_WATCH_SECONDS) {
        handleSelectDay(dayNum);
        setValidationAlert(
          isAr
            ? `الخطوة 1 مطلوبة: افتح أي درس أو مصدر تعليمي على اليسار وادرس لمدة ${REQUIRED_WATCH_SECONDS} ثانية على الأقل (${secondsSpent}ث / ${REQUIRED_WATCH_SECONDS}ث مكتملة).`
            : `Step 1 Required: Open any lesson/video on the right and study for at least ${REQUIRED_WATCH_SECONDS}s (${secondsSpent}s / ${REQUIRED_WATCH_SECONDS}s completed).`
        );
        return;
      }

      if (noteText.length < 12) {
        handleSelectDay(dayNum);
        setValidationAlert(
          isAr
            ? 'الخطوة 2 مطلوبة: اكتب ملخصاً موجزاً (12 حرفاً على الأقل) في خانة "ما الذي فهمته" لتأكيد استيعابك.'
            : 'Step 2 Required: Write a brief summary (at least 12 characters) in "What I Understood" to verify your takeaway.'
        );
        return;
      }

      if (!quizPassed) {
        handleSelectDay(dayNum);
        setValidationAlert(
          isAr
            ? `الخطوة 3 مطلوبة: أجب بشكل صحيح على سؤال التحقق السريع لإتمام اليوم ${dayNum}.`
            : `Step 3 Required: Answer the 1-Question Quick Checkpoint correctly to unlock Day ${dayNum} completion.`
        );
        return;
      }
    }

    setValidationAlert('');
    const updatedCompleted = exists
      ? completedDays.filter((d) => d !== dayNum)
      : [...completedDays, dayNum].sort((a, b) => a - b);

    const nextUnfinished = currentTrack.days.find(
      (d) => !updatedCompleted.includes(d.day)
    );

    const nextSelected = !exists && nextUnfinished ? nextUnfinished.day : dayNum;

    setSavedState((prev) => ({
      ...prev,
      tracks: {
        ...prev.tracks,
        [activeTrackId]: {
          completedDays: updatedCompleted,
          selectedDay: nextSelected
        }
      }
    }));

    const token = localStorage.getItem('pathfinder_token');
    if (token) {
      saveRoadmapApi({
        trackId: activeTrackId,
        completedDays: updatedCompleted,
        selectedDay: nextSelected,
        dayCompletedJustNow: !exists
      }).catch(() => {});
    }
  };

  const handleResetTrack = () => {
    setValidationAlert('');
    setActiveWatchKey(null);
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

    const token = localStorage.getItem('pathfinder_token');
    if (token) {
      saveRoadmapApi({
        trackId: activeTrackId,
        completedDays: [],
        selectedDay: 1,
        dayCompletedJustNow: false
      }).catch(() => {});
    }
  };

  const completionPercent = Math.round(
    (completedDays.length / currentTrack.days.length) * 100
  );

  const trackXpEarned = completedDays.length * 15;

  const isWatchVerified = watchedSecondsToday >= REQUIRED_WATCH_SECONDS;
  const isSummaryVerified = currentDayNote.trim().length >= 12;
  const isQuizVerified = activeDayObj.checkpoint
    ? selectedQuizAnswer === activeDayObj.checkpoint.correctIndex
    : true;
  const isDayReadyToVerify = isWatchVerified && isSummaryVerified && isQuizVerified;

  const getResourceIcon = (res) => {
    if (res.isInternalTest || res.isInternalInterview) return Code2;
    const provider = String(res.type || '').toLowerCase();
    if (provider.includes('coursera') || provider.includes('edx') || provider.includes('udacity')) {
      return Play;
    }
    return BookOpen;
  };

  const handleOpenResource = (res, index) => {
    setValidationAlert('');
    const resKey = `${activeTrackId}_${selectedDayNum}_${index}`;
    setOpenedResources((prev) => ({ ...prev, [resKey]: true }));
    setActiveWatchKey(`${activeTrackId}_${selectedDayNum}`);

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

  const activeTrackTitle =
    isAr && translatedTrackContent ? translatedTrackContent.trackTitle : currentTrack.title;
  const activeTrackDesc =
    isAr && translatedTrackContent ? translatedTrackContent.trackDesc : currentTrack.description;
  const activeDayTitle =
    isAr && translatedTrackContent?.dayTitles?.[activeDayObj.day - 1]
      ? translatedTrackContent.dayTitles[activeDayObj.day - 1]
      : activeDayObj.title;
  const activeDaySummary =
    isAr && translatedTrackContent ? translatedTrackContent.summary : activeDayObj.summary;
  const activeDayTask =
    isAr && translatedTrackContent ? translatedTrackContent.task : activeDayObj.task;
  const activeCpQuestion =
    isAr && translatedTrackContent?.checkpointQuestion
      ? translatedTrackContent.checkpointQuestion
      : activeDayObj.checkpoint?.question;
  const activeCpOptions =
    isAr && translatedTrackContent?.checkpointOptions?.length
      ? translatedTrackContent.checkpointOptions
      : activeDayObj.checkpoint?.options || [];

  return (
    <div className="roadmap-page-wrapper" dir={isAr ? 'rtl' : 'ltr'}>
      <div className="rm-bg-glow rm-glow-1" />
      <div className="rm-bg-glow rm-glow-2" />

      <div className="roadmap-container">
        <header className="roadmap-header-card">
          <div className="rm-header-left">
            <div className="rm-eyebrow-pill">
              <Sparkles size={13} />
              <span>
                {isAr
                  ? `خطة الدراسة الذكية · ${domain.displayTitle || domain.title}`
                  : `AI STUDY PLAN · ${(domain.displayTitle || domain.title).toUpperCase()}`}
              </span>
            </div>

            <div className="rm-title-row">
              <div className="rm-step-badge">
                <Calendar size={20} />
              </div>
              <div>
                <h1 className="rm-page-title">
                  {isAr ? (
                    <>
                      خريطة <span>التعلم الذكية</span>
                    </>
                  ) : (
                    <>
                      Learning <span>Roadmap</span>
                    </>
                  )}
                </h1>
                <p className="rm-page-subtitle">
                  {isAr
                    ? translatedTrackContent?.reason ||
                      `خطط دراسية مخصصة لمدة 7 أيام لتخصص ${domain.displayTitle || domain.title} مع مساقات معتمدة.`
                    : aiGapInsight.reason ||
                      `Personalized 7-day study sprints tailored to ${domain.displayTitle || domain.title} with verified courses.`}
                </p>
              </div>
            </div>
          </div>

          <div className="rm-header-right">
            <div className="rm-progress-box">
              <div className="rm-progress-labels">
                <span>
                  {isAr
                    ? `إنجاز الخطة · +${trackXpEarned} XP`
                    : `PLAN COMPLETION · +${trackXpEarned} XP`}
                </span>
                <strong>
                  {isAr
                    ? `${completedDays.length} / ${currentTrack.days.length} أيام (${completionPercent}%)`
                    : `${completedDays.length} / ${currentTrack.days.length} Days (${completionPercent}%)`}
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
                <span>{isAr ? 'اختبار المهارات' : 'Skill Testing'}</span>
              </button>
            )}
          </div>
        </header>

        <div className="rm-track-switcher-bar">
          <div className="rm-switcher-label">
            <Layers size={15} />
            <span>{isAr ? 'المسار المركّز:' : 'Focus Track:'}</span>
          </div>

          <div className="rm-track-pills">
            {Object.values(roadmapTracks).map((track) => {
              const isAiRecommended = aiGapInsight.recommendedTrackId === track.id;
              return (
                <button
                  key={track.id}
                  type="button"
                  className={`rm-track-pill ${activeTrackId === track.id ? 'active' : ''}`}
                  onClick={() => handleSelectTrack(track.id)}
                >
                  <span>
                    {track.title}
                    {isAiRecommended ? (isAr ? ' ★ ترشيح AI' : ' ★ AI Pick') : ''}
                  </span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            className="rm-reset-track-btn"
            onClick={handleResetTrack}
            title={isAr ? 'إعادة ضبط تقدم الـ 7 أيام' : 'Reset 7-day progress'}
          >
            <RotateCcw size={13} />
            <span>{isAr ? 'إعادة ضبط' : 'Reset'}</span>
          </button>
        </div>

        <section className="rm-plan-shell">
          <div className="rm-plan-banner">
            <div>
              <span className="rm-plan-tag">{currentTrack.tag}</span>
              <h2 className="rm-plan-heading">
                {isAr
                  ? `خطتك الدراسية لـ 7 أيام – ${activeTrackTitle}`
                  : `Your 7-Day Learning Plan – ${currentTrack.title}`}
              </h2>
              <p className="rm-plan-desc">{activeTrackDesc}</p>
            </div>

            <div className="rm-plan-meta-pill">
              <Calendar size={14} />
              <span>{currentTrack.duration}</span>
            </div>
          </div>

          <div className="rm-main-grid">
            <div className="rm-days-column">
              <div className="rm-days-list">
                {currentTrack.days.map((item, idx) => {
                  const isDone = completedDays.includes(item.day);
                  const isSelected = item.day === selectedDayNum;
                  const itemTitle =
                    isAr && translatedTrackContent?.dayTitles?.[idx]
                      ? translatedTrackContent.dayTitles[idx]
                      : item.title;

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
                        <span className="rm-day-number">
                          {isAr ? `اليوم ${item.day}` : `Day ${item.day}`}
                        </span>
                        <strong className="rm-day-title">{itemTitle}</strong>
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
                      {isAr
                        ? `تركيز اليوم ${activeDayObj.day} · ${activeDayObj.duration}`
                        : `DAY ${activeDayObj.day} FOCUS · ${activeDayObj.duration}`}
                    </span>
                    <h3>{activeDayTitle}</h3>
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
                        ? isAr
                          ? 'مكتمل (+15 XP)'
                          : 'Completed (+15 XP)'
                        : isDayReadyToVerify
                        ? isAr
                          ? 'تأكيد وإتمام (+15 XP)'
                          : 'Verify & Complete (+15 XP)'
                        : isAr
                        ? 'أكمل الخطوات الـ 3 أدناه'
                        : 'Complete 3 Steps Below'}
                    </span>
                  </button>
                </div>

                {validationAlert && (
                  <div
                    style={{
                      background: '#FEF3C7',
                      border: '1px solid #F59E0B',
                      color: '#92400E',
                      padding: '10px 13px',
                      borderRadius: '10px',
                      fontSize: '12px',
                      fontWeight: 600,
                      marginBottom: '12px'
                    }}
                  >
                    {validationAlert}
                  </div>
                )}

                <p className="rm-detail-summary">{activeDaySummary}</p>

                <div className="rm-daily-task-box">
                  <strong>{isAr ? 'مهمة اليوم العملية:' : "Today's Action Task:"}</strong>
                  <span>{activeDayTask}</span>
                </div>

                <div
                  style={{
                    marginTop: '14px',
                    padding: '14px',
                    borderRadius: '14px',
                    background: '#F8F7FF',
                    border: '1.5px solid #DDD6FE',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '12px'
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      fontSize: '12px',
                      fontWeight: 700,
                      color: isWatchVerified ? '#059669' : '#101F55'
                    }}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                      <ShieldCheck size={15} color={isWatchVerified ? '#059669' : '#6847F5'} />
                      {isAr ? '1. التحقق من دراسة الدرس:' : '1. Lesson Watch Verification:'}
                    </span>
                    <span>
                      {isWatchVerified
                        ? isAr
                          ? `✓ تم التحقق (${watchedSecondsToday}ث دراسة)`
                          : `✓ Verified (${watchedSecondsToday}s studied)`
                        : isAr
                        ? `${watchedSecondsToday}ث / ${REQUIRED_WATCH_SECONDS}ث (افتح مصدراً ←)`
                        : `${watchedSecondsToday}s / ${REQUIRED_WATCH_SECONDS}s (Open a resource →)`}
                    </span>
                  </div>

                  <div>
                    <label
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        fontSize: '12px',
                        fontWeight: 700,
                        color: isSummaryVerified ? '#059669' : '#101F55',
                        marginBottom: '5px'
                      }}
                    >
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                        <FileText size={14} color={isSummaryVerified ? '#059669' : '#6847F5'} />
                        {isAr
                          ? '2. ما الذي فهمته (بأسلوبك الخاص):'
                          : '2. What I Understood (In your own words):'}
                      </span>
                      <span>
                        {isSummaryVerified
                          ? isAr
                            ? '✓ محفوظ'
                            : '✓ Saved'
                          : isAr
                          ? '12 حرفاً على الأقل'
                          : 'Min 12 chars'}
                      </span>
                    </label>
                    <textarea
                      rows={2}
                      value={currentDayNote}
                      onChange={(e) => handleNoteChange(e.target.value)}
                      placeholder={
                        isAr
                          ? `اشرح باختصار الفكرة الرئيسية التي تعلمتها في "${activeDayTitle}"...`
                          : `Briefly explain the main concept you learned in "${activeDayObj.title}"...`
                      }
                      style={{
                        width: '100%',
                        borderRadius: '10px',
                        border: '1.5px solid #DDD6FE',
                        padding: '9px 12px',
                        fontFamily: 'inherit',
                        fontSize: '12px',
                        color: '#101F55',
                        background: '#FFFFFF',
                        resize: 'vertical',
                        boxSizing: 'border-box'
                      }}
                    />
                  </div>

                  {activeDayObj.checkpoint && (
                    <div>
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          fontSize: '12px',
                          fontWeight: 700,
                          color: isQuizVerified ? '#059669' : '#101F55',
                          marginBottom: '6px'
                        }}
                      >
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                          <HelpCircle size={14} color={isQuizVerified ? '#059669' : '#6847F5'} />
                          {isAr ? '3. سؤال التحقق السريع:' : '3. Quick Comprehension Check:'}
                        </span>
                        <span>
                          {selectedQuizAnswer === undefined
                            ? isAr
                              ? 'اختر إجابة'
                              : 'Select 1'
                            : isQuizVerified
                            ? isAr
                              ? '✓ إجابة صحيحة'
                              : '✓ Correct'
                            : isAr
                            ? 'حاول مرة أخرى'
                            : 'Try again'}
                        </span>
                      </div>
                      <p style={{ margin: '0 0 8px 0', fontSize: '12px', color: '#475569', fontWeight: 600 }}>
                        {activeCpQuestion}
                      </p>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        {activeCpOptions.map((opt, oIdx) => {
                          const isPicked = selectedQuizAnswer === oIdx;
                          const isRight = oIdx === activeDayObj.checkpoint.correctIndex;
                          let bg = '#FFFFFF';
                          let border = '#DDD6FE';
                          if (isPicked) {
                            bg = isRight ? '#ECFDF5' : '#FEF2F2';
                            border = isRight ? '#10B981' : '#EF4444';
                          }
                          return (
                            <button
                              key={oIdx}
                              type="button"
                              onClick={() => handleSelectQuizOption(oIdx)}
                              style={{
                                textAlign: isAr ? 'right' : 'left',
                                padding: '8px 11px',
                                borderRadius: '9px',
                                border: `1.5px solid ${border}`,
                                background: bg,
                                fontFamily: 'inherit',
                                fontSize: '11.5px',
                                fontWeight: 600,
                                color: '#101F55',
                                cursor: 'pointer'
                              }}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                {activeDayObj.isAssessmentDay && onNavigate && (
                  <button
                    type="button"
                    className="rm-retake-cta-btn"
                    onClick={() => onNavigate('assessments')}
                  >
                    <Award size={16} />
                    <span>
                      {isAr ? 'ابدأ اختبار المهارات الآن' : 'Launch Skill Assessment Now'}
                    </span>
                    <ArrowRight size={15} />
                  </button>
                )}
              </div>
            </div>

            <aside className="rm-resources-column">
              <div className="rm-resources-card">
                <div className="rm-resources-header">
                  <h3>{isAr ? 'المصادر التعليمية الموصى بها' : 'Recommended Resources'}</h3>
                  <span>{isAr ? `اليوم ${activeDayObj.day}` : `Day ${activeDayObj.day}`}</span>
                </div>

                <div className="rm-resources-list">
                  {activeDayObj.resources.map((res, index) => {
                    const IconComp = getResourceIcon(res);
                    const isOpened = !!openedResources[`${activeTrackId}_${activeDayObj.day}_${index}`];
                    return (
                      <button
                        key={index}
                        type="button"
                        className="rm-resource-item"
                        onClick={() => handleOpenResource(res, index)}
                      >
                        <div className="rm-res-icon">
                          <IconComp size={19} />
                        </div>

                        <div className="rm-res-info">
                          <strong>
                            {res.title}{' '}
                            {isOpened ? (isAr ? '✓ قيد الدراسة' : '✓ Studying') : ''}
                          </strong>
                          <span className="rm-res-type">{res.type}</span>
                          <small>{res.tag}</small>
                        </div>

                        <ExternalLink size={15} className="rm-res-ext" />
                      </button>
                    );
                  })}
                </div>

                <div className="rm-resources-footer-note">
                  <Brain size={15} />
                  <span>
                    {isAr
                      ? 'إثبات التعلم ثلاثي الخطوات: ادرس الدرس (+30 ثانية)، اكتب ملخص فهمك، واجتز سؤال التحقق السريع.'
                      : '3-Step Proof of Learning: Watch lesson (30s+), write what you understood, and pass the quick checkpoint.'}
                  </span>
                </div>

                {onNavigate && (
                  <div className="rm-quick-nav-stack">
                    <button
                      type="button"
                      className="rm-secondary-nav-btn"
                      onClick={() => onNavigate('skilltree')}
                    >
                      <span>{isAr ? 'عرض تقدم شجرة المهارات' : 'View Skill Tree Progress'}</span>
                      <ArrowRight size={14} />
                    </button>

                    <button
                      type="button"
                      className="rm-secondary-nav-btn"
                      onClick={() => onNavigate('dashboard')}
                    >
                      <span>{isAr ? 'العودة إلى لوحة التحكم' : 'Back to Dashboard'}</span>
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