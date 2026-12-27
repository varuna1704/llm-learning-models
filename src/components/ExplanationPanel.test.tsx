import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { ExplanationPanel } from './ExplanationPanel';
import type { DiagramNode, QuizQuestion } from '../data/curriculum';

const mockQuiz: QuizQuestion[] = [
  {
    question: "What is 2 + 2?",
    options: ["3", "4", "5", "6"],
    correctAnswerIndex: 1,
    explanation: "Basic math states that 2 + 2 = 4."
  },
  {
    question: "What is the capital of France?",
    options: ["London", "Berlin", "Paris", "Rome"],
    correctAnswerIndex: 2,
    explanation: "Paris is the capital of France."
  }
];

const common = {
  onClose: vi.fn(), onStartQuiz: vi.fn(), onHoverTerm: vi.fn(), onLeaveTerm: vi.fn(), onExploreSubDiagram: vi.fn(),
  onOpenFullScreen: vi.fn(), onAskTutor: vi.fn(), isSimple: false, onToggleDepth: vi.fn(), quiz: mockQuiz, topicTitle: 'Test Topic'
};

describe('ExplanationPanel', () => {
  it('runs a quiz and reports the score', () => {
    const onQuizFinished = vi.fn();
    render(<ExplanationPanel {...common} node={null} mode="quiz" onQuizFinished={onQuizFinished} />);

    expect(screen.getByText('Question 1 of 2')).toBeTruthy();
    fireEvent.click(screen.getByText('3'));
    expect(screen.getByText(/Basic math states/)).toBeTruthy();
    fireEvent.click(screen.getByText('Next question'));
    fireEvent.click(screen.getByText('Paris'));
    fireEvent.click(screen.getByText('Finish quiz'));

    expect(screen.getByText('Quiz complete')).toBeTruthy();
    expect(screen.getByText('50%')).toBeTruthy();
    expect(onQuizFinished).toHaveBeenCalledWith(1, 2);
  });

  it('shows lesson text as headings, tables and code, not as raw symbols', () => {
    const node: DiagramNode = {
      id: 'n', label: 'Node', x: 0, y: 0, width: 1, height: 1, type: 'llm', shortExplanation: 'Short', simpleExplanation: 'Simple',
      detailedExplanation: '### 1. Heading\nSome **bold** text about a token.\n\n| A | B |\n| --- | --- |\n| 1 | 2 |\n\n```python\nprint("hi")\n```\n- one\n- two'
    };
    const { container } = render(<ExplanationPanel {...common} node={node} mode="node" />);
    expect(screen.getByRole('heading', { name: 'Heading' })).toBeTruthy();
    expect(container.querySelector('table')).toBeTruthy();
    expect(container.querySelector('pre')?.textContent).toBe('print("hi")');
    expect(container.querySelectorAll('.md li')).toHaveLength(2);
    expect(container.textContent).not.toMatch(/###|\*\*|```/);
    expect(screen.getByRole('button', { name: 'token' })).toBeTruthy();
  });
});
