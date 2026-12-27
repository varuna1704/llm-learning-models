import React, { useState } from 'react';
import { recordLabStep } from '../../data/progress';

export const TokenizerLab: React.FC = () => {
  const [text, setText] = useState('Learning LLMs with ModelMap is amazing and unbreakable!');
  const [algorithm, setAlgorithm] = useState<'bpe' | 'wordpiece' | 'sentencepiece'>('bpe');

  // Simple tokenization simulator for BPE, WordPiece, SentencePiece
  const tokenizeText = (input: string, mode: string) => {
    const rawWords = input.split(/(\s+)/);
    const tokens: { text: string; id: number; color: string }[] = [];
    let idCounter = 1000;

    const colors = ['#2f6de0', '#0f7f8c', '#b7710a', '#c13a7d', '#12805c', '#5a5fe0', '#d64545', '#2b74d8'];

    rawWords.forEach((word) => {
      if (!word.trim()) {
        tokens.push({ text: '␣', id: 220, color: 'rgba(255,255,255,0.1)' });
        return;
      }

      if (mode === 'bpe') {
        // BPE splits subwords
        if (word.length > 5) {
          const mid = Math.floor(word.length / 2);
          const part1 = word.slice(0, mid);
          const part2 = word.slice(mid);
          tokens.push({ text: part1, id: idCounter++, color: colors[idCounter % colors.length] });
          tokens.push({ text: '@@' + part2, id: idCounter++, color: colors[idCounter % colors.length] });
        } else {
          tokens.push({ text: word, id: idCounter++, color: colors[idCounter % colors.length] });
        }
      } else if (mode === 'wordpiece') {
        // WordPiece uses ## prefix for subwords
        if (word.length > 6) {
          const part1 = word.slice(0, 4);
          const part2 = word.slice(4);
          tokens.push({ text: part1, id: idCounter++, color: colors[idCounter % colors.length] });
          tokens.push({ text: '##' + part2, id: idCounter++, color: colors[idCounter % colors.length] });
        } else {
          tokens.push({ text: word, id: idCounter++, color: colors[idCounter % colors.length] });
        }
      } else {
        // SentencePiece uses   prefix for whitespace
        tokens.push({ text: ' ' + word, id: idCounter++, color: colors[idCounter % colors.length] });
      }
    });

    return tokens;
  };

  const tokens = tokenizeText(text, algorithm);

  const handleComplete = () => {
    recordLabStep('tokenizer');
  };

  return (
    <div className="lab-card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
        <div>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
            Type a sentence to see it split. The splits and numbers are simplified: a real tokenizer uses a vocabulary learned from huge amounts of text.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem' }}>
          {(['bpe', 'wordpiece', 'sentencepiece'] as const).map((mode) => (
            <button
              key={mode}
              className={`btn ${algorithm === mode ? 'btn-primary' : ''}`}
              aria-pressed={algorithm === mode}
              onClick={() => { setAlgorithm(mode); handleComplete(); }}
              style={{ fontSize: '0.9rem', fontWeight: 700 }}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>

      {/* Input box */}
      <div style={{ marginBottom: '1.5rem' }}>
        <label style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '0.4rem', fontWeight: 600 }}>
          Your sentence
        </label>
        <textarea
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            handleComplete();
          }}
          rows={3}
          style={{
            width: '100%',
            padding: '0.8rem',
            borderRadius: '8px',
            backgroundColor: 'var(--bg-darker)',
            border: '1px solid var(--border-color)',
            color: '#fff',
            fontFamily: 'var(--font-primary)',
            fontSize: '0.95rem',
            outline: 'none'
          }}
        />
      </div>

      {/* Generated Token Chips */}
      <div style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem' }}>
          <strong style={{ fontSize: '0.9rem', color: '#fff' }}>Tokens ({tokens.length})</strong>
          <span style={{ fontSize: '0.9rem', color: 'var(--color-accent)' }}>
            In English, one token is about ¾ of a word
          </span>
        </div>

        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '0.5rem',
          padding: '1rem',
          backgroundColor: 'var(--bg-darker)',
          borderRadius: '8px',
          border: '1px solid var(--border-color)',
          minHeight: '80px'
        }}>
          {tokens.map((tok, idx) => (
            <div
              key={idx}
              style={{
                padding: '0.4rem 0.6rem',
                borderRadius: '6px',
                backgroundColor: tok.color,
                color: '#fff',
                fontWeight: 600,
                fontSize: '0.9rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem',
                boxShadow: '0 2px 6px rgba(0,0,0,0.3)'
              }}
            >
              <span>{tok.text}</span>
              <span style={{ fontSize: '0.9rem', opacity: 0.8, backgroundColor: 'rgba(0,0,0,0.3)', padding: '0.1rem 0.3rem', borderRadius: '3px' }}>
                #{tok.id}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Token IDs Representation */}
      <div style={{
        padding: '1rem',
        borderRadius: '8px',
        backgroundColor: 'var(--bg-code)',
        border: '1px solid var(--border-color)',
        fontFamily: 'var(--font-mono)',
        fontSize: '0.9rem',
        color: '#34d399',
        overflowX: 'auto'
      }}>
        <span style={{ color: 'var(--text-muted)', display: 'block', marginBottom: '0.2rem', fontSize: '0.9rem' }}>What the model receives:</span>
        [{tokens.map(t => t.id).join(', ')}]
      </div>
    </div>
  );
};
