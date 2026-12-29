import React, { useEffect, useRef, useState } from 'react';
import {
  Bot, Brain, Users, GraduationCap, Send, Mic, ArrowRight,
  ArrowLeft, CheckCircle, Lightbulb, MessageSquare, RotateCcw,
  Star, Volume2, Play, Square, Headphones, Sparkles, AudioLines,
  Trophy, FileText, AlertCircle, Pause, Target, Zap, TrendingUp,
  Video, VideoOff, Briefcase, X
} from 'lucide-react';
import { resolveUserDomain } from '../../utils/domainEngine';
import { getInterviewsApi, submitInterviewApi } from '../../utils/api';
import { useLanguage } from '../../utils/i18n';
import './InterviewSimulator.css';

const ACTIVE_JOB_INTERVIEW_KEY = 'pathfinder_active_job_interview';

const shuffleArray = (arr) => {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

const defaultInterviewQuestions = {
  technical: [
    {
      question: 'What is the difference between a list and a tuple in Python?',
      hint: 'Think about mutability, performance, and when to use each one.',
      keywords: ['list', 'tuple', 'mutable', 'immutable', 'change', 'modify'],
      rubric: [['list', 'lists'], ['tuple', 'tuples'], ['mutable', 'immutable', 'change']]
    },
    {
      question: 'How would you find and fix an error in your code?',
      hint: 'Explain your debugging process step by step.',
      keywords: ['debug', 'error', 'test', 'code', 'problem', 'fix'],
      rubric: [['debug', 'debugging'], ['error', 'bug'], ['test', 'reproduce'], ['fix', 'resolve']]
    },
    {
      question: 'What is the purpose of a database in an application?',
      hint: 'Think about storing, organizing, and retrieving information.',
      keywords: ['data', 'store', 'database', 'retrieve', 'organize'],
      rubric: [['store', 'save'], ['data', 'information'], ['retrieve', 'query'], ['organize', 'manage']]
    },
    {
      question: 'What is the difference between frontend and backend development?',
      hint: 'Explain what each part does and how they communicate.',
      keywords: ['frontend', 'backend', 'user', 'server', 'interface', 'client'],
      rubric: [['frontend', 'interface'], ['backend', 'server'], ['api', 'communicate']]
    },
    {
      question: 'What is an API and why is it important?',
      hint: 'Think about communication between different applications.',
      keywords: ['api', 'application', 'communication', 'request', 'data'],
      rubric: [['api'], ['communication', 'connect'], ['request', 'response'], ['data']]
    },
    {
      question: 'Explain the difference between SQL and NoSQL databases and when you would choose each.',
      hint: 'Mention relational tables, schemas, scalability, and flexible documents.',
      keywords: ['sql', 'nosql', 'relational', 'schema', 'scale', 'table', 'document'],
      rubric: [['sql', 'relational'], ['nosql', 'document'], ['scale', 'schema']]
    },
    {
      question: 'What steps would you take if a web application suddenly becomes very slow in production?',
      hint: 'Mention logs, database queries, caching, network requests, and monitoring.',
      keywords: ['logs', 'query', 'cache', 'monitoring', 'performance', 'database', 'network'],
      rubric: [['log', 'monitor'], ['query', 'database'], ['cache', 'performance']]
    }
  ],

  hr: [
    {
      question: 'Tell me about yourself and your professional goals.',
      hint: 'Focus on your background, strengths, and future ambitions.',
      keywords: ['background', 'experience', 'skills', 'goals', 'career']
    },
    {
      question: 'What is your biggest strength and how does it help you?',
      hint: 'Give a real example that demonstrates your strength.',
      keywords: ['strength', 'skills', 'example', 'team', 'work']
    },
    {
      question: 'How do you handle challenges or stressful situations?',
      hint: 'Explain your approach and give a specific example.',
      keywords: ['challenge', 'stress', 'solution', 'manage', 'calm']
    },
    {
      question: 'Why should we hire you for this position?',
      hint: 'Connect your skills, experience, and motivation to the role.',
      keywords: ['skills', 'experience', 'value', 'team', 'contribute']
    },
    {
      question: 'Where do you see yourself in five years?',
      hint: 'Discuss realistic career goals and professional development.',
      keywords: ['future', 'career', 'goals', 'growth', 'development']
    },
    {
      question: 'Tell me about a time you disagreed with a teammate. How did you resolve it?',
      hint: 'Show active listening, empathy, and focus on the shared goal.',
      keywords: ['team', 'conflict', 'communication', 'listen', 'resolve', 'compromise']
    },
    {
      question: 'How do you prioritize tasks when you have multiple tight deadlines?',
      hint: 'Mention impact, urgency, planning tools, and clear communication.',
      keywords: ['priority', 'deadline', 'plan', 'time', 'communicate', 'focus']
    }
  ],

  internship: [
    {
      question: 'Why are you interested in this internship?',
      hint: 'Connect your interests with the opportunity.',
      keywords: ['internship', 'interest', 'learning', 'career', 'opportunity']
    },
    {
      question: 'What skills can you bring to our team?',
      hint: 'Mention your field-specific and communication skills.',
      keywords: ['skills', 'communication', 'team', 'contribute', 'knowledge']
    },
    {
      question: 'What do you hope to learn during this internship?',
      hint: 'Talk about your learning and career goals.',
      keywords: ['learn', 'experience', 'skills', 'career', 'development']
    },
    {
      question: 'Tell us about a university project or assignment you have completed.',
      hint: 'Describe your contribution, methods/tools, and final result.',
      keywords: ['project', 'university', 'team', 'result', 'analysis']
    },
    {
      question: 'How would you handle a task you do not know how to complete at first?',
      hint: 'Explain how you research, ask questions, and solve problems.',
      keywords: ['task', 'research', 'questions', 'help', 'solution']
    },
    {
      question: 'How do you respond to constructive feedback from a mentor or supervisor?',
      hint: 'Emphasize openness, learning fast, and applying changes right away.',
      keywords: ['feedback', 'learn', 'improve', 'mentor', 'positive', 'apply']
    }
  ]
};

function buildDynamicInterviewPack(domain, activeJob, shuffleSeed = 0) {
  const fieldLabel = domain.displayTitle || domain.title;
  const customTech = domain.interview?.technical;

  const baseTech = Array.isArray(customTech) && customTech.length > 0
    ? [...customTech, ...defaultInterviewQuestions.technical.slice(0, 3)]
    : [...defaultInterviewQuestions.technical];

  let technicalQuestions = shuffleSeed > 0
    ? shuffleArray(baseTech).slice(0, 5)
    : baseTech.slice(0, 5);

  let technicalRubrics = technicalQuestions.map(
    (item) => item.rubric || (item.keywords || []).map((k) => [k])
  );

  if (activeJob && activeJob.title) {
    const jobSkills = Array.isArray(activeJob.requiredSkills) && activeJob.requiredSkills.length > 0
      ? activeJob.requiredSkills.slice(0, 4)
      : domain.skills.slice(0, 3);

    const jobSpecificTechQ = {
      question: `For the ${activeJob.title} role at ${activeJob.company}, how would you apply ${jobSkills.slice(0, 3).join(', ')} in a real production task?`,
      hint: `Mention practical workflows, tools, and best practices involving ${jobSkills.slice(0, 3).join(', ')}.`,
      keywords: [...jobSkills.map((s) => s.toLowerCase()), 'project', 'implement', 'test', 'solution']
    };

    technicalQuestions = [jobSpecificTechQ, ...technicalQuestions.slice(0, 4)];
    technicalRubrics = [
      jobSkills.slice(0, 3).map((s) => [s.toLowerCase()]),
      ...technicalRubrics.slice(0, 4)
    ];
  }

  const hrPool = shuffleSeed > 0
    ? shuffleArray(defaultInterviewQuestions.hr).slice(0, 5)
    : defaultInterviewQuestions.hr.slice(0, 5);

  const tailoredHr = [
    activeJob && activeJob.title
      ? {
          question: `Why do you want to join ${activeJob.company} as a ${activeJob.title}, and what value will you bring?`,
          hint: `Connect your ${fieldLabel} strengths and projects directly to ${activeJob.company}'s mission.`,
          keywords: ['skills', 'experience', 'value', 'team', 'contribute', activeJob.company.toLowerCase().split(/\s+/)[0]]
        }
      : {
          question: `Tell me about yourself and why you chose ${fieldLabel} as your specialization.`,
          hint: `Focus on your academic background in ${fieldLabel}, strengths, and future ambitions.`,
          keywords: ['background', 'experience', 'skills', 'goals', 'career', ...fieldLabel.toLowerCase().split(/\s+/)]
        },
    ...hrPool.slice(1)
  ];

  const internPool = shuffleSeed > 0
    ? shuffleArray(defaultInterviewQuestions.internship).slice(0, 5)
    : defaultInterviewQuestions.internship.slice(0, 5);

  const tailoredInternship = [
    activeJob && activeJob.title
      ? {
          question: `What excites you most about the ${activeJob.title} opportunity at ${activeJob.company}?`,
          hint: `Highlight your eagerness to learn and apply ${fieldLabel} skills in ${activeJob.company}.`,
          keywords: ['internship', 'interest', 'learning', 'skills', 'contribute', 'team']
        }
      : {
          question: `Why are you interested in an internship in ${fieldLabel}?`,
          hint: `Connect your ${fieldLabel} coursework and interests with real-world industry practice.`,
          keywords: ['internship', 'interest', 'learning', 'career', 'opportunity', ...fieldLabel.toLowerCase().split(/\s+/)]
        },
    ...internPool.slice(1)
  ];

  return {
    questions: {
      technical: technicalQuestions,
      hr: tailoredHr,
      internship: tailoredInternship
    },
    technicalRubrics
  };
}

const STORAGE_KEY = 'pathfinder_interview_sessions_v4';

const emptySession = () => ({
  questionIndex: 0,
  answer: '',
  feedback: null,
  completed: false,
  sessionScores: [],
  attemptsByQuestion: {},
  feedbackHistoryByQuestion: {}
});

const getSessionKey = (domainId, mode, type) => `${domainId}_${mode}_${type}`;

const getSavedSessions = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && parsed.sessions) {
        return parsed;
      }
    }
  } catch (error) {
    console.error('Could not restore interview sessions:', error);
  }
  return { activeKey: null, sessions: {} };
};

const saveSessions = (data) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (error) {
    console.error('Could not save interview sessions:', error);
  }
};

const evaluateLocalAnswer = (answer, mode, questionIndex, question, technicalRubrics, isAr) => {
  const cleanAnswer = answer.trim();
  const lower = cleanAnswer.toLowerCase();
  const words = cleanAnswer.split(/\s+/);
  const wordTotal = words.length;

  const sentences = cleanAnswer
    .split(/[.!?؟]+/)
    .filter((sentence) => sentence.trim().length > 0);

  const keywords = question.keywords || [];

  const matchedKeywords = keywords.filter((keyword) =>
    lower.includes(keyword.toLowerCase())
  );

  const missingKeywords = keywords.filter(
    (keyword) => !lower.includes(keyword.toLowerCase())
  );

  const relevance = Math.min(
    100,
    Math.round((matchedKeywords.length / Math.max(keywords.length, 1)) * 100)
  );

  const hasExample =
    /for example|for instance|such as|e\.g\.|in my project|when i|once i|على سبيل المثال|مثلاً|في مشروعي/i.test(lower);

  const hasStructure =
    /first|second|finally|because|therefore|for example|such as|however|also|then|أولاً|ثانياً|أخيراً|لأن|لذلك|بالإضافة/i.test(lower);

  const clarity = Math.min(
    100,
    35 + Math.min(wordTotal, 40) + (sentences.length >= 2 ? 15 : 0)
  );

  const structure = Math.min(
    100,
    40 + Math.min(sentences.length * 10, 30) + (hasStructure ? 15 : 0)
  );

  const detail = Math.min(
    100,
    30 + Math.min(wordTotal * 2, 50) + (hasExample ? 15 : 0)
  );

  let status;
  let statusLabel;
  let suggestions = [];
  let overall;
  let conceptCoverage = null;
  let matchedConcepts = null;
  let totalConcepts = null;

  if (mode === 'technical') {
    const groups = technicalRubrics[questionIndex] || [];

    const matchedGroups = groups.filter((group) =>
      group.some((term) => lower.includes(term.toLowerCase()))
    );

    conceptCoverage = groups.length
      ? Math.round((matchedGroups.length / groups.length) * 100)
      : relevance;

    matchedConcepts = matchedGroups.length;
    totalConcepts = groups.length;

    overall = Math.round(
      conceptCoverage * 0.65 +
      clarity * 0.15 +
      structure * 0.10 +
      detail * 0.10
    );

    if (conceptCoverage >= 75 && wordTotal >= 12) {
      status = 'correct';
      statusLabel = isAr ? 'إجابة صحيحة وممتازة' : 'Correct Answer';
    } else if (conceptCoverage >= 40) {
      status = 'partial';
      statusLabel = isAr ? 'صحيحة جزئياً' : 'Partially Correct';
    } else {
      status = 'incorrect';
      statusLabel = isAr ? 'غير مكتملة / بحاجة لتعديل' : 'Incorrect / Incomplete';
    }

    if (conceptCoverage < 75) {
      suggestions.push(
        isAr
          ? `غطّيت ${matchedConcepts} من أصل ${totalConcepts} مفاهيم أساسية. توسّع في شرح المصطلحات الناقصة أعلاه.`
          : `Covered ${matchedConcepts} of ${totalConcepts} key concepts. Expand on the missing terms highlighted above.`
      );
    }

    if (wordTotal < 20) {
      suggestions.push(
        isAr
          ? 'أضف تفسيراً أعمق قليلاً ليتمكن المُقيّم من رؤية طريقة تفكيرك الهندسية.'
          : 'Add slightly deeper reasoning so the interviewer sees how you think.'
      );
    }

    if (!hasExample) {
      suggestions.push(
        isAr
          ? 'أضف مثالاً عملياً أو برمجياً قصيراً لتعزيز قوة إجابتك.'
          : 'Include a brief real-world or code example to strengthen your answer.'
      );
    }

    if (suggestions.length === 0) {
      suggestions.push(
        isAr
          ? 'دقة تقنية عالية وبنية إجابة واضحة. أنت جاهز للسؤال التالي!'
          : 'Strong technical precision and clear structure. Ready for the next question.'
      );
    }
  } else {
    overall = Math.round(
      relevance * 0.35 +
      clarity * 0.25 +
      structure * 0.20 +
      detail * 0.20
    );

    if (relevance >= 50 && overall >= 70) {
      status = 'strong';
      statusLabel = isAr ? 'إجابة قوية ومقنعة' : 'Strong Answer';
    } else if (relevance >= 25 || overall >= 45) {
      status = 'developing';
      statusLabel = isAr ? 'تحتاج إلى تحسين' : 'Needs Improvement';
    } else {
      status = 'off-topic';
      statusLabel = isAr ? 'بعيدة عن جوهر السؤال' : 'Not Relevant Enough';
    }

    if (relevance < 50) {
      suggestions.push(
        isAr
          ? 'اربط إجابتك بشكل مباشر أكثر بجوهر السؤال المطروح.'
          : 'Align your answer more directly with the core question.'
      );
    }

    if (wordTotal < 25) {
      suggestions.push(
        isAr
          ? 'وسّع شرحك باستخدام أسلوب STAR (الموقف، المهمة، الإجراء، النتيجة).'
          : 'Expand your explanation using the STAR method (Situation, Task, Action, Result).'
      );
    }

    if (!hasExample) {
      suggestions.push(
        isAr
          ? 'أضف مثالاً ملموساً من مشاريعك الجامعية أو العمل الجماعي.'
          : 'Add a concrete example from university projects or teamwork.'
      );
    }

    if (suggestions.length === 0) {
      suggestions.push(
        isAr
          ? 'إجابة واثقة ومنظمة ومصممة باحترافية.'
          : 'Confident, structured, and well-tailored response.'
      );
    }
  }

  return {
    question: question.question,
    answer: cleanAnswer,
    mode,
    relevance,
    clarity,
    structure,
    detail,
    overall,
    status,
    statusLabel,
    conceptCoverage,
    matchedConcepts,
    totalConcepts,
    matchedKeywords,
    missingKeywords: missingKeywords.slice(0, 4),
    suggestions,
    submittedAt: new Date().toISOString()
  };
};

function InterviewSimulator({ onNavigate }) {
  const langCtx = useLanguage() || {};
  const isAr =
    Boolean(langCtx.isAr) ||
    langCtx.lang === 'ar' ||
    langCtx.language === 'ar' ||
    document.documentElement.dir === 'rtl' ||
    localStorage.getItem('pathfinder_lang') === 'ar';

  const userData = (() => {
    try {
      return JSON.parse(localStorage.getItem('pathfinder_user')) || {};
    } catch {
      return {};
    }
  })();

  const [activeJobContext, setActiveJobContext] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(ACTIVE_JOB_INTERVIEW_KEY)) || null;
    } catch {
      return null;
    }
  });

  const [shuffleSeed, setShuffleSeed] = useState(0);

  const domain = resolveUserDomain(userData);
  const fieldLabel = domain.displayTitle || domain.title;
  const { questions: interviewQuestions, technicalRubrics } = buildDynamicInterviewPack(
    domain,
    activeJobContext,
    shuffleSeed
  );

  const modes = [
    {
      id: 'technical',
      title: isAr ? `مسار ${fieldLabel}` : `${fieldLabel} Track`,
      description: isAr
        ? 'أسئلة التخصص الأساسية وحل المشكلات'
        : 'Core domain & problem-solving questions',
      icon: Brain,
      color: 'technical'
    },
    {
      id: 'hr',
      title: isAr ? 'الموارد البشرية والسلوكية (HR)' : 'HR & Behavioral',
      description: isAr
        ? 'المهارات الشخصية والقيادة والمواقف العملية'
        : 'Soft skills, leadership & situational fit',
      icon: Users,
      color: 'hr'
    },
    {
      id: 'internship',
      title: isAr ? 'جاهزية التدريب العملي' : 'Internship Readiness',
      description: isAr
        ? 'أسئلة المبتدئين ومناقشة مشاريع الجامعة'
        : 'Entry-level & university project defense',
      icon: GraduationCap,
      color: 'internship'
    }
  ];

  const [initialData] = useState(() => getSavedSessions());

  const initialKey = initialData.activeKey;
  const initialParts = initialKey && initialKey.startsWith(`${domain.id}_`)
    ? initialKey.replace(`${domain.id}_`, '').split('_')
    : [];

  const [mode, setMode] = useState(() => {
    if (activeJobContext?.type === 'Internship') return 'internship';
    if (activeJobContext?.title) return 'technical';
    return ['technical', 'hr', 'internship'].includes(initialParts[0])
      ? initialParts[0]
      : 'technical';
  });

  const [interviewType, setInterviewType] = useState(() => {
    if (activeJobContext?.title) return 'video';
    return ['written', 'voice', 'video'].includes(initialParts[1])
      ? initialParts[1]
      : 'written';
  });

  const activeSessionKey = getSessionKey(domain.id, mode, interviewType);
  const firstSession = initialData.sessions[activeSessionKey] || emptySession();

  const [questionIndex, setQuestionIndex] = useState(activeJobContext ? 0 : (firstSession.questionIndex || 0));
  const [answer, setAnswer] = useState(activeJobContext ? '' : (firstSession.answer || ''));
  const [feedback, setFeedback] = useState(activeJobContext ? null : (firstSession.feedback || null));
  const [completed, setCompleted] = useState(activeJobContext ? false : !!firstSession.completed);
  const [sessionScores, setSessionScores] = useState(activeJobContext ? [] : (firstSession.sessionScores || []));
  const [attemptsByQuestion, setAttemptsByQuestion] = useState(firstSession.attemptsByQuestion || {});
  const [feedbackHistoryByQuestion, setFeedbackHistoryByQuestion] = useState(firstSession.feedbackHistoryByQuestion || {});

  const [dbSummary, setDbSummary] = useState({ totalAnswered: 0, totalPassed: 0, averageScore: 0 });
  const [savingAnswer, setSavingAnswer] = useState(false);

  const [isRecording, setIsRecording] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [audioUrl, setAudioUrl] = useState(null);
  const [voiceError, setVoiceError] = useState('');
  const [voiceSupported, setVoiceSupported] = useState(true);

  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [telemetry, setTelemetry] = useState({
    eyeContact: 86,
    motionLevel: 18,
    calmness: 88,
    emotion: isAr ? 'واثق ومتفاعل' : 'Confident & Engaged'
  });

  const videoPreviewRef = useRef(null);
  const videoStreamRef = useRef(null);
  const prevFrameRef = useRef(null);
  const canvasRef = useRef(null);
  const telemetryIntervalRef = useRef(null);

  const mediaRecorderRef = useRef(null);
  const recognitionRef = useRef(null);
  const streamRef = useRef(null);
  const audioChunksRef = useRef([]);
  const answerRef = useRef(firstSession.answer || '');

  const startCameraPreview = async () => {
    setCameraError('');
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError(
        isAr
          ? 'متصفحك لا يدعم تشغيل الكاميرا.'
          : 'Your browser does not support camera access.'
      );
      return;
    }
    try {
      const vStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      videoStreamRef.current = vStream;
      if (videoPreviewRef.current) {
        videoPreviewRef.current.srcObject = vStream;
      }
      setCameraActive(true);
    } catch {
      setCameraError(
        isAr
          ? 'تعذر فتح الكاميرا. تأكدي من السماح بصلاحية الكاميرا في المتصفح.'
          : 'Could not open camera. Please allow camera permission in your browser.'
      );
      setCameraActive(false);
    }
  };

  const stopCameraPreview = () => {
    if (telemetryIntervalRef.current) {
      clearInterval(telemetryIntervalRef.current);
      telemetryIntervalRef.current = null;
    }
    prevFrameRef.current = null;
    if (videoStreamRef.current) {
      videoStreamRef.current.getTracks().forEach((t) => t.stop());
      videoStreamRef.current = null;
    }
    if (videoPreviewRef.current) {
      videoPreviewRef.current.srcObject = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    if (interviewType === 'video') {
      startCameraPreview();
    } else {
      stopCameraPreview();
    }
    return () => {
      stopCameraPreview();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [interviewType]);

  // Live Body Language, Eye Focus, Hand Motion & Stress/Emotion Analyzer
  useEffect(() => {
    if (interviewType !== 'video' || !cameraActive) {
      if (telemetryIntervalRef.current) clearInterval(telemetryIntervalRef.current);
      return;
    }

    telemetryIntervalRef.current = setInterval(() => {
      const video = videoPreviewRef.current;
      if (!video || video.readyState < 2) return;

      if (!canvasRef.current) {
        canvasRef.current = document.createElement('canvas');
        canvasRef.current.width = 96;
        canvasRef.current.height = 72;
      }

      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) return;

      ctx.drawImage(video, 0, 0, 96, 72);
      const frame = ctx.getImageData(0, 0, 96, 72).data;

      let totalDiff = 0;
      let centerDiff = 0;
      let pixelCount = 0;

      if (prevFrameRef.current) {
        const prev = prevFrameRef.current;
        for (let i = 0; i < frame.length; i += 16) {
          const diff = Math.abs(frame[i] - prev[i]) + Math.abs(frame[i + 1] - prev[i + 1]);
          totalDiff += diff;
          pixelCount += 1;
          const pIdx = i / 4;
          const x = pIdx % 96;
          const y = Math.floor(pIdx / 96);
          if (x > 26 && x < 70 && y > 10 && y < 48) {
            centerDiff += diff;
          }
        }
      }
      prevFrameRef.current = new Uint8ClampedArray(frame);

      const avgMotion = pixelCount ? Math.min(100, Math.round((totalDiff / pixelCount) * 1.4)) : 12;
      const headStability = pixelCount ? Math.min(100, Math.round((centerDiff / (pixelCount * 0.35)) * 1.1)) : 10;

      const eyeContact = Math.max(48, Math.min(98, 96 - Math.round(headStability * 0.55)));
      const calmness = Math.max(42, Math.min(98, 95 - Math.round(avgMotion * 0.65)));

      let emotion = isAr ? 'واثق ومتفاعل' : 'Confident & Engaged';
      if (avgMotion > 55) {
        emotion = isAr ? 'حركة زائدة / متوتر قليلاً' : 'High Motion / Slightly Tense';
      } else if (eyeContact >= 84 && calmness >= 80) {
        emotion = isAr ? 'هادئ وتركيز عالٍ' : 'Calm & Focused';
      } else if (avgMotion > 30) {
        emotion = isAr ? 'متحمس ومعبّر' : 'Expressive & Engaged';
      }

      setTelemetry({
        eyeContact,
        motionLevel: avgMotion,
        calmness,
        emotion
      });
    }, 900);

    return () => {
      if (telemetryIntervalRef.current) clearInterval(telemetryIntervalRef.current);
    };
  }, [interviewType, cameraActive, isAr]);

  useEffect(() => {
    const token = localStorage.getItem('pathfinder_token');
    if (!token) return;

    let isMounted = true;
    getInterviewsApi()
      .then((res) => {
        if (!isMounted || !res) return;
        if (res.summary) {
          setDbSummary(res.summary);
        }

        if (!activeJobContext) {
          const dbType = interviewType === 'video' ? 'voice' : interviewType;
          const key = getSessionKey(domain.id, mode, dbType);
          const dbSession = res.sessions?.[key];
          if (dbSession) {
            const passedList = dbSession.passedQuestions || [];
            const totalQ = interviewQuestions[mode].length;
            if (passedList.length >= totalQ) {
              setCompleted(true);
              setSessionScores(dbSession.sessionScores || []);
              setAttemptsByQuestion(dbSession.attemptsByQuestion || {});
            } else if (passedList.length > 0 && sessionScores.length === 0) {
              const nextUnpassed = interviewQuestions[mode].findIndex((_, idx) => !passedList.includes(idx));
              setQuestionIndex(nextUnpassed >= 0 ? nextUnpassed : 0);
              setSessionScores(dbSession.sessionScores || []);
              setAttemptsByQuestion(dbSession.attemptsByQuestion || {});
            }
          }
        }
      })
      .catch(() => {});

    return () => {
      isMounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [domain.id]);

  const currentQuestions = interviewQuestions[mode];
  const currentQuestion = currentQuestions[
    Math.min(questionIndex, currentQuestions.length - 1)
  ];

  const totalQuestions = currentQuestions.length;

  const answeredQuestions = sessionScores.filter(
    (score) => typeof score === 'number' && score > 0
  ).length;

  const progress = (answeredQuestions / totalQuestions) * 100;

  const wordCount = answer.trim()
    ? answer.trim().split(/\s+/).length
    : 0;

  const currentAttempt = attemptsByQuestion[questionIndex] || 0;

  const canProceed = feedback
    ? mode === 'technical'
      ? feedback.status === 'correct'
      : feedback.status === 'strong'
    : false;

  const persistSession = (overrides = {}) => {
    if (!interviewType) return;

    const key = getSessionKey(domain.id, mode, interviewType);
    const existing = getSavedSessions();

    const session = {
      questionIndex,
      answer,
      feedback,
      completed,
      sessionScores,
      attemptsByQuestion,
      feedbackHistoryByQuestion,
      ...overrides
    };

    saveSessions({
      ...existing,
      activeKey: key,
      sessions: {
        ...existing.sessions,
        [key]: session
      }
    });
  };

  useEffect(() => {
    answerRef.current = answer;
  }, [answer]);

  useEffect(() => {
    if (!interviewType) return;
    persistSession();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    mode,
    interviewType,
    questionIndex,
    answer,
    feedback,
    completed,
    sessionScores,
    attemptsByQuestion,
    feedbackHistoryByQuestion
  ]);

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {}
      }

      if (
        mediaRecorderRef.current &&
        mediaRecorderRef.current.state !== 'inactive'
      ) {
        mediaRecorderRef.current.stop();
      }

      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }

      window.speechSynthesis?.cancel();

      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
      }
    };
  }, [audioUrl]);

  const speakQuestion = () => {
    if (!('speechSynthesis' in window)) {
      setVoiceError(
        isAr
          ? 'متصفحك لا يدعم تشغيل الصوت التلقائي.'
          : 'Your browser does not support voice playback.'
      );
      return;
    }

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(currentQuestion.question);
    utterance.lang = 'en-US';
    utterance.rate = 0.92;
    utterance.pitch = 1;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  };

  const stopSpeaking = () => {
    window.speechSynthesis?.cancel();
    setIsSpeaking(false);
  };

  const startRecording = async () => {
    setVoiceError('');
    setAudioUrl(null);
    setAnswer('');
    answerRef.current = '';
    audioChunksRef.current = [];

    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === 'undefined'
    ) {
      setVoiceError(
        isAr
          ? 'تسجيل الصوت غير مدعوم في هذا المتصفح. يرجى استخدام متصفح Chrome.'
          : 'Audio recording is not supported by this browser. Please use Chrome.'
      );
      return;
    }

    setVoiceSupported(!!SpeechRecognition);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        const blob = new Blob(audioChunksRef.current, {
          type: recorder.mimeType || 'audio/webm'
        });

        if (blob.size > 0) {
          setAudioUrl(URL.createObjectURL(blob));
        }

        if (streamRef.current) {
          streamRef.current.getTracks().forEach((track) => track.stop());
          streamRef.current = null;
        }

        setIsRecording(false);
      };

      recorder.start();

      if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.lang = 'en-US';
        recognition.continuous = true;
        recognition.interimResults = true;

        recognition.onresult = (event) => {
          let transcript = '';
          for (let i = 0; i < event.results.length; i += 1) {
            transcript += event.results[i][0].transcript + ' ';
          }
          const cleanTranscript = transcript.trim();
          setAnswer(cleanTranscript);
          answerRef.current = cleanTranscript;
        };

        recognition.onerror = (event) => {
          if (event.error !== 'no-speech') {
            setVoiceError(
              isAr
                ? `مشكلة في التعرف على الصوت (${event.error}). يمكنك تعديل النص يدوياً أدناه.`
                : 'Speech recognition issue: ' + event.error + '. You can still edit your transcript below.'
            );
          }
        };

        recognitionRef.current = recognition;

        try {
          recognition.start();
        } catch {
          setVoiceError(
            isAr
              ? 'تعذر بدء التعرف على الصوت. اكتب إجابتك يدوياً أدناه.'
              : 'Speech recognition could not start. Type your answer manually below.'
          );
        }
      } else {
        setVoiceError(
          isAr
            ? 'التفريغ الصوتي التلقائي غير متوفر في هذا المتصفح. سجّل صوتك واكتب الإجابة أدناه.'
            : 'Auto-transcription unavailable in this browser. Record and type your answer below.'
        );
      }

      setIsRecording(true);
    } catch (error) {
      setVoiceError(
        error.name === 'NotAllowedError'
          ? isAr
            ? 'تم رفض إذن الميكروفون. يرجى السماح بالوصول إلى الميكروفون.'
            : 'Microphone permission denied. Please allow microphone access.'
          : isAr
          ? 'تعذر الوصول إلى الميكروفون. تحقق من جهاز الصوت.'
          : 'Unable to access microphone. Check your audio device.'
      );
      setIsRecording(false);
    }
  };

  const stopRecording = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {}
      recognitionRef.current = null;
    }

    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state !== 'inactive'
    ) {
      mediaRecorderRef.current.stop();
    } else {
      setIsRecording(false);
    }
  };

  const evaluateAnswer = async () => {
    const cleanAnswer = answer.trim();

    if (!cleanAnswer) {
      setVoiceError(
        interviewType !== 'written'
          ? isAr
            ? 'لم يتم رصد أي إجابة. أعد التسجيل أو اكتب نص إجابتك.'
            : 'No answer detected. Record again or type your transcript.'
          : isAr
          ? 'يرجى كتابة إجابتك قبل الإرسال.'
          : 'Please write your answer before submitting.'
      );
      return;
    }

    if (cleanAnswer.split(/\s+/).length < 5) {
      setVoiceError(
        isAr
          ? 'يرجى تقديم إجابة أكثر تفصيلاً قليلاً.'
          : 'Please provide a slightly more detailed answer.'
      );
      return;
    }

    setVoiceError('');

    const result = evaluateLocalAnswer(
      cleanAnswer,
      mode,
      questionIndex,
      currentQuestion,
      technicalRubrics,
      isAr
    );

    if (interviewType === 'video') {
      result.bodyLanguage = { ...telemetry };
    }

    const passedThisQuestion =
      mode === 'technical' ? result.status === 'correct' : result.status === 'strong';

    const nextAttemptNumber = currentAttempt + 1;

    const updatedAttempts = {
      ...attemptsByQuestion,
      [questionIndex]: nextAttemptNumber
    };

    const oldHistory = feedbackHistoryByQuestion[questionIndex] || [];

    const updatedHistory = {
      ...feedbackHistoryByQuestion,
      [questionIndex]: [...oldHistory, result]
    };

    const updatedScores = [...sessionScores];
    const previousBest = updatedScores[questionIndex] || 0;

    updatedScores[questionIndex] = Math.max(
      previousBest,
      result.overall
    );

    setFeedback(result);
    setAttemptsByQuestion(updatedAttempts);
    setFeedbackHistoryByQuestion(updatedHistory);
    setSessionScores(updatedScores);

    persistSession({
      answer: cleanAnswer,
      feedback: result,
      attemptsByQuestion: updatedAttempts,
      feedbackHistoryByQuestion: updatedHistory,
      sessionScores: updatedScores
    });

    try {
      const latestUser = JSON.parse(
        localStorage.getItem('pathfinder_user') || '{}'
      );

      const previousResults = Array.isArray(latestUser.interviewResults)
        ? latestUser.interviewResults
        : [];

      const resultId =
        `${domain.id}_${mode}_${interviewType}_${questionIndex}_${Date.now()}`;

      localStorage.setItem(
        'pathfinder_user',
        JSON.stringify({
          ...latestUser,
          interviewResults: [
            ...previousResults,
            {
              ...result,
              specialization: fieldLabel,
              targetJob: activeJobContext?.title || null,
              resultId,
              attemptNumber: nextAttemptNumber
            }
          ]
        })
      );
    } catch (error) {
      console.error('Could not save local interview cache:', error);
    }

    const token = localStorage.getItem('pathfinder_token');
    if (token) {
      setSavingAnswer(true);
      try {
        const serverRes = await submitInterviewApi({
          specialization: domain.id,
          interviewType: interviewType === 'video' ? 'voice' : interviewType,
          isVideoMode: interviewType === 'video',
          mode,
          questionIndex,
          questionText: currentQuestion.question,
          userAnswer: cleanAnswer,
          overall: result.overall,
          relevance: result.relevance,
          clarity: result.clarity,
          structure: result.structure,
          detail: result.detail,
          statusLabel: result.statusLabel,
          passed: passedThisQuestion
        });

        if (serverRes?.summary) {
          setDbSummary(serverRes.summary);
        }

        if (serverRes?.xpAwarded > 0) {
          setFeedback((prev) =>
            prev
              ? { ...prev, xpEarned: serverRes.xpAwarded }
              : prev
          );
        }
      } catch (err) {
        console.error('MySQL interview sync error:', err);
      } finally {
        setSavingAnswer(false);
      }
    }
  };

  const retryAnswer = () => {
    if (!feedback || canProceed) return;

    stopSpeaking();

    setAnswer('');
    answerRef.current = '';
    setFeedback(null);
    setAudioUrl(null);
    setVoiceError('');

    persistSession({
      questionIndex,
      answer: '',
      feedback: null,
      completed: false,
      attemptsByQuestion,
      feedbackHistoryByQuestion,
      sessionScores
    });
  };

  const loadSession = (newMode, newType) => {
    const data = getSavedSessions();
    const key = getSessionKey(domain.id, newMode, newType);
    const session = data.sessions[key] || emptySession();

    saveSessions({
      ...data,
      activeKey: key
    });

    setMode(newMode);
    setInterviewType(newType);
    setQuestionIndex(session.questionIndex || 0);
    setAnswer(session.answer || '');
    answerRef.current = session.answer || '';
    setFeedback(session.feedback || null);
    setCompleted(!!session.completed);
    setSessionScores(session.sessionScores || []);
    setAttemptsByQuestion(session.attemptsByQuestion || {});
    setFeedbackHistoryByQuestion(session.feedbackHistoryByQuestion || {});

    setAudioUrl(null);
    setVoiceError('');
    stopSpeaking();
  };

  const changeMode = (newMode) => {
    if (isRecording) stopRecording();
    persistSession();
    loadSession(newMode, interviewType);
  };

  const changeInterviewType = (type) => {
    if (isRecording) stopRecording();
    persistSession();
    loadSession(mode, type);
  };

  const nextQuestion = () => {
    if (!canProceed) return;

    stopSpeaking();

    if (questionIndex < totalQuestions - 1) {
      const nextIndex = questionIndex + 1;

      setQuestionIndex(nextIndex);
      setAnswer('');
      answerRef.current = '';
      setFeedback(null);
      setAudioUrl(null);
      setVoiceError('');

      persistSession({
        questionIndex: nextIndex,
        answer: '',
        feedback: null,
        completed: false
      });
    } else {
      setCompleted(true);

      persistSession({
        completed: true,
        answer,
        feedback,
        sessionScores
      });
    }
  };

  const restartInterview = () => {
    stopSpeaking();
    if (isRecording) stopRecording();

    setShuffleSeed((prev) => prev + 1);
    const fresh = emptySession();

    setQuestionIndex(0);
    setAnswer('');
    answerRef.current = '';
    setFeedback(null);
    setCompleted(false);
    setSessionScores([]);
    setAttemptsByQuestion({});
    setFeedbackHistoryByQuestion({});
    setAudioUrl(null);
    setVoiceError('');

    persistSession(fresh);
  };

  const clearJobContext = () => {
    localStorage.removeItem(ACTIVE_JOB_INTERVIEW_KEY);
    setActiveJobContext(null);
  };

  const averageScore = sessionScores.filter(
    (score) => typeof score === 'number' && score > 0
  ).length
    ? Math.round(
        sessionScores.reduce(
          (sum, score) => sum + (typeof score === 'number' ? score : 0),
          0
        ) / sessionScores.filter((score) => typeof score === 'number' && score > 0).length
      )
    : 0;

  const isAudioOrVideoMode = interviewType === 'voice' || interviewType === 'video';

  return (
    <div className="interview-page" dir={isAr ? 'rtl' : 'ltr'}>
      <header className="interview-hero">
        <div className="hero-content">
          <div className="interview-eyebrow">
            <Sparkles size={15} />
            {isAr
              ? `استوديو المقابلات الذكي · ${fieldLabel}`
              : `AI INTERVIEW STUDIO · ${fieldLabel.toUpperCase()}`}
          </div>

          <h1>
            {isAr ? (
              <>
                أتقن مقابلتك
                <span> القادمة.</span>
              </>
            ) : (
              <>
                Master Your Next
                <span> Interview.</span>
              </>
            )}
          </h1>

          <p>
            {isAr
              ? 'حاكِ مقابلات تقنية وشخصية وتدريبية حقيقية بالكتابة أو الصوت أو الصوت والصورة مع تحليل لغة الجسد والمشاعر.'
              : 'Simulate real technical, HR, and internship interviews via text, voice, or live video + audio with body language & emotion telemetry.'}
          </p>

          <div className="hero-features">
            <span>
              <CheckCircle size={15} />{' '}
              {isAr
                ? `${dbSummary.totalPassed} أسئلة مجتازة (MySQL)`
                : `${dbSummary.totalPassed} Passed (MySQL)`}
            </span>
            <span>
              <TrendingUp size={15} />{' '}
              {isAr
                ? `متوسط الدرجات: ${dbSummary.averageScore || averageScore}%`
                : `Avg Score: ${dbSummary.averageScore || averageScore}%`}
            </span>
            <span>
              <Zap size={15} />{' '}
              {isAr ? '+15 / +25 XP لكل إجابة' : '+15 / +25 XP per Answer'}
            </span>
          </div>
        </div>

        <div className="hero-visual">
          <div className="hero-orbit orbit-one"></div>
          <div className="hero-orbit orbit-two"></div>
          <div className="hero-glow"></div>

          <div className="hero-ai-card">
            <div className="hero-ai-icon"><Bot size={48} /></div>
            <div className="hero-ai-sparkle"><Sparkles size={19} /></div>
            <h3>{isAr ? 'المُحاور الذكي (AI)' : 'AI Interviewer'}</h3>
            <p>{isAr ? 'جاهز بالصوت والصورة والنص' : 'Video, Voice & Text Ready'}</p>

            <div className="hero-wave">
              {[15, 25, 38, 22, 45, 30, 18, 35, 24, 14].map((height, index) => (
                <span key={index} style={{ height: `${height}px` }}></span>
              ))}
            </div>
          </div>
        </div>
      </header>

      {activeJobContext && (
        <div
          style={{
            maxWidth: 1180,
            margin: '18px auto 0',
            background: 'linear-gradient(135deg, #F5F3FF 0%, #EEF2FF 100%)',
            border: '1.5px solid #C4B5FD',
            borderRadius: 16,
            padding: '14px 20px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 12
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div
              style={{
                background: '#6847F5',
                color: '#fff',
                width: 40,
                height: 40,
                borderRadius: 12,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <Briefcase size={20} />
            </div>
            <div>
              <span style={{ fontSize: '0.75rem', fontWeight: 800, color: '#6847F5', textTransform: 'uppercase' }}>
                {isAr ? 'مقابلة مخصصة لطلب التقديم' : 'TAILORED APPLICATION INTERVIEW'}
              </span>
              <h3 style={{ margin: 0, fontSize: '1rem', color: '#101F55' }}>
                {activeJobContext.displayTitle || activeJobContext.title} — {activeJobContext.company}
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={clearJobContext}
            style={{
              background: '#fff',
              border: '1px solid #CBD5E1',
              borderRadius: 10,
              padding: '7px 12px',
              fontSize: '0.8rem',
              fontWeight: 700,
              color: '#475569',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5
            }}
          >
            <X size={14} />
            <span>{isAr ? 'إلغاء تخصيص الوظيفة' : 'Switch to General Practice'}</span>
          </button>
        </div>
      )}

      <section className="interview-type-section">
        <div className="interview-type-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))' }}>
          <button
            className={`interview-type-card ${interviewType === 'written' ? 'active' : ''}`}
            onClick={() => changeInterviewType('written')}
          >
            <div className="type-card-top">
              <div className="type-icon written-icon"><FileText size={26} /></div>
              {interviewType === 'written' && <CheckCircle className="type-check" size={22} />}
            </div>

            <div className="type-card-content">
              <span className="type-label">
                {isAr ? 'محاكاة نصية · +15 XP' : 'TEXT SIMULATION · +15 XP'}
              </span>
              <h3>{isAr ? 'مقابلة كتابية' : 'Written Interview'}</h3>
              <p>
                {isAr
                  ? 'اكتب إجابات منظمة ومفصلة مع تحليل فوري للمفاهيم والكلمات المفتاحية.'
                  : 'Structure clear, detailed answers with instant rubric breakdown and keyword gap analysis.'}
              </p>
            </div>

            <div className="type-card-footer">
              <span>
                {interviewType === 'written'
                  ? isAr
                    ? 'الوضع النشط حالياً'
                    : 'Active Format'
                  : isAr
                  ? 'التبديل إلى المقابلة الكتابية'
                  : 'Switch to Written'}
              </span>
              <ArrowRight size={17} />
            </div>
          </button>

          <button
            className={`interview-type-card ${interviewType === 'voice' ? 'active' : ''}`}
            onClick={() => changeInterviewType('voice')}
          >
            <div className="type-card-top">
              <div className="type-icon voice-icon"><Mic size={26} /></div>
              {interviewType === 'voice' && <CheckCircle className="type-check" size={22} />}
            </div>

            <div className="type-card-content">
              <span className="type-label">
                {isAr ? 'محاكاة صوتية · +20 XP' : 'VOICE SIMULATION · +20 XP'}
              </span>
              <h3>{isAr ? 'مقابلة صوتية' : 'Voice Interview'}</h3>
              <p>
                {isAr
                  ? 'استمع لسؤال المُحاور الذكي، تحدث عبر الميكروفون، واحصل على تقييم فوري.'
                  : 'Listen to AI voice prompts, speak into your mic, and get live speech-to-text evaluation.'}
              </p>
            </div>

            <div className="type-card-footer">
              <span>
                {interviewType === 'voice'
                  ? isAr
                    ? 'الوضع النشط حالياً'
                    : 'Active Format'
                  : isAr
                  ? 'التبديل إلى المقابلة الصوتية'
                  : 'Switch to Voice'}
              </span>
              <ArrowRight size={17} />
            </div>
          </button>

          <button
            className={`interview-type-card ${interviewType === 'video' ? 'active' : ''}`}
            onClick={() => changeInterviewType('video')}
          >
            <div className="type-card-top">
              <div className="type-icon voice-icon" style={{ background: '#EEF2FF', color: '#4F46E5' }}>
                <Video size={26} />
              </div>
              {interviewType === 'video' && <CheckCircle className="type-check" size={22} />}
            </div>

            <div className="type-card-content">
              <span className="type-label">
                {isAr ? 'كاميرا وصوت مباشر · +25 XP' : 'LIVE VIDEO + VOICE · +25 XP'}
              </span>
              <h3>{isAr ? 'مقابلة بالصوت والصورة' : 'Video & Voice Interview'}</h3>
              <p>
                {isAr
                  ? 'مقابلة حقيقية بالكاميرا المباشرة مع تتبع التواصل البصري وحركة اليدين والتوتر.'
                  : 'Full realistic camera + mic simulation with live eye-contact, hand motion & stress tracking.'}
              </p>
            </div>

            <div className="type-card-footer">
              <span>
                {interviewType === 'video'
                  ? isAr
                    ? 'الوضع النشط حالياً'
                    : 'Active Format'
                  : isAr
                  ? 'التبديل إلى الصوت والصورة'
                  : 'Switch to Video + Voice'}
              </span>
              <ArrowRight size={17} />
            </div>
          </button>
        </div>
      </section>

      <section className="interview-modes">
        <div className="mode-grid">
          {modes.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                className={`mode-card ${item.color} ${mode === item.id ? 'active' : ''}`}
                onClick={() => changeMode(item.id)}
              >
                <div className="mode-icon"><Icon size={24} /></div>

                <div className="mode-info">
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </div>

                {mode === item.id && (
                  <CheckCircle size={20} className="mode-check" />
                )}
              </button>
            );
          })}
        </div>
      </section>

      <main className="interview-workspace">
        <div className="interview-session-top">
          <div className="session-info">
            <div className="session-icon">
              {interviewType === 'video'
                ? <Video size={22} />
                : interviewType === 'voice'
                ? <Headphones size={22} />
                : <MessageSquare size={22} />
              }
            </div>

            <div>
              <span>{isAr ? 'الجلسة النشطة' : 'ACTIVE SESSION'}</span>
              <h3>
                {interviewType === 'video'
                  ? isAr
                    ? 'مقابلة بالصوت والصورة'
                    : 'Video & Voice Interview'
                  : interviewType === 'voice'
                  ? isAr
                    ? 'مقابلة صوتية'
                    : 'Voice Interview'
                  : isAr
                  ? 'مقابلة كتابية'
                  : 'Written Interview'}
                {' · '}
                {modes.find((item) => item.id === mode)?.title}
              </h3>
            </div>
          </div>

          <div className="session-progress-info">
            <span>
              {completed ? totalQuestions : answeredQuestions}
              {' / '}
              {totalQuestions} {isAr ? 'مكتمل' : 'completed'}
            </span>

            <strong>{Math.round(completed ? 100 : progress)}%</strong>
          </div>

          <div className="session-progress-bar">
            <div style={{ width: `${completed ? 100 : progress}%` }}></div>
          </div>
        </div>

        <section className="interview-question-card">
          <div className="ai-interviewer-heading">
            <div className="bot-icon"><Bot size={26} /></div>

            <div className="ai-heading-text">
              <h2>{isAr ? 'المُحاور الذكي (AI)' : 'AI Interviewer'}</h2>
              <span>
                {interviewType === 'video'
                  ? isAr
                    ? 'وضع الكاميرا المباشرة وتحليل لغة الجسد'
                    : 'Live camera & body language telemetry mode'
                  : interviewType === 'voice'
                  ? isAr
                    ? 'وضع الصوت والتعرف على الكلام'
                    : 'Live speech & audio mode'
                  : isAr
                  ? 'وضع الإجابة النصية المنظمة'
                  : 'Structured text mode'
                }
              </span>
            </div>

            <span className="live-status">
              <span></span>
              {isRecording
                ? isAr
                  ? 'جارٍ التسجيل'
                  : 'Recording'
                : isAr
                ? 'جاهز'
                : 'Ready'}
            </span>
          </div>

          {interviewType === 'video' && !completed && (
            <div
              style={{
                background: '#0F172A',
                borderRadius: 16,
                padding: 14,
                marginBottom: 18,
                border: '1.5px solid #334155',
                color: '#F8FAFC'
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 10,
                  flexWrap: 'wrap',
                  gap: 8
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span
                    style={{
                      width: 10,
                      height: 10,
                      borderRadius: '50%',
                      background: cameraActive ? '#EF4444' : '#64748B',
                      display: 'inline-block'
                    }}
                  />
                  <strong style={{ fontSize: '0.84rem' }}>
                    {cameraActive
                      ? isAr
                        ? 'كاميرا المقابلة المباشرة نشطة (LIVE)'
                        : 'LIVE INTERVIEW CAMERA ACTIVE'
                      : isAr
                      ? 'الكاميرا متوقفة'
                      : 'CAMERA OFF'}
                  </strong>
                </div>

                <button
                  type="button"
                  onClick={cameraActive ? stopCameraPreview : startCameraPreview}
                  style={{
                    background: cameraActive ? '#1E293B' : '#6847F5',
                    color: '#fff',
                    border: '1px solid #475569',
                    borderRadius: 8,
                    padding: '5px 12px',
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 5
                  }}
                >
                  {cameraActive ? <VideoOff size={14} /> : <Video size={14} />}
                  <span>
                    {cameraActive
                      ? isAr
                        ? 'إيقاف الكاميرا'
                        : 'Turn Off Camera'
                      : isAr
                      ? 'تشغيل الكاميرا'
                      : 'Turn On Camera'}
                  </span>
                </button>
              </div>

              <div
                style={{
                  position: 'relative',
                  width: '100%',
                  height: 250,
                  background: '#020617',
                  borderRadius: 12,
                  overflow: 'hidden',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <video
                  ref={videoPreviewRef}
                  autoPlay
                  playsInline
                  muted
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    transform: 'scaleX(-1)',
                    display: cameraActive ? 'block' : 'none'
                  }}
                />
                {cameraActive && (
                  <div
                    style={{
                      position: 'absolute',
                      bottom: 10,
                      left: 10,
                      right: 10,
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: 8,
                      background: 'rgba(15, 23, 42, 0.78)',
                      backdropFilter: 'blur(8px)',
                      padding: '8px 12px',
                      borderRadius: 10,
                      border: '1px solid rgba(148, 163, 184, 0.25)',
                      fontSize: '0.74rem'
                    }}
                  >
                    <span>
                      👁️ {isAr ? 'التواصل البصري' : 'Eye Contact'}:{' '}
                      <strong style={{ color: telemetry.eyeContact >= 75 ? '#34D399' : '#FBBF24' }}>
                        {telemetry.eyeContact}%
                      </strong>
                    </span>
                    <span>
                      🙌 {isAr ? 'حركة اليدين' : 'Hand/Motion'}:{' '}
                      <strong style={{ color: telemetry.motionLevel <= 45 ? '#60A5FA' : '#F87171' }}>
                        {telemetry.motionLevel}%
                      </strong>
                    </span>
                    <span>
                      😌 {isAr ? 'الهدوء' : 'Calmness'}:{' '}
                      <strong style={{ color: telemetry.calmness >= 70 ? '#34D399' : '#FBBF24' }}>
                        {telemetry.calmness}%
                      </strong>
                    </span>
                    <span>
                      😊 {isAr ? 'الانطباع' : 'Emotion'}:{' '}
                      <strong style={{ color: '#C4B5FD' }}>
                        {telemetry.emotion}
                      </strong>
                    </span>
                  </div>
                )}
                {!cameraActive && (
                  <div style={{ textAlign: 'center', color: '#94A3B8', padding: 16 }}>
                    <Video size={32} style={{ marginBottom: 6, opacity: 0.7 }} />
                    <p style={{ margin: 0, fontSize: '0.84rem' }}>
                      {cameraError ||
                        (isAr
                          ? 'اضغط على "تشغيل الكاميرا" لبدء المقابلة المرئية المباشرة.'
                          : 'Click "Turn On Camera" to start your live video interview.')}
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {completed ? (
            <div className="interview-completed">
              <div className="completed-icon"><Trophy size={44} /></div>

              <span className="section-kicker">
                {isAr ? 'اكتملت الجلسة' : 'SESSION COMPLETED'}
              </span>
              <h2>{isAr ? 'تم إتمام المسار بنجاح!' : 'Track Completed!'}</h2>

              <p>
                {isAr
                  ? `لقد أنهيت جميع الأسئلة الـ ${totalQuestions} في مسار ${fieldLabel} وتمت مزامنة درجاتك مع MySQL.`
                  : `You finished all ${totalQuestions} questions in your ${fieldLabel} session and synced your scores with MySQL.`}
              </p>

              <div className="completion-stats">
                <div>
                  <Target size={22} />
                  <strong>{totalQuestions}</strong>
                  <span>{isAr ? 'أسئلة' : 'Questions'}</span>
                </div>

                <div>
                  <Star size={22} />
                  <strong>{averageScore}%</strong>
                  <span>{isAr ? 'متوسط الدرجة' : 'Avg Score'}</span>
                </div>

                <div>
                  <Zap size={22} />
                  <strong>100%</strong>
                  <span>{isAr ? 'متزامن' : 'Synced'}</span>
                </div>
              </div>

              <button className="primary-interview-btn" onClick={restartInterview}>
                <RotateCcw size={18} />
                {isAr ? 'التدرب مرة أخرى (أسئلة جديدة)' : 'Practice Again (New Questions)'}
              </button>
            </div>
          ) : (
            <>
              <div className="question-meta">
                <span className="question-counter">
                  {isAr
                    ? `السؤال ${questionIndex + 1} / ${totalQuestions}`
                    : `QUESTION ${questionIndex + 1} / ${totalQuestions}`}
                </span>

                <span className="question-level">
                  <Sparkles size={14} />
                  {activeJobContext ? activeJobContext.company : fieldLabel}
                </span>
              </div>

              <div className="ai-question">
                <div className="question-message-icon">
                  <MessageSquare size={21} />
                </div>

                <div className="question-content">
                  <span>{isAr ? 'السؤال' : 'PROMPT'}</span>
                  <h2>{currentQuestion.question}</h2>
                </div>
              </div>

              {isAudioOrVideoMode && (
                <div className="question-audio-panel">
                  <div className="audio-panel-icon"><Volume2 size={21} /></div>

                  <div className="audio-panel-text">
                    <strong>{isAr ? 'استمع إلى السؤال' : 'Listen to Question'}</strong>
                    <span>
                      {isAr
                        ? 'اسمع المُحاور الذكي يقرأ هذا السؤال بصوت واضح.'
                        : 'Hear the AI interviewer ask this question aloud.'}
                    </span>
                  </div>

                  <button
                    className="audio-play-btn"
                    onClick={isSpeaking ? stopSpeaking : speakQuestion}
                  >
                    {isSpeaking ? <Pause size={17} /> : <Play size={17} />}
                    {isSpeaking
                      ? isAr
                        ? 'إيقاف'
                        : 'Stop'
                      : isAr
                      ? 'استماع'
                      : 'Listen'}
                  </button>
                </div>
              )}

              <div className="answer-section">
                {interviewType === 'written' ? (
                  <>
                    <div className="answer-heading">
                      <label htmlFor="interview-answer">
                        {isAr ? 'إجابتك' : 'Your Response'}
                      </label>
                      <span>
                        {wordCount} {isAr ? 'كلمة' : 'words'}
                      </span>
                    </div>

                    <textarea
                      id="interview-answer"
                      value={answer}
                      onChange={(event) => setAnswer(event.target.value)}
                      placeholder={
                        isAr
                          ? 'اكتب إجابة واضحة ومنظمة مدعومة بأمثلة عملية...'
                          : 'Write a clear, structured response with practical examples...'
                      }
                      disabled={!!feedback}
                    />
                  </>
                ) : (
                  <div className="voice-answer-panel">
                    <div className="voice-answer-heading">
                      <div>
                        <span className="section-kicker">
                          {isAr ? 'التقاط الصوت' : 'VOICE CAPTURE'}
                        </span>
                        <h3>{isAr ? 'تحدث بإجابتك' : 'Speak Your Answer'}</h3>
                      </div>

                      <div className={`recording-indicator ${isRecording ? 'recording' : ''}`}>
                        <span></span>
                        {isRecording
                          ? isAr
                            ? 'جارٍ التسجيل...'
                            : 'Recording...'
                          : isAr
                          ? 'الميكروفون جاهز'
                          : 'Mic Ready'}
                      </div>
                    </div>

                    <div className={`voice-visualizer ${isRecording ? 'active' : ''}`}>
                      <div className="voice-mic-circle">
                        {isRecording
                          ? <AudioLines size={31} />
                          : <Mic size={31} />
                        }
                      </div>

                      <div className="voice-wave">
                        {[20, 35, 48, 27, 55, 38, 65, 30, 45, 60, 25, 40, 55, 30, 48, 22, 37, 52].map((height, index) => (
                          <span
                            key={index}
                            style={{
                              '--wave-height': `${height}px`,
                              '--wave-delay': `${index * 0.07}s`
                            }}
                          ></span>
                        ))}
                      </div>

                      <p>
                        {isRecording
                          ? isAr
                            ? 'جارٍ الاستماع وتحويل الكلام إلى نص...'
                            : 'Listening and transcribing...'
                          : isAr
                          ? 'اضغط على "بدء التسجيل" للتحدث بإجابتك.'
                          : 'Click Start Recording to speak your answer.'}
                      </p>
                    </div>

                    <div className="voice-controls">
                      {!isRecording ? (
                        <button
                          className="record-btn"
                          onClick={startRecording}
                          disabled={!!feedback}
                        >
                          <Mic size={19} />
                          {isAr ? 'بدء التسجيل' : 'Start Recording'}
                        </button>
                      ) : (
                        <button className="stop-record-btn" onClick={stopRecording}>
                          <Square size={17} />
                          {isAr ? 'إيقاف التسجيل' : 'Stop Recording'}
                        </button>
                      )}
                    </div>

                    {audioUrl && (
                      <div className="recorded-audio">
                        <div>
                          <CheckCircle size={18} />
                          <span>
                            {isAr ? 'تم تسجيل الصوت بنجاح' : 'Audio recording captured'}
                          </span>
                        </div>

                        <audio controls src={audioUrl} />
                      </div>
                    )}

                    <div className="transcript-section">
                      <div className="answer-heading">
                        <label htmlFor="voice-transcript">
                          {isAr ? 'النص المُفرّغ المباشر' : 'Live Transcript'}
                        </label>
                        <span>
                          {wordCount} {isAr ? 'كلمة' : 'words'}
                        </span>
                      </div>

                      <textarea
                        id="voice-transcript"
                        value={answer}
                        onChange={(event) => setAnswer(event.target.value)}
                        placeholder={
                          isAr
                            ? 'ستظهر إجابتك المنطوقة هنا تلقائياً (ويمكنك تعديلها قبل الإرسال)...'
                            : 'Your spoken answer appears here automatically (you can also edit it before submitting)...'
                        }
                        disabled={!!feedback}
                      />
                    </div>

                    {!voiceSupported && (
                      <div className="voice-warning">
                        <AlertCircle size={17} />
                        {isAr
                          ? 'التفريغ الصوتي التلقائي غير مدعوم في هذا المتصفح. اكتب النص أعلاه.'
                          : 'Auto-transcription unavailable in this browser. Type your transcript above.'}
                      </div>
                    )}
                  </div>
                )}

                <div className="answer-hint">
                  <Lightbulb size={18} />
                  <span>
                    <strong>{isAr ? 'نصيحة المدرب:' : 'Coach Tip:'}</strong> {currentQuestion.hint}
                  </span>
                </div>

                {voiceError && (
                  <div className="voice-warning">
                    <AlertCircle size={17} />
                    {voiceError}
                  </div>
                )}

                {!feedback ? (
                  <button
                    className="primary-interview-btn submit-answer-btn"
                    onClick={evaluateAnswer}
                    disabled={isRecording || savingAnswer}
                  >
                    <Send size={18} />
                    {savingAnswer
                      ? isAr
                        ? 'جارٍ التقييم والمزامنة...'
                        : 'Evaluating & Syncing...'
                      : isAr
                      ? 'تقييم إجابتي'
                      : 'Evaluate My Answer'}
                  </button>
                ) : canProceed ? (
                  <button
                    className="primary-interview-btn submit-answer-btn"
                    onClick={nextQuestion}
                  >
                    {questionIndex === totalQuestions - 1
                      ? isAr
                        ? 'إنهاء المقابلة'
                        : 'Complete Interview'
                      : isAr
                      ? 'السؤال التالي'
                      : 'Next Question'}
                    <ArrowRight size={18} />
                  </button>
                ) : (
                  <button
                    className="primary-interview-btn submit-answer-btn"
                    onClick={retryAnswer}
                  >
                    <RotateCcw size={18} />
                    {isAr ? 'إعادة المحاولة' : 'Retry Answer'}
                  </button>
                )}
              </div>
            </>
          )}
        </section>

        <aside className="interview-feedback-card">
          <div className="feedback-title">
            <div className="feedback-title-icon">
              <Sparkles size={20} />
            </div>

            <div>
              <h2>{isAr ? 'التقييم الذكي (AI)' : 'AI Evaluation'}</h2>
              <span>{isAr ? 'تحليل المعايير ولغة الجسد' : 'Rubric & body language analysis'}</span>
            </div>
          </div>

          {!feedback ? (
            <div className="feedback-empty">
              <div className="feedback-placeholder-icon">
                <Star size={34} />
              </div>

              <h3>{isAr ? 'جاهز للتقييم' : 'Ready to Evaluate'}</h3>

              <p>
                {isAr
                  ? 'أرسل إجابتك للحصول على تحليل رباعي الأبعاد وفحص الكلمات المفتاحية ومؤشرات لغة الجسد.'
                  : 'Submit your response to receive a 4-dimension score breakdown, keyword gap insights, and body language feedback.'}
              </p>

              <div className="evaluation-criteria">
                <h4>{isAr ? 'معايير التقييم' : 'Grading Rubric'}</h4>
                <span>
                  <CheckCircle size={15} />{' '}
                  {isAr ? 'الصلة والمفاهيم الأساسية' : 'Relevance & Key Concepts'}
                </span>
                <span>
                  <CheckCircle size={15} />{' '}
                  {isAr ? 'الوضوح والإيجاز' : 'Clarity & Conciseness'}
                </span>
                <span>
                  <CheckCircle size={15} />{' '}
                  {isAr ? 'البنية المنطقية' : 'Logical Structure'}
                </span>
                <span>
                  <CheckCircle size={15} />{' '}
                  {isAr ? 'الأمثلة الداعمة ولغة الجسد' : 'Examples & Presence'}
                </span>
              </div>
            </div>
          ) : (
            <div className="feedback-results">
              <div className="overall-score">
                <div
                  className="score-circle"
                  style={{
                    background: `conic-gradient(${canProceed ? '#10B981' : '#7958F5'} ${feedback.overall * 3.6}deg, #EAE6FF 0deg)`
                  }}
                >
                  <div className="score-inner">
                    <strong style={{ color: canProceed ? '#10B981' : '#6847F5' }}>
                      {feedback.overall}
                    </strong>
                    <span>/ 100</span>
                  </div>
                </div>

                <h3>{feedback.statusLabel}</h3>

                {feedback.xpEarned > 0 && (
                  <div className="iv-xp-badge">
                    <Zap size={14} />{' '}
                    {isAr
                      ? `تمت مزامنة +${feedback.xpEarned} XP مع لوحة التحكم!`
                      : `+${feedback.xpEarned} XP Synced to Dashboard!`}
                  </div>
                )}

                <div className="tip-item">
                  {canProceed
                    ? <CheckCircle size={17} />
                    : <AlertCircle size={17} />
                  }

                  <span>
                    {canProceed
                      ? isAr
                        ? `تم الاجتياز في المحاولة ${currentAttempt}! انتقل للسؤال التالي.`
                        : `Passed on attempt ${currentAttempt}! Proceed to the next question.`
                      : isAr
                      ? `المحاولة ${currentAttempt}: حسّن إجابتك لفتح السؤال التالي.`
                      : `Attempt ${currentAttempt}: Refine your answer to unlock the next question.`}
                  </span>
                </div>
              </div>

              <div className="score-breakdown">
                <h4>{isAr ? 'تفصيل الدرجات' : 'Score Breakdown'}</h4>

                {[
                  [isAr ? 'الصلة بالموضوع' : 'Relevance', feedback.relevance],
                  [isAr ? 'الوضوح' : 'Clarity', feedback.clarity],
                  [isAr ? 'البنية والتنظيم' : 'Structure', feedback.structure],
                  [isAr ? 'التفاصيل والأمثلة' : 'Details', feedback.detail]
                ].map(([label, score]) => (
                  <div className="score-item" key={label}>
                    <div className="score-item-heading">
                      <span>{label}</span>
                      <strong>{score}%</strong>
                    </div>

                    <div className="score-bar">
                      <div style={{ width: `${score}%` }}></div>
                    </div>
                  </div>
                ))}
              </div>

              {feedback.bodyLanguage && (
                <div className="improvement-tips">
                  <h4>
                    <Video size={17} />{' '}
                    {isAr ? 'تقرير لغة الجسد والمشاعر' : 'Body Language & Emotion Report'}
                  </h4>
                  <div className="tip-item">
                    <Sparkles size={15} />
                    <span>
                      {isAr
                        ? `التواصل البصري: ${feedback.bodyLanguage.eyeContact}% · الهدوء: ${feedback.bodyLanguage.calmness}% · الانطباع: ${feedback.bodyLanguage.emotion}`
                        : `Eye Contact: ${feedback.bodyLanguage.eyeContact}% · Calmness: ${feedback.bodyLanguage.calmness}% · Presence: ${feedback.bodyLanguage.emotion}`}
                    </span>
                  </div>
                </div>
              )}

              {(feedback.matchedKeywords?.length > 0 || feedback.missingKeywords?.length > 0) && (
                <div className="improvement-tips">
                  <h4>
                    <Target size={17} />{' '}
                    {isAr ? 'رادار المفاهيم' : 'Concept Radar'}
                  </h4>
                  <div className="iv-concept-pills" dir="ltr">
                    {feedback.matchedKeywords?.map((kw, i) => (
                      <span key={`m-${i}`} className="iv-pill matched">✓ {kw}</span>
                    ))}
                    {feedback.missingKeywords?.map((kw, i) => (
                      <span key={`x-${i}`} className="iv-pill missing">+ {kw}</span>
                    ))}
                  </div>
                </div>
              )}

              <div className="improvement-tips">
                <h4>
                  <Lightbulb size={17} />
                  {isAr ? 'ملاحظات المدرب الذكي' : 'Coach Feedback'}
                </h4>

                {feedback.suggestions.map((tip, index) => (
                  <div className="tip-item" key={index}>
                    <Sparkles size={15} />
                    <span>{tip}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </aside>
      </main>

      {onNavigate && (
        <div className="interview-footer">
          <div className="footer-message">
            <div className="footer-icon"><Trophy size={20} /></div>
            <div>
              <strong>
                {isAr
                  ? `التقدم متزامن مع MySQL (${dbSummary.totalPassed} أسئلة مجتازة)`
                  : `Progress synced with MySQL (${dbSummary.totalPassed} questions passed)`}
              </strong>
              <p>
                {isAr
                  ? 'اعرض نقاط XP ومؤشرات جاهزيتك المحدّثة في لوحة التحكم.'
                  : 'View your updated XP and readiness metrics on the Dashboard.'}
              </p>
            </div>
          </div>

          <button
            className="back-dashboard-btn"
            onClick={() => onNavigate('dashboard')}
          >
            <ArrowLeft size={16} />
            {isAr ? 'لوحة التحكم' : 'Dashboard'}
          </button>
        </div>
      )}
    </div>
  );
}

export default InterviewSimulator;