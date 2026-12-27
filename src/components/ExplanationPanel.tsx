import React, { useEffect, useRef, useState } from 'react';
import { GLOSSARY } from '../data/curriculum';
import type { DiagramNode, QuizQuestion } from '../data/curriculum';
import { QUIZ_PASS_MARK } from '../data/progress';
import { TextWithGlossary } from './GlossaryTooltip';
import { Markdown } from './Markdown';

interface ExplanationPanelProps {
  node: DiagramNode | null;
  mode: 'node' | 'quiz';
  onClose: () => void;
  onStartQuiz: () => void;
  onQuizFinished?: (score: number, total: number) => void;
  onHoverTerm: (termId: string, event: React.MouseEvent) => void;
  onLeaveTerm: () => void;
  onExploreSubDiagram: (subDiagramId: string) => void;
  onOpenFullScreen: () => void;
  onAskTutor: (question: string) => void;
  isSimple: boolean;
  onToggleDepth: (isSimple: boolean) => void;
  quiz: QuizQuestion[];
  topicTitle: string;
}

/**
 * Sits beside the diagram on wide screens and slides up from the bottom on small ones.
 * The parent gives it a new key for each node or quiz, so its state always starts fresh.
 */
export const ExplanationPanel: React.FC<ExplanationPanelProps> = ({
  node, mode, onClose, onStartQuiz, onQuizFinished, onHoverTerm, onLeaveTerm, onExploreSubDiagram,
  onOpenFullScreen, onAskTutor, isSimple, onToggleDepth, quiz, topicTitle
}) => {
  const [glossaryId, setGlossaryId] = useState<string | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedOptionIndex, setSelectedOptionIndex] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);

  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => { headingRef.current?.focus({ preventScroll: true }); }, [glossaryId]);

  const shell = (title: string, badge: React.ReactNode, body: React.ReactNode, footer?: React.ReactNode, tools?: React.ReactNode) => (
    <aside
      className="explanation-panel"
      aria-label={title}
      onKeyDown={e => { if (e.key === 'Escape') onClose(); }}
    >
      <div className="panel-header">
        <div className="panel-title-container">
          {badge}
          <h2 className="panel-title" tabIndex={-1} ref={headingRef}>{title}</h2>
        </div>
        <button type="button" className="icon-btn panel-close-btn" onClick={onClose} aria-label="Close panel">×</button>
      </div>
      {tools}
      <div className="panel-body">{body}</div>
      {footer && <div className="panel-footer">{footer}</div>}
    </aside>
  );

  if (mode === 'quiz') {
    const handleOptionSelect = (index: number, correctIdx: number) => {
      if (submitted) return;
      setSelectedOptionIndex(index);
      setSubmitted(true);
      if (index === correctIdx) setScore(prev => prev + 1);
    };
    const handleNextQuestion = () => {
      if (currentQuestionIndex + 1 === quiz.length) onQuizFinished?.(score, quiz.length);
      setSubmitted(false);
      setSelectedOptionIndex(null);
      setCurrentQuestionIndex(prev => prev + 1);
    };
    const resetQuiz = () => {
      setSubmitted(false);
      setSelectedOptionIndex(null);
      setCurrentQuestionIndex(0);
      setScore(0);
    };

    return shell(`Quiz: ${topicTitle}`, null, (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {currentQuestionIndex < quiz.length ? (
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                <span>Question {currentQuestionIndex + 1} of {quiz.length}</span>
                <span>Score: {score}/{currentQuestionIndex}</span>
              </div>
              
              {/* Progress bar */}
              <div style={{ height: '4px', width: '100%', backgroundColor: 'rgba(255, 255, 255, 0.1)', borderRadius: '2px', overflow: 'hidden' }}>
                <div style={{
                  height: '100%',
                  width: `${((currentQuestionIndex + 1) / quiz.length) * 100}%`,
                  backgroundColor: 'var(--color-accent)',
                  transition: 'width 0.3s ease'
                }}></div>
              </div>

              <h4 style={{ color: '#fff', fontSize: '0.95rem', fontWeight: 600, margin: '0.5rem 0 1rem 0', lineHeight: '1.4' }}>
                {quiz[currentQuestionIndex].question}
              </h4>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                {quiz[currentQuestionIndex].options.map((option: string, idx: number) => {
                  const correctIdx = quiz[currentQuestionIndex].correctAnswerIndex;
                  let btnBg = 'rgba(255, 255, 255, 0.03)';
                  let btnBorder = '1px solid var(--border-color)';
                  let textColor = 'var(--text-primary)';

                  if (submitted) {
                    if (idx === correctIdx) {
                      btnBg = 'rgba(34, 197, 94, 0.15)';
                      btnBorder = '1px solid rgba(34, 197, 94, 0.5)';
                      textColor = '#4ade80';
                    } else if (idx === selectedOptionIndex) {
                      btnBg = 'rgba(239, 68, 68, 0.15)';
                      btnBorder = '1px solid rgba(239, 68, 68, 0.5)';
                      textColor = '#f87171';
                    } else {
                      textColor = 'var(--text-muted)';
                    }
                  }

                  return (
                    <button
                      key={idx}
                      className="quiz-option-btn"
                      data-option-index={idx}
                      disabled={submitted}
                      onClick={() => handleOptionSelect(idx, correctIdx)}
                      style={{
                        width: '100%',
                        padding: '0.75rem 1rem',
                        borderRadius: '8px',
                        backgroundColor: btnBg,
                        border: btnBorder,
                        color: textColor,
                        fontSize: '0.9rem',
                        textAlign: 'left',
                        cursor: submitted ? 'default' : 'pointer',
                        transition: 'all 0.2s ease',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem'
                      }}
                    >
                      <span style={{
                        width: '16px',
                        height: '16px',
                        borderRadius: '50%',
                        border: '1px solid currentColor',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '0.9rem',
                        fontWeight: 700
                      }}>
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <span>{option}</span>
                    </button>
                  );
                })}
              </div>

              {submitted && (
                <div style={{
                  marginTop: '1rem',
                  padding: '1rem',
                  borderRadius: '8px',
                  backgroundColor: 'rgba(255, 255, 255, 0.02)',
                  borderLeft: '4px solid var(--color-accent)',
                  fontSize: '0.9rem',
                  lineHeight: '1.4',
                  color: 'var(--text-secondary)'
                }}>
                  <strong>Explanation:</strong> {quiz[currentQuestionIndex].explanation}
                </div>
              )}

              {submitted && (
                <button
                  className="btn btn-primary"
                  onClick={handleNextQuestion}
                  style={{
                    alignSelf: 'flex-end',
                    marginTop: '0.5rem',
                    padding: '0.5rem 1.2rem',
                    fontSize: '0.9rem',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  {currentQuestionIndex + 1 === quiz.length ? 'Finish quiz' : 'Next question'}
                </button>
              )}
            </>
          ) : (
            <div style={{ textAlign: 'center', padding: '2rem 1rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
                                <h4 style={{ color: '#fff', fontSize: '1.2rem', fontWeight: 700 }}>Quiz complete</h4>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                You scored <strong>{score}</strong> out of <strong>{quiz.length}</strong> questions correctly.
              </p>
              <div style={{
                width: '70px',
                height: '70px',
                borderRadius: '50%',
                border: '4px solid var(--color-accent)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.2rem',
                fontWeight: 700,
                color: 'var(--color-accent)',
                margin: '0.5rem 0'
              }}>
                {Math.round((score / quiz.length) * 100)}%
              </div>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                {score / quiz.length >= QUIZ_PASS_MARK
                  ? 'This chapter is now marked as done in your progress.'
                  : `Get ${Math.ceil(quiz.length * QUIZ_PASS_MARK)} right to mark this chapter as done.`}
              </p>
              <div style={{ display: 'flex', gap: '0.5rem', width: '100%', marginTop: '1rem' }}>
                <button className="btn" onClick={resetQuiz} style={{ flex: 1, padding: '0.5rem', cursor: 'pointer' }}>Retry</button>
                <button className="btn btn-primary" onClick={onClose} style={{ flex: 1, padding: '0.5rem', cursor: 'pointer' }}>Close</button>
              </div>
            </div>
          )}
      </div>
    ));
  }

  if (!node) return null;

  if (glossaryId && GLOSSARY[glossaryId]) {
    const term = GLOSSARY[glossaryId];
    return shell(term.term, <span className="panel-type-badge" style={{ backgroundColor: 'var(--color-accent)', color: '#14192a' }}>Glossary</span>, (
      <>
        <button type="button" className="btn" onClick={() => setGlossaryId(null)} style={{ alignSelf: 'flex-start' }}>
          Back to {node.label}
        </button>
        <p className="panel-short-desc">{term.definition}</p>
        <p className="panel-long-desc">{term.details}</p>
      </>
    ));
  }

  const withGlossary = (text: string) => (
    <TextWithGlossary text={text} onHoverTerm={onHoverTerm} onLeaveTerm={onLeaveTerm} onClickTerm={setGlossaryId} />
  );

  return shell(
    node.label,
    <span className="panel-type-badge" style={{ backgroundColor: `var(--color-node-${node.type})` }}>{node.type}</span>,
    isSimple ? (
      <p className="panel-short-desc">{withGlossary(node.simpleExplanation)}</p>
    ) : (
      <>
        <p className="panel-short-desc">{withGlossary(node.shortExplanation)}</p>
        <div className="panel-long-desc"><Markdown text={node.detailedExplanation} renderText={withGlossary} /></div>
      </>
    ),
    <>
      {node.childDiagramId && (
        <button type="button" className="btn btn-primary" onClick={() => onExploreSubDiagram(node.childDiagramId!)}>
          Look inside this step
        </button>
      )}
      <button type="button" className="btn" onClick={() => onAskTutor(`What is ${node.label}?`)}>Ask the tutor</button>
      {quiz.length > 0 && <button type="button" className="btn" onClick={onStartQuiz}>Take the quiz</button>}
    </>,
    <div className="panel-toggle-container">
      <div className="toggle-switch-wrapper" role="group" aria-label="How much detail to show">
        <button type="button" aria-pressed={isSimple} className={`toggle-switch-btn ${isSimple ? 'active' : ''}`} onClick={() => onToggleDepth(true)}>Simple</button>
        <button type="button" aria-pressed={!isSimple} className={`toggle-switch-btn ${!isSimple ? 'active' : ''}`} onClick={() => onToggleDepth(false)}>Detailed</button>
      </div>
      <button type="button" className="text-btn" onClick={onOpenFullScreen}>Full screen</button>
    </div>
  );
};
