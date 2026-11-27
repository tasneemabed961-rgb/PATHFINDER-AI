import React, { useEffect, useRef, useState } from 'react';
import {
  Bot, Brain, Users, GraduationCap, Send, Mic, ArrowRight,
  ArrowLeft, CheckCircle, Lightbulb, MessageSquare, RotateCcw,
  Star, Volume2, Play, Square, Headphones, Sparkles, AudioLines,
  Trophy, FileText, ChevronRight, AlertCircle, Pause, Target, Zap
} from 'lucide-react';

import './InterviewSimulator.css';

// ==========================================
// INTERVIEW QUESTIONS
// ==========================================

const interviewQuestions = {
  technical: [
    {
      question: 'What is the difference between a list and a tuple in Python?',
      hint: 'Think about mutability, performance, and when to use each one.',
      keywords: ['list', 'tuple', 'mutable', 'immutable', 'change', 'modify']
    },
    {
      question: 'How would you find and fix an error in your code?',
      hint: 'Explain your debugging process step by step.',
      keywords: ['debug', 'error', 'test', 'code', 'problem', 'fix']
    },
    {
      question: 'What is the purpose of a database in an application?',
      hint: 'Think about storing, organizing, and retrieving information.',
      keywords: ['data', 'store', 'database', 'retrieve', 'organize']
    },
    {
      question: 'What is the difference between frontend and backend development?',
      hint: 'Explain what each part does and how they communicate.',
      keywords: ['frontend', 'backend', 'user', 'server', 'interface', 'client']
    },
    {
      question: 'What is an API and why is it important?',
      hint: 'Think about communication between different applications.',
      keywords: ['api', 'application', 'communication', 'request', 'data']
    },
    {
      question: 'Can you explain the concept of object-oriented programming?',
      hint: 'Mention classes, objects, inheritance, and encapsulation.',
      keywords: ['object', 'class', 'inheritance', 'encapsulation', 'methods']
    },
    {
      question: 'What is the difference between SQL and NoSQL databases?',
      hint: 'Compare their structure, flexibility, and common use cases.',
      keywords: ['sql', 'nosql', 'relational', 'document', 'tables', 'database']
    },
    {
      question: 'How do you make a website responsive?',
      hint: 'Think about CSS, media queries, and different screen sizes.',
      keywords: ['responsive', 'css', 'media', 'mobile', 'screen', 'flexible']
    },
    {
      question: 'What is version control and why do developers use Git?',
      hint: 'Talk about collaboration, history, and tracking changes.',
      keywords: ['git', 'version', 'control', 'commit', 'branch', 'changes']
    },
    {
      question: 'What is the difference between synchronous and asynchronous programming?',
      hint: 'Explain how tasks are executed and how waiting is handled.',
      keywords: ['synchronous', 'asynchronous', 'execute', 'wait', 'promise']
    },
    {
      question: 'How would you improve the performance of a slow application?',
      hint: 'Consider optimization, database queries, and resource usage.',
      keywords: ['performance', 'optimize', 'database', 'memory', 'loading']
    },
    {
      question: 'What is the purpose of testing in software development?',
      hint: 'Mention bugs, reliability, quality, and different testing types.',
      keywords: ['testing', 'bugs', 'quality', 'reliability', 'unit']
    },
    {
      question: 'Explain what React components are and how they work.',
      hint: 'Think about reusable UI elements, props, and state.',
      keywords: ['react', 'components', 'reusable', 'props', 'state']
    },
    {
      question: 'What is the difference between authentication and authorization?',
      hint: 'Think about identity verification versus access permissions.',
      keywords: ['authentication', 'authorization', 'identity', 'access', 'security']
    },
    {
      question: 'Describe a technical project you have worked on and the challenges you faced.',
      hint: 'Explain the project, your contribution, the tools, and how you solved problems.',
      keywords: ['project', 'problem', 'solution', 'team', 'developed', 'technology']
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
      question: 'What is one weakness you are currently working to improve?',
      hint: 'Be honest and explain the steps you take to improve.',
      keywords: ['weakness', 'improve', 'learning', 'development', 'progress']
    },
    {
      question: 'Describe a time when you worked successfully in a team.',
      hint: 'Explain your role, communication, and contribution.',
      keywords: ['team', 'collaboration', 'communication', 'role', 'result']
    },
    {
      question: 'How do you handle disagreements with colleagues?',
      hint: 'Focus on listening, respect, and finding solutions.',
      keywords: ['disagreement', 'listen', 'respect', 'solution', 'communication']
    },
    {
      question: 'How do you prioritize multiple tasks with tight deadlines?',
      hint: 'Mention planning, urgency, organization, and time management.',
      keywords: ['prioritize', 'tasks', 'deadline', 'planning', 'time']
    },
    {
      question: 'Tell me about a mistake you made and what you learned from it.',
      hint: 'Show responsibility, reflection, and personal growth.',
      keywords: ['mistake', 'learned', 'responsibility', 'improve', 'experience']
    },
    {
      question: 'What motivates you to do your best work?',
      hint: 'Think about goals, learning, challenges, and achievements.',
      keywords: ['motivation', 'goals', 'learning', 'achievement', 'passion']
    },
    {
      question: 'How do you receive and respond to constructive feedback?',
      hint: 'Explain how you listen, reflect, and apply suggestions.',
      keywords: ['feedback', 'listen', 'improve', 'suggestions', 'growth']
    },
    {
      question: 'How would your previous teammates describe you?',
      hint: 'Choose qualities and support them with real examples.',
      keywords: ['team', 'reliable', 'communication', 'support', 'qualities']
    },
    {
      question: 'What kind of work environment helps you perform best?',
      hint: 'Discuss teamwork, communication, and working preferences.',
      keywords: ['environment', 'teamwork', 'communication', 'support', 'focus']
    },
    {
      question: 'Do you have any questions for us?',
      hint: 'Ask about the team, company culture, responsibilities, or growth opportunities.',
      keywords: ['company', 'team', 'culture', 'opportunities', 'growth']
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
      hint: 'Mention your technical and communication skills.',
      keywords: ['skills', 'technical', 'communication', 'team', 'contribute']
    },
    {
      question: 'What do you hope to learn during this internship?',
      hint: 'Talk about your learning and career goals.',
      keywords: ['learn', 'experience', 'skills', 'career', 'development']
    },
    {
      question: 'Tell us about a university project you have completed.',
      hint: 'Describe your contribution, tools, and final result.',
      keywords: ['project', 'university', 'team', 'tools', 'result']
    },
    {
      question: 'How do you approach learning a completely new technology?',
      hint: 'Discuss research, practice, documentation, and experimentation.',
      keywords: ['learn', 'technology', 'practice', 'research', 'documentation']
    },
    {
      question: 'How would you handle a task you do not know how to complete?',
      hint: 'Explain how you research, ask questions, and solve problems.',
      keywords: ['task', 'research', 'questions', 'help', 'solution']
    },
    {
      question: 'What programming languages or tools are you most comfortable using?',
      hint: 'Mention your strongest tools and how you have used them.',
      keywords: ['programming', 'languages', 'tools', 'experience', 'projects']
    },
    {
      question: 'How do you manage your university responsibilities and deadlines?',
      hint: 'Talk about planning, organization, and time management.',
      keywords: ['university', 'time', 'planning', 'deadlines', 'organization']
    },
    {
      question: 'Describe a situation where you had to solve a difficult problem.',
      hint: 'Explain the challenge, your approach, and the result.',
      keywords: ['problem', 'challenge', 'solution', 'approach', 'result']
    },
    {
      question: 'What do you know about our company?',
      hint: 'Show that you researched its products, mission, and work.',
      keywords: ['company', 'research', 'products', 'mission', 'work']
    },
    {
      question: 'Do you prefer working independently or with a team?',
      hint: 'Explain your preference and how you adapt to both.',
      keywords: ['independently', 'team', 'collaboration', 'flexibility', 'work']
    },
    {
      question: 'How do you respond when you receive feedback on your work?',
      hint: 'Show that you are open to learning and improving.',
      keywords: ['feedback', 'improve', 'learning', 'suggestions', 'growth']
    },
    {
      question: 'What would you do if you disagreed with your supervisor?',
      hint: 'Discuss professional communication and respectful problem-solving.',
      keywords: ['supervisor', 'communication', 'respect', 'discuss', 'solution']
    },
    {
      question: 'What are your expectations from your internship mentor?',
      hint: 'Talk about guidance, constructive feedback, and development.',
      keywords: ['mentor', 'guidance', 'feedback', 'learning', 'development']
    },
    {
      question: 'Why should we select you for this internship?',
      hint: 'Highlight your motivation, willingness to learn, and strengths.',
      keywords: ['motivation', 'skills', 'learning', 'contribute', 'team']
    }
  ]
};

// ==========================================
// TECHNICAL ANSWER RUBRICS
// ==========================================

const technicalRubrics = [
  [
    ['list', 'lists', 'square brackets'],
    ['tuple', 'tuples', 'parentheses'],
    ['mutable', 'modifiable', 'changeable', 'immutable', 'cannot be changed']
  ],
  [
    ['debug', 'debugging'],
    ['error', 'bug', 'issue'],
    ['test', 'testing', 'reproduce'],
    ['fix', 'solution', 'resolve']
  ],
  [
    ['store', 'storage', 'save'],
    ['data', 'information'],
    ['retrieve', 'query', 'fetch'],
    ['organize', 'manage']
  ],
  [
    ['frontend', 'front end', 'client side', 'user interface'],
    ['backend', 'back end', 'server side'],
    ['server', 'database'],
    ['request', 'response', 'api', 'communicate']
  ],
  [
    ['api', 'application programming interface'],
    ['communication', 'communicate', 'connect'],
    ['request', 'response'],
    ['data', 'exchange']
  ],
  [
    ['class', 'classes'],
    ['object', 'objects'],
    ['inheritance', 'inherit'],
    ['encapsulation', 'encapsulate']
  ],
  [
    ['sql', 'relational'],
    ['nosql', 'non relational'],
    ['tables', 'rows', 'columns'],
    ['document', 'flexible', 'schema']
  ],
  [
    ['responsive', 'adapt'],
    ['css'],
    ['media queries', 'media query'],
    ['mobile', 'screen sizes', 'different devices']
  ],
  [
    ['git', 'version control'],
    ['commit', 'history', 'track changes'],
    ['branch', 'branches'],
    ['collaboration', 'team']
  ],
  [
    ['synchronous', 'blocking', 'one after another'],
    ['asynchronous', 'non blocking'],
    ['wait', 'waiting'],
    ['promise', 'async', 'await', 'callback']
  ],
  [
    ['performance', 'slow', 'speed'],
    ['optimize', 'optimization'],
    ['database', 'queries'],
    ['memory', 'loading', 'resources']
  ],
  [
    ['testing', 'test cases'],
    ['bugs', 'errors'],
    ['quality', 'reliability'],
    ['unit', 'integration', 'automated']
  ],
  [
    ['react', 'component'],
    ['reusable', 'reuse'],
    ['props'],
    ['state']
  ],
  [
    ['authentication', 'identity', 'verify'],
    ['authorization', 'permission', 'permissions'],
    ['access'],
    ['security', 'user']
  ],
  [
    ['project'],
    ['challenge', 'problem'],
    ['solution', 'solved'],
    ['tools', 'technology', 'developed']
  ]
];

const modes = [
  {
    id: 'technical',
    title: 'Technical Interview',
    description: 'Challenge your technical knowledge.',
    icon: Brain,
    color: 'technical'
  },
  {
    id: 'hr',
    title: 'HR Interview',
    description: 'Practice professional conversations.',
    icon: Users,
    color: 'hr'
  },
  {
    id: 'internship',
    title: 'Internship Interview',
    description: 'Get ready for your first opportunity.',
    icon: GraduationCap,
    color: 'internship'
  }
];

// ==========================================
// STORAGE
// ==========================================

const STORAGE_KEY = 'pathfinder_interview_sessions_v3';

const emptySession = () => ({
  questionIndex: 0,
  answer: '',
  feedback: null,
  completed: false,
  sessionScores: [],
  attemptsByQuestion: {},
  feedbackHistoryByQuestion: {}
});

const getSessionKey = (mode, type) => `${mode}_${type}`;

const getSavedSessions = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (saved) {
      const parsed = JSON.parse(saved);

      if (parsed && parsed.sessions) {
        return parsed;
      }
    }

    // Migrate the old session format.
    const legacy = localStorage.getItem('pathfinder_interview_session');

    if (legacy) {
      const old = JSON.parse(legacy);

      if (
        old &&
        ['technical', 'hr', 'internship'].includes(old.mode) &&
        ['written', 'voice'].includes(old.interviewType)
      ) {
        const key = getSessionKey(old.mode, old.interviewType);

        return {
          activeKey: key,
          sessions: {
            [key]: {
              ...emptySession(),
              questionIndex: old.questionIndex || 0,
              answer: old.answer || '',
              feedback: old.feedback || null,
              completed: !!old.completed,
              sessionScores: old.sessionScores || []
            }
          }
        };
      }
    }
  } catch (error) {
    console.error('Could not restore interview sessions:', error);
  }

  return { activeKey: null, sessions: {} };
};

const saveSessions = data => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (error) {
    console.error('Could not save interview sessions:', error);
  }
};

// ==========================================
// EVALUATION
// ==========================================

const evaluateLocalAnswer = (answer, mode, questionIndex, question) => {
  const cleanAnswer = answer.trim();
  const lower = cleanAnswer.toLowerCase();
  const words = cleanAnswer.split(/\s+/);
  const wordTotal = words.length;

  const sentences = cleanAnswer
    .split(/[.!?]+/)
    .filter(sentence => sentence.trim().length > 0);

  const keywords = question.keywords || [];

  const matchedKeywords = keywords.filter(keyword =>
    lower.includes(keyword.toLowerCase())
  );

  const relevance = Math.min(
    100,
    Math.round((matchedKeywords.length / Math.max(keywords.length, 1)) * 100)
  );

  const hasExample =
    /for example|for instance|such as|e\.g\.|in my project|when i|once i/i.test(lower);

  const hasStructure =
    /first|second|finally|because|therefore|for example|such as|however|also|then/i.test(lower);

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

    const matchedGroups = groups.filter(group =>
      group.some(term => lower.includes(term))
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
      statusLabel = 'Correct Answer';
    } else if (conceptCoverage >= 40) {
      status = 'partial';
      statusLabel = 'Partially Correct';
    } else {
      status = 'incorrect';
      statusLabel = 'Incorrect / Incomplete';
    }

    if (conceptCoverage < 75) {
      suggestions.push(
        `Your answer covered ${matchedConcepts} of ${totalConcepts} key concepts. Review the missing concepts and explain them in your own words.`
      );
    }

    if (wordTotal < 20) {
      suggestions.push('Add more explanation so the interviewer can understand your reasoning.');
    }

    if (!hasExample) {
      suggestions.push('Add a short practical example to demonstrate your understanding.');
    }

    if (suggestions.length === 0) {
      suggestions.push('Good explanation. Keep practicing and support your answer with practical examples.');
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
      statusLabel = 'Strong Answer';
    } else if (relevance >= 25 || overall >= 45) {
      status = 'developing';
      statusLabel = 'Needs Improvement';
    } else {
      status = 'off-topic';
      statusLabel = 'Not Relevant Enough';
    }

    if (relevance < 50) {
      suggestions.push('Make sure your answer directly addresses what the interviewer asked.');
    }

    if (wordTotal < 25) {
      suggestions.push('Develop your answer further and explain your reasoning.');
    }

    if (!hasExample) {
      suggestions.push('Include a real example from your studies, projects, or experience.');
    }

    if (!hasStructure) {
      suggestions.push('Organize your answer using a clear beginning, explanation, and conclusion.');
    }

    if (suggestions.length === 0) {
      suggestions.push('Good response. Keep your examples specific and connect them to the role.');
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
    suggestions,
    submittedAt: new Date().toISOString()
  };
};

// ==========================================
// COMPONENT
// ==========================================

function InterviewSimulator({ onNavigate }) {
  const [initialData] = useState(() => getSavedSessions());

  const initialKey = initialData.activeKey;
  const initialParts = initialKey ? initialKey.split('_') : [];

  const [mode, setMode] = useState(
    ['technical', 'hr', 'internship'].includes(initialParts[0])
      ? initialParts[0]
      : 'technical'
  );

  const [interviewType, setInterviewType] = useState(
    ['written', 'voice'].includes(initialParts[1])
      ? initialParts[1]
      : null
  );

  const validInitialKey =
    ['technical', 'hr', 'internship'].includes(initialParts[0]) &&
    ['written', 'voice'].includes(initialParts[1])
      ? initialKey
      : null;

  const firstSession = validInitialKey
    ? initialData.sessions[validInitialKey] || emptySession()
    : emptySession();

  const [questionIndex, setQuestionIndex] = useState(firstSession.questionIndex || 0);
  const [answer, setAnswer] = useState(firstSession.answer || '');
  const [feedback, setFeedback] = useState(firstSession.feedback || null);
  const [completed, setCompleted] = useState(!!firstSession.completed);
  const [sessionScores, setSessionScores] = useState(firstSession.sessionScores || []);

  const [attemptsByQuestion, setAttemptsByQuestion] = useState(
    firstSession.attemptsByQuestion || {}
  );

  const [feedbackHistoryByQuestion, setFeedbackHistoryByQuestion] = useState(
    firstSession.feedbackHistoryByQuestion || {}
  );

  const [isRecording, setIsRecording] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [audioUrl, setAudioUrl] = useState(null);
  const [voiceError, setVoiceError] = useState('');
  const [voiceSupported, setVoiceSupported] = useState(true);

  const mediaRecorderRef = useRef(null);
  const recognitionRef = useRef(null);
  const streamRef = useRef(null);
  const audioChunksRef = useRef([]);
  const answerRef = useRef(firstSession.answer || '');

  const currentQuestions = interviewQuestions[mode];
  const currentQuestion = currentQuestions[
    Math.min(questionIndex, currentQuestions.length - 1)
  ];

  const totalQuestions = currentQuestions.length;

  const answeredQuestions = sessionScores.filter(
    score => typeof score === 'number'
  ).length;

  const progress = (answeredQuestions / totalQuestions) * 100;

  const wordCount = answer.trim()
    ? answer.trim().split(/\s+/).length
    : 0;

  const currentAttempt = attemptsByQuestion[questionIndex] || 0;

  // Only successful answers can move to the next question.
  const canProceed = feedback
    ? mode === 'technical'
      ? feedback.status === 'correct'
      : feedback.status === 'strong'
    : false;

  // ==========================================
  // SAVE SESSION
  // ==========================================

  const persistSession = (overrides = {}) => {
    if (!interviewType) return;

    const key = getSessionKey(mode, interviewType);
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

  // ==========================================
  // CLEANUP
  // ==========================================

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch (error) {}
      }

      if (
        mediaRecorderRef.current &&
        mediaRecorderRef.current.state !== 'inactive'
      ) {
        mediaRecorderRef.current.stop();
      }

      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }

      window.speechSynthesis?.cancel();

      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
      }
    };
  }, [audioUrl]);

  // ==========================================
  // QUESTION VOICE
  // ==========================================

  const speakQuestion = () => {
    if (!('speechSynthesis' in window)) {
      setVoiceError('Your browser does not support voice playback.');
      return;
    }

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(currentQuestion.question);

    utterance.lang = 'en-US';
    utterance.rate = 0.9;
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

  // ==========================================
  // VOICE RECORDING
  // ==========================================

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
        'Audio recording is not supported by this browser. Please use a recent version of Chrome.'
      );
      return;
    }

    setVoiceSupported(!!SpeechRecognition);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

      streamRef.current = stream;

      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = event => {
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
          streamRef.current.getTracks().forEach(track => track.stop());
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

        recognition.onresult = event => {
          let transcript = '';

          for (let i = 0; i < event.results.length; i++) {
            transcript += event.results[i][0].transcript + ' ';
          }

          const cleanTranscript = transcript.trim();

          setAnswer(cleanTranscript);
          answerRef.current = cleanTranscript;
        };

        recognition.onerror = event => {
          if (event.error !== 'no-speech') {
            setVoiceError(
              'Speech recognition issue: ' + event.error +
              '. You can still type your answer below.'
            );
          }
        };

        recognitionRef.current = recognition;

        try {
          recognition.start();
        } catch (error) {
          setVoiceError(
            'Speech recognition could not start. You can type your answer manually.'
          );
        }
      } else {
        setVoiceError(
          'Automatic speech transcription is not supported in this browser. You can record your voice and type your answer manually.'
        );
      }

      setIsRecording(true);
    } catch (error) {
      setVoiceError(
        error.name === 'NotAllowedError'
          ? 'Microphone permission was denied. Please allow microphone access.'
          : 'Unable to access your microphone. Please check your device.'
      );

      setIsRecording(false);
    }
  };

  const stopRecording = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (error) {}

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

  // ==========================================
  // EVALUATE ANSWER
  // ==========================================

  const evaluateAnswer = () => {
    const cleanAnswer = answer.trim();

    if (!cleanAnswer) {
      setVoiceError(
        interviewType === 'voice'
          ? 'We could not detect your answer. Please record again or type your answer.'
          : 'Please write your answer before submitting.'
      );
      return;
    }

    if (cleanAnswer.split(/\s+/).length < 5) {
      setVoiceError('Please provide a more detailed answer before submitting.');
      return;
    }

    setVoiceError('');

    const result = evaluateLocalAnswer(
      cleanAnswer,
      mode,
      questionIndex,
      currentQuestion
    );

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

    // Keep the best score for this question.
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

    // Save everything immediately.
    persistSession({
      answer: cleanAnswer,
      feedback: result,
      attemptsByQuestion: updatedAttempts,
      feedbackHistoryByQuestion: updatedHistory,
      sessionScores: updatedScores
    });

    // Save each attempt in the user profile.
    try {
      const userData = JSON.parse(
        localStorage.getItem('pathfinder_user') || '{}'
      );

      const previousResults = Array.isArray(userData.interviewResults)
        ? userData.interviewResults
        : [];

      const resultId =
        `${mode}_${interviewType}_${questionIndex}_${Date.now()}`;

      localStorage.setItem(
        'pathfinder_user',
        JSON.stringify({
          ...userData,
          interviewResults: [
            ...previousResults,
            {
              ...result,
              resultId,
              attemptNumber: nextAttemptNumber
            }
          ]
        })
      );
    } catch (error) {
      console.error('Could not save interview results:', error);
    }
  };

  // ==========================================
  // RETRY ANSWER
  // ==========================================

  const retryAnswer = () => {
    if (!feedback || canProceed) return;

    stopSpeaking();

    setAnswer('');
    answerRef.current = '';
    setFeedback(null);
    setAudioUrl(null);
    setVoiceError('');

    // Keep the same question and keep all previous attempts.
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

  // ==========================================
  // LOAD / SWITCH SESSION
  // ==========================================

  const loadSession = (newMode, newType) => {
    const data = getSavedSessions();
    const key = getSessionKey(newMode, newType);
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

  const changeMode = newMode => {
    if (isRecording) stopRecording();

    if (!interviewType) {
      setMode(newMode);
      return;
    }

    persistSession();
    loadSession(newMode, interviewType);
  };

  const changeInterviewType = type => {
    if (isRecording) stopRecording();

    if (interviewType) {
      persistSession();
    }

    loadSession(mode, type);
  };

  // ==========================================
  // NEXT QUESTION
  // ==========================================

  const nextQuestion = () => {
    // Never allow moving forward after a failed or partial answer.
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

  // ==========================================
  // RESTART
  // ==========================================

  const restartInterview = () => {
    stopSpeaking();

    if (isRecording) stopRecording();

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

  const averageScore = sessionScores.filter(
    score => typeof score === 'number'
  ).length
    ? Math.round(
        sessionScores.reduce(
          (sum, score) => sum + (typeof score === 'number' ? score : 0),
          0
        ) / sessionScores.filter(score => typeof score === 'number').length
      )
    : 0;

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <div className="interview-page">

      {/* HERO HEADER */}

      <header className="interview-hero">
        <div className="hero-content">
          <div className="interview-eyebrow">
            <Sparkles size={15} />
            YOUR NEXT CAREER STARTS HERE
          </div>

          <h1>
            Master Your Next
            <span> Interview.</span>
          </h1>

          <p>
            Practice with your AI interviewer, improve your answers,
            and build the confidence to stand out.
          </p>

          <div className="hero-features">
            <span><CheckCircle size={15} /> Realistic Practice</span>
            <span><CheckCircle size={15} /> Instant Feedback</span>
            <span><CheckCircle size={15} /> Track Progress</span>
          </div>
        </div>

        <div className="hero-visual">
          <div className="hero-orbit orbit-one"></div>
          <div className="hero-orbit orbit-two"></div>
          <div className="hero-glow"></div>

          <div className="hero-ai-card">
            <div className="hero-ai-icon"><Bot size={48} /></div>
            <div className="hero-ai-sparkle"><Sparkles size={19} /></div>
            <h3>Your AI Coach</h3>
            <p>Ready when you are.</p>

            <div className="hero-wave">
              {[15, 25, 38, 22, 45, 30, 18, 35, 24, 14].map((height, index) => (
                <span key={index} style={{ height: `${height}px` }}></span>
              ))}
            </div>
          </div>
        </div>
      </header>

      {/* INTERVIEW TYPE SELECTION */}

      <section className="interview-type-section">
        <div className="section-heading">
          <div>
            <span className="section-kicker">STEP 01</span>
            <h2>How Would You Like to Practice?</h2>
            <p>Choose your preferred interview experience.</p>
          </div>
        </div>

        <div className="interview-type-grid">
          <button
            className={`interview-type-card ${interviewType === 'written' ? 'active' : ''}`}
            onClick={() => changeInterviewType('written')}
          >
            <div className="type-card-top">
              <div className="type-icon written-icon"><FileText size={28} /></div>
              {interviewType === 'written' && <CheckCircle className="type-check" size={22} />}
            </div>

            <div className="type-card-content">
              <span className="type-label">TEXT BASED</span>
              <h3>Written Interview</h3>
              <p>
                Answer questions by typing. Review your answers
                and receive detailed feedback.
              </p>
            </div>

            <div className="type-card-footer">
              <span>Think. Write. Improve.</span>
              <ArrowRight size={18} />
            </div>
          </button>

          <button
            className={`interview-type-card ${interviewType === 'voice' ? 'active' : ''}`}
            onClick={() => changeInterviewType('voice')}
          >
            <div className="type-card-top">
              <div className="type-icon voice-icon"><Mic size={28} /></div>
              {interviewType === 'voice' && <CheckCircle className="type-check" size={22} />}
            </div>

            <div className="type-card-content">
              <span className="type-label">VOICE BASED</span>
              <h3>Voice Interview</h3>
              <p>
                Listen to your AI interviewer, answer using your
                microphone, and practice speaking confidently.
              </p>
            </div>

            <div className="type-card-footer">
              <span>Listen. Speak. Improve.</span>
              <ArrowRight size={18} />
            </div>
          </button>
        </div>
      </section>

      {/* INTERVIEW CATEGORY */}

      {interviewType && (
        <section className="interview-modes">
          <div className="section-heading">
            <div>
              <span className="section-kicker">STEP 02</span>
              <h2>Choose Your Interview Category</h2>
              <p>Select the interview that matches your career goals.</p>
            </div>
          </div>

          <div className="mode-grid">
            {modes.map(item => {
              const Icon = item.icon;

              return (
                <button
                  key={item.id}
                  className={`mode-card ${item.color} ${mode === item.id ? 'active' : ''}`}
                  onClick={() => changeMode(item.id)}
                >
                  <div className="mode-icon"><Icon size={25} /></div>

                  <div className="mode-info">
                    <h3>{item.title}</h3>
                    <p>{item.description}</p>
                  </div>

                  {mode === item.id && (
                    <CheckCircle size={21} className="mode-check" />
                  )}
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* MAIN WORKSPACE */}

      {interviewType && (
        <main className="interview-workspace">

          {/* PROGRESS */}

          <div className="interview-session-top">
            <div className="session-info">
              <div className="session-icon">
                {interviewType === 'voice'
                  ? <Headphones size={23} />
                  : <MessageSquare size={23} />
                }
              </div>

              <div>
                <span>YOUR PRACTICE SESSION</span>
                <h3>
                  {interviewType === 'voice' ? 'Voice Interview' : 'Written Interview'}
                  {' · '}
                  {modes.find(item => item.id === mode)?.title}
                </h3>
              </div>
            </div>

            <div className="session-progress-info">
              <span>
                {completed ? totalQuestions : answeredQuestions}
                {' / '}
                {totalQuestions} completed
              </span>

              <strong>{Math.round(completed ? 100 : progress)}%</strong>
            </div>

            <div className="session-progress-bar">
              <div style={{ width: `${completed ? 100 : progress}%` }}></div>
            </div>
          </div>

          {/* QUESTION PANEL */}

          <section className="interview-question-card">
            <div className="ai-interviewer-heading">
              <div className="bot-icon"><Bot size={28} /></div>

              <div className="ai-heading-text">
                <h2>Your AI Interviewer</h2>
                <span>
                  {interviewType === 'voice'
                    ? 'Voice practice session'
                    : 'Written practice session'
                  }
                </span>
              </div>

              <span className="live-status">
                <span></span>
                {isRecording ? 'Recording' : 'Ready'}
              </span>
            </div>

            {completed ? (
              <div className="interview-completed">
                <div className="completed-icon"><Trophy size={44} /></div>

                <span className="section-kicker">SESSION COMPLETED</span>
                <h2>You Did It!</h2>

                <p>
                  Congratulations! You completed your interview.
                  Every practice session brings you one step closer
                  to your dream career.
                </p>

                <div className="completion-stats">
                  <div>
                    <Target size={22} />
                    <strong>{totalQuestions}</strong>
                    <span>Questions</span>
                  </div>

                  <div>
                    <Star size={22} />
                    <strong>{averageScore}</strong>
                    <span>Average Score</span>
                  </div>

                  <div>
                    <Zap size={22} />
                    <strong>100%</strong>
                    <span>Completed</span>
                  </div>
                </div>

                <button className="primary-interview-btn" onClick={restartInterview}>
                  <RotateCcw size={18} />
                  Practice Again
                </button>
              </div>
            ) : (
              <>
                <div className="question-meta">
                  <span className="question-counter">
                    QUESTION {questionIndex + 1} / {totalQuestions}
                  </span>

                  <span className="question-level">
                    <Sparkles size={14} />
                    Interview Practice
                  </span>
                </div>

                <div className="ai-question">
                  <div className="question-message-icon">
                    <MessageSquare size={21} />
                  </div>

                  <div className="question-content">
                    <span>YOUR QUESTION</span>
                    <h2>{currentQuestion.question}</h2>
                  </div>
                </div>

                {interviewType === 'voice' && (
                  <div className="question-audio-panel">
                    <div className="audio-panel-icon"><Volume2 size={21} /></div>

                    <div className="audio-panel-text">
                      <strong>Listen to the question</strong>
                      <span>Your AI interviewer can read the question aloud.</span>
                    </div>

                    <button
                      className="audio-play-btn"
                      onClick={isSpeaking ? stopSpeaking : speakQuestion}
                    >
                      {isSpeaking ? <Pause size={17} /> : <Play size={17} />}
                      {isSpeaking ? 'Stop' : 'Listen'}
                    </button>
                  </div>
                )}

                {/* ANSWER SECTION */}

                <div className="answer-section">

                  {interviewType === 'written' ? (
                    <>
                      <div className="answer-heading">
                        <label htmlFor="interview-answer">Your Answer</label>
                        <span>{wordCount} words</span>
                      </div>

                      <textarea
                        id="interview-answer"
                        value={answer}
                        onChange={event => setAnswer(event.target.value)}
                        placeholder="Start writing your answer here... Be clear, explain your ideas, and include examples."
                        disabled={!!feedback}
                      />
                    </>
                  ) : (
                    <div className="voice-answer-panel">
                      <div className="voice-answer-heading">
                        <div>
                          <span className="section-kicker">YOUR RESPONSE</span>
                          <h3>Speak Your Answer</h3>
                        </div>

                        <div className={`recording-indicator ${isRecording ? 'recording' : ''}`}>
                          <span></span>
                          {isRecording ? 'Recording...' : 'Microphone Ready'}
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
                            ? 'Listening to your answer...'
                            : 'Your voice response will appear here.'
                          }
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
                            Start Recording
                          </button>
                        ) : (
                          <button className="stop-record-btn" onClick={stopRecording}>
                            <Square size={17} />
                            Stop Recording
                          </button>
                        )}
                      </div>

                      {audioUrl && (
                        <div className="recorded-audio">
                          <div>
                            <CheckCircle size={18} />
                            <span>Recording saved for this question</span>
                          </div>

                          <audio controls src={audioUrl} />
                        </div>
                      )}

                      <div className="transcript-section">
                        <div className="answer-heading">
                          <label htmlFor="voice-transcript">Your Answer Transcript</label>
                          <span>{wordCount} words</span>
                        </div>

                        <textarea
                          id="voice-transcript"
                          value={answer}
                          onChange={event => setAnswer(event.target.value)}
                          placeholder="Your spoken answer will be transcribed here. You can also edit or type your answer manually."
                          disabled={!!feedback}
                        />

                        <p className="transcript-note">
                          <Lightbulb size={15} />
                          Review your transcript before submitting.
                        </p>
                      </div>

                      {!voiceSupported && (
                        <div className="voice-warning">
                          <AlertCircle size={17} />
                          Automatic transcription is unavailable.
                          You can still record and type your answer.
                        </div>
                      )}
                    </div>
                  )}

                  {/* HINT */}

                  <div className="answer-hint">
                    <Lightbulb size={18} />
                    <span>{currentQuestion.hint}</span>
                  </div>

                  {/* ERROR */}

                  {voiceError && (
                    <div className="voice-warning">
                      <AlertCircle size={17} />
                      {voiceError}
                    </div>
                  )}

                  {/* ATTEMPT COUNTER */}

                  {currentAttempt > 0 && (
                    <div className="voice-warning">
                      <AlertCircle size={17} />
                      Attempt {currentAttempt + (feedback ? 0 : 1)} for this question.
                      Keep improving your answer!
                    </div>
                  )}

                  {/* ACTION BUTTONS */}

                  {!feedback ? (
                    <button
                      className="primary-interview-btn submit-answer-btn"
                      onClick={evaluateAnswer}
                      disabled={isRecording}
                    >
                      <Send size={18} />
                      Evaluate My Answer
                    </button>
                  ) : canProceed ? (
                    <button
                      className="primary-interview-btn submit-answer-btn"
                      onClick={nextQuestion}
                    >
                      {questionIndex === totalQuestions - 1
                        ? 'Complete Interview'
                        : 'Next Question'
                      }
                      <ArrowRight size={18} />
                    </button>
                  ) : (
                    <button
                      className="primary-interview-btn submit-answer-btn"
                      onClick={retryAnswer}
                    >
                      <RotateCcw size={18} />
                      Retry Answer
                    </button>
                  )}

                </div>
              </>
            )}
          </section>

          {/* FEEDBACK PANEL */}

          <aside className="interview-feedback-card">
            <div className="feedback-title">
              <div className="feedback-title-icon">
                <Sparkles size={20} />
              </div>

              <div>
                <h2>{mode === 'technical' ? 'Answer Evaluation' : 'Interview Feedback'}</h2>
                <span>Your performance insights</span>
              </div>
            </div>

            {!feedback ? (
              <div className="feedback-empty">
                <div className="feedback-placeholder-icon">
                  <Star size={36} />
                </div>

                <h3>Your Feedback Awaits</h3>

                <p>
                  Submit your answer to unlock your performance
                  evaluation and personalized improvement tips.
                </p>

                <div className="evaluation-criteria">
                  <h4>What We Evaluate</h4>
                  <span><CheckCircle size={16} /> Answer Relevance</span>
                  <span><CheckCircle size={16} /> Clarity & Communication</span>
                  <span><CheckCircle size={16} /> Answer Structure</span>
                  <span><CheckCircle size={16} /> Answer Details</span>
                </div>
              </div>
            ) : (
              <div className="feedback-results">

                <div className="overall-score">
                  <div
                    className="score-circle"
                    style={{
                      background: `conic-gradient(#7958F5 ${feedback.overall * 3.6}deg, #EAE6FF 0deg)`
                    }}
                  >
                    <div className="score-inner">
                      <strong>{feedback.overall}</strong>
                      <span>/ 100</span>
                    </div>
                  </div>

                  <h3>{feedback.statusLabel}</h3>

                  <p>
                    {mode === 'technical'
                      ? 'Your answer was checked against the key technical concepts.'
                      : 'Your answer was assessed for relevance and communication quality.'
                    }
                  </p>

                  {/* CLEAR RESULT */}

                  <div className="tip-item">
                    {canProceed
                      ? <CheckCircle size={18} />
                      : <AlertCircle size={18} />
                    }

                    <span>
                      {canProceed
                        ? 'You passed this question! You can continue.'
                        : 'You have not passed this question yet. Please retry your answer.'
                      }
                    </span>
                  </div>

                  <div className="tip-item">
                    <RotateCcw size={16} />
                    <span>
                      Attempts: {currentAttempt}
                    </span>
                  </div>
                </div>

                {/* SCORE BREAKDOWN */}

                <div className="score-breakdown">
                  <h4>Score Breakdown</h4>

                  {[
                    ['Relevance', feedback.relevance],
                    ['Clarity', feedback.clarity],
                    ['Structure', feedback.structure],
                    ['Details', feedback.detail]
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

                {/* TECHNICAL CONCEPT CHECK */}

                {mode === 'technical' && (
                  <div className="improvement-tips">
                    <h4><Target size={18} /> Concept Check</h4>

                    <div className="tip-item">
                      <CheckCircle size={16} />
                      <span>
                        {feedback.matchedConcepts} of {feedback.totalConcepts} key concepts identified
                      </span>
                    </div>

                    <div className="tip-item">
                      <Sparkles size={16} />
                      <span>Concept coverage: {feedback.conceptCoverage}%</span>
                    </div>
                  </div>
                )}

                {/* SUGGESTIONS */}

                <div className="improvement-tips">
                  <h4>
                    <Lightbulb size={18} />
                    Areas to Improve
                  </h4>

                  {feedback.suggestions.map((tip, index) => (
                    <div className="tip-item" key={index}>
                      <Sparkles size={16} />
                      <span>{tip}</span>
                    </div>
                  ))}
                </div>

              </div>
            )}
          </aside>
        </main>
      )}

      {/* EMPTY STATE */}

      {!interviewType && (
        <section className="interview-start-empty">
          <div className="empty-icon"><Sparkles size={35} /></div>

          <h2>Your Interview Journey Starts Here</h2>

          <p>
            Choose Written or Voice Interview above to begin
            your personalized practice session.
          </p>

          <div className="empty-steps">
            <span><FileText size={17} /> Choose a format</span>
            <ChevronRight size={17} />
            <span><Brain size={17} /> Select a category</span>
            <ChevronRight size={17} />
            <span><Trophy size={17} /> Start practicing</span>
          </div>
        </section>
      )}

      {/* FOOTER */}

      <footer className="interview-footer">
        <div className="footer-message">
          <div className="footer-icon"><Lightbulb size={20} /></div>

          <div>
            <strong>Every great career starts with preparation.</strong>
            <p>
              Practice consistently, learn from feedback,
              and keep moving forward.
            </p>
          </div>
        </div>

        {onNavigate && (
          <button
            className="back-dashboard-btn"
            onClick={() => onNavigate('dashboard')}
          >
            <ArrowLeft size={17} />
            Back to Dashboard
          </button>
        )}
      </footer>

    </div>
  );
}

export default InterviewSimulator;