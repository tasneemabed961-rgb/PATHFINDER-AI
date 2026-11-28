/* --------------------------------------------------
   UNIVERSAL DYNAMIC DOMAIN ENGINE
   Generates tailored tracks, 4-level exams, interview
   questions, rubrics, skills, and interests for ANY
   field of study selected or typed in the profile.
-------------------------------------------------- */

const textChallenge = (title, description, keywords, suggestions) => ({
  title,
  description,
  starterCode: 'Write your answer here...',
  keywords,
  suggestions,
  language: 'TEXT'
});

const pythonChallenge = (title, description, starterCode, keywords, suggestions) => ({
  title,
  description,
  starterCode,
  keywords,
  suggestions,
  language: 'PYTHON'
});

/* Specialized preset packs for common academic & professional domains */
const PRESET_DOMAINS = [
  {
    id: 'englishLanguage',
    match: ['english', 'linguistics', 'literature', 'translation', 'tesol', 'tefl'],
    title: 'English Language & Literature',
    skill: 'English Language & Communication',
    skills: ['Academic Writing', 'Linguistics & Grammar', 'Translation & Localization', 'Literary Analysis', 'Public Speaking'],
    interests: ['Applied Linguistics', 'Creative & Academic Writing', 'Cross-Cultural Translation', 'TESOL & Education'],
    roles: [
      { title: 'Content Strategist & Copywriter', base: 65, keywords: ['academic writing', 'communication', 'editing', 'literature'] },
      { title: 'Localization & Translation Specialist', base: 64, keywords: ['translation', 'linguistics', 'english', 'grammar'] }
    ],
    levels: {
      Beginner: [
        textChallenge(
          'Grammar & Sentence Structure',
          'Explain the difference between active voice and passive voice in English writing, and give two clear examples showing when each is preferred.',
          ['active', 'passive', 'subject', 'verb', 'example'],
          ['Contrast how the subject performs or receives the action.', 'Provide two clear sentence examples.']
        ),
        textChallenge(
          'Academic Paragraph Structure',
          'Describe the essential components of a strong academic paragraph in English (topic sentence, supporting evidence, and concluding transition).',
          ['topic sentence', 'supporting', 'evidence', 'conclusion', 'paragraph'],
          ['Explain the role of the topic sentence.', 'Show how supporting details connect to the main idea.']
        )
      ],
      Intermediate: [
        textChallenge(
          'Pragmatics & Context in Communication',
          'Explain how tone, register, and cultural context change the meaning of an English message between formal business emails and casual conversation.',
          ['tone', 'register', 'formal', 'context', 'audience'],
          ['Compare formal and informal register.', 'Give concrete phrasing examples.']
        ),
        textChallenge(
          'Translation Equivalence & Idioms',
          'When translating idiomatic expressions from English into another language, why does word-for-word translation fail? Propose a strategy with an example.',
          ['idiom', 'meaning', 'context', 'cultural', 'equivalence'],
          ['Explain why literal translation distorts idioms.', 'Demonstrate dynamic or cultural equivalence.']
        )
      ],
      Advanced: [
        textChallenge(
          'Critical Literary & Discourse Analysis',
          'Analyze how narrative point of view (first-person vs. third-person omniscient) shapes reader empathy and reliability in modern English fiction.',
          ['narrative', 'perspective', 'reliability', 'reader', 'theme'],
          ['Compare first-person limitations with omniscient narration.', 'Discuss effects on tone and credibility.']
        ),
        textChallenge(
          'Second Language Acquisition (SLA)',
          'Compare communicative language teaching (CLT) with traditional grammar-translation methods for adult English learners.',
          ['communicative', 'grammar', 'fluency', 'accuracy', 'learners'],
          ['Contrast fluency-focused practice with rule memorization.', 'Discuss classroom application.']
        )
      ],
      Expert: [
        textChallenge(
          'Curriculum & Localization Strategy',
          'Design a comprehensive English communication and localization framework for an international organization expanding into multilingual markets.',
          ['localization', 'style guide', 'terminology', 'audience', 'quality'],
          ['Include terminology management and editorial standards.', 'Address cultural adaptation and quality assurance.']
        ),
        textChallenge(
          'Applied Sociolinguistics Research',
          'Propose a research methodology to study how digital media influences lexical innovation and code-switching among bilingual English speakers.',
          ['methodology', 'corpus', 'code-switching', 'data', 'analysis'],
          ['Define data collection and ethical sampling.', 'Explain qualitative and quantitative discourse metrics.']
        )
      ]
    },
    interview: {
      technical: [
        {
          question: 'How do you adapt your writing style and register for different target audiences?',
          hint: 'Discuss tone, vocabulary choice, structure, and audience expectations.',
          keywords: ['tone', 'audience', 'register', 'formal', 'clarity', 'style'],
          rubric: [['tone', 'register'], ['audience', 'reader'], ['formal', 'informal'], ['clarity', 'structure']]
        },
        {
          question: 'What is your process for editing and proofreading a complex English document for accuracy and flow?',
          hint: 'Mention structural review, grammar, coherence, and style consistency.',
          keywords: ['edit', 'proofread', 'grammar', 'coherence', 'structure', 'clarity'],
          rubric: [['structure', 'flow'], ['grammar', 'punctuation'], ['clarity', 'concise'], ['consistency', 'review']]
        },
        {
          question: 'How do you handle culturally sensitive terms or idioms during translation and localization?',
          hint: 'Explain cultural adaptation versus literal translation.',
          keywords: ['culture', 'idiom', 'context', 'meaning', 'adaptation', 'translation'],
          rubric: [['culture', 'cultural'], ['idiom', 'expression'], ['context', 'meaning'], ['adapt', 'equivalence']]
        },
        {
          question: 'Explain the difference between cohesion and coherence in academic or professional writing.',
          hint: 'Compare grammatical linking devices with overall logical flow.',
          keywords: ['cohesion', 'coherence', 'logic', 'transitions', 'ideas', 'structure'],
          rubric: [['cohesion', 'linking'], ['coherence', 'logical'], ['transitions', 'connectors'], ['ideas', 'paragraph']]
        },
        {
          question: 'Describe a writing, research, or linguistic project you completed and how you ensured high quality.',
          hint: 'Share the objective, research/writing process, revisions, and outcome.',
          keywords: ['project', 'research', 'writing', 'revision', 'quality', 'result'],
          rubric: [['project', 'topic'], ['research', 'analysis'], ['revision', 'feedback'], ['result', 'outcome']]
        }
      ]
    }
  },

  {
    id: 'arabicLanguage',
    match: ['arabic', 'عربي', 'اللغة العربية', 'ادب عربي'],
    title: 'Arabic Language & Literature',
    skill: 'Arabic Language & Rhetoric',
    skills: ['Arabic Rhetoric & Grammar', 'Editorial Writing & Proofreading', 'Translation (AR/EN)', 'Literary Criticism', 'Content Creation'],
    interests: ['Classical & Modern Arabic Literature', 'Arabic Journalism & Media', 'Linguistic Editing', 'Bilingual Translation'],
    roles: [
      { title: 'Arabic Content Editor & Copywriter', base: 65, keywords: ['arabic', 'editing', 'writing', 'grammar', 'rhetoric'] },
      { title: 'Bilingual Translator & Linguist', base: 64, keywords: ['translation', 'arabic', 'english', 'proofreading'] }
    ],
    levels: {
      Beginner: [
        textChallenge(
          'Arabic Syntax & Sentence Foundations',
          'Explain the core difference between nominal sentences (الجملة الاسمية) and verbal sentences (الجملة الفعلية) in Arabic, with clear examples.',
          ['nominal', 'verbal', 'subject', 'verb', 'example'],
          ['Define the pillars of each sentence type.', 'Provide clear grammatical examples.']
        ),
        textChallenge(
          'Proofreading & Common Linguistic Errors',
          'Identify common spelling and hamza errors in modern Arabic media writing and explain the rules to correct them.',
          ['hamza', 'spelling', 'grammar', 'rule', 'writing'],
          ['Distinguish between Hamzat al-Wasl and Hamzat al-Qat.', 'Give practical corrections.']
        )
      ],
      Intermediate: [
        textChallenge(
          'Arabic Rhetoric (Al-Balagha)',
          'Explain how metaphor (الاستعارة) and simile (التشبيه) enhance persuasive writing in Arabic speeches and articles.',
          ['metaphor', 'simile', 'rhetoric', 'meaning', 'imagery'],
          ['Contrast direct comparison with implied metaphor.', 'Give an illustrative example.']
        ),
        textChallenge(
          'Modern Standard Arabic vs. Dialects in Media',
          'Analyze when Modern Standard Arabic (الفصحى) should be used over regional dialects in corporate, educational, and digital communication.',
          ['standard', 'dialect', 'audience', 'formal', 'communication'],
          ['Compare reach and formality.', 'Discuss audience engagement.']
        )
      ],
      Advanced: [
        textChallenge(
          'Literary Criticism & Poetic Meter',
          'Discuss the evolution from classical Arabic Qasida structure to modern free verse (الشعر الحر) and its impact on theme and rhythm.',
          ['classical', 'modern', 'rhythm', 'structure', 'theme'],
          ['Compare traditional meter with modern poetic form.', 'Explain thematic shifts.']
        ),
        textChallenge(
          'Legal & Technical Arabic Translation',
          'Describe the challenges of translating specialized English technical or legal terminology into precise, unambiguous Arabic.',
          ['terminology', 'precision', 'translation', 'context', 'glossary'],
          ['Explain the importance of standardized glossaries.', 'Address syntactic differences.']
        )
      ],
      Expert: [
        textChallenge(
          'Arabic Editorial Style Guide Design',
          'Develop an editorial and linguistic quality policy for a regional Arabic publishing platform covering grammar, style, and localization.',
          ['editorial', 'standards', 'quality', 'style', 'review'],
          ['Include multi-stage proofreading workflows.', 'Define terminology consistency rules.']
        ),
        textChallenge(
          'Computational Arabic Linguistics Strategy',
          'Propose a linguistic framework for improving Arabic morphological analysis and dialect recognition in modern language technologies.',
          ['morphology', 'roots', 'dialects', 'corpus', 'analysis'],
          ['Address root-and-pattern morphology.', 'Discuss dialectal variation datasets.']
        )
      ]
    },
    interview: {
      technical: [
        {
          question: 'How do you ensure linguistic accuracy and rhetorical clarity when editing formal Arabic content?',
          hint: 'Discuss grammar checking, style consistency, and audience clarity.',
          keywords: ['grammar', 'clarity', 'editing', 'style', 'accuracy', 'arabic'],
          rubric: [['grammar', 'syntax'], ['clarity', 'meaning'], ['style', 'rhetoric'], ['accuracy', 'proofreading']]
        },
        {
          question: 'How do you balance preserving original meaning and natural Arabic phrasing when translating from English?',
          hint: 'Explain avoiding literal translation while keeping technical accuracy.',
          keywords: ['translation', 'meaning', 'phrasing', 'context', 'terminology'],
          rubric: [['meaning', 'semantic'], ['natural', 'phrasing'], ['context', 'audience'], ['terminology', 'glossary']]
        },
        {
          question: 'Describe an editorial, literary, or translation project you worked on and how you handled linguistic challenges.',
          hint: 'Share the project scope, challenges, tools/references, and final outcome.',
          keywords: ['project', 'challenge', 'solution', 'editing', 'result'],
          rubric: [['project', 'scope'], ['challenge', 'problem'], ['solution', 'method'], ['result', 'quality']]
        }
      ]
    }
  },

  {
    id: 'business',
    match: ['business', 'management', 'finance', 'accounting', 'economics', 'marketing', 'commerce', 'entrepreneurship'],
    title: 'Business & Management',
    skill: 'Business & Management',
    skills: ['Strategic Planning', 'Financial Analysis', 'Project Management', 'Market Research', 'Leadership & Operations'],
    interests: ['Business Strategy & Growth', 'Entrepreneurship & Startups', 'Financial & Market Analysis', 'Operations & Leadership'],
    roles: [
      { title: 'Business Operations & Strategy Analyst', base: 65, keywords: ['strategy', 'business', 'analysis', 'operations', 'excel'] },
      { title: 'Junior Project & Account Coordinator', base: 63, keywords: ['project management', 'communication', 'marketing', 'leadership'] }
    ],
    levels: {
      Beginner: [
        textChallenge(
          'SWOT Analysis Fundamentals',
          'Explain the four elements of a SWOT analysis (Strengths, Weaknesses, Opportunities, Threats) and apply them to a local retail business.',
          ['strengths', 'weaknesses', 'opportunities', 'threats', 'strategy'],
          ['Separate internal factors from external factors.', 'Provide realistic business examples.']
        ),
        textChallenge(
          'Revenue, Costs, and Profit',
          'Explain the difference between gross profit and net profit, and describe two ways a company can improve its profit margin ethically.',
          ['revenue', 'cost', 'gross', 'net', 'margin'],
          ['Define gross vs. net profit clearly.', 'Suggest operational or pricing improvements.']
        )
      ],
      Intermediate: [
        textChallenge(
          'Market Segmentation & Value Proposition',
          'A new SaaS startup wants to enter a competitive market. Explain how you would segment target customers and craft a compelling value proposition.',
          ['segmentation', 'target', 'customer', 'value proposition', 'market'],
          ['Identify demographic and behavioral segments.', 'Connect customer pain points to product value.']
        ),
        textChallenge(
          'Project Scope & Risk Management',
          'A key supplier delays delivery by two weeks on an important client project. Describe how you would manage stakeholders, timeline, and budget risks.',
          ['stakeholder', 'timeline', 'risk', 'mitigation', 'communication'],
          ['Communicate proactively with stakeholders.', 'Propose contingency and schedule adjustments.']
        )
      ],
      Advanced: [
        textChallenge(
          'KPI Design & Balanced Scorecard',
          'Design a set of Key Performance Indicators (KPIs) across financial, customer, internal process, and learning perspectives for an e-commerce company.',
          ['kpi', 'customer', 'financial', 'process', 'metrics'],
          ['Include measurable targets for each perspective.', 'Explain how metrics drive accountability.']
        ),
        textChallenge(
          'Financial Feasibility & ROI',
          'A company must choose between two expansion projects with different upfront costs and cash flows. Explain how you would use ROI, payback period, and NPV to decide.',
          ['roi', 'npv', 'cash flow', 'risk', 'investment'],
          ['Compare short-term payback with long-term value.', 'Factor in opportunity cost and risk.']
        )
      ],
      Expert: [
        textChallenge(
          'Corporate Turnaround Strategy',
          'A mid-sized company faces declining market share and rising operational costs. Formulate a 12-month strategic turnaround plan covering cost structure, product positioning, and team alignment.',
          ['strategy', 'positioning', 'cost', 'execution', 'growth'],
          ['Balance short-term cash preservation with long-term growth.', 'Include governance milestones.']
        ),
        textChallenge(
          'International Market Entry & Governance',
          'Evaluate entry modes (exporting, joint venture, wholly owned subsidiary) for expanding into a new international market with strict regulatory requirements.',
          ['market entry', 'risk', 'regulation', 'partnership', 'capital'],
          ['Compare control, risk, and capital commitment.', 'Recommend a phased entry strategy.']
        )
      ]
    },
    interview: {
      technical: [
        {
          question: 'How do you evaluate whether a new business initiative or product launch is financially viable?',
          hint: 'Discuss market demand, costs, revenue projections, ROI, and risks.',
          keywords: ['roi', 'cost', 'revenue', 'market', 'risk', 'profit'],
          rubric: [['market', 'demand'], ['cost', 'budget'], ['revenue', 'roi'], ['risk', 'feasibility']]
        },
        {
          question: 'Explain how you use Key Performance Indicators (KPIs) to track team or business performance.',
          hint: 'Mention measurable targets, tracking cadence, and corrective actions.',
          keywords: ['kpi', 'metrics', 'target', 'performance', 'growth', 'data'],
          rubric: [['kpi', 'metrics'], ['target', 'goal'], ['measure', 'track'], ['decision', 'improve']]
        },
        {
          question: 'Describe how you conduct a competitor and market analysis before entering a new segment.',
          hint: 'Mention SWOT, customer needs, pricing, and differentiation.',
          keywords: ['competitor', 'market', 'swot', 'customer', 'pricing', 'advantage'],
          rubric: [['competitor', 'benchmark'], ['customer', 'segment'], ['swot', 'analysis'], ['differentiation', 'value']]
        },
        {
          question: 'How do you handle scope creep or shifting business priorities during an active project?',
          hint: 'Talk about stakeholder alignment, impact assessment, and prioritization.',
          keywords: ['scope', 'prioritize', 'stakeholder', 'deadline', 'resources', 'plan'],
          rubric: [['scope', 'change'], ['impact', 'resources'], ['stakeholder', 'communicate'], ['prioritize', 'plan']]
        },
        {
          question: 'Tell me about a business case, campaign, or operational problem you analyzed and the impact of your recommendation.',
          hint: 'Structure with situation, analysis, recommendation, and measurable result.',
          keywords: ['problem', 'analysis', 'recommendation', 'result', 'business', 'impact'],
          rubric: [['problem', 'situation'], ['analysis', 'data'], ['recommendation', 'strategy'], ['result', 'impact']]
        }
      ]
    }
  },

  {
    id: 'managementInformationSystems',
    match: ['management information systems', 'information systems', 'mis', 'erp', 'business systems'],
    title: 'Management Information Systems',
    skill: 'Management Information Systems',
    skills: ['Business Analysis', 'SQL & Database Systems', 'ERP Systems', 'Power BI & Dashboards', 'Project Management'],
    interests: ['Business Intelligence', 'Digital Transformation', 'ERP & Enterprise Systems', 'Product & Systems Analysis'],
    roles: [
      { title: 'Junior Business & Systems Analyst', base: 66, keywords: ['business analysis', 'sql', 'database', 'erp', 'power bi'] },
      { title: 'BI & Data Operations Specialist', base: 64, keywords: ['sql', 'power bi', 'data analysis', 'excel'] }
    ],
    levels: {
      Beginner: [
        textChallenge(
          'Information Systems Basics',
          'Explain the difference between data and information. Give an example of how a business turns raw data into useful information.',
          ['data', 'information', 'process', 'decision'],
          ['Explain the difference clearly.', 'Give a business example.']
        ),
        textChallenge(
          'Business Databases',
          'Explain why organizations use databases and describe the role of tables, records, and fields.',
          ['database', 'tables', 'records', 'fields'],
          ['Explain how data is organized.', 'Give an example of a business database.']
        )
      ],
      Intermediate: [
        textChallenge(
          'Business Process Analysis',
          'A company processes customer orders manually and often makes mistakes. Explain how you would analyze and improve the process using an information system.',
          ['process', 'workflow', 'automation', 'efficiency'],
          ['Identify the current problems.', 'Explain how automation can improve the workflow.']
        ),
        textChallenge(
          'Database Design',
          'Design a basic database for a university that stores students, courses, and enrollments. Explain the relationships between the tables.',
          ['tables', 'primary key', 'foreign key', 'relationship'],
          ['Identify the main entities.', 'Explain how relationships connect the tables.']
        )
      ],
      Advanced: [
        textChallenge(
          'Business Intelligence',
          'A retail company wants to understand its sales performance. Propose a business intelligence solution and explain which KPIs and reports it should use.',
          ['business intelligence', 'kpi', 'dashboard', 'analysis'],
          ['Choose useful performance indicators.', 'Explain how dashboards support decisions.']
        ),
        textChallenge(
          'ERP Implementation',
          'A growing company plans to introduce an ERP system. Describe the major implementation stages and the risks that should be managed.',
          ['erp', 'implementation', 'training', 'integration'],
          ['Include planning and data migration.', 'Consider user training and system integration.']
        )
      ],
      Expert: [
        textChallenge(
          'Digital Transformation Strategy',
          'Develop a digital transformation strategy for a traditional organization. Include technology selection, process redesign, people, and performance measurement.',
          ['transformation', 'technology', 'process', 'strategy'],
          ['Connect technology to business objectives.', 'Include change management and measurement.']
        ),
        textChallenge(
          'Enterprise Data Governance',
          'Propose a data governance framework for an organization that stores sensitive customer and operational data.',
          ['governance', 'quality', 'privacy', 'security'],
          ['Discuss data ownership and quality.', 'Include access control and privacy.']
        )
      ]
    },
    interview: {
      technical: [
        {
          question: 'How do you translate business requirements from non-technical managers into technical specifications for a development team?',
          hint: 'Mention stakeholder interviews, process mapping, use cases, and validation.',
          keywords: ['requirements', 'stakeholder', 'process', 'specifications', 'business', 'system'],
          rubric: [['stakeholder', 'interview'], ['requirements', 'needs'], ['process', 'workflow'], ['specifications', 'documentation']]
        },
        {
          question: 'What is the role of an ERP system, and how does it improve cross-departmental efficiency?',
          hint: 'Discuss centralized data, Finance/HR/Supply Chain integration, and reporting.',
          keywords: ['erp', 'integration', 'database', 'departments', 'automation', 'reporting'],
          rubric: [['erp', 'enterprise'], ['integration', 'centralized'], ['departments', 'process'], ['reporting', 'efficiency']]
        },
        {
          question: 'Explain the difference between primary keys and foreign keys in a relational business database.',
          hint: 'Use a practical business example like Customers and Orders.',
          keywords: ['primary key', 'foreign key', 'table', 'unique', 'relationship', 'database'],
          rubric: [['primary key', 'unique'], ['foreign key', 'reference'], ['relationship', 'link'], ['table', 'record']]
        },
        {
          question: 'How would you design a Business Intelligence dashboard for executives tracking monthly sales and customer retention?',
          hint: 'Mention KPIs, data sources, trends, and actionable insights.',
          keywords: ['dashboard', 'kpi', 'sales', 'retention', 'data', 'decision'],
          rubric: [['kpi', 'metrics'], ['data', 'source'], ['trend', 'visual'], ['decision', 'actionable']]
        },
        {
          question: 'Describe an information systems, database, or process improvement project you worked on and its impact.',
          hint: 'Explain the business problem, system solution, tools, and measurable outcome.',
          keywords: ['project', 'system', 'process', 'data', 'solution', 'result'],
          rubric: [['problem', 'business'], ['system', 'analysis'], ['solution', 'implementation'], ['result', 'impact']]
        }
      ]
    }
  },

  {
    id: 'cybersecurity',
    match: ['cyber', 'security', 'infosec', 'network security', 'penetration'],
    title: 'Cybersecurity',
    skill: 'Cybersecurity',
    skills: ['Network Security', 'Linux', 'Threat Analysis', 'Risk Assessment', 'Cryptography'],
    interests: ['Ethical Hacking', 'SOC Analysis', 'Zero-Trust Security', 'Incident Response'],
    roles: [
      { title: 'Junior SOC / Security Analyst', base: 65, keywords: ['network security', 'linux', 'threat analysis', 'wireshark'] },
      { title: 'Penetration Testing & GRC Intern', base: 62, keywords: ['risk assessment', 'cryptography', 'security', 'linux'] }
    ],
    levels: {
      Beginner: [
        textChallenge(
          'Password Security',
          'Explain at least three characteristics of a strong password and why each one matters.',
          ['length', 'unique', 'characters', 'password'],
          ['Discuss password length and uniqueness.', 'Explain why predictable passwords are risky.']
        ),
        textChallenge(
          'Phishing Awareness',
          'Describe how you would recognize a phishing email and mention at least three warning signs.',
          ['sender', 'link', 'urgent', 'verify'],
          ['Check the sender address.', 'Avoid suspicious links and unexpected attachments.']
        )
      ],
      Intermediate: [
        textChallenge(
          'Network Security',
          'Explain the difference between a firewall and antivirus software, and give one use case for each.',
          ['firewall', 'traffic', 'antivirus', 'malware'],
          ['Explain what each tool protects.', 'Include a practical example.']
        ),
        textChallenge(
          'Incident Response',
          'A company discovers an infected computer. Describe the first steps you would take to limit the incident.',
          ['isolate', 'investigate', 'contain', 'report'],
          ['Prioritize containment.', 'Document findings and report the incident.']
        )
      ],
      Advanced: [
        textChallenge(
          'Risk Assessment',
          'Describe a basic risk assessment process for a small business and explain how you would prioritize risks.',
          ['identify', 'likelihood', 'impact', 'mitigation'],
          ['Assess likelihood and impact.', 'Recommend suitable mitigation measures.']
        ),
        textChallenge(
          'Access Control',
          'Explain role-based access control (RBAC) and how it can reduce security risks in an organization.',
          ['roles', 'permissions', 'least privilege'],
          ['Explain how roles are assigned.', 'Connect the answer to least privilege.']
        )
      ],
      Expert: [
        textChallenge(
          'Security Architecture',
          'Propose a defense-in-depth strategy for protecting a company network. Explain multiple layers of protection.',
          ['layers', 'monitoring', 'encryption', 'access'],
          ['Include preventive and detective controls.', 'Explain how the layers work together.']
        ),
        textChallenge(
          'Threat Modeling',
          'Describe how you would conduct a threat modeling exercise for a web application and prioritize the findings.',
          ['assets', 'threats', 'vulnerabilities', 'mitigation'],
          ['Identify assets and potential threats.', 'Prioritize vulnerabilities by risk.']
        )
      ]
    },
    interview: {
      technical: [
        {
          question: 'Explain the CIA Triad (Confidentiality, Integrity, Availability) with a real-world security example for each pillar.',
          hint: 'Define all three pillars and give concrete controls or threats.',
          keywords: ['confidentiality', 'integrity', 'availability', 'encryption', 'access', 'security'],
          rubric: [['confidentiality', 'privacy'], ['integrity', 'tamper'], ['availability', 'uptime'], ['example', 'control']]
        },
        {
          question: 'How does SQL Injection happen, and how do you prevent it in modern web applications?',
          hint: 'Mention unsanitized input and parameterized queries / prepared statements.',
          keywords: ['sql', 'injection', 'parameterized', 'prepared', 'input', 'validation'],
          rubric: [['injection', 'malicious'], ['parameterized', 'prepared'], ['input', 'sanitize'], ['database', 'query']]
        },
        {
          question: 'Walk me through the core phases of Incident Response when a workstation shows signs of malware.',
          hint: 'Discuss identification, containment, eradication, recovery, and lessons learned.',
          keywords: ['contain', 'isolate', 'eradicate', 'recover', 'logs', 'incident'],
          rubric: [['identify', 'detect'], ['contain', 'isolate'], ['eradicate', 'remove'], ['recover', 'lessons']]
        },
        {
          question: 'What is the difference between symmetric and asymmetric encryption, and where is each used?',
          hint: 'Compare shared keys vs. public/private key pairs and performance.',
          keywords: ['symmetric', 'asymmetric', 'public', 'private', 'key', 'encryption'],
          rubric: [['symmetric', 'same key'], ['asymmetric', 'public'], ['private', 'key pair'], ['tls', 'https', 'speed']]
        },
        {
          question: 'Describe a security lab, vulnerability analysis, or defensive project you completed.',
          hint: 'Share the target environment, tools used, findings, and remediation.',
          keywords: ['project', 'vulnerability', 'tools', 'network', 'security', 'mitigation'],
          rubric: [['environment', 'project'], ['vulnerability', 'threat'], ['tools', 'analysis'], ['mitigation', 'fix']]
        }
      ]
    }
  },

  {
    id: 'data',
    match: ['data science', 'artificial intelligence', 'machine learning', 'data analytics', 'ai'],
    title: 'Data Science & AI',
    skill: 'Data Science & AI',
    skills: ['Python', 'SQL', 'Machine Learning', 'Statistics', 'Data Visualization'],
    interests: ['Generative AI', 'Predictive Analytics', 'Deep Learning', 'Data Storytelling'],
    roles: [
      { title: 'Junior AI / ML Engineer', base: 64, keywords: ['python', 'machine learning', 'pandas', 'tensorflow', 'sql'] },
      { title: 'Data Analyst Intern', base: 66, keywords: ['python', 'sql', 'statistics', 'data visualization'] }
    ],
    levels: {
      Beginner: [
        pythonChallenge(
          'Calculate an Average',
          'Given the scores [85, 90, 78, 92, 88], calculate and display the average score.',
          'scores = [85, 90, 78, 92, 88]\n\n# Calculate the average\n',
          ['sum', 'len'],
          ['Divide the total by the number of scores.', 'Consider an empty dataset.']
        ),
        pythonChallenge(
          'Find the Highest Score',
          'Analyze the scores [65, 88, 91, 74, 96] and find the highest score.',
          'scores = [65, 88, 91, 74, 96]\n\n# Find the highest score\n',
          ['max', 'print'],
          ['Use max() to identify the highest value.', 'Store the result in a clear variable.']
        )
      ],
      Intermediate: [
        pythonChallenge(
          'Filter Student Scores',
          'Given [55, 72, 90, 48, 83, 67], create a new list containing only scores greater than or equal to 70.',
          'scores = [55, 72, 90, 48, 83, 67]\n\n# Filter passing scores\n',
          ['for', 'if', 'append'],
          ['Use a condition to filter the values.', 'Keep the original list unchanged.']
        ),
        pythonChallenge(
          'Calculate a Median',
          'Write a solution to calculate the median of [12, 5, 8, 20, 15].',
          'numbers = [12, 5, 8, 20, 15]\n\n# Calculate the median\n',
          ['sort', 'len', 'return'],
          ['Sort the values first.', 'Handle odd and even list lengths.']
        )
      ],
      Advanced: [
        pythonChallenge(
          'Analyze Sales Data',
          'Given daily sales [120, 150, 90, 200, 170, 130], calculate the total, average, and highest sale.',
          'sales = [120, 150, 90, 200, 170, 130]\n\n# Analyze the sales data\n',
          ['sum', 'max', 'len'],
          ['Calculate each metric separately.', 'Use meaningful variable names.']
        ),
        pythonChallenge(
          'Group Data',
          'Given a list of transactions with categories, calculate the total amount for each category.',
          'transactions = [("Food", 20), ("Travel", 50), ("Food", 15)]\n\n# Group transaction totals\n',
          ['for', 'dict', 'items'],
          ['Use a dictionary to group totals.', 'Update totals for repeated categories.']
        )
      ],
      Expert: [
        pythonChallenge(
          'Detect Data Outliers',
          'Write a function that identifies values outside 1.5 times the interquartile range (IQR).',
          'def find_outliers(values):\n    # Write your code here\n    ',
          ['def', 'sort', 'return'],
          ['Calculate Q1 and Q3.', 'Use the IQR rule to identify outliers.']
        ),
        pythonChallenge(
          'Data Normalization',
          'Create a function that normalizes numerical values to a range between 0 and 1.',
          'def normalize(values):\n    # Write your code here\n    ',
          ['def', 'min', 'max', 'return'],
          ['Use the minimum and maximum values.', 'Handle the case where all values are equal.']
        )
      ]
    },
    interview: {
      technical: [
        {
          question: 'What is overfitting in Machine Learning, and how do you prevent it?',
          hint: 'Discuss training vs. test performance, regularization, cross-validation, and more data.',
          keywords: ['overfitting', 'training', 'test', 'generalize', 'regularization', 'validation'],
          rubric: [['overfitting', 'memorize'], ['training', 'test'], ['regularization', 'dropout'], ['validation', 'generalize']]
        },
        {
          question: 'How do you clean a messy dataset with missing values and outliers before modeling?',
          hint: 'Explain imputation, distribution analysis, and domain validation.',
          keywords: ['missing', 'outliers', 'imputation', 'median', 'clean', 'data'],
          rubric: [['missing', 'null'], ['imputation', 'mean', 'median'], ['outliers', 'iqr'], ['clean', 'quality']]
        },
        {
          question: 'Explain the difference between Precision and Recall and when each matters more.',
          hint: 'Use a concrete example such as fraud detection or medical screening.',
          keywords: ['precision', 'recall', 'false positive', 'false negative', 'classification'],
          rubric: [['precision', 'false positive'], ['recall', 'false negative'], ['trade-off', 'threshold'], ['example', 'case']]
        },
        {
          question: 'Why is feature scaling important for certain Machine Learning algorithms?',
          hint: 'Mention distance-based models (KNN, SVM) and gradient descent.',
          keywords: ['scaling', 'normalization', 'standardization', 'features', 'distance', 'gradient'],
          rubric: [['scaling', 'range'], ['distance', 'knn', 'svm'], ['gradient', 'convergence'], ['standardization', 'normalization']]
        },
        {
          question: 'Describe a data analysis or machine learning project you built and the insights it produced.',
          hint: 'Cover the dataset, preprocessing, model/analysis, evaluation, and business insight.',
          keywords: ['dataset', 'model', 'features', 'accuracy', 'insight', 'project'],
          rubric: [['dataset', 'problem'], ['features', 'cleaning'], ['model', 'evaluation'], ['insight', 'result']]
        }
      ]
    }
  },

  {
    id: 'softwareEngineering',
    match: ['software engineering', 'computer science', 'web development', 'full stack', 'frontend', 'backend', 'programming'],
    title: 'Software Engineering & CS',
    skill: 'Software Engineering',
    skills: ['Python', 'JavaScript / React', 'Data Structures', 'SQL & APIs', 'Git & Testing'],
    interests: ['Full-Stack Web', 'System Design', 'Algorithms & AI', 'Cloud Architecture'],
    roles: [
      { title: 'Software Engineer Intern', base: 64, keywords: ['python', 'javascript', 'react', 'data structures', 'git'] },
      { title: 'Full-Stack Web Developer', base: 64, keywords: ['react', 'sql', 'apis', 'python', 'javascript'] }
    ],
    levels: {
      Beginner: [
        pythonChallenge(
          'Number Classification',
          'Write a Python function that receives a number and returns whether it is positive, negative, or zero.',
          'def classify_number(number):\n    # Write your code here\n    ',
          ['def', 'if', 'return'],
          ['Use conditional statements.', 'Handle all three possible cases.']
        ),
        pythonChallenge(
          'Function Design',
          'Create a reusable function that calculates the final price after applying a percentage discount.',
          'def calculate_price(price, discount):\n    # Write your code here\n    ',
          ['def', 'return', 'discount'],
          ['Calculate the discount amount.', 'Return the final price.']
        )
      ],
      Intermediate: [
        pythonChallenge(
          'Object-Oriented Design',
          'Create a Book class with a title, author, and a method that displays the book information.',
          'class Book:\n    def __init__(self, title, author):\n        # Write your code here\n        pass\n',
          ['class', 'self', 'def'],
          ['Initialize the object attributes.', 'Create a separate display method.']
        ),
        pythonChallenge(
          'Frequency Counter',
          'Write a function that counts how many times each character appears in a string.',
          'def character_frequency(text):\n    # Write your code here\n    ',
          ['def', 'for', 'dict'],
          ['Use a dictionary.', 'Update the count for repeated characters.']
        )
      ],
      Advanced: [
        pythonChallenge(
          'API Response Processing',
          'Write a function that receives a list of API response dictionaries and returns the names of successful records.',
          'def successful_names(records):\n    # Write your code here\n    ',
          ['def', 'for', 'if'],
          ['Check the status of each record.', 'Return only the matching names.']
        ),
        pythonChallenge(
          'Merge Sorted Lists',
          'Write a function that merges two already sorted lists into one sorted list.',
          'def merge_sorted(first, second):\n    # Write your code here\n    ',
          ['def', 'while', 'return'],
          ['Use two indexes.', 'Avoid sorting the entire result again if possible.']
        )
      ],
      Expert: [
        pythonChallenge(
          'System Design',
          'Design a simple task management service using classes. Include methods for creating, completing, and listing tasks.',
          'class TaskManager:\n    def __init__(self):\n        # Write your code here\n        pass\n',
          ['class', 'def', 'self'],
          ['Separate responsibilities into methods.', 'Choose a suitable data structure.']
        ),
        pythonChallenge(
          'Algorithm Optimization',
          'Write an efficient function that finds the first pair of numbers in a list whose sum equals a target value.',
          'def find_pair(numbers, target):\n    # Write your code here\n    ',
          ['def', 'set', 'return'],
          ['Consider using a set for efficient lookup.', 'Handle cases where no pair exists.']
        )
      ]
    },
    interview: null // Uses default software technical set
  },

  {
    id: 'informationTechnology',
    match: ['information technology', 'computer engineering', 'networking', 'cloud', 'systems administration'],
    title: 'Information Technology & Systems',
    skill: 'Information Technology',
    skills: ['Networking', 'Linux', 'Cloud Computing', 'Technical Support', 'System Administration'],
    interests: ['Cloud Infrastructure', 'DevOps & Automation', 'Network Operations', 'Enterprise IT'],
    roles: [
      { title: 'Junior Cloud & Systems Engineer', base: 63, keywords: ['linux', 'cloud', 'networking', 'system administration'] },
      { title: 'IT Infrastructure & Support Intern', base: 65, keywords: ['networking', 'linux', 'technical support'] }
    ],
    levels: {
      Beginner: [
        textChallenge(
          'Computer Hardware & OS Basics',
          'Explain the main differences between RAM, storage drives, and CPU, and describe how the operating system coordinates them.',
          ['ram', 'cpu', 'storage', 'operating system', 'memory'],
          ['Explain the purpose of each component.', 'Describe how the OS manages resources.']
        ),
        textChallenge(
          'IP Addressing & DNS',
          'Explain what an IP address and DNS do when a user opens a website in their browser.',
          ['ip', 'dns', 'domain', 'server', 'network'],
          ['Explain how DNS translates domain names to IP addresses.', 'Trace the client-server request.']
        )
      ],
      Intermediate: [
        textChallenge(
          'Network Troubleshooting',
          'A user can connect to Wi-Fi but cannot access websites. Describe the step-by-step troubleshooting process you would follow.',
          ['connection', 'dns', 'ip', 'ping', 'gateway'],
          ['Check local IP and gateway connectivity.', 'Test DNS resolution and external reachability.']
        ),
        textChallenge(
          'Backup & Recovery Strategy',
          'Propose a reliable backup strategy (such as 3-2-1) for a company database and explain how you test recovery.',
          ['backup', 'restore', 'schedule', 'recovery', 'testing'],
          ['Explain full vs. incremental backups.', 'Include periodic restore testing.']
        )
      ],
      Advanced: [
        textChallenge(
          'Cloud Infrastructure Design',
          'Design a scalable cloud infrastructure for a growing web application, covering compute, storage, networking, and security.',
          ['cloud', 'scalability', 'network', 'security', 'storage'],
          ['Include load balancing and auto-scaling.', 'Explain network segmentation and IAM security.']
        ),
        textChallenge(
          'IT Incident Management',
          'An organization experiences a critical server outage. Describe how you manage detection, communication, resolution, and post-incident review.',
          ['incident', 'priority', 'communication', 'recovery', 'root cause'],
          ['Prioritize business-critical services.', 'Include root cause analysis (RCA).']
        )
      ],
      Expert: [
        textChallenge(
          'Enterprise IT Architecture',
          'Propose a resilient IT architecture for a multi-branch organization with remote employees and strict uptime requirements.',
          ['architecture', 'redundancy', 'vpn', 'cloud', 'security'],
          ['Address high availability and hybrid connectivity.', 'Include centralized identity and monitoring.']
        ),
        textChallenge(
          'Disaster Recovery & Business Continuity',
          'Develop a disaster recovery plan defining RTO and RPO targets for mission-critical enterprise systems.',
          ['rto', 'rpo', 'failover', 'continuity', 'recovery'],
          ['Define Recovery Time Objective and Recovery Point Objective.', 'Explain automated failover and drills.']
        )
      ]
    },
    interview: {
      technical: [
        {
          question: 'Walk me through how you troubleshoot a workstation that has no internet access.',
          hint: 'Go layer by layer: physical/Wi-Fi, IP config, gateway ping, DNS, and firewall.',
          keywords: ['ip', 'dns', 'ping', 'gateway', 'network', 'connection'],
          rubric: [['physical', 'wifi', 'cable'], ['ip', 'dhcp'], ['ping', 'gateway'], ['dns', 'resolve']]
        },
        {
          question: 'What is the difference between virtualization and containerization (e.g., VMs vs. Docker)?',
          hint: 'Compare guest OS overhead, isolation, startup speed, and portability.',
          keywords: ['virtual', 'container', 'docker', 'os', 'isolation', 'resources'],
          rubric: [['vm', 'virtual machine', 'hypervisor'], ['container', 'docker'], ['os', 'kernel'], ['lightweight', 'isolation']]
        },
        {
          question: 'Explain how DNS and DHCP work together on an enterprise network.',
          hint: 'Discuss automatic IP assignment vs. domain-to-IP name resolution.',
          keywords: ['dhcp', 'dns', 'ip', 'assign', 'domain', 'network'],
          rubric: [['dhcp', 'assign', 'lease'], ['dns', 'name', 'resolve'], ['ip', 'address'], ['network', 'client']]
        },
        {
          question: 'How do you ensure high availability and backups for critical company servers?',
          hint: 'Mention redundancy, RAID/cloud replication, backup schedules, and recovery tests.',
          keywords: ['backup', 'redundancy', 'availability', 'recovery', 'monitoring'],
          rubric: [['redundancy', 'failover'], ['backup', 'schedule'], ['recovery', 'restore'], ['monitoring', 'uptime']]
        },
        {
          question: 'Describe an IT infrastructure, networking, or system administration project you worked on.',
          hint: 'Cover the setup, tools, technical challenge, and outcome.',
          keywords: ['project', 'system', 'network', 'server', 'solution', 'result'],
          rubric: [['project', 'environment'], ['setup', 'configure'], ['challenge', 'troubleshoot'], ['result', 'outcome']]
        }
      ]
    }
  }
];

/* --------------------------------------------------
   DYNAMIC GENERATOR FOR ANY CUSTOM / UNLISTED MAJOR
   (e.g., Graphic Design, Nursing, Law, Architecture,
   Psychology, Pharmacy, Mechanical Engineering, etc.)
-------------------------------------------------- */

function buildUniversalCustomDomain(rawFieldName) {
  const cleanTitle = rawFieldName.trim() || 'Professional Studies';
  const topicWords = cleanTitle
    .toLowerCase()
    .split(/[\s&/,+-]+/)
    .filter((w) => w.length > 2 && !['and', 'the', 'for', 'studies', 'science'].includes(w));

  const baseKeywords = topicWords.length > 0 ? topicWords : ['analysis', 'practice', 'principles'];

  return {
    id: `custom_${cleanTitle.toLowerCase().replace(/[^a-z0-9]+/g, '_')}`,
    title: cleanTitle,
    skill: cleanTitle,
    skills: [
      `${cleanTitle} Fundamentals`,
      'Research & Critical Analysis',
      'Project Planning & Execution',
      'Professional Communication',
      'Domain Tools & Documentation'
    ],
    interests: [
      `Applied ${cleanTitle}`,
      `${cleanTitle} Innovation & Research`,
      'Industry Best Practices',
      'Leadership & Project Delivery'
    ],
    roles: [
      { title: `Junior ${cleanTitle} Specialist`, base: 65, keywords: [...baseKeywords, 'analysis', 'communication'] },
      { title: `${cleanTitle} Associate / Intern`, base: 63, keywords: [...baseKeywords, 'project', 'research'] }
    ],
    levels: {
      Beginner: [
        textChallenge(
          `Core Foundations of ${cleanTitle}`,
          `Explain three foundational principles or concepts in ${cleanTitle} and describe how each is applied in real-world practice.`,
          [...baseKeywords, 'principles', 'practice', 'example'],
          [
            `Define three core concepts in ${cleanTitle}.`,
            'Include a practical real-world application for each.'
          ]
        ),
        textChallenge(
          `Essential Tools & Standards in ${cleanTitle}`,
          `Describe the primary tools, methodologies, or professional standards used by practitioners in ${cleanTitle} to ensure quality work.`,
          [...baseKeywords, 'tools', 'standards', 'quality', 'method'],
          [
            'Mention industry-recognized methods or tools.',
            'Explain how they improve accuracy and consistency.'
          ]
        )
      ],
      Intermediate: [
        textChallenge(
          `Case Problem Solving in ${cleanTitle}`,
          `Imagine a client or organization faces a common operational challenge in ${cleanTitle}. Walk through your step-by-step diagnostic and solution process.`,
          [...baseKeywords, 'analyze', 'problem', 'solution', 'steps'],
          [
            'Break down how you diagnose the root cause.',
            'Propose a structured, actionable solution.'
          ]
        ),
        textChallenge(
          `Quality Assurance & Stakeholder Communication`,
          `In ${cleanTitle}, how do you present complex findings or recommendations clearly to stakeholders who do not have a specialist background?`,
          [...baseKeywords, 'communicate', 'stakeholders', 'clarity', 'recommendations'],
          [
            'Focus on translating technical terms into clear outcomes.',
            'Explain how you validate stakeholder expectations.'
          ]
        )
      ],
      Advanced: [
        textChallenge(
          `Process Optimization & Risk Management in ${cleanTitle}`,
          `Propose a framework to evaluate risks, prevent recurring errors, and improve efficiency in a large-scale ${cleanTitle} project.`,
          [...baseKeywords, 'risk', 'efficiency', 'process', 'evaluation'],
          [
            'Identify key operational risks and mitigation controls.',
            'Include measurable indicators of success.'
          ]
        ),
        textChallenge(
          `Evidence-Based Decision Making`,
          `Describe how you gather, verify, and synthesize data or research evidence to justify a high-stakes decision in ${cleanTitle}.`,
          [...baseKeywords, 'evidence', 'data', 'verify', 'decision'],
          [
            'Explain how you evaluate source reliability.',
            'Connect evidence directly to strategic outcomes.'
          ]
        )
      ],
      Expert: [
        textChallenge(
          `Strategic Innovation & Leadership in ${cleanTitle}`,
          `Design a comprehensive strategic roadmap for modernizing workflows, adopting new technologies, and mentoring junior teams in ${cleanTitle}.`,
          [...baseKeywords, 'strategy', 'innovation', 'leadership', 'roadmap'],
          [
            'Balance innovation with practical implementation phases.',
            'Include team development and performance metrics.'
          ]
        ),
        textChallenge(
          `Complex Multi-Stakeholder Case Architecture`,
          `Analyze a complex scenario in ${cleanTitle} involving tight deadlines, regulatory/ethical standards, and competing priorities. Outline your executive action plan.`,
          [...baseKeywords, 'ethics', 'priorities', 'plan', 'impact'],
          [
            'Address ethical and professional compliance.',
            'Justify trade-offs and long-term impact.'
          ]
        )
      ]
    },
    interview: {
      technical: [
        {
          question: `What core principles and methodologies in ${cleanTitle} do you rely on most when starting a new project?`,
          hint: `Connect fundamental ${cleanTitle} concepts with your practical workflow.`,
          keywords: [...baseKeywords, 'principles', 'method', 'project', 'quality', 'approach'],
          rubric: [
            [...baseKeywords, 'principle', 'concept'],
            ['method', 'process', 'framework'],
            ['quality', 'standard'],
            ['example', 'project']
          ]
        },
        {
          question: `Walk me through how you diagnose and solve a difficult problem in ${cleanTitle}.`,
          hint: 'Explain how you gather information, analyze options, and verify the outcome.',
          keywords: [...baseKeywords, 'problem', 'analyze', 'solution', 'verify', 'result'],
          rubric: [
            ['problem', 'issue', 'challenge'],
            ['analyze', 'research', 'data'],
            ['solution', 'action'],
            ['verify', 'result', 'outcome']
          ]
        },
        {
          question: `How do you stay up to date with new developments, tools, and best practices in ${cleanTitle}?`,
          hint: 'Mention continuous learning, industry resources, and applying new knowledge.',
          keywords: [...baseKeywords, 'learning', 'research', 'tools', 'trends', 'practice'],
          rubric: [
            ['learning', 'reading', 'courses'],
            ['trends', 'developments', 'tools'],
            ['apply', 'practice'],
            ['improve', 'growth']
          ]
        },
        {
          question: `How do you explain complex ${cleanTitle} concepts to colleagues or clients outside your specialty?`,
          hint: 'Focus on clarity, structured communication, and practical examples.',
          keywords: [...baseKeywords, 'explain', 'clarity', 'audience', 'example', 'communication'],
          rubric: [
            ['clarity', 'simple'],
            ['audience', 'client', 'team'],
            ['example', 'analogy'],
            ['feedback', 'confirm']
          ]
        },
        {
          question: `Describe a significant project or case study in ${cleanTitle} that you completed and the impact it achieved.`,
          hint: 'Use the STAR method: Situation, Task, Action, and measurable Result.',
          keywords: [...baseKeywords, 'project', 'challenge', 'action', 'result', 'impact'],
          rubric: [
            ['project', 'situation'],
            ['challenge', 'goal'],
            ['action', 'method'],
            ['result', 'impact', 'outcome']
          ]
        }
      ]
    }
  };
}

/* --------------------------------------------------
   MAIN RESOLVER FUNCTION
-------------------------------------------------- */

export function resolveUserDomain(user = {}) {
  const rawField = String(
    user.fieldOfStudy ||
    user.specialization ||
    user.selectedSpecialization ||
    user.field ||
    user.major ||
    user.department ||
    ''
  ).trim();

  if (!rawField) {
    return PRESET_DOMAINS.find((d) => d.id === 'softwareEngineering');
  }

  const lower = rawField.toLowerCase();

  for (const preset of PRESET_DOMAINS) {
    if (preset.match.some((kw) => lower.includes(kw))) {
      return {
        ...preset,
        displayTitle: rawField
      };
    }
  }

  return {
    ...buildUniversalCustomDomain(rawField),
    displayTitle: rawField
  };
}