import React, { useEffect, useRef, useState } from 'react';
import {
  Bot, Brain, Users, GraduationCap, Send, Mic, ArrowRight,
  ArrowLeft, CheckCircle, Lightbulb, MessageSquare, RotateCcw,
  Star, Volume2, Play, Square, Headphones, Sparkles, AudioLines,
  Trophy, FileText, AlertCircle, Pause, Target, Zap, TrendingUp
} from 'lucide-react';
import { resolveUserDomain } from '../../utils/domainEngine';
import { getInterviewsApi, submitInterviewApi } from '../../utils/api';
import './InterviewSimulator.css';

// ==========================================
// DEFAULT INTERVIEW QUESTIONS (SOFTWARE)
// ==========================================

const defaultInterviewQuestions = {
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
      question: 'How do you prioritize multiple tasks with tight deadlines?',
      hint: 'Mention planning, urgency, organization, and time management.',
      keywords: ['prioritize', 'tasks', 'deadline', 'planning', 'time']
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
      question: 'How do you approach learning a completely new concept or tool in your field?',
      hint: 'Discuss research, practice, documentation, and experimentation.',
      keywords: ['learn', 'practice', 'research', 'documentation', 'apply']
    },
    {
      question: 'How would you handle a task you do not know how to complete at first?',
      hint: 'Explain how you research, ask questions, and solve problems.',
      keywords: ['task', 'research', 'questions', 'help', 'solution']
    },
    {
      question: 'Why should we select you for this internship?',
      hint: 'Highlight your motivation, willingness to learn, and strengths.',
      keywords: ['motivation', 'skills', 'learning', 'contribute', 'team']
    }
  ]
};

const defaultTechnicalRubrics = [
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
  ]
];

function buildDynamicInterviewPack(domain) {
  const fieldLabel = domain.displayTitle || domain.title;
  const customTech = domain.interview?.technical;

  const technicalQuestions = Array.isArray(customTech) && customTech.length > 0
    ? customTech
    : defaultInterviewQuestions.technical;

  const technicalRubrics = Array.isArray(customTech) && customTech.length > 0
    ? customTech.map(item => item.rubric || item.keywords.map(k => [k]))
    : defaultTechnicalRubrics;

  const tailoredHr = [
    {
      question: `Tell me about yourself and why you chose ${fieldLabel} as your specialization.`,
      hint: `Focus on your academic background in ${fieldLabel}, strengths, and future ambitions.`,
      keywords: ['background', 'experience', 'skills', 'goals', 'career', ...fieldLabel.toLowerCase().split(/\s+/)]
    },
    ...defaultInterviewQuestions.hr.slice(1)
  ];

  const tailoredInternship = [
    {
      question: `Why are you interested in an internship in ${fieldLabel}?`,
      hint: `Connect your ${fieldLabel} coursework and interests with real-world industry practice.`,
      keywords: ['internship', 'interest', 'learning', 'career', 'opportunity', ...fieldLabel.toLowerCase().split(/\s+/)]
    },
    {
      question: `What core skills from ${fieldLabel} can you bring to our team?`,
      hint: `Mention your strongest ${fieldLabel} skills (${domain.skills.slice(0, 3).join(', ')}) and teamwork.`,
      keywords: ['skills', 'team', 'contribute', ...domain.skills.map(s => s.toLowerCase())]
    },
    ...defaultInterviewQuestions.internship.slice(2)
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

// ==========================================
// STORAGE
// ==========================================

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

const evaluateLocalAnswer = (answer, mode, questionIndex, question, technicalRubrics) => {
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

  const missingKeywords = keywords.filter(keyword =>
    !lower.includes(keyword.toLowerCase())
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
      group.some(term => lower.includes(term.toLowerCase()))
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
        `Covered ${matchedConcepts} of ${totalConcepts} key concepts. Expand on the missing terms highlighted above.`
      );
    }

    if (wordTotal < 20) {
      suggestions.push('Add slightly deeper reasoning so the interviewer sees how you think.');
    }

    if (!hasExample) {
      suggestions.push('Include a brief real-world or code example to strengthen your answer.');
    }

    if (suggestions.length === 0) {
      suggestions.push('Strong technical precision and clear structure. Ready for the next question.');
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
      suggestions.push('Align your answer more directly with the core question.');
    }

    if (wordTotal < 25) {
      suggestions.push('Expand your explanation using the STAR method (Situation, Task, Action, Result).');
    }

    if (!hasExample) {
      suggestions.push('Add a concrete example from university projects or teamwork.');
    }

    if (suggestions.length === 0) {
      suggestions.push('Confident, structured, and well-tailored response.');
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

// ==========================================
// COMPONENT
// ==========================================

function InterviewSimulator({ onNavigate }) {
  const userData = (() => {
    try {
      return JSON.parse(localStorage.getItem('pathfinder_user')) || {};
    } catch {
      return {};
    }
  })();

  const domain = resolveUserDomain(userData);
  const fieldLabel = domain.displayTitle || domain.title;
  const { questions: interviewQuestions, technicalRubrics } = buildDynamicInterviewPack(domain);

  const modes = [
    {
      id: 'technical',
      title: `${fieldLabel} Track`,
      description: 'Core domain & problem-solving questions',
      icon: Brain,
      color: 'technical'
    },
    {
      id: 'hr',
      title: 'HR & Behavioral',
      description: 'Soft skills, leadership & situational fit',
      icon: Users,
      color: 'hr'
    },
    {
      id: 'internship',
      title: 'Internship Readiness',
      description: 'Entry-level & university project defense',
      icon: GraduationCap,
      color: 'internship'
    }
  ];

  const [initialData] = useState(() => getSavedSessions());

  const initialKey = initialData.activeKey;
  const initialParts = initialKey && initialKey.startsWith(`${domain.id}_`)
    ? initialKey.replace(`${domain.id}_`, '').split('_')
    : [];

  const [mode, setMode] = useState(
    ['technical', 'hr', 'internship'].includes(initialParts[0])
      ? initialParts[0]
      : 'technical'
  );

  // Default to 'written' immediately so user sees workspace right away with zero clutter
  const [interviewType, setInterviewType] = useState(
    ['written', 'voice'].includes(initialParts[1])
      ? initialParts[1]
      : 'written'
  );

  const activeSessionKey = getSessionKey(domain.id, mode, interviewType);
  const firstSession = initialData.sessions[activeSessionKey] || emptySession();

  const [questionIndex, setQuestionIndex] = useState(firstSession.questionIndex || 0);
  const [answer, setAnswer] = useState(firstSession.answer || '');
  const [feedback, setFeedback] = useState(firstSession.feedback || null);
  const [completed, setCompleted] = useState(!!firstSession.completed);
  const [sessionScores, setSessionScores] = useState(firstSession.sessionScores || []);
  const [attemptsByQuestion, setAttemptsByQuestion] = useState(firstSession.attemptsByQuestion || {});
  const [feedbackHistoryByQuestion, setFeedbackHistoryByQuestion] = useState(firstSession.feedbackHistoryByQuestion || {});

  const [dbSummary, setDbSummary] = useState({ totalAnswered: 0, totalPassed: 0, averageScore: 0 });
  const [savingAnswer, setSavingAnswer] = useState(false);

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

  // Load real interview progress & stats from MySQL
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

        const key = getSessionKey(domain.id, mode, interviewType);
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
      })
      .catch(() => {});

    return () => {
      isMounted = false;
    };
  }, [domain.id]);

  const currentQuestions = interviewQuestions[mode];
  const currentQuestion = currentQuestions[
    Math.min(questionIndex, currentQuestions.length - 1)
  ];

  const totalQuestions = currentQuestions.length;

  const answeredQuestions = sessionScores.filter(
    score => typeof score === 'number' && score > 0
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

  const speakQuestion = () => {
    if (!('speechSynthesis' in window)) {
      setVoiceError('Your browser does not support voice playback.');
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
        'Audio recording is not supported by this browser. Please use Chrome.'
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
              '. You can still edit your transcript below.'
            );
          }
        };

        recognitionRef.current = recognition;

        try {
          recognition.start();
        } catch (error) {
          setVoiceError(
            'Speech recognition could not start. Type your answer manually below.'
          );
        }
      } else {
        setVoiceError(
          'Auto-transcription unavailable in this browser. Record and type your answer below.'
        );
      }

      setIsRecording(true);
    } catch (error) {
      setVoiceError(
        error.name === 'NotAllowedError'
          ? 'Microphone permission denied. Please allow microphone access.'
          : 'Unable to access microphone. Check your audio device.'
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

  const evaluateAnswer = async () => {
    const cleanAnswer = answer.trim();

    if (!cleanAnswer) {
      setVoiceError(
        interviewType === 'voice'
          ? 'No answer detected. Record again or type your transcript.'
          : 'Please write your answer before submitting.'
      );
      return;
    }

    if (cleanAnswer.split(/\s+/).length < 5) {
      setVoiceError('Please provide a slightly more detailed answer.');
      return;
    }

    setVoiceError('');

    const result = evaluateLocalAnswer(
      cleanAnswer,
      mode,
      questionIndex,
      currentQuestion,
      technicalRubrics
    );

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

    // Save locally for immediate fallback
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
              resultId,
              attemptNumber: nextAttemptNumber
            }
          ]
        })
      );
    } catch (error) {
      console.error('Could not save local interview cache:', error);
    }

    // Sync with MySQL & award XP
    const token = localStorage.getItem('pathfinder_token');
    if (token) {
      setSavingAnswer(true);
      try {
        const serverRes = await submitInterviewApi({
          specialization: domain.id,
          interviewType,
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
          setFeedback(prev =>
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

  const changeMode = newMode => {
    if (isRecording) stopRecording();
    persistSession();
    loadSession(newMode, interviewType);
  };

  const changeInterviewType = type => {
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
    score => typeof score === 'number' && score > 0
  ).length
    ? Math.round(
        sessionScores.reduce(
          (sum, score) => sum + (typeof score === 'number' ? score : 0),
          0
        ) / sessionScores.filter(score => typeof score === 'number' && score > 0).length
      )
    : 0;

  return (
    <div className="interview-page">

      {/* HERO HEADER WITH LIVE MYSQL KPIs */}
      <header className="interview-hero">
        <div className="hero-content">
          <div className="interview-eyebrow">
            <Sparkles size={15} />
            AI INTERVIEW STUDIO · {fieldLabel.toUpperCase()}
          </div>

          <h1>
            Master Your Next
            <span> Interview.</span>
          </h1>

          <p>
            Simulate real technical, HR, and internship interviews via text or live voice with instant rubric scoring.
          </p>

          <div className="hero-features">
            <span><CheckCircle size={15} /> {dbSummary.totalPassed} Passed (MySQL)</span>
            <span><TrendingUp size={15} /> Avg Score: {dbSummary.averageScore || averageScore}%</span>
            <span><Zap size={15} /> +15 / +20 XP per Answer</span>
          </div>
        </div>

        <div className="hero-visual">
          <div className="hero-orbit orbit-one"></div>
          <div className="hero-orbit orbit-two"></div>
          <div className="hero-glow"></div>

          <div className="hero-ai-card">
            <div className="hero-ai-icon"><Bot size={48} /></div>
            <div className="hero-ai-sparkle"><Sparkles size={19} /></div>
            <h3>AI Interviewer</h3>
            <p>Voice & Text Ready</p>

            <div className="hero-wave">
              {[15, 25, 38, 22, 45, 30, 18, 35, 24, 14].map((height, index) => (
                <span key={index} style={{ height: `${height}px` }}></span>
              ))}
            </div>
          </div>
        </div>
      </header>

      {/* COMPACT FORMAT SWITCHER (NO REDUNDANT HEADINGS) */}
      <section className="interview-type-section">
        <div className="interview-type-grid">
          <button
            className={`interview-type-card ${interviewType === 'written' ? 'active' : ''}`}
            onClick={() => changeInterviewType('written')}
          >
            <div className="type-card-top">
              <div className="type-icon written-icon"><FileText size={26} /></div>
              {interviewType === 'written' && <CheckCircle className="type-check" size={22} />}
            </div>

            <div className="type-card-content">
              <span className="type-label">TEXT SIMULATION · +15 XP</span>
              <h3>Written Interview</h3>
              <p>
                Structure clear, detailed answers with instant rubric breakdown and keyword gap analysis.
              </p>
            </div>

            <div className="type-card-footer">
              <span>{interviewType === 'written' ? 'Active Format' : 'Switch to Written'}</span>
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
              <span className="type-label">VOICE SIMULATION · +20 XP</span>
              <h3>Voice Interview</h3>
              <p>
                Listen to AI voice prompts, speak into your mic, and get live speech-to-text evaluation.
              </p>
            </div>

            <div className="type-card-footer">
              <span>{interviewType === 'voice' ? 'Active Format' : 'Switch to Voice'}</span>
              <ArrowRight size={17} />
            </div>
          </button>
        </div>
      </section>

      {/* INTERVIEW TRACK SELECTOR */}
      <section className="interview-modes">
        <div className="mode-grid">
          {modes.map(item => {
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

      {/* MAIN WORKSPACE */}
      <main className="interview-workspace">

        <div className="interview-session-top">
          <div className="session-info">
            <div className="session-icon">
              {interviewType === 'voice'
                ? <Headphones size={22} />
                : <MessageSquare size={22} />
              }
            </div>

            <div>
              <span>ACTIVE SESSION</span>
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
            <div className="bot-icon"><Bot size={26} /></div>

            <div className="ai-heading-text">
              <h2>AI Interviewer</h2>
              <span>
                {interviewType === 'voice'
                  ? 'Live speech & audio mode'
                  : 'Structured text mode'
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
              <h2>Track Completed!</h2>

              <p>
                You finished all {totalQuestions} questions in your {fieldLabel} session and synced your scores with MySQL.
              </p>

              <div className="completion-stats">
                <div>
                  <Target size={22} />
                  <strong>{totalQuestions}</strong>
                  <span>Questions</span>
                </div>

                <div>
                  <Star size={22} />
                  <strong>{averageScore}%</strong>
                  <span>Avg Score</span>
                </div>

                <div>
                  <Zap size={22} />
                  <strong>100%</strong>
                  <span>Synced</span>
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
                  {fieldLabel}
                </span>
              </div>

              <div className="ai-question">
                <div className="question-message-icon">
                  <MessageSquare size={21} />
                </div>

                <div className="question-content">
                  <span>PROMPT</span>
                  <h2>{currentQuestion.question}</h2>
                </div>
              </div>

              {interviewType === 'voice' && (
                <div className="question-audio-panel">
                  <div className="audio-panel-icon"><Volume2 size={21} /></div>

                  <div className="audio-panel-text">
                    <strong>Listen to Question</strong>
                    <span>Hear the AI interviewer ask this question aloud.</span>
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

              <div className="answer-section">

                {interviewType === 'written' ? (
                  <>
                    <div className="answer-heading">
                      <label htmlFor="interview-answer">Your Response</label>
                      <span>{wordCount} words</span>
                    </div>

                    <textarea
                      id="interview-answer"
                      value={answer}
                      onChange={event => setAnswer(event.target.value)}
                      placeholder="Write a clear, structured response with practical examples..."
                      disabled={!!feedback}
                    />
                  </>
                ) : (
                  <div className="voice-answer-panel">
                    <div className="voice-answer-heading">
                      <div>
                        <span className="section-kicker">VOICE CAPTURE</span>
                        <h3>Speak Your Answer</h3>
                      </div>

                      <div className={`recording-indicator ${isRecording ? 'recording' : ''}`}>
                        <span></span>
                        {isRecording ? 'Recording...' : 'Mic Ready'}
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
                          ? 'Listening and transcribing...'
                          : 'Click Start Recording to speak your answer.'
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
                          <span>Audio recording captured</span>
                        </div>

                        <audio controls src={audioUrl} />
                      </div>
                    )}

                    <div className="transcript-section">
                      <div className="answer-heading">
                        <label htmlFor="voice-transcript">Live Transcript</label>
                        <span>{wordCount} words</span>
                      </div>

                      <textarea
                        id="voice-transcript"
                        value={answer}
                        onChange={event => setAnswer(event.target.value)}
                        placeholder="Your spoken answer appears here automatically (you can also edit it before submitting)..."
                        disabled={!!feedback}
                      />
                    </div>

                    {!voiceSupported && (
                      <div className="voice-warning">
                        <AlertCircle size={17} />
                        Auto-transcription unavailable in this browser. Type your transcript above.
                      </div>
                    )}
                  </div>
                )}

                <div className="answer-hint">
                  <Lightbulb size={18} />
                  <span><strong>Coach Tip:</strong> {currentQuestion.hint}</span>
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
                    {savingAnswer ? 'Evaluating & Syncing...' : 'Evaluate My Answer'}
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
              <h2>AI Evaluation</h2>
              <span>Rubric & concept analysis</span>
            </div>
          </div>

          {!feedback ? (
            <div className="feedback-empty">
              <div className="feedback-placeholder-icon">
                <Star size={34} />
              </div>

              <h3>Ready to Evaluate</h3>

              <p>
                Submit your response to receive a 4-dimension score breakdown and keyword gap insights.
              </p>

              <div className="evaluation-criteria">
                <h4>Grading Rubric</h4>
                <span><CheckCircle size={15} /> Relevance & Key Concepts</span>
                <span><CheckCircle size={15} /> Clarity & Conciseness</span>
                <span><CheckCircle size={15} /> Logical Structure</span>
                <span><CheckCircle size={15} /> Supporting Examples</span>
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
                    <Zap size={14} /> +{feedback.xpEarned} XP Synced to Dashboard!
                  </div>
                )}

                <div className="tip-item">
                  {canProceed
                    ? <CheckCircle size={17} />
                    : <AlertCircle size={17} />
                  }

                  <span>
                    {canProceed
                      ? `Passed on attempt ${currentAttempt}! Proceed to the next question.`
                      : `Attempt ${currentAttempt}: Refine your answer to unlock the next question.`
                    }
                  </span>
                </div>
              </div>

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

              {/* AI KEYWORD & CONCEPT RADAR */}
              {(feedback.matchedKeywords?.length > 0 || feedback.missingKeywords?.length > 0) && (
                <div className="improvement-tips">
                  <h4><Target size={17} /> Concept Radar</h4>
                  <div className="iv-concept-pills">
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
                  Coach Feedback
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

      {/* CLEAN NAVIGATION BAR */}
      {onNavigate && (
        <div className="interview-footer">
          <div className="footer-message">
            <div className="footer-icon"><Trophy size={20} /></div>
            <div>
              <strong>Progress synced with MySQL ({dbSummary.totalPassed} questions passed)</strong>
              <p>View your updated XP and readiness metrics on the Dashboard.</p>
            </div>
          </div>

          <button
            className="back-dashboard-btn"
            onClick={() => onNavigate('dashboard')}
          >
            <ArrowLeft size={16} />
            Dashboard
          </button>
        </div>
      )}

    </div>
  );
}

export default InterviewSimulator;