import React, { useEffect, useState } from 'react';
import {
  Code2,
  Play,
  Send,
  Clock,
  CheckCircle2,
  AlertCircle,
  Lightbulb,
  ArrowRight,
  Trophy,
  RotateCcw,
  Sparkles,
  Terminal,
  Target,
  Zap,
  Brain,
  ShieldCheck,
  Lock,
  Award
} from 'lucide-react';
import './SkillTesting.css';

const LEVELS = ['Beginner', 'Intermediate', 'Advanced', 'Expert'];
const EXAM_DURATION = 600;
const PASS_SCORE = 70;

/* --------------------------------------------------
   CHALLENGE HELPERS
-------------------------------------------------- */

const pythonQuestion = (title, description, starterCode, keywords, suggestions) => ({
  title,
  description,
  starterCode,
  keywords,
  suggestions,
  language: 'PYTHON'
});

const textQuestion = (title, description, keywords, suggestions) => ({
  title,
  description,
  starterCode: 'Write your answer here...',
  keywords,
  suggestions,
  language: 'TEXT'
});

/* --------------------------------------------------
   SPECIALIZATION EXAM BANKS
   Each specialization has its own questions.
   Every level has two different challenges.
-------------------------------------------------- */

const examBank = {
  informationTechnology: {
    title: 'Information Technology',
    skill: 'Information Technology',
    language: 'TEXT',
    levels: {
      Beginner: [
        textQuestion(
          'Computer Hardware Basics',
          'Explain the main differences between RAM, a hard drive, and a processor. Describe the role of each component.',
          ['ram', 'processor', 'storage', 'memory'],
          ['Explain the purpose of each component.', 'Give a practical example of how they work together.']
        ),
        textQuestion(
          'Operating Systems',
          'Explain what an operating system does and describe at least three important tasks it performs.',
          ['operating system', 'manage', 'hardware', 'applications'],
          ['Mention resource management.', 'Explain how an operating system supports applications.']
        )
      ],
      Intermediate: [
        textQuestion(
          'Network Troubleshooting',
          'A user can connect to Wi-Fi but cannot access websites. Describe the steps you would take to diagnose and solve the problem.',
          ['connection', 'dns', 'ip', 'troubleshoot'],
          ['Check the network connection.', 'Consider DNS and IP configuration.']
        ),
        textQuestion(
          'Database Backup',
          'A small company wants to protect its important files and databases. Propose a backup strategy and explain how recovery would work.',
          ['backup', 'restore', 'schedule', 'recovery'],
          ['Explain backup frequency.', 'Include a recovery and testing plan.']
        )
      ],
      Advanced: [
        textQuestion(
          'Cloud Infrastructure',
          'Design a basic cloud infrastructure for a growing company. Explain how storage, computing, networking, and security would work together.',
          ['cloud', 'storage', 'network', 'security'],
          ['Consider scalability.', 'Explain how security controls protect cloud resources.']
        ),
        textQuestion(
          'IT Incident Management',
          'An organization experiences a major system outage. Describe how you would manage the incident from detection to resolution.',
          ['incident', 'identify', 'priority', 'recovery'],
          ['Prioritize business-critical services.', 'Document the incident and its resolution.']
        )
      ],
      Expert: [
        textQuestion(
          'Enterprise IT Architecture',
          'Propose an IT architecture for an organization with multiple offices, remote employees, and sensitive business data.',
          ['architecture', 'scalability', 'security', 'infrastructure'],
          ['Include network and cloud considerations.', 'Explain how the architecture can grow.']
        ),
        textQuestion(
          'Disaster Recovery Planning',
          'Develop a disaster recovery strategy for a company whose systems must remain available during major technical failures.',
          ['disaster', 'recovery', 'redundancy', 'continuity'],
          ['Discuss redundancy and recovery objectives.', 'Include testing and business continuity.']
        )
      ]
    }
  },

  computerScience: {
    title: 'Computer Science',
    skill: 'Computer Science',
    language: 'PYTHON',
    levels: {
      Beginner: [
        pythonQuestion(
          'Number Classification',
          'Write a Python function that receives a number and returns whether it is positive, negative, or zero.',
          'def classify_number(number):\n    # Write your code here\n    ',
          ['def', 'if', 'return'],
          ['Use conditional statements.', 'Handle all three possible cases.']
        ),
        pythonQuestion(
          'List Statistics',
          'Write a function that receives a list of numbers and returns the smallest and largest values.',
          'def list_statistics(numbers):\n    # Write your code here\n    ',
          ['def', 'min', 'max'],
          ['Use min() and max().', 'Consider an empty list.']
        )
      ],
      Intermediate: [
        pythonQuestion(
          'Frequency Counter',
          'Write a function that counts how many times each character appears in a string.',
          'def character_frequency(text):\n    # Write your code here\n    ',
          ['def', 'for', 'dict'],
          ['Use a dictionary.', 'Update the count for repeated characters.']
        ),
        pythonQuestion(
          'Palindrome Checker',
          'Write a function that checks whether a word is a palindrome, ignoring letter case.',
          'def is_palindrome(word):\n    # Write your code here\n    ',
          ['def', 'return', 'lower'],
          ['Normalize the word first.', 'Compare it with its reversed version.']
        )
      ],
      Advanced: [
        pythonQuestion(
          'Merge Sorted Lists',
          'Write a function that merges two already sorted lists into one sorted list.',
          'def merge_sorted(first, second):\n    # Write your code here\n    ',
          ['def', 'while', 'return'],
          ['Use two indexes.', 'Avoid sorting the entire result again if possible.']
        ),
        pythonQuestion(
          'Graph Traversal',
          'Implement a breadth-first search function that visits the nodes of a graph starting from a given node.',
          'def bfs(graph, start):\n    # Write your code here\n    ',
          ['def', 'queue', 'visited'],
          ['Use a queue.', 'Track visited nodes to avoid repeated visits.']
        )
      ],
      Expert: [
        pythonQuestion(
          'Dynamic Programming',
          'Implement a function that calculates the nth Fibonacci number using dynamic programming.',
          'def fibonacci(n):\n    # Write your code here\n    ',
          ['def', 'return', 'for'],
          ['Store previously calculated values.', 'Avoid unnecessary repeated calculations.']
        ),
        pythonQuestion(
          'Algorithm Optimization',
          'Write an efficient function that finds the first pair of numbers in a list whose sum equals a target value.',
          'def find_pair(numbers, target):\n    # Write your code here\n    ',
          ['def', 'set', 'return'],
          ['Consider using a set for efficient lookup.', 'Handle cases where no pair exists.']
        )
      ]
    }
  },

  softwareEngineering: {
    title: 'Software Engineering',
    skill: 'Software Engineering',
    language: 'PYTHON',
    levels: {
      Beginner: [
        pythonQuestion(
          'Function Design',
          'Create a reusable function that calculates the final price after applying a percentage discount.',
          'def calculate_price(price, discount):\n    # Write your code here\n    ',
          ['def', 'return', 'discount'],
          ['Calculate the discount amount.', 'Return the final price.']
        ),
        pythonQuestion(
          'Input Validation',
          'Write a function that checks whether a username contains at least five characters.',
          'def validate_username(username):\n    # Write your code here\n    ',
          ['def', 'if', 'len'],
          ['Use len() to check the length.', 'Return a clear boolean result.']
        )
      ],
      Intermediate: [
        pythonQuestion(
          'Object-Oriented Design',
          'Create a Book class with a title, author, and a method that displays the book information.',
          'class Book:\n    def __init__(self, title, author):\n        # Write your code here\n        pass\n',
          ['class', 'self', 'def'],
          ['Initialize the object attributes.', 'Create a separate display method.']
        ),
        pythonQuestion(
          'Error Handling',
          'Write a function that safely divides two numbers and handles division by zero using exception handling.',
          'def safe_divide(a, b):\n    # Write your code here\n    ',
          ['def', 'try', 'except'],
          ['Use try and except.', 'Handle a zero divisor clearly.']
        )
      ],
      Advanced: [
        pythonQuestion(
          'API Response Processing',
          'Write a function that receives a list of API response dictionaries and returns the names of successful records.',
          'def successful_names(records):\n    # Write your code here\n    ',
          ['def', 'for', 'if'],
          ['Check the status of each record.', 'Return only the matching names.']
        ),
        pythonQuestion(
          'Unit Testing',
          'Write a simple test function that checks whether a calculate_total function correctly adds two numbers.',
          'def calculate_total(a, b):\n    return a + b\n\n# Write your test here\n',
          ['assert', 'calculate_total', 'test'],
          ['Use assert statements.', 'Test both a normal case and another useful case.']
        )
      ],
      Expert: [
        pythonQuestion(
          'System Design',
          'Design a simple task management service using classes. Include methods for creating, completing, and listing tasks.',
          'class TaskManager:\n    def __init__(self):\n        # Write your code here\n        pass\n',
          ['class', 'def', 'self'],
          ['Separate responsibilities into methods.', 'Choose a suitable data structure.']
        ),
        pythonQuestion(
          'Caching Strategy',
          'Implement a simple cache class that stores key-value pairs and returns stored values when available.',
          'class SimpleCache:\n    def __init__(self):\n        # Write your code here\n        pass\n',
          ['class', 'dict', 'def'],
          ['Use a dictionary for storage.', 'Implement methods to store and retrieve values.']
        )
      ]
    }
  },

  cybersecurity: {
    title: 'Cybersecurity',
    skill: 'Cybersecurity',
    language: 'TEXT',
    levels: {
      Beginner: [
        textQuestion(
          'Password Security',
          'Explain at least three characteristics of a strong password and why each one matters.',
          ['length', 'unique', 'characters', 'password'],
          ['Discuss password length and uniqueness.', 'Explain why predictable passwords are risky.']
        ),
        textQuestion(
          'Phishing Awareness',
          'Describe how you would recognize a phishing email and mention at least three warning signs.',
          ['sender', 'link', 'urgent', 'verify'],
          ['Check the sender address.', 'Avoid suspicious links and unexpected attachments.']
        )
      ],
      Intermediate: [
        textQuestion(
          'Network Security',
          'Explain the difference between a firewall and antivirus software, and give one use case for each.',
          ['firewall', 'traffic', 'antivirus', 'malware'],
          ['Explain what each tool protects.', 'Include a practical example.']
        ),
        textQuestion(
          'Incident Response',
          'A company discovers an infected computer. Describe the first steps you would take to limit the incident.',
          ['isolate', 'investigate', 'contain', 'report'],
          ['Prioritize containment.', 'Document findings and report the incident.']
        )
      ],
      Advanced: [
        textQuestion(
          'Risk Assessment',
          'Describe a basic risk assessment process for a small business and explain how you would prioritize risks.',
          ['identify', 'likelihood', 'impact', 'mitigation'],
          ['Assess likelihood and impact.', 'Recommend suitable mitigation measures.']
        ),
        textQuestion(
          'Access Control',
          'Explain role-based access control (RBAC) and how it can reduce security risks in an organization.',
          ['roles', 'permissions', 'least privilege'],
          ['Explain how roles are assigned.', 'Connect the answer to least privilege.']
        )
      ],
      Expert: [
        textQuestion(
          'Security Architecture',
          'Propose a defense-in-depth strategy for protecting a company network. Explain multiple layers of protection.',
          ['layers', 'monitoring', 'encryption', 'access'],
          ['Include preventive and detective controls.', 'Explain how the layers work together.']
        ),
        textQuestion(
          'Threat Modeling',
          'Describe how you would conduct a threat modeling exercise for a web application and prioritize the findings.',
          ['assets', 'threats', 'vulnerabilities', 'mitigation'],
          ['Identify assets and potential threats.', 'Prioritize vulnerabilities by risk.']
        )
      ]
    }
  },

  data: {
    title: 'Data Science & AI',
    skill: 'Data Science & AI',
    language: 'PYTHON',
    levels: {
      Beginner: [
        pythonQuestion(
          'Calculate an Average',
          'Given the scores [85, 90, 78, 92, 88], calculate and display the average score.',
          'scores = [85, 90, 78, 92, 88]\n\n# Calculate the average\n',
          ['sum', 'len'],
          ['Divide the total by the number of scores.', 'Consider an empty dataset.']
        ),
        pythonQuestion(
          'Find the Highest Score',
          'Analyze the scores [65, 88, 91, 74, 96] and find the highest score.',
          'scores = [65, 88, 91, 74, 96]\n\n# Find the highest score\n',
          ['max', 'print'],
          ['Use max() to identify the highest value.', 'Store the result in a clear variable.']
        )
      ],
      Intermediate: [
        pythonQuestion(
          'Filter Student Scores',
          'Given [55, 72, 90, 48, 83, 67], create a new list containing only scores greater than or equal to 70.',
          'scores = [55, 72, 90, 48, 83, 67]\n\n# Filter passing scores\n',
          ['for', 'if', 'append'],
          ['Use a condition to filter the values.', 'Keep the original list unchanged.']
        ),
        pythonQuestion(
          'Calculate a Median',
          'Write a solution to calculate the median of [12, 5, 8, 20, 15].',
          'numbers = [12, 5, 8, 20, 15]\n\n# Calculate the median\n',
          ['sort', 'len', 'return'],
          ['Sort the values first.', 'Handle odd and even list lengths.']
        )
      ],
      Advanced: [
        pythonQuestion(
          'Analyze Sales Data',
          'Given daily sales [120, 150, 90, 200, 170, 130], calculate the total, average, and highest sale.',
          'sales = [120, 150, 90, 200, 170, 130]\n\n# Analyze the sales data\n',
          ['sum', 'max', 'len'],
          ['Calculate each metric separately.', 'Use meaningful variable names.']
        ),
        pythonQuestion(
          'Group Data',
          'Given a list of transactions with categories, calculate the total amount for each category.',
          'transactions = [("Food", 20), ("Travel", 50), ("Food", 15)]\n\n# Group transaction totals\n',
          ['for', 'dict', 'items'],
          ['Use a dictionary to group totals.', 'Update totals for repeated categories.']
        )
      ],
      Expert: [
        pythonQuestion(
          'Detect Data Outliers',
          'Write a function that identifies values outside 1.5 times the interquartile range (IQR).',
          'def find_outliers(values):\n    # Write your code here\n    ',
          ['def', 'sort', 'return'],
          ['Calculate Q1 and Q3.', 'Use the IQR rule to identify outliers.']
        ),
        pythonQuestion(
          'Data Normalization',
          'Create a function that normalizes numerical values to a range between 0 and 1.',
          'def normalize(values):\n    # Write your code here\n    ',
          ['def', 'min', 'max', 'return'],
          ['Use the minimum and maximum values.', 'Handle the case where all values are equal.']
        )
      ]
    }
  },

  computerEngineering: {
    title: 'Computer Engineering',
    skill: 'Computer Engineering',
    language: 'PYTHON',
    levels: {
      Beginner: [
        pythonQuestion(
          'Binary Conversion',
          'Write a function that converts a positive decimal integer into its binary representation.',
          'def to_binary(number):\n    # Write your code here\n    ',
          ['def', 'bin', 'return'],
          ['Explore Python binary conversion.', 'Return the result in a readable format.']
        ),
        pythonQuestion(
          'Sensor Reading',
          'Given a list of temperature sensor readings, calculate and return the average temperature.',
          'def average_temperature(readings):\n    # Write your code here\n    ',
          ['def', 'sum', 'len'],
          ['Calculate the total readings.', 'Handle an empty list.']
        )
      ],
      Intermediate: [
        pythonQuestion(
          'Digital Logic',
          'Write a function that simulates an AND gate using two boolean inputs.',
          'def and_gate(a, b):\n    # Write your code here\n    ',
          ['def', 'return', 'and'],
          ['Use boolean logic.', 'Test all possible input combinations.']
        ),
        pythonQuestion(
          'Register Simulation',
          'Create a class that represents an 8-bit register with methods to store and read an integer value.',
          'class Register:\n    def __init__(self):\n        # Write your code here\n        pass\n',
          ['class', 'self', 'def'],
          ['Limit values to the 8-bit range.', 'Implement read and write methods.']
        )
      ],
      Advanced: [
        pythonQuestion(
          'Embedded Sensor Monitor',
          'Write a function that receives sensor readings and returns readings above a configurable threshold.',
          'def detect_high_readings(readings, threshold):\n    # Write your code here\n    ',
          ['def', 'for', 'if'],
          ['Compare each reading with the threshold.', 'Return only readings that exceed it.']
        ),
        pythonQuestion(
          'System Resource Monitor',
          'Create a function that receives CPU usage values and identifies whether any value exceeds 90 percent.',
          'def check_cpu_usage(values):\n    # Write your code here\n    ',
          ['def', 'any', 'return'],
          ['Use a condition to detect high usage.', 'Return a clear result.']
        )
      ],
      Expert: [
        pythonQuestion(
          'Device Communication',
          'Design a class that simulates sending and receiving messages between two hardware devices.',
          'class Device:\n    def __init__(self, device_id):\n        # Write your code here\n        pass\n',
          ['class', 'def', 'self'],
          ['Give each device an identifier.', 'Separate sending and receiving operations.']
        ),
        pythonQuestion(
          'Fault Detection',
          'Write a function that analyzes a sequence of system readings and detects consecutive abnormal values.',
          'def detect_faults(readings, threshold):\n    # Write your code here\n    ',
          ['def', 'for', 'return'],
          ['Track consecutive abnormal readings.', 'Avoid treating isolated normal values as faults.']
        )
      ]
    }
  },

  managementInformationSystems: {
    title: 'Management Information Systems',
    skill: 'Management Information Systems',
    language: 'TEXT',
    levels: {
      Beginner: [
        textQuestion(
          'Information Systems Basics',
          'Explain the difference between data and information. Give an example of how a business turns raw data into useful information.',
          ['data', 'information', 'process', 'decision'],
          ['Explain the difference clearly.', 'Give a business example.']
        ),
        textQuestion(
          'Business Databases',
          'Explain why organizations use databases and describe the role of tables, records, and fields.',
          ['database', 'tables', 'records', 'fields'],
          ['Explain how data is organized.', 'Give an example of a business database.']
        )
      ],
      Intermediate: [
        textQuestion(
          'Business Process Analysis',
          'A company processes customer orders manually and often makes mistakes. Explain how you would analyze and improve the process using an information system.',
          ['process', 'workflow', 'automation', 'efficiency'],
          ['Identify the current problems.', 'Explain how automation can improve the workflow.']
        ),
        textQuestion(
          'Database Design',
          'Design a basic database for a university that stores students, courses, and enrollments. Explain the relationships between the tables.',
          ['tables', 'primary key', 'foreign key', 'relationship'],
          ['Identify the main entities.', 'Explain how relationships connect the tables.']
        )
      ],
      Advanced: [
        textQuestion(
          'Business Intelligence',
          'A retail company wants to understand its sales performance. Propose a business intelligence solution and explain which KPIs and reports it should use.',
          ['business intelligence', 'kpi', 'dashboard', 'analysis'],
          ['Choose useful performance indicators.', 'Explain how dashboards support decisions.']
        ),
        textQuestion(
          'ERP Implementation',
          'A growing company plans to introduce an ERP system. Describe the major implementation stages and the risks that should be managed.',
          ['erp', 'implementation', 'training', 'integration'],
          ['Include planning and data migration.', 'Consider user training and system integration.']
        )
      ],
      Expert: [
        textQuestion(
          'Digital Transformation Strategy',
          'Develop a digital transformation strategy for a traditional organization. Include technology selection, process redesign, people, and performance measurement.',
          ['transformation', 'technology', 'process', 'strategy'],
          ['Connect technology to business objectives.', 'Include change management and measurement.']
        ),
        textQuestion(
          'Enterprise Data Governance',
          'Propose a data governance framework for an organization that stores sensitive customer and operational data.',
          ['governance', 'quality', 'privacy', 'security'],
          ['Discuss data ownership and quality.', 'Include access control and privacy.']
        )
      ]
    }
  },

  general: {
    title: 'General Professional Skills',
    skill: 'Professional Skills',
    language: 'TEXT',
    levels: {
      Beginner: [
        textQuestion(
          'Communication Skills',
          'Explain three important elements of clear and professional communication.',
          ['clarity', 'listening', 'respect'],
          ['Include active listening.', 'Explain why clarity matters.']
        ),
        textQuestion(
          'Time Management',
          'Describe how you would organize your tasks when you have several deadlines in the same week.',
          ['prioritize', 'schedule', 'deadline'],
          ['Explain how you prioritize tasks.', 'Include a realistic schedule.']
        )
      ],
      Intermediate: [
        textQuestion(
          'Conflict Resolution',
          'Two teammates disagree about a project decision. Explain how you would help them reach a solution.',
          ['listen', 'communicate', 'solution', 'compromise'],
          ['Listen to both sides.', 'Focus on a shared objective.']
        ),
        textQuestion(
          'Critical Thinking',
          'Describe how you would evaluate an online claim before using it in an important report.',
          ['source', 'evidence', 'verify', 'reliable'],
          ['Check the source credibility.', 'Look for supporting evidence.']
        )
      ],
      Advanced: [
        textQuestion(
          'Leadership',
          'Explain how you would motivate a team facing low morale and a challenging deadline.',
          ['motivate', 'goals', 'support', 'feedback'],
          ['Set clear expectations.', 'Provide support and constructive feedback.']
        ),
        textQuestion(
          'Adaptability',
          'Describe how you would respond when an important project changes direction unexpectedly.',
          ['adapt', 'priorities', 'communicate', 'plan'],
          ['Reassess priorities.', 'Communicate changes clearly.']
        )
      ],
      Expert: [
        textQuestion(
          'Strategic Leadership',
          'Explain how you would lead a diverse team through a major organizational change while maintaining trust and performance.',
          ['vision', 'trust', 'communication', 'change'],
          ['Communicate a clear vision.', 'Build trust through transparency and support.']
        ),
        textQuestion(
          'Complex Problem Solving',
          'Describe a structured approach to solving a complex problem involving multiple stakeholders and conflicting priorities.',
          ['analyze', 'stakeholders', 'prioritize', 'evaluate'],
          ['Understand the different perspectives.', 'Evaluate the impact of each possible solution.']
        )
      ]
    }
  }
};

/* --------------------------------------------------
   PROFILE SPECIALIZATION CONFIGURATION
-------------------------------------------------- */

const specializationConfig = {
  informationTechnology: {
    title: 'Information Technology',
    skill: 'Information Technology',
    skills: ['Networking', 'Linux', 'Cloud Computing', 'Technical Support']
  },
  computerScience: {
    title: 'Computer Science',
    skill: 'Computer Science',
    skills: ['Algorithms', 'Data Structures', 'Python', 'Programming']
  },
  softwareEngineering: {
    title: 'Software Engineering',
    skill: 'Software Engineering',
    skills: ['Software Design', 'React', 'JavaScript', 'Testing']
  },
  cybersecurity: {
    title: 'Cybersecurity',
    skill: 'Cybersecurity',
    skills: ['Network Security', 'Linux', 'Threat Analysis', 'Risk Assessment']
  },
  data: {
    title: 'Data Science & AI',
    skill: 'Data Science & AI',
    skills: ['Python', 'SQL', 'Machine Learning', 'Statistics']
  },
  computerEngineering: {
    title: 'Computer Engineering',
    skill: 'Computer Engineering',
    skills: ['Computer Systems', 'Embedded Systems', 'Programming', 'Hardware']
  },
  managementInformationSystems: {
    title: 'Management Information Systems',
    skill: 'Management Information Systems',
    skills: ['Business Analysis', 'Database Systems', 'Project Management', 'Data Analysis']
  },
  general: {
    title: 'General Professional Skills',
    skill: 'Professional Skills',
    skills: ['Communication', 'Problem Solving', 'Time Management']
  },
  marketing: {
    title: 'Digital Marketing',
    skill: 'Marketing',
    skills: ['SEO', 'Social Media', 'Analytics', 'Content Strategy']
  },
  business: {
    title: 'Business & Management',
    skill: 'Business',
    skills: ['Management', 'Leadership', 'Strategy', 'Decision Making']
  }
};

/* --------------------------------------------------
   USER AND PROGRESS HELPERS
-------------------------------------------------- */

function getUserData() {
  try {
    return JSON.parse(localStorage.getItem('pathfinder_user')) || {};
  } catch {
    return {};
  }
}

function normalizeText(value) {
  return String(value || '').toLowerCase().trim();
}

function getSpecialization(user) {
  const field = normalizeText(
    user.fieldOfStudy ||
    user.specialization ||
    user.selectedSpecialization ||
    user.field ||
    user.major ||
    user.department ||
    user.careerPath ||
    user.interest ||
    ''
  );

  if (field.includes('cyber') || field.includes('security')) {
    return 'cybersecurity';
  }

  if (
    field.includes('data science') ||
    field.includes('artificial intelligence') ||
    field.includes('machine learning') ||
    field === 'ai' ||
    field.includes('data')
  ) {
    return 'data';
  }

  if (
    field.includes('management information systems') ||
    field.includes('information systems')
  ) {
    return 'managementInformationSystems';
  }

  if (field.includes('software engineering')) {
    return 'softwareEngineering';
  }

  if (field.includes('computer science')) {
    return 'computerScience';
  }

  if (field.includes('computer engineering')) {
    return 'computerEngineering';
  }

  if (
    field.includes('information technology') ||
    field === 'it'
  ) {
    return 'informationTechnology';
  }

  if (
    field.includes('marketing') ||
    field.includes('seo') ||
    field.includes('social media')
  ) {
    return 'marketing';
  }

  if (
    field.includes('business') ||
    field.includes('management') ||
    field.includes('administration')
  ) {
    return 'business';
  }

  return 'general';
}

function getSavedProgress(user, specialization) {
  const allProgress = user.assessmentProgress || {};
  const specializationProgress =
    allProgress.specializations?.[specialization] || {};

  return {
    passedLevels: Array.isArray(specializationProgress.passedLevels)
      ? specializationProgress.passedLevels.filter(level => LEVELS.includes(level))
      : [],
    attemptsByLevel: specializationProgress.attemptsByLevel || {}
  };
}

function getUnlockedLevel(passedLevels) {
  const nextLevel = LEVELS.find(level => !passedLevels.includes(level));
  return nextLevel || 'Expert';
}

/* --------------------------------------------------
   ANSWER EVALUATION
-------------------------------------------------- */

function evaluateAnswer(answer, challenge) {
  const cleanAnswer = normalizeText(answer);
  const keywords = challenge.keywords || [];
  const isPython = challenge.language === 'PYTHON';

  // Empty or very short answers always fail.
  if (!cleanAnswer || cleanAnswer.length < 8) {
    return {
      score: 0,
      success: false,
      message: 'Your answer is too short. Please provide a complete solution.'
    };
  }

  let answerToEvaluate = cleanAnswer;
  let hasRealWork = true;

  if (isPython) {
    // Remove comments and empty lines before evaluating the solution.
    const originalLines = String(answer || '').split('\n');

    const meaningfulLines = originalLines
      .map(line => line.trim())
      .filter(line => {
        if (!line) return false;
        if (line.startsWith('#')) return false;
        if (line === 'pass') return false;
        if (line.includes('# Write your code here')) return false;
        if (line.includes('# Calculate')) return false;
        if (line.includes('# Find')) return false;
        if (line.includes('# Filter')) return false;
        if (line.includes('# Analyze')) return false;
        if (line.includes('# Group')) return false;
        return true;
      });

    const starterLines = String(challenge.starterCode || '')
      .split('\n')
      .map(line => line.trim())
      .filter(line => {
        if (!line) return false;
        if (line.startsWith('#')) return false;
        if (line === 'pass') return false;
        return true;
      });

    const userLines = meaningfulLines.filter(line => {
      return !starterLines.includes(line);
    });

    // The student must add actual code, not submit the starter template.
    hasRealWork = userLines.length > 0;

    answerToEvaluate = meaningfulLines.join('\n').toLowerCase();

    if (!hasRealWork || meaningfulLines.length < 2) {
      return {
        score: 0,
        success: false,
        message: 'Your solution is incomplete. You must write actual code instead of submitting the starter template.'
      };
    }

    // A Python solution must contain recognizable code structure.
    const codePatterns = [
      /\bdef\b/,
      /\bclass\b/,
      /\breturn\b/,
      /\bif\b/,
      /\bfor\b/,
      /\bwhile\b/,
      /\btry\b/,
      /\bassert\b/,
      /\bprint\s*\(/,
      /\bsum\s*\(/,
      /\bmax\s*\(/,
      /\bmin\s*\(/,
      /\bsorted\s*\(/,
      /\blen\s*\(/,
      /\bappend\s*\(/,
      /\bself\b/
    ];

    const hasCodeStructure = codePatterns.some(pattern =>
      pattern.test(answerToEvaluate)
    );

    if (!hasCodeStructure) {
      return {
        score: 10,
        success: false,
        message: 'Your answer does not contain a recognizable Python solution. Review the task and write actual Python code.'
      };
    }

    // Very short code is unlikely to solve the requested task.
    if (answerToEvaluate.length < 25) {
      return {
        score: 20,
        success: false,
        message: 'Your code is incomplete. Add the necessary logic to solve the challenge.'
      };
    }
  } else {
    // Written answers must contain enough explanation.
    if (cleanAnswer.length < 120) {
      return {
        score: 20,
        success: false,
        message: 'Your written answer is too short. Explain your approach with more detail and examples.'
      };
    }

    answerToEvaluate = cleanAnswer;
  }

  // Count required concepts found in the submitted answer.
  const matchedKeywords = keywords.filter(keyword => {
    const normalizedKeyword = normalizeText(keyword);
    return normalizedKeyword.length > 0 &&
      answerToEvaluate.includes(normalizedKeyword);
  });

  const totalKeywords = Math.max(keywords.length, 1);
  const matchedCount = matchedKeywords.length;

  const keywordScore = Math.round(
    (matchedCount / totalKeywords) * 100
  );

  // Require at least 80% of the required concepts.
  // This prevents a few matching words from producing a pass.
  const requiredMatches = Math.ceil(totalKeywords * 0.8);

  let score = keywordScore;

  if (isPython) {
    // Python answers must also include enough actual implementation.
    if (matchedCount < requiredMatches) {
      score = Math.min(score, 60);
    }
  } else {
    // Written answers need sufficient concept coverage and explanation.
    if (matchedCount < requiredMatches) {
      score = Math.min(score, 60);
    }

    if (cleanAnswer.length < 180) {
      score = Math.min(score, 65);
    }
  }

  score = Math.max(0, Math.min(100, score));

  // Passing requires both the score and the required concept coverage.
  const success =
    score >= PASS_SCORE &&
    matchedCount >= requiredMatches &&
    (isPython ? hasRealWork : cleanAnswer.length >= 120);

  return {
    score,
    success,
    message: success
      ? 'Great work! You passed this level. The next level is now unlocked.'
      : `You have not passed this level yet. You matched ${matchedCount} out of ${totalKeywords} required concepts. Review the suggestions and try a different exam at the same level.`
  };
}

/* --------------------------------------------------
   MAIN COMPONENT
-------------------------------------------------- */

function SkillTesting({ onNavigate }) {
  const user = getUserData();

  const specialization = getSpecialization(user);
  const config =
    specializationConfig[specialization] ||
    specializationConfig.general;

  const selectedTrack =
    examBank[specialization] || examBank.general;

  const userSkills = config.skills;
  const savedProgress = getSavedProgress(user, specialization);

  const initialLevel = getUnlockedLevel(savedProgress.passedLevels);
  const initialAttempt = savedProgress.attemptsByLevel[initialLevel] || 0;

  const initialChallenges = selectedTrack.levels[initialLevel];
  const initialChallenge =
    initialChallenges[initialAttempt % initialChallenges.length];

  const [passedLevels, setPassedLevels] = useState(
    savedProgress.passedLevels
  );

  const [attemptsByLevel, setAttemptsByLevel] = useState(
    savedProgress.attemptsByLevel
  );

  const [currentLevel, setCurrentLevel] = useState(initialLevel);
  const [challengeIndex, setChallengeIndex] = useState(initialAttempt);
  const [answer, setAnswer] = useState(initialChallenge.starterCode);
  const [timeLeft, setTimeLeft] = useState(EXAM_DURATION);
  const [isStarted, setIsStarted] = useState(false);
  const [runResult, setRunResult] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [submitted, setSubmitted] = useState(false);

  const levelChallenges = selectedTrack.levels[currentLevel];

  const challenge = {
    ...levelChallenges[challengeIndex % levelChallenges.length]
  };

  const unlockedLevel = getUnlockedLevel(passedLevels);
  const allLevelsPassed = passedLevels.length === LEVELS.length;

  const progressPercent =
    ((EXAM_DURATION - timeLeft) / EXAM_DURATION) * 100;

  const isTimeLow = timeLeft <= 60;
  const isPythonExam = challenge.language === 'PYTHON';

  /* Timer starts only after Start Exam. */
  useEffect(() => {
    if (!isStarted || timeLeft <= 0 || submitted) return;

    const timer = setInterval(() => {
      setTimeLeft(previous => {
        if (previous <= 1) return 0;
        return previous - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isStarted, timeLeft, submitted]);

  useEffect(() => {
    if (timeLeft === 0) {
      setIsStarted(false);
    }
  }, [timeLeft]);

  const formatTime = seconds => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    return `${String(minutes).padStart(2, '0')}:${String(
      remainingSeconds
    ).padStart(2, '0')}`;
  };

  /* Save progress separately for each specialization. */
  const saveProgress = (newPassedLevels, newAttempts, result) => {
    const latestUser = getUserData();
    const previousProgress = latestUser.assessmentProgress || {};

    const previousSpecializations =
      previousProgress.specializations &&
      typeof previousProgress.specializations === 'object'
        ? previousProgress.specializations
        : {};

    const updatedSpecializationProgress = {
      passedLevels: newPassedLevels,
      attemptsByLevel: newAttempts,
      latestScore: result.score,
      latestLevel: currentLevel,
      latestSkill: config.skill,
      latestSuccess: result.success,
      submittedAt: new Date().toISOString()
    };

    const updatedProgress = {
      ...previousProgress,
      completed: newPassedLevels.length === LEVELS.length,
      latestScore: result.score,
      challengeType: specialization,
      skill: config.skill,
      specializations: {
        ...previousSpecializations,
        [specialization]: updatedSpecializationProgress
      }
    };

    try {
      localStorage.setItem(
        'pathfinder_user',
        JSON.stringify({
          ...latestUser,
          assessmentProgress: updatedProgress
        })
      );
    } catch (error) {
      console.error('Could not save assessment progress:', error);
    }
  };

  /* Reset the exam and load the requested challenge. */
  const resetExamState = (newLevel, newIndex) => {
    const nextChallenges = selectedTrack.levels[newLevel];
    const nextChallenge =
      nextChallenges[newIndex % nextChallenges.length];

    setCurrentLevel(newLevel);
    setChallengeIndex(newIndex);
    setAnswer(nextChallenge.starterCode);
    setTimeLeft(EXAM_DURATION);
    setIsStarted(false);
    setRunResult('');
    setFeedback(null);
    setSubmitted(false);
  };

  const handleStartExam = () => {
    if (submitted || timeLeft === 0) return;
    setIsStarted(true);
  };

  const handleSelectLevel = level => {
    const levelIndex = LEVELS.indexOf(level);
    const unlockedIndex = LEVELS.indexOf(unlockedLevel);

    if (levelIndex < 0 || levelIndex > unlockedIndex) return;
    if (isStarted || submitted) return;

    const savedAttempt = attemptsByLevel[level] || 0;
    resetExamState(level, savedAttempt);
  };

  const handleRunCode = () => {
    if (!isStarted) {
      setRunResult('Press Start Exam before running your solution.');
      return;
    }

    if (!answer.trim()) {
      setRunResult('Please write your solution before running it.');
      return;
    }

    if (!isPythonExam) {
      setRunResult(
        'This is a written assessment. Submit your answer to receive feedback.'
      );
      return;
    }

    const matched = challenge.keywords.filter(keyword =>
      normalizeText(answer).includes(normalizeText(keyword))
    );

    setRunResult(
      matched.length >= Math.ceil(challenge.keywords.length / 2)
        ? 'Your solution contains several expected elements. Example preview only.'
        : 'Review your solution and make sure it addresses the task requirements.'
    );
  };

  const handleSubmit = () => {
    if (!isStarted && timeLeft !== 0) {
      setFeedback({
        success: false,
        score: 0,
        message: 'Please press Start Exam before submitting your answer.',
        suggestions: ['Start the exam first, then complete your solution.']
      });
      return;
    }

    if (!answer.trim()) {
      setFeedback({
        success: false,
        score: 0,
        message: 'Please enter your answer before submitting.',
        suggestions: ['Write your solution and try again.']
      });
      return;
    }

    const result = evaluateAnswer(answer, challenge);

    /* Every submitted attempt is counted. */
    const updatedAttempts = {
      ...attemptsByLevel,
      [currentLevel]: (attemptsByLevel[currentLevel] || 0) + 1
    };

    const updatedPassedLevels = result.success
      ? Array.from(new Set([...passedLevels, currentLevel]))
      : passedLevels;

    const finalResult = {
      ...result,
      suggestions: challenge.suggestions
    };

    setFeedback(finalResult);
    setSubmitted(true);
    setIsStarted(false);

    setAttemptsByLevel(updatedAttempts);
    setPassedLevels(updatedPassedLevels);

    saveProgress(updatedPassedLevels, updatedAttempts, result);
  };

  /* A failed attempt loads the next different challenge at the same level. */
  const handleTryAgain = () => {
    if (feedback?.success) return;

    const nextAttempt = attemptsByLevel[currentLevel] || 0;
    resetExamState(currentLevel, nextAttempt);
  };

  const handleNextLevel = () => {
    if (!feedback?.success) return;

    const currentIndex = LEVELS.indexOf(currentLevel);
    const nextLevel = LEVELS[currentIndex + 1];

    if (nextLevel && passedLevels.includes(currentLevel)) {
      resetExamState(
        nextLevel,
        attemptsByLevel[nextLevel] || 0
      );
    }
  };

  const handleReset = () => {
    if (isStarted || submitted) return;

    resetExamState(currentLevel, challengeIndex);
  };

  return (
    <div className="skill-testing-page">
      <div className="st-background-glow st-glow-one" />
      <div className="st-background-glow st-glow-two" />

      <div className="st-container">

        {/* HEADER */}
        <header className="st-header">
          <div className="st-header-content">
            <div className="st-eyebrow">
              <Sparkles size={14} />
              <span>YOUR SKILLS, YOUR FUTURE</span>
            </div>

            <h1>
              Skill <span>Testing</span>
            </h1>

            <p>
              Challenge yourself, explore your abilities, and take the next
              step toward your career goals.
            </p>

            <div className="st-header-pills">
              <span><Target size={14} /> Adaptive assessments</span>
              <span><Brain size={14} /> Level-based learning</span>
            </div>
          </div>

          <div className={`st-timer-card ${isTimeLow && isStarted ? 'st-timer-low' : ''}`}>
            <div className="st-timer-top">
              <div className="st-timer-icon">
                <Clock size={20} />
              </div>
              <span>TIME REMAINING</span>
            </div>

            <strong className="st-timer-value">
              {isStarted || submitted ? formatTime(timeLeft) : '10:00'}
            </strong>

            <div className="st-timer-track">
              <div
                className="st-timer-fill"
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            <small>
              {!isStarted && !submitted
                ? 'Timer starts when you begin'
                : timeLeft === 0
                  ? 'Time is up'
                  : isTimeLow
                    ? 'Almost out of time!'
                    : 'Make every minute count'}
            </small>
          </div>
        </header>

        {/* WELCOME */}
        <section className="st-welcome-banner">
          <div className="st-banner-icon">
            <Zap size={23} />
          </div>

          <div className="st-banner-copy">
            <strong>Your adaptive assessment is ready!</strong>
            <span>
              Your exam is selected automatically according to your profile specialization.
            </span>
          </div>

          <div className="st-banner-decoration">
            <Sparkles size={25} />
          </div>
        </section>

        {/* SPECIALIZATION */}
        <section className="st-selection-section">
          <div className="st-section-heading">
            <div>
              <span className="st-section-kicker">STEP 01</span>
              <h2>Your Specialization</h2>
              <p>Your assessment is based on your saved profile information.</p>
            </div>

            <span className="st-choice-count">
              {config.skill.toUpperCase()}
            </span>
          </div>

          <div className="st-skills-strip">
            <div className="st-skills-icon">
              <ShieldCheck size={19} />
            </div>

            <div className="st-skills-content">
              <strong>{config.title}</strong>
              <span>Automatically selected from your profile</span>
            </div>

            <div className="st-skills-tags">
              {userSkills.map((skill, index) => (
                <span className="st-skill-tag" key={index}>
                  {skill}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* LEVELS */}
        <section className="st-level-section">
          <div className="st-section-heading">
            <div>
              <span className="st-section-kicker">STEP 02</span>
              <h2>Your Learning Levels</h2>
              <p>Pass each level to unlock the next one.</p>
            </div>

            <span className="st-choice-count">
              {passedLevels.length} / 4 PASSED
            </span>
          </div>

          <div className="st-level-options">
            {LEVELS.map((level, index) => {
              const isPassed = passedLevels.includes(level);

              const isUnlocked =
                index <= LEVELS.indexOf(unlockedLevel);

              const isCurrent = currentLevel === level;

              return (
                <button
                  key={level}
                  className={`st-level-card ${isCurrent ? 'selected' : ''} ${isPassed ? 'passed' : ''} ${!isUnlocked ? 'locked' : ''}`}
                  onClick={() => handleSelectLevel(level)}
                  disabled={!isUnlocked || submitted || isStarted}
                >
                  <div className="st-level-card-icon">
                    {isPassed ? (
                      <CheckCircle2 size={22} />
                    ) : !isUnlocked ? (
                      <Lock size={22} />
                    ) : (
                      <Award size={22} />
                    )}
                  </div>

                  <strong>{level}</strong>

                  <span>
                    {isPassed
                      ? 'Completed'
                      : isUnlocked
                        ? 'Unlocked'
                        : 'Locked'}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* EXAM WORKSPACE */}
        <main className="st-workspace">

          <section className="st-challenge-card">
            <div className="st-workspace-heading">
              <div className="st-workspace-title">
                <div className="st-workspace-icon">
                  {isPythonExam
                    ? <Code2 size={22} />
                    : <Brain size={22} />}
                </div>

                <div>
                  <span className="st-section-kicker">STEP 03 · YOUR EXAM</span>
                  <h2>{challenge.title}</h2>
                </div>
              </div>

              <span className="st-level-badge">
                <Zap size={12} /> {currentLevel}
              </span>
            </div>

            <div className="st-task-box">
              <div className="st-task-label">
                <Target size={16} />
                <span>CHALLENGE DESCRIPTION</span>
              </div>

              <p>{challenge.description}</p>
            </div>

            {/* ANSWER EDITOR */}
            <div className="st-editor-section">
              <div className="st-editor-heading">
                <div>
                  {isPythonExam
                    ? <Terminal size={17} />
                    : <Brain size={17} />}

                  <span>
                    {isPythonExam ? 'YOUR SOLUTION' : 'YOUR ANSWER'}
                  </span>
                </div>

                <span className="st-language-tag">
                  {challenge.language}
                </span>
              </div>

              <div className="st-editor-window">
                <div className="st-editor-topbar">
                  <div className="st-window-dots">
                    <i /><i /><i />
                  </div>

                  <span>
                    {isPythonExam ? 'solution.py' : 'assessment-answer'}
                  </span>

                  <span className="st-editor-status">
                    {submitted
                      ? 'Submitted'
                      : isStarted
                        ? 'In progress'
                        : 'Not started'}
                  </span>
                </div>

                <textarea
                  className="st-code-editor"
                  value={answer}
                  onChange={event => setAnswer(event.target.value)}
                  placeholder={
                    isPythonExam
                      ? 'Write your Python solution here...'
                      : 'Write your answer here...'
                  }
                  spellCheck="false"
                  disabled={!isStarted || submitted || timeLeft === 0}
                />

                <div className="st-editor-footer">
                  <span>
                    {isPythonExam
                      ? <Code2 size={13} />
                      : <Brain size={13} />}

                    {isPythonExam
                      ? 'Python editor'
                      : 'Written assessment'}
                  </span>

                  <span>{answer.length} characters</span>
                </div>
              </div>
            </div>

            {/* START EXAM */}
            {!isStarted && !submitted && timeLeft > 0 && (
              <div className="st-start-panel">
                <div>
                  <strong>Ready to begin?</strong>
                  <p>
                    You have 10 minutes to complete this exam. The timer starts only when you press Start Exam.
                  </p>
                </div>

                <button
                  className="st-start-btn"
                  onClick={handleStartExam}
                >
                  <Play size={17} />
                  Start Exam
                </button>
              </div>
            )}

            {/* ACTIONS */}
            <div className="st-actions">
              {isPythonExam && (
                <button
                  className="st-run-btn"
                  onClick={handleRunCode}
                  disabled={!isStarted || submitted || timeLeft === 0}
                >
                  <Play size={17} />
                  Run Code
                </button>
              )}

              <button
                className="st-submit-btn"
                onClick={handleSubmit}
                disabled={submitted || (!isStarted && timeLeft !== 0)}
              >
                <Send size={17} />
                Submit Solution
                <ArrowRight size={16} />
              </button>
            </div>

            {/* RUN RESULT */}
            {runResult && (
              <div className="st-run-result">
                <div className="st-result-terminal-icon">
                  <Terminal size={17} />
                </div>

                <div>
                  <strong>Execution Preview</strong>
                  <p>{runResult}</p>
                  <small>
                    Demo preview · This does not execute code in a Python runtime.
                  </small>
                </div>
              </div>
            )}

            {/* TIME WARNING */}
            {timeLeft === 0 && !submitted && (
              <div className="st-time-warning">
                <AlertCircle size={17} />
                Time is up! Your answer can no longer be edited. Submit your current answer to receive your result.
              </div>
            )}

            {submitted && (
              <div className="st-submitted-note">
                <CheckCircle2 size={17} />
                Your exam has been submitted successfully.
              </div>
            )}
          </section>

          {/* FEEDBACK PANEL */}
          <aside className="st-feedback-card">
            <div className="st-feedback-heading">
              <div className="st-feedback-heading-icon">
                <Sparkles size={20} />
              </div>

              <div>
                <span className="st-section-kicker">YOUR PERFORMANCE</span>
                <h2>Assessment Feedback</h2>
              </div>
            </div>

            {!feedback ? (
              <div className="st-empty-feedback">
                <div className="st-feedback-art">
                  <div className="st-art-orbit st-orbit-one" />
                  <div className="st-art-orbit st-orbit-two" />

                  <div className="st-art-center">
                    <Brain size={36} />
                  </div>

                  <Sparkles
                    className="st-art-spark st-spark-one"
                    size={18}
                  />

                  <Sparkles
                    className="st-art-spark st-spark-two"
                    size={14}
                  />
                </div>

                <h3>Your feedback is waiting!</h3>

                <p>
                  Start your exam, complete the challenge, and submit your answer to see your score and suggestions.
                </p>

                <div className="st-rubric">
                  <h4>What we'll look at</h4>
                  <span><CheckCircle2 size={15} /> Task requirements</span>
                  <span><CheckCircle2 size={15} /> Relevant concepts</span>
                  <span><CheckCircle2 size={15} /> Answer quality</span>
                </div>

                <div className="st-feedback-tip">
                  <Lightbulb size={17} />
                  <span>
                    Tip: Read the task carefully and explain your solution clearly.
                  </span>
                </div>
              </div>
            ) : (
              <div className="st-result-content">
                <div className="st-score-caption">
                  YOUR CHALLENGE SCORE
                </div>

                <div className="st-score-circle">
                  <div className="st-score-inner">
                    <strong>{feedback.score}</strong>
                    <span>OUT OF 100</span>
                  </div>
                </div>

                <div className={feedback.success ? 'st-success' : 'st-failure'}>
                  {feedback.success ? (
                    <CheckCircle2 size={19} />
                  ) : (
                    <AlertCircle size={19} />
                  )}

                  <strong>
                    {feedback.success ? 'Level passed!' : 'Try again!'}
                  </strong>
                </div>

                <p className="st-feedback-message">
                  {feedback.message}
                </p>

                <div className="st-suggestions-heading">
                  <Lightbulb size={17} />
                  <h4>Suggestions for you</h4>
                </div>

                {feedback.suggestions.map((suggestion, index) => (
                  <div className="st-suggestion" key={index}>
                    <span className="st-suggestion-number">
                      {index + 1}
                    </span>

                    <span>{suggestion}</span>
                  </div>
                ))}

                <div className="st-result-actions">
                  {!feedback.success ? (
                    <button
                      className="st-reset-btn"
                      onClick={handleTryAgain}
                    >
                      <RotateCcw size={16} />
                      New Exam
                    </button>
                  ) : !allLevelsPassed && currentLevel !== 'Expert' ? (
                    <button
                      className="st-next-btn"
                      onClick={handleNextLevel}
                    >
                      Next Level
                      <ArrowRight size={17} />
                    </button>
                  ) : (
                    <button
                      className="st-next-btn"
                      onClick={() => onNavigate?.('interviews')}
                    >
                      Next: AI Interview
                      <ArrowRight size={17} />
                    </button>
                  )}
                </div>
              </div>
            )}
          </aside>
        </main>

        {/* COMPLETION */}
        {allLevelsPassed && (
          <section className="st-completion-banner">
            <div className="st-banner-icon">
              <Trophy size={24} />
            </div>

            <div className="st-banner-copy">
              <strong>
                Congratulations! All levels completed.
              </strong>

              <span>
                You have successfully passed all four levels in {config.title}.
              </span>
            </div>
          </section>
        )}

        {/* FOOTER */}
        <footer className="st-footer">
          <div className="st-footer-icon">
            <Trophy size={20} />
          </div>

          <div>
            <strong>Every challenge is a step forward.</strong>

            <p>
              Practice your skills, learn from feedback, and keep building
              your future with PATHFINDER AI.
            </p>
          </div>

          <Sparkles
            className="st-footer-sparkle"
            size={24}
          />
        </footer>

      </div>
    </div>
  );
}

export default SkillTesting;