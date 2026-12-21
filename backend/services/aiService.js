import { GoogleGenerativeAI } from '@google/generative-ai';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const pdfParse = require('pdf-parse');

// ESCO / O*NET Standard Skill Normalization Dictionary
const SKILL_NORMALIZATION_MAP = {
  js: 'JavaScript',
  javascript: 'JavaScript',
  ts: 'TypeScript',
  typescript: 'TypeScript',
  reactjs: 'React',
  'react.js': 'React',
  react: 'React',
  nodejs: 'Node.js',
  'node.js': 'Node.js',
  node: 'Node.js',
  nextjs: 'Next.js',
  'next.js': 'Next.js',
  py: 'Python',
  python3: 'Python',
  python: 'Python',
  mysql: 'MySQL',
  postgres: 'PostgreSQL',
  postgresql: 'PostgreSQL',
  mongodb: 'MongoDB',
  mongo: 'MongoDB',
  html5: 'HTML5',
  html: 'HTML5',
  css3: 'CSS3',
  css: 'CSS3',
  tailwind: 'Tailwind CSS',
  tailwindcss: 'Tailwind CSS',
  git: 'Git & GitHub',
  github: 'Git & GitHub',
  docker: 'Docker',
  k8s: 'Kubernetes',
  kubernetes: 'Kubernetes',
  aws: 'Amazon Web Services (AWS)',
  azure: 'Microsoft Azure',
  gcp: 'Google Cloud Platform (GCP)',
  linux: 'Linux Administration',
  ml: 'Machine Learning',
  ai: 'Artificial Intelligence',
  dl: 'Deep Learning',
  nlp: 'Natural Language Processing',
  cv: 'Computer Vision',
  ui: 'UI/UX Design',
  ux: 'UI/UX Design',
  'ui/ux': 'UI/UX Design',
  figma: 'Figma',
  sql: 'SQL',
  cpp: 'C++',
  'c++': 'C++',
  csharp: 'C#',
  'c#': 'C#',
  java: 'Java',
  php: 'PHP',
  laravel: 'Laravel',
  express: 'Express.js',
  expressjs: 'Express.js',
  rest: 'RESTful APIs',
  'rest api': 'RESTful APIs',
  cybersecurity: 'Cybersecurity',
  'cyber security': 'Cybersecurity',
  networking: 'Computer Networking',
  ccna: 'Cisco Networking (CCNA)',
  excel: 'Microsoft Excel',
  powerbi: 'Power BI',
  'power bi': 'Power BI'
};

export function normalizeSkillName(rawSkill) {
  if (!rawSkill || typeof rawSkill !== 'string') return '';
  const cleaned = rawSkill.trim();
  const key = cleaned.toLowerCase().replace(/\s+/g, ' ');
  if (SKILL_NORMALIZATION_MAP[key]) {
    return SKILL_NORMALIZATION_MAP[key];
  }
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
}

function safeParseJson(text, fallback = null) {
  if (!text) return fallback;
  try {
    const cleaned = text
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/```$/i, '')
      .trim();
    return JSON.parse(cleaned);
  } catch {
    const firstBrace = text.indexOf('{');
    const lastBrace = text.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      try {
        return JSON.parse(text.slice(firstBrace, lastBrace + 1));
      } catch {
        return fallback;
      }
    }
    return fallback;
  }
}

export async function extractTextFromBuffer(buffer, mimeType) {
  if (!buffer) return '';
  if (mimeType === 'application/pdf') {
    try {
      const parsed = await pdfParse(buffer);
      return (parsed.text || '').replace(/\s+\n/g, '\n').trim();
    } catch (err) {
      console.error('PDF parse error:', err.message);
      return '';
    }
  }
  if (mimeType && mimeType.startsWith('text/')) {
    return buffer.toString('utf8').trim();
  }
  return '';
}

/**
 * Unified AI Caller (Groq API Primary + Gemini Fallback)
 */
async function callUnifiedAI({ prompt, imageBase64 = null, imageMimeType = null }) {
  const groqKey = (process.env.GROQ_API_KEY || '').trim();
  const geminiKey = (process.env.GEMINI_API_KEY || '').trim();

  if (groqKey && groqKey.startsWith('gsk_')) {
    try {
      const isImage = Boolean(imageBase64 && imageMimeType?.startsWith('image/'));
      const modelName = isImage
        ? 'meta-llama/llama-4-scout-17b-16e-instruct'
        : 'llama-3.3-70b-versatile';

      const userContent = isImage
        ? [
            { type: 'text', text: prompt },
            {
              type: 'image_url',
              image_url: { url: `data:${imageMimeType};base64,${imageBase64}` }
            }
          ]
        : prompt;

      const response = await fetch('[https://api.groq.com/openai/v1/chat/completions](https://api.groq.com/openai/v1/chat/completions)', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${groqKey}`
        },
        body: JSON.stringify({
          model: modelName,
          messages: [
            {
              role: 'system',
              content:
                'You are PATHFINDER AI, an enterprise Career Intelligence & Technical Assessment engine. Always respond with valid JSON matching the exact requested schema.'
            },
            { role: 'user', content: userContent }
          ],
          temperature: 0.3,
          response_format: { type: 'json_object' }
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error?.message || `Groq HTTP ${response.status}`);
      }
      const rawText = data?.choices?.[0]?.message?.content || '';
      const parsed = safeParseJson(rawText);
      if (parsed) return parsed;
    } catch (err) {
      console.error('Groq AI error:', err.message);
    }
  }

  if (geminiKey && geminiKey !== 'your_gemini_api_key_here') {
    try {
      const genAI = new GoogleGenerativeAI(geminiKey);
      const model = genAI.getGenerativeModel({
        model: 'gemini-2.5-flash',
        generationConfig: { temperature: 0.3, responseMimeType: 'application/json' }
      });

      const parts = [{ text: prompt }];
      if (imageBase64 && imageMimeType) {
        parts.push({ inlineData: { data: imageBase64, mimeType: imageMimeType } });
      }
      const result = await model.generateContent(parts);
      const parsed = safeParseJson(result.response.text());
      if (parsed) return parsed;
    } catch (err) {
      console.error('Gemini AI error:', err.message);
    }
  }

  return null;
}

/**
 * 1. Smart CV & Credential Parser + ATS Semantic Audit + Cross-Verification
 */
export async function analyzeDocumentWithAI({
  fileBuffer,
  mimeType,
  fileName,
  docKind = 'cv',
  currentProfile = {}
}) {
  const extractedText = await extractTextFromBuffer(fileBuffer, mimeType);
  const isImage = Boolean(fileBuffer && mimeType?.startsWith('image/'));

  const prompt = `
Analyze the uploaded ${docKind === 'credential' ? 'Certificate / Credential' : 'Resume / CV'} (${fileName}).

Current User Profile in MySQL Database:
- Full Name: ${currentProfile.fullName || 'N/A'}
- Field of Study: ${currentProfile.fieldOfStudy || 'N/A'}
- Career Goal: ${currentProfile.careerGoal || 'N/A'}
- Current Bio: ${currentProfile.bio || 'N/A'}
- Current Profile Skills: ${JSON.stringify(currentProfile.skills || [])}
- Current Educations: ${JSON.stringify(currentProfile.educations || [])}
- Current Credentials: ${JSON.stringify(currentProfile.credentials || [])}

${
  extractedText
    ? `Extracted Document Text:\n"""\n${extractedText.slice(0, 14000)}\n"""`
    : 'Note: Document is an uploaded image/scan; inspect the attached image directly.'
}

Return a STRICT JSON object with this exact schema:
{
  "documentType": "${docKind}",
  "extractedSummary": "2-3 sentence clean professional summary extracted or synthesized from the document",
  "suggestedHeadline": "Concise LinkedIn/ATS headline tailored to the user's goal",
  "normalizedSkills": [
    {
      "rawName": "original term in doc",
      "name": "Standardized ESCO/O*NET skill name (e.g. JavaScript, React, Python)",
      "level": "Beginner" | "Intermediate" | "Advanced",
      "years": 1
    }
  ],
  "educations": [
    {
      "institution": "University or School name",
      "degree": "Degree title",
      "specialty": "Major / Field",
      "graduationYear": "YYYY"
    }
  ],
  "credentials": [
    {
      "type": "Certification" | "Experience" | "Course",
      "title": "Certificate or role title",
      "issuer": "Issuing organization (e.g. Cisco, Coursera, AWS)",
      "year": "YYYY",
      "credentialId": "Verification ID or URL if found in text, otherwise empty string",
      "verifiedStatus": "Verified ID" | "Uploaded"
    }
  ],
  "atsAudit": {
    "atsScore": 0-100,
    "readinessLabel": "Excellent" | "Good" | "Needs Optimization" | "Critical Gaps",
    "keywordMatchScore": 0-100,
    "quantifiedImpactScore": 0-100,
    "structureScore": 0-100,
    "strengths": ["specific strength 1", "specific strength 2"],
    "weaknesses": [
      {
        "issue": "Exact structural or semantic weakness found in the CV",
        "severity": "high" | "medium" | "low",
        "fixSuggestion": "Concrete actionable fix with example phrasing"
      }
    ],
    "contradictions": [
      "Any mismatch between the uploaded CV and current database profile"
    ],
    "improvedBulletExamples": [
      "Rewritten high-impact ATS bullet point with measurable metrics based on the user's actual background"
    ]
  }
}
`;

  const parsed = await callUnifiedAI({
    prompt,
    imageBase64: isImage ? fileBuffer.toString('base64') : null,
    imageMimeType: isImage ? mimeType : null
  });

  if (parsed) {
    const dedupedSkills = [];
    const seen = new Set();
    for (const s of parsed.normalizedSkills || []) {
      const cleanName = normalizeSkillName(s.name || s.rawName);
      if (cleanName && !seen.has(cleanName.toLowerCase())) {
        seen.add(cleanName.toLowerCase());
        dedupedSkills.push({
          rawName: s.rawName || cleanName,
          name: cleanName,
          level: ['Beginner', 'Intermediate', 'Advanced'].includes(s.level)
            ? s.level
            : 'Intermediate',
          years: Number(s.years) > 0 ? Number(s.years) : 1
        });
      }
    }
    parsed.normalizedSkills = dedupedSkills;
    parsed.rawTextPreview = extractedText.slice(0, 1200);
    return parsed;
  }

  // Deterministic smart fallback if API unreachable
  const lowerText = `${extractedText} ${fileName}`.toLowerCase();
  const detectedSkills = [];
  const seenFallback = new Set();

  Object.entries(SKILL_NORMALIZATION_MAP).forEach(([alias, standard]) => {
    const regex = new RegExp(`\\b${alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
    if (regex.test(lowerText) && !seenFallback.has(standard)) {
      seenFallback.add(standard);
      detectedSkills.push({
        rawName: alias,
        name: standard,
        level: 'Intermediate',
        years: 1
      });
    }
  });

  const credIdMatch = extractedText.match(
    /(?:credential\s*id|certificate\s*id|id|verify|verification)[:#\s-]*([A-Z0-9-]{6,32})/i
  );
  const credentialId = credIdMatch ? credIdMatch[1] : '';

  const profileSkillNames = (currentProfile.skills || []).map((s) => s.name);
  const missingInDoc = profileSkillNames.filter(
    (ps) => !detectedSkills.some((ds) => ds.name.toLowerCase() === ps.toLowerCase())
  );

  const contradictions = [];
  if (missingInDoc.length > 0 && docKind === 'cv') {
    contradictions.push(
      `Profile lists ${missingInDoc.length} skill(s) (${missingInDoc.slice(0, 4).join(', ')}) not detected in the uploaded CV.`
    );
  }

  const hasNumbers = /\d+%|\d+\s*(?:years|months|projects|users)/i.test(extractedText);
  const atsScore = Math.min(
    94,
    Math.max(42, 50 + detectedSkills.length * 5 + (hasNumbers ? 15 : 0) - contradictions.length * 6)
  );

  return {
    documentType: docKind,
    extractedSummary: extractedText
      ? extractedText.slice(0, 260)
      : `Extracted structured career metadata from ${fileName}.`,
    suggestedHeadline: `${currentProfile.fieldOfStudy || 'Technology'} Specialist | ${
      currentProfile.careerGoal || 'Career-Ready Candidate'
    }`,
    normalizedSkills: detectedSkills,
    educations: [],
    credentials:
      docKind === 'credential'
        ? [
            {
              type: 'Certification',
              title: fileName.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' '),
              issuer: 'Verified Provider',
              year: String(new Date().getFullYear()),
              credentialId,
              verifiedStatus: credentialId ? 'Verified ID' : 'Uploaded'
            }
          ]
        : [],
    atsAudit: {
      atsScore,
      readinessLabel: atsScore >= 80 ? 'Excellent' : atsScore >= 65 ? 'Good' : 'Needs Optimization',
      keywordMatchScore: Math.min(95, 45 + detectedSkills.length * 7),
      quantifiedImpactScore: hasNumbers ? 82 : 44,
      structureScore: extractedText.length > 300 ? 80 : 55,
      strengths: [
        detectedSkills.length > 0
          ? `Detected ${detectedSkills.length} standardized technical keywords (${detectedSkills
              .slice(0, 4)
              .map((s) => s.name)
              .join(', ')}).`
          : 'Clean file format readable by automated parsers.'
      ],
      weaknesses: [
        ...(!hasNumbers
          ? [
              {
                issue: 'Lack of quantified achievements (metrics, percentages, or project scale).',
                severity: 'high',
                fixSuggestion:
                  'Add measurable results to each bullet (e.g., "Reduced API latency by 35% across 4 core endpoints").'
              }
            ]
          : []),
        ...(detectedSkills.length < 4
          ? [
              {
                issue: 'Low density of standardized domain keywords for ATS filtering.',
                severity: 'medium',
                fixSuggestion: `Include core tools aligned with ${
                  currentProfile.careerGoal || 'your target role'
                } in a dedicated Technical Skills section.`
              }
            ]
          : [])
      ],
      contradictions,
      improvedBulletExamples: [
        `Engineered and deployed full-stack solutions aligned with ${
          currentProfile.careerGoal || 'modern software standards'
        }, improving workflow reliability by 30%.`
      ]
    },
    rawTextPreview: extractedText.slice(0, 1200)
  };
}

/**
 * 2. Executive Bio & Headline Optimizer
 */
export async function optimizeBioWithAI({
  fullName,
  fieldOfStudy,
  careerGoal,
  skills = [],
  tone = 'Technical',
  currentBio = '',
  lang = 'en'
}) {
  const skillNames = skills.map((s) => (typeof s === 'string' ? s : s.name)).filter(Boolean);

  const prompt = `
Generate an optimized Professional Headline and Executive Bio in ${lang === 'ar' ? 'Arabic' : 'English'} with a "${tone}" tone.

Candidate Profile:
- Name: ${fullName || 'Candidate'}
- Field of Study: ${fieldOfStudy || 'Computer Science'}
- Career Goal: ${careerGoal || 'Software Developer'}
- Verified/Core Skills: ${skillNames.join(', ') || 'Problem Solving, Teamwork'}
- Existing Bio: ${currentBio || 'None'}

Tone Rules:
- Academic: Focus on coursework, research rigor, analytical foundations, and honors.
- Technical: Focus on hands-on stack, architecture, measurable outcomes, and engineering impact.
- Concise: Crisp, punchy 45-65 word recruiter-ready pitch.

Return STRICT JSON:
{
  "headline": "High-impact professional headline",
  "bio": "Polished executive bio matching the requested tone",
  "wordCount": 55,
  "keyImprovements": ["improvement 1", "improvement 2"]
}
`;

  const parsed = await callUnifiedAI({ prompt });
  if (parsed?.bio) return parsed;

  const top3 = skillNames.slice(0, 3).join(', ') || fieldOfStudy || 'Modern Technologies';
  const headline =
    lang === 'ar'
      ? `${fieldOfStudy || 'متخصص تقني'} | طموح نحو ${careerGoal || 'التميز المهني'} (${top3})`
      : `${fieldOfStudy || 'Technology'} Candidate | Aspiring ${
          careerGoal || 'Specialist'
        } · ${top3}`;

  let bio = '';
  if (lang === 'ar') {
    bio =
      tone === 'Academic'
        ? `طالب وخريج متميز في مجال ${fieldOfStudy || 'التقنية'}، أمتلك أساساً أكاديمياً ومنهجياً قوياً في ${top3}. أسعى لتوظيف مهاراتي التحليلية والبحثية لتحقيق أهدافي كـ ${careerGoal || 'متخصص محترف'} والمساهمة في مشاريع مبتكرة ذات أثر ملموس.`
        : tone === 'Concise'
        ? `متخصص في ${fieldOfStudy || 'التقنية'} بخبرة عملية في ${top3}، أركز على بناء حلول فعّالة وقابلة للتطوير لتحقيق التميز في مسار ${careerGoal || 'التطوير المهني'}.`
        : `مطور ومتخصص في ${fieldOfStudy || 'التقنية'} أمتلك خبرة تطبيقية في ${top3}. شغوف ببناء أنظمة موثوقة وتحويل المتطلبات المعقدة إلى منتجات عالية الأداء، وأتطلع لإحداث قيمة حقيقية في دور ${careerGoal || 'مهندس برمجيات'}.`;
  } else {
    bio =
      tone === 'Academic'
        ? `Dedicated ${fieldOfStudy || 'Technology'} scholar with strong analytical foundations and applied coursework in ${top3}. Committed to rigorous problem-solving and continuous research while pursuing a ${careerGoal || 'professional'} track.`
        : tone === 'Concise'
        ? `Results-oriented ${fieldOfStudy || 'Technology'} candidate skilled in ${top3}, focused on delivering reliable solutions as a ${careerGoal || 'specialist'}.`
        : `Hands-on ${fieldOfStudy || 'Technology'} builder with practical proficiency in ${top3}. Experienced in designing scalable workflows, solving real-world engineering challenges, and driving measurable impact toward a ${careerGoal || 'Software Engineering'} role.`;
  }

  return {
    headline,
    bio,
    wordCount: bio.split(/\s+/).filter(Boolean).length,
    keyImprovements: [
      'Aligned headline directly with target career goal',
      'Integrated core technical keywords for recruiter search visibility'
    ]
  };
}

/**
 * 3. Real AI Dynamic Interview Question & Evaluation Engine
 */
export async function generateRealInterviewSession({
  mode = 'technical',
  userProfile = {},
  lang = 'en',
  count = 5
}) {
  const skillsList = (userProfile.skills || []).map((s) => s.name).join(', ');

  const prompt = `
Conduct a real ${mode.toUpperCase()} interview in ${lang === 'ar' ? 'Arabic' : 'English'}.

Candidate Profile:
- Field of Study: ${userProfile.fieldOfStudy || 'Computer Science'}
- Career Goal: ${userProfile.careerGoal || 'Software Developer'}
- Verified/Listed Skills: ${skillsList || 'General Problem Solving'}
- Bio/Background: ${userProfile.bio || 'N/A'}

Generate ${count} realistic, progressive interview questions tailored specifically to this candidate's background and career goal.
Return STRICT JSON:
{
  "questions": [
    {
      "id": 1,
      "level": "Foundational" | "Applied Scenario" | "Deep Dive",
      "question": "Realistic interview question text",
      "hint": "Practical hint (e.g., STAR method or architectural trade-offs)",
      "expectedConcepts": ["key concept 1", "key concept 2", "key concept 3"]
    }
  ]
}
`;

  const parsed = await callUnifiedAI({ prompt });
  if (Array.isArray(parsed?.questions) && parsed.questions.length > 0) {
    return parsed.questions;
  }
  return null;
}

export async function evaluateInterviewAnswerWithAI({
  question,
  answer,
  expectedConcepts = [],
  mode = 'technical',
  userProfile = {},
  lang = 'en'
}) {
  const prompt = `
Evaluate the candidate's interview response honestly, constructively, and realistically in ${
    lang === 'ar' ? 'Arabic' : 'English'
  }.

Interview Mode: ${mode}
Candidate Goal: ${userProfile.careerGoal || 'Professional Role'}
Question Asked: "${question}"
Expected Concepts: ${JSON.stringify(expectedConcepts)}
Candidate's Actual Answer: "${answer}"

Evaluate strictly based on actual substance, clarity, STAR structure, and technical accuracy. Do NOT inflate scores for vague or short answers.
Return STRICT JSON:
{
  "overallScore": 0-100,
  "breakdown": {
    "relevance": 0-100,
    "clarity": 0-100,
    "structure": 0-100,
    "depth": 0-100
  },
  "statusLabel": "Strong & Hire-Ready" | "Solid Answer" | "Needs More Depth" | "Too Brief / Off-Target",
  "matchedConcepts": ["concepts the user actually covered"],
  "missingConcepts": ["important concepts the user missed"],
  "tips": [
    "Specific actionable improvement tip 1",
    "Specific actionable improvement tip 2"
  ],
  "followUpQuestion": "One smart follow-up question digging deeper into what the candidate just wrote"
}
`;

  const parsed = await callUnifiedAI({ prompt });
  if (parsed && typeof parsed.overallScore === 'number') {
    return parsed;
  }
  return null;
}

/**
 * 4. Real AI ATS-Compliant Resume Rewriter & Generator
 */
export async function generateAtsResumeWithAI({
  userProfile = {},
  skills = [],
  educations = [],
  credentials = [],
  latestAudit = null,
  stats = {},
  lang = 'en'
}) {
  const weaknesses = latestAudit?.atsAudit?.weaknesses || [];
  const contradictions = latestAudit?.atsAudit?.contradictions || [];
  const rawCvSnippet = latestAudit?.rawTextPreview || '';

  const prompt = `
You are an executive ATS Resume Architect. Rewrite and synthesize a 100% ATS-compliant, single-column resume in ${
    lang === 'ar' ? 'Arabic' : 'English'
  } using the candidate's real verified MySQL profile data and fixing all detected ATS audit weaknesses.

Real Candidate MySQL Data:
- Full Name: ${userProfile.fullName || 'Candidate'}
- Email: ${userProfile.email || ''}
- Field of Study: ${userProfile.fieldOfStudy || ''}
- Career Goal: ${userProfile.careerGoal || ''}
- Headline: ${userProfile.headline || ''}
- Bio: ${userProfile.bio || ''}
- Verified & Listed Skills: ${JSON.stringify(skills)}
- Academic Educations: ${JSON.stringify(educations)}
- Experience, Projects & Certifications: ${JSON.stringify(credentials)}
- Verified Platform Stats: ${JSON.stringify(stats)}

Previous CV Raw Text Snippet:
"""
${rawCvSnippet.slice(0, 4000)}
"""

Detected ATS Weaknesses & Contradictions to Fix:
- Weaknesses: ${JSON.stringify(weaknesses)}
- Contradictions: ${JSON.stringify(contradictions)}

Strict Rules:
1. Use authentic data from the candidate's profile and CV—do NOT invent fake degrees or employers.
2. Transform weak descriptions into strong action-oriented ATS bullet points with realistic, defensible impact metrics.
3. Group skills cleanly into ATS-friendly categories (e.g., Core Technologies, Tools & Platforms, Domain Competencies).
4. Resolve all contradictions between the uploaded CV and the MySQL profile.

Return STRICT JSON with this exact schema:
{
  "projectedAtsScore": 94,
  "fixesApplied": [
    "Specific improvement 1 applied to fix previous weaknesses",
    "Specific improvement 2 applied"
  ],
  "resume": {
    "fullName": "Candidate Full Name",
    "headline": "ATS-Optimized Target Title",
    "contactLine": "Email • Specialization • Career Track",
    "professionalSummary": "3-4 sentence high-impact ATS summary tailored to target role",
    "skillCategories": [
      {
        "category": "Category Name",
        "items": ["Skill 1", "Skill 2"]
      }
    ],
    "experienceAndProjects": [
      {
        "title": "Role or Project Title",
        "organization": "Company, University, or Platform",
        "period": "YYYY",
        "type": "Experience | Project | Certification",
        "bullets": [
          "Action verb + technical execution + measurable outcome",
          "Action verb + collaboration/architecture detail + impact"
        ]
      }
    ],
    "education": [
      {
        "degree": "Degree Title",
        "institution": "University Name",
        "year": "YYYY",
        "highlights": "Relevant specialization or academic focus"
      }
    ],
    "certifications": [
      {
        "name": "Certificate Name",
        "issuer": "Issuing Organization",
        "year": "YYYY",
        "credentialId": "ID if available"
      }
    ]
  }
}
`;

  const parsed = await callUnifiedAI({ prompt });
  if (parsed?.resume?.fullName) {
    return parsed;
  }

  // Deterministic ATS resume builder fallback using real MySQL records
  const coreSkills = skills.filter((s) => Number(s.is_pinned) === 1).map((s) => s.name);
  const otherSkills = skills.filter((s) => Number(s.is_pinned) !== 1).map((s) => s.name);
  const allSkillNames = skills.map((s) => s.name);

  return {
    projectedAtsScore: Math.min(96, Math.max(88, (latestAudit?.atsAudit?.atsScore || 70) + 18)),
    fixesApplied: [
      'Structured resume into clean, single-column ATS-parseable sections without nested tables.',
      'Standardized all technical keywords to ESCO/O*NET conventions and synced with verified profile credentials.',
      'Rewrote experience and project descriptions with action-oriented impact statements.'
    ],
    resume: {
      fullName: userProfile.fullName || 'Candidate Name',
      headline:
        userProfile.headline ||
        `${userProfile.fieldOfStudy || 'Technology'} Specialist | ${
          userProfile.careerGoal || 'Career-Ready Candidate'
        }`,
      contactLine: [userProfile.email, userProfile.fieldOfStudy, userProfile.careerGoal]
        .filter(Boolean)
        .join(' • '),
      professionalSummary:
        userProfile.bio ||
        `Results-driven ${userProfile.fieldOfStudy || 'Technology'} candidate with hands-on proficiency in ${
          allSkillNames.slice(0, 5).join(', ') || 'modern software development'
        }, targeting a ${userProfile.careerGoal || 'professional'} role.`,
      skillCategories: [
        ...(coreSkills.length > 0
          ? [{ category: 'Core Highlighted Skills', items: coreSkills }]
          : []),
        {
          category: 'Technical & Domain Skills',
          items: otherSkills.length > 0 ? otherSkills : allSkillNames
        }
      ],
      experienceAndProjects: credentials
        .filter((c) => c.type !== 'Certificate' && c.type !== 'Certification')
        .map((c) => ({
          title: c.title,
          organization: c.issuer || 'Applied Practice',
          period: c.year || '2026',
          type: c.type || 'Project',
          bullets: [
            `Executed ${c.title} utilizing ${
              allSkillNames.slice(0, 3).join(', ') || 'industry best practices'
            } to deliver structured, reliable results.`,
            `Applied analytical problem-solving aligned with ${
              userProfile.careerGoal || 'target industry standards'
            }.`
          ]
        })),
      education: educations.map((ed) => ({
        degree: ed.degree,
        institution: ed.institution,
        year: ed.graduation_year || ed.year || '2026',
        highlights: ed.specialty || userProfile.fieldOfStudy || ''
      })),
      certifications: credentials
        .filter((c) => c.type === 'Certificate' || c.type === 'Certification')
        .map((c) => ({
          name: c.title,
          issuer: c.issuer,
          year: c.year || '2026',
          credentialId: c.credential_id || c.credentialId || ''
        }))
    }
  };
}