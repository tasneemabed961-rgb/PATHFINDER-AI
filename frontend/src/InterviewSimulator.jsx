import React, { useState } from 'react';
import {
  Bot,
  Brain,
  Users,
  GraduationCap,
  Send,
  Mic,
  ArrowRight,
  ArrowLeft,
  CheckCircle,
  Lightbulb,
  MessageSquare,
  RotateCcw,
  Star
} from 'lucide-react';

import './InterviewSimulator.css';

const interviewQuestions = {
  technical: [
    {
      question: 'What is the difference between a list and a tuple in Python?',
      hint: 'Think about mutability and when to use each one.'
    },
    {
      question: 'How would you find and fix an error in your code?',
      hint: 'Explain your debugging process step by step.'
    },
    {
      question: 'What is the purpose of a database in an application?',
      hint: 'Think about storing, organizing, and retrieving information.'
    }
  ],

  hr: [
    {
      question: 'Tell me about yourself and your professional goals.',
      hint: 'Focus on your background, strengths, and future ambitions.'
    },
    {
      question: 'What is your biggest strength and how does it help you?',
      hint: 'Give a real example that demonstrates your strength.'
    },
    {
      question: 'How do you handle challenges or stressful situations?',
      hint: 'Explain your approach and give an example.'
    }
  ],

  internship: [
    {
      question: 'Why are you interested in this internship?',
      hint: 'Connect your interests with the opportunity.'
    },
    {
      question: 'What skills can you bring to our team?',
      hint: 'Mention your technical and communication skills.'
    },
    {
      question: 'What do you hope to learn during this internship?',
      hint: 'Talk about your learning and career goals.'
    }
  ]
};

const modes = [
  {
    id: 'technical',
    title: 'Technical Interview',
    description: 'Test your technical knowledge',
    icon: Brain
  },
  {
    id: 'hr',
    title: 'HR Interview',
    description: 'Practice professional questions',
    icon: Users
  },
  {
    id: 'internship',
    title: 'Internship Interview',
    description: 'Prepare for internship opportunities',
    icon: GraduationCap
  }
];

function InterviewSimulator({ onNavigate }) {
  const [mode, setMode] = useState('technical');
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [completed, setCompleted] = useState(false);

  const currentQuestions = interviewQuestions[mode];
  const currentQuestion = currentQuestions[questionIndex];

  const evaluateAnswer = () => {
    if (!answer.trim()) {
      alert('Please write your answer before submitting.');
      return;
    }

    const words = answer.trim().split(/\s+/).length;

    const relevance = Math.min(
      100,
      45 + Math.min(words, 30)
    );

    const clarity = Math.min(
      100,
      40 + Math.min(words, 40)
    );

    const structure = answer.includes('.')
      ? Math.min(100, 75 + Math.min(words, 15))
      : Math.min(90, 45 + Math.min(words, 20));

    const overall = Math.round(
      (relevance + clarity + structure) / 3
    );

    const suggestions = [];

    if (words < 20) {
      suggestions.push(
        'Try to provide more details and explain your ideas.'
      );
    }

    if (!answer.includes('.')) {
      suggestions.push(
        'Use complete sentences to organize your answer.'
      );
    }

    if (words >= 20) {
      suggestions.push(
        'Good effort! Try adding a real example to support your answer.'
      );
    }

    if (suggestions.length === 0) {
      suggestions.push(
        'Keep practicing to make your answers more confident.'
      );
    }

    const result = {
      question: currentQuestion.question,
      answer,
      mode,
      relevance,
      clarity,
      structure,
      overall,
      suggestions,
      submittedAt: new Date().toISOString()
    };

    setFeedback(result);

    const userData = JSON.parse(
      localStorage.getItem('pathfinder_user') || '{}'
    );

    const previousResults = userData.interviewResults || [];

    localStorage.setItem(
      'pathfinder_user',
      JSON.stringify({
        ...userData,
        interviewResults: [...previousResults, result]
      })
    );
  };

  const nextQuestion = () => {
    if (questionIndex < currentQuestions.length - 1) {
      setQuestionIndex(prev => prev + 1);
      setAnswer('');
      setFeedback(null);
    } else {
      setCompleted(true);
    }
  };

  const changeMode = (newMode) => {
    setMode(newMode);
    setQuestionIndex(0);
    setAnswer('');
    setFeedback(null);
    setCompleted(false);
  };

  const restartInterview = () => {
    setQuestionIndex(0);
    setAnswer('');
    setFeedback(null);
    setCompleted(false);
  };

  return (
    <div className="interview-page">

      {/* Header */}

      <header className="interview-header">
        <div>
          <span className="interview-eyebrow">
            PRACTICE MAKES PROGRESS
          </span>

          <h1>AI Interview Simulator</h1>

          <p>
            Build confidence and prepare for your future career.
          </p>
        </div>

        <div className="interview-progress">
          <div className="progress-icon">
            <Brain size={22} />
          </div>

          <div>
            <span>Interview Progress</span>
            <strong>
              {completed
                ? currentQuestions.length
                : questionIndex + (feedback ? 1 : 0)
              } / {currentQuestions.length}
            </strong>
          </div>
        </div>
      </header>

      {/* Interview Modes */}

      <section className="interview-modes">
        <div className="section-heading">
          <h2>Choose Your Interview Mode</h2>
          <p>Select the type of interview you want to practice.</p>
        </div>

        <div className="mode-grid">
          {modes.map(item => {
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                className={`mode-card ${
                  mode === item.id ? 'active' : ''
                }`}
                onClick={() => changeMode(item.id)}
              >
                <div className="mode-icon">
                  <Icon size={24} />
                </div>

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

      {/* Main Content */}

      <main className="interview-workspace">

        {/* Question Panel */}

        <section className="interview-question-card">

          <div className="ai-interviewer-heading">
            <div className="bot-icon">
              <Bot size={27} />
            </div>

            <div>
              <h2>AI Interviewer</h2>
              <span>Practice Interview Session</span>
            </div>

            <span className="live-status">
              <span></span>
              Ready
            </span>
          </div>

          {completed ? (
            <div className="interview-completed">
              <div className="completed-icon">
                <CheckCircle size={42} />
              </div>

              <h2>Interview Completed!</h2>

              <p>
                Great job! You have completed all questions
                in this interview session.
              </p>

              <button
                className="primary-interview-btn"
                onClick={restartInterview}
              >
                <RotateCcw size={17} />
                Practice Again
              </button>
            </div>
          ) : (
            <>
              <div className="question-counter">
                QUESTION {questionIndex + 1} OF {currentQuestions.length}
              </div>

              <div className="ai-question">
                <MessageSquare size={21} />

                <p>{currentQuestion.question}</p>
              </div>

              <div className="answer-section">
                <div className="answer-heading">
                  <label htmlFor="interview-answer">
                    Your Answer
                  </label>

                  <span>{answer.trim().split(/\s+/).filter(Boolean).length} words</span>
                </div>

                <textarea
                  id="interview-answer"
                  value={answer}
                  onChange={e => setAnswer(e.target.value)}
                  placeholder="Type your answer here... Be clear and provide examples."
                  disabled={!!feedback}
                />

                <div className="answer-hint">
                  <Lightbulb size={17} />
                  <span>{currentQuestion.hint}</span>
                </div>

                {!feedback ? (
                  <button
                    className="primary-interview-btn submit-answer-btn"
                    onClick={evaluateAnswer}
                  >
                    <Send size={17} />
                    Get AI Feedback
                  </button>
                ) : (
                  <button
                    className="primary-interview-btn submit-answer-btn"
                    onClick={nextQuestion}
                  >
                    {questionIndex === currentQuestions.length - 1
                      ? 'Finish Interview'
                      : 'Next Question'
                    }
                    <ArrowRight size={17} />
                  </button>
                )}
              </div>
            </>
          )}
        </section>

        {/* Feedback Panel */}

        <aside className="interview-feedback-card">

          <div className="feedback-title">
            <Lightbulb size={21} />
            <h2>AI Feedback</h2>
          </div>

          {!feedback ? (
            <div className="feedback-empty">
              <div className="feedback-placeholder-icon">
                <Star size={35} />
              </div>

              <h3>Your Feedback Will Appear Here</h3>

              <p>
                Answer the interview question and submit it
                to receive your evaluation and improvement tips.
              </p>

              <div className="evaluation-criteria">
                <h4>Evaluation Criteria</h4>

                <span>✓ Answer Relevance</span>
                <span>✓ Clarity & Communication</span>
                <span>✓ Answer Structure</span>
                <span>✓ Practical Examples</span>
              </div>
            </div>
          ) : (
            <div className="feedback-results">

              <div className="overall-score">
                <div
                  className="score-circle"
                  style={{
                    background: `conic-gradient(#7958F5 ${
                      feedback.overall * 3.6
                    }deg, #EAE6FF 0deg)`
                  }}
                >
                  <div className="score-inner">
                    <strong>{feedback.overall}</strong>
                    <span>/ 100</span>
                  </div>
                </div>

                <h3>Overall Score</h3>
                <p>Keep improving your interview skills!</p>
              </div>

              <div className="score-breakdown">
                <h4>Score Breakdown</h4>

                {[
                  ['Relevance', feedback.relevance],
                  ['Clarity', feedback.clarity],
                  ['Structure', feedback.structure]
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

              <div className="improvement-tips">
                <h4>Areas to Improve</h4>

                {feedback.suggestions.map((tip, index) => (
                  <div className="tip-item" key={index}>
                    <Lightbulb size={16} />
                    <span>{tip}</span>
                  </div>
                ))}
              </div>

            </div>
          )}
        </aside>
      </main>

      {/* Footer */}

      <footer className="interview-footer">
        <div>
          <strong>Purpose:</strong> Prepare for real interviews
          with practice and structured feedback.
        </div>

        <div>
          <strong>Actions:</strong> Choose a mode, answer questions,
          and review your improvement tips.
        </div>

        {onNavigate && (
          <button
            className="back-dashboard-btn"
            onClick={() => onNavigate('dashboard')}
          >
            <ArrowLeft size={16} />
            Back to Dashboard
          </button>
        )}
      </footer>

    </div>
  );
}

export default InterviewSimulator;