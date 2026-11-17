import React, { useEffect, useState } from 'react';
import {
  Code2,
  Database,
  Play,
  Send,
  Clock,
  CheckCircle2,
  AlertCircle,
  Lightbulb,
  ArrowRight,
  Trophy,
  RotateCcw
} from 'lucide-react';
import './SkillTesting.css';

const challenges = {
  coding: {
    title: 'Python Challenge',
    skill: 'Python',
    description:
      'Write a Python function that returns the largest number in a list.',
    starterCode:
      'def largest_number(numbers):\n    # Write your code here\n    ',
    expectedKeywords: ['max', 'return'],
    suggestions: [
      'Try to handle empty lists.',
      'Add a short comment explaining your logic.'
    ]
  },
  data: {
    title: 'Data Analysis Challenge',
    skill: 'SQL',
    description:
      'Analyze the following student scores and calculate the average score.',
    starterCode:
      'scores = [85, 90, 78, 92, 88]\n\n# Calculate the average score\n',
    expectedKeywords: ['sum', 'len'],
    suggestions: [
      'Make sure your calculation handles an empty dataset.',
      'Use clear variable names to improve readability.'
    ]
  }
};

function getUserData() {
  try {
    return JSON.parse(localStorage.getItem('pathfinder_user')) || {};
  } catch {
    return {};
  }
}

function SkillTesting({ onNavigate }) {
  const [challengeType, setChallengeType] = useState('coding');
  const [answer, setAnswer] = useState(challenges.coding.starterCode);
  const [timeLeft, setTimeLeft] = useState(600);
  const [runResult, setRunResult] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [submitted, setSubmitted] = useState(false);

  const challenge = challenges[challengeType];

  const user = getUserData();
  const userSkills = Array.isArray(user.skills) ? user.skills : [];

  useEffect(() => {
    if (timeLeft <= 0 || submitted) return;

    const timer = setInterval(() => {
      setTimeLeft(prev => Math.max(0, prev - 1));
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, submitted]);

  const formatTime = seconds => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    return `${String(minutes).padStart(2, '0')}:${String(
      remainingSeconds
    ).padStart(2, '0')}`;
  };

  const changeChallenge = type => {
    setChallengeType(type);
    setAnswer(challenges[type].starterCode);
    setTimeLeft(600);
    setRunResult('');
    setFeedback(null);
    setSubmitted(false);
  };

  const handleRunCode = () => {
    if (!answer.trim()) {
      setRunResult('Please write your solution before running it.');
      return;
    }

    if (challengeType === 'coding') {
      const looksValid =
        answer.includes('def ') &&
        (answer.includes('max(') || answer.includes('return'));

      setRunResult(
        looksValid
          ? 'Code structure looks good! Example output: 9'
          : 'Review your function. Make sure it returns the largest number.'
      );
    } else {
      const looksValid =
        answer.includes('sum') && answer.includes('len');

      setRunResult(
        looksValid
          ? 'Solution structure looks good! Example average: 86.6'
          : 'Try calculating the total score divided by the number of scores.'
      );
    }
  };

  const handleSubmit = () => {
    if (!answer.trim()) {
      setFeedback({
        success: false,
        score: 0,
        message: 'Please enter your solution before submitting.',
        suggestions: ['Write your answer and try again.']
      });
      return;
    }

    const hasLogic =
      challengeType === 'coding'
        ? answer.includes('return') &&
          (answer.includes('max(') || answer.includes('for '))
        : answer.includes('sum') && answer.includes('len');

    const score = hasLogic ? 85 : 45;

    const result = {
      success: hasLogic,
      score,
      message: hasLogic
        ? 'Good work! Your solution demonstrates a clear understanding of the task.'
        : 'Your solution needs some improvement. Review the task and try again.',
      suggestions: challenge.suggestions
    };

    setFeedback(result);
    setSubmitted(true);

    // Merge the assessment result without removing existing user fields.
    const latestUser = getUserData();
    const previousProgress = latestUser.assessmentProgress;

    const updatedProgress = {
      ...(previousProgress &&
      typeof previousProgress === 'object' &&
      !Array.isArray(previousProgress)
        ? previousProgress
        : {}),
      completed: true,
      latestScore: score,
      challengeType,
      skill: challenge.skill,
      submittedAt: new Date().toISOString()
    };

    localStorage.setItem(
      'pathfinder_user',
      JSON.stringify({
        ...latestUser,
        assessmentProgress: updatedProgress
      })
    );
  };

  const handleReset = () => {
    setAnswer(challenge.starterCode);
    setRunResult('');
    setFeedback(null);
    setSubmitted(false);
    setTimeLeft(600);
  };

  return (
    <div className="skill-testing-page">

      {/* Header */}
      <header className="st-header">
        <div>
          <span className="st-eyebrow">ASSESS YOUR ABILITIES</span>
          <h1>Skill Testing</h1>
          <p>Put your skills into practice and discover your potential.</p>
        </div>

        <div className="st-timer">
          <Clock size={20} />
          <div>
            <span>Time Remaining</span>
            <strong>{formatTime(timeLeft)}</strong>
          </div>
        </div>
      </header>

      {/* Challenge Selection */}
      <section className="st-selection">
        <div>
          <h2>Choose Your Challenge</h2>
          <p>Select a practical challenge to test your skills.</p>
        </div>

        <div className="st-tabs">
          <button
            className={challengeType === 'coding' ? 'active' : ''}
            onClick={() => changeChallenge('coding')}
            disabled={submitted}
          >
            <Code2 size={18} />
            Coding Challenge
          </button>

          <button
            className={challengeType === 'data' ? 'active' : ''}
            onClick={() => changeChallenge('data')}
            disabled={submitted}
          >
            <Database size={18} />
            Data Analysis
          </button>
        </div>
      </section>

      {/* User Skills */}
      <section className="st-skills">
        <span>Your tracked skills:</span>
        {userSkills.length > 0 ? (
          userSkills.map(skill => (
            <span className="st-skill-tag" key={skill.id || skill.name}>
              {skill.name}
            </span>
          ))
        ) : (
          <span className="st-skill-tag">Add skills in your profile</span>
        )}
      </section>

      {/* Main Workspace */}
      <main className="st-workspace">

        <section className="st-challenge-card">
          <div className="st-card-heading">
            <div className="st-challenge-icon">
              {challengeType === 'coding' ? (
                <Code2 size={24} />
              ) : (
                <Database size={24} />
              )}
            </div>

            <div>
              <h2>{challenge.title}</h2>
              <span>Skill: {challenge.skill}</span>
            </div>
          </div>

          <div className="st-task">
            <span className="st-label">YOUR TASK</span>
            <p>{challenge.description}</p>
          </div>

          {challengeType === 'data' && (
            <div className="st-dataset">
              <h3>Sample Dataset</h3>
              <table>
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Score</th>
                  </tr>
                </thead>
                <tbody>
                  {[85, 90, 78, 92, 88].map((score, index) => (
                    <tr key={index}>
                      <td>Student {index + 1}</td>
                      <td>{score}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="st-editor-heading">
            <span>YOUR SOLUTION</span>
            <span>Python</span>
          </div>

          <textarea
            className="st-code-editor"
            value={answer}
            onChange={e => setAnswer(e.target.value)}
            placeholder="Write your solution here..."
            spellCheck="false"
            disabled={submitted || timeLeft === 0}
          />

          <div className="st-actions">
            <button
              className="st-run-btn"
              onClick={handleRunCode}
              disabled={submitted || timeLeft === 0}
            >
              <Play size={17} />
              Run Code
            </button>

            <button
              className="st-submit-btn"
              onClick={handleSubmit}
              disabled={submitted}
            >
              <Send size={17} />
              Submit Solution
            </button>
          </div>

          {runResult && (
            <div className="st-run-result">
              <strong>Execution Preview</strong>
              <p>{runResult}</p>
            </div>
          )}

          {timeLeft === 0 && !submitted && (
            <div className="st-time-warning">
              Time is up! You can no longer edit this challenge.
            </div>
          )}
        </section>

        {/* Feedback Panel */}
        <aside className="st-feedback-card">
          <div className="st-feedback-heading">
            <Lightbulb size={22} />
            <h2>AI Feedback</h2>
          </div>

          {!feedback ? (
            <div className="st-empty-feedback">
              <div className="st-feedback-placeholder">
                <Trophy size={38} />
              </div>
              <h3>Your feedback will appear here!</h3>
              <p>
                Complete your challenge and submit your solution to receive
                your evaluation and improvement suggestions.
              </p>

              <div className="st-rubric">
                <h4>Evaluation Criteria</h4>
                <span>✓ Logic and correctness</span>
                <span>✓ Problem solving</span>
                <span>✓ Code readability</span>
              </div>
            </div>
          ) : (
            <div className="st-result-content">
              <div className="st-score-circle">
                <strong>{feedback.score}</strong>
                <span>/ 100</span>
              </div>

              <div className={feedback.success ? 'st-success' : 'st-failure'}>
                {feedback.success ? (
                  <CheckCircle2 size={20} />
                ) : (
                  <AlertCircle size={20} />
                )}
                <strong>{feedback.success ? 'Good Work!' : 'Needs Improvement'}</strong>
              </div>

              <p>{feedback.message}</p>

              <h4>Suggestions</h4>
              {feedback.suggestions.map((suggestion, index) => (
                <div className="st-suggestion" key={index}>
                  <Lightbulb size={16} />
                  <span>{suggestion}</span>
                </div>
              ))}

              <button className="st-reset-btn" onClick={handleReset}>
                <RotateCcw size={16} />
                Try Again
              </button>

              <button
                className="st-next-btn"
                onClick={() => onNavigate?.('interviews')}
              >
                Next: AI Interview
                <ArrowRight size={17} />
              </button>
            </div>
          )}
        </aside>
      </main>

      <footer className="st-footer">
        <p>
          <strong>Purpose:</strong> Evaluate real and practical skills through
          hands-on challenges.
        </p>
        <p>
          <strong>Actions:</strong> Solve the task, run your solution, submit,
          and review your feedback.
        </p>
      </footer>

    </div>
  );
}

export default SkillTesting;