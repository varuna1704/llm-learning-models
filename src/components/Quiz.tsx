import React, { useState } from 'react';
import type { QuizQuestion } from '../data/curriculum';
import { QUIZ_PASS_MARK } from '../data/progress';

/** Questions one at a time, at the end of a chapter. The answer is explained right after each one. */
export const Quiz: React.FC<{ questions: QuizQuestion[]; onFinished: (score: number, total: number) => void }> = ({ questions, onFinished }) => {
  const [at, setAt] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const total = questions.length;
  const passed = score / total >= QUIZ_PASS_MARK;

  if (at >= total) {
    return (
      <div className="quiz" role="status">
        <p className="quiz-score">{score} of {total} right</p>
        <p>{passed ? 'This chapter is now marked as done.' : `Get ${Math.ceil(total * QUIZ_PASS_MARK)} right to mark this chapter as done.`}</p>
        <button type="button" className="btn" onClick={() => { setAt(0); setPicked(null); setScore(0); }}>Try again</button>
      </div>
    );
  }
  const q = questions[at];
  const answer = (i: number) => {
    if (picked !== null) return;
    setPicked(i);
    if (i === q.correctAnswerIndex) setScore(s => s + 1);
  };
  const next = () => {
    if (at + 1 === total) onFinished(score, total);
    setPicked(null);
    setAt(at + 1);
  };
  return (
    <div className="quiz">
      <p className="quiz-count">Question {at + 1} of {total}</p>
      <h3>{q.question}</h3>
      <ul>
        {q.options.map((option, i) => {
          const state = picked === null ? '' : i === q.correctAnswerIndex ? 'right' : i === picked ? 'wrong' : 'rest';
          return (
            <li key={i}>
              <button type="button" className={state} data-option-index={i} aria-disabled={picked !== null} onClick={() => answer(i)}>
                {option}{state === 'right' && <small>Correct</small>}{state === 'wrong' && <small>Your answer</small>}
              </button>
            </li>
          );
        })}
      </ul>
      {picked !== null && (
        <div className="quiz-why" role="status">
          <p>{q.explanation}</p>
          <button type="button" className="btn btn-primary" onClick={next}>{at + 1 === total ? 'Finish quiz' : 'Next question'}</button>
        </div>
      )}
    </div>
  );
};
