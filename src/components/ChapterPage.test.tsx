import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ChapterPage } from './ChapterPage';
import { loadUserProgress, resetProgressCache } from '../data/progress';
import { QUIZZES } from '../data/quizzes';

const open = (topic: string, onAskTutor = vi.fn()) => { render(<ChapterPage route={{ page: 'topic', topic }} onAskTutor={onAskTutor} />); return onAskTutor; };

describe('ChapterPage', () => {
  beforeEach(() => {
    localStorage.clear();
    resetProgressCache();
    window.matchMedia = vi.fn().mockReturnValue({ matches: false }) as unknown as typeof window.matchMedia;
    window.history.pushState(null, '', '/topic/mcp');
  });

  it('shows every step as text and in the diagram', async () => {
    open('mcp');
    expect(await screen.findByRole('heading', { name: 'A small server' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Staying safe' }));
    expect(window.location.pathname).toBe('/topic/mcp/node/mcp_safety');
  });

  it('hides the details in the short version', async () => {
    open('mcp');
    expect(await screen.findByText('Three parts')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Short version' }));
    expect(screen.queryByText('Three parts')).toBeNull();
    expect(screen.getByText(/Like USB/)).toBeInTheDocument();
  });

  it('explains a term from the glossary', async () => {
    open('running-models');
    fireEvent.click(await screen.findByRole('button', { name: 'KV cache' }));
    expect(screen.getByRole('tooltip')).toHaveTextContent('Saved notes');
  });

  it('counts the chapter when the quiz is passed', async () => {
    open('mcp');
    for (const [i, q] of QUIZZES.mcp.entries()) {
      fireEvent.click(await screen.findByRole('button', { name: q.options[q.correctAnswerIndex] }));
      fireEvent.click(screen.getByRole('button', { name: i === QUIZZES.mcp.length - 1 ? 'Finish quiz' : 'Next question' }));
    }
    expect(screen.getByText('3 of 3 right')).toBeInTheDocument();
    expect(loadUserProgress().completedTopics).toEqual(['mcp']);
  });

  it('sends a question to the tutor', async () => {
    const ask = open('mcp');
    fireEvent.click((await screen.findAllByRole('button', { name: 'Ask the tutor about this' }))[0]);
    expect(ask).toHaveBeenCalledWith('What is One common plug?');
  });
});
