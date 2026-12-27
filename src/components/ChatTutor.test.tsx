import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ChatTutor } from './ChatTutor';
import rawIndex from '../../public/search_index.json';

// The language model needs a real browser. Without it the tutor falls back to word search.
vi.mock('@huggingface/transformers', () => ({ env: {}, pipeline: () => Promise.reject(new Error('no model in tests')) }));

describe('ChatTutor', () => {
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.stubGlobal('fetch', vi.fn(() => Promise.resolve({ ok: true, json: () => Promise.resolve(rawIndex) })));
  });

  const ask = (text: string) => {
    fireEvent.change(screen.getByLabelText('Your question'), { target: { value: text } });
    fireEvent.click(screen.getByRole('button', { name: 'Ask' }));
  };

  it('answers from the lessons and links to the chapter', async () => {
    render(<ChatTutor isOpen onToggle={vi.fn()} />);
    ask('What is a token?');
    expect(await screen.findByRole('heading', { name: 'Token' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Chapter about token' })).toHaveAttribute('href', '/topic/token-embeddings-attention');
  });

  it('says so when the lessons do not cover the question', async () => {
    render(<ChatTutor isOpen onToggle={vi.fn()} />);
    ask('how to make pasta');
    expect(await screen.findByText(/not covered in these lessons/)).toBeInTheDocument();
  });

  it('sends a question that comes from another part of the page once', async () => {
    const { rerender } = render(<ChatTutor isOpen onToggle={vi.fn()} question={{ id: 1, text: 'What is Embedding?' }} />);
    rerender(<ChatTutor isOpen onToggle={vi.fn()} question={{ id: 1, text: 'What is Embedding?' }} />);
    expect(await screen.findByRole('heading', { name: 'Embedding' })).toBeInTheDocument();
    expect(screen.getAllByText('What is Embedding?')).toHaveLength(1);
  });
});
