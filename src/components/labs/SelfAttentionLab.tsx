import React, { useState } from 'react';
import { recordLabStep } from '../../data/progress';

export const SelfAttentionLab: React.FC = () => {
  const [sentence, setSentence] = useState('The animal didn\'t cross the street because it was too tired');
  const [selectedWordIdx, setSelectedWordIdx] = useState<number>(7); // "it"

  const words = sentence.trim().split(/\s+/);

  // Simulated Query-Key Attention Weights for selected word
  const getAttentionWeights = (targetIdx: number, total: number) => {
    const weights: number[] = new Array(total).fill(0.05);
    const target = words[targetIdx]?.toLowerCase() || '';

    words.forEach((w, idx) => {
      const cleanW = w.toLowerCase().replace(/[^a-z]/g, '');
      if (idx === targetIdx) {
        weights[idx] = 0.45; // Self-attention
      } else if (target === 'it' && (cleanW === 'animal' || cleanW === 'street')) {
        weights[idx] = cleanW === 'animal' ? 0.35 : 0.10;
      } else if (target === 'tired' && (cleanW === 'animal' || cleanW === 'it')) {
        weights[idx] = 0.40;
      } else {
        weights[idx] = 0.12 / (1 + Math.abs(idx - targetIdx)); // nearby words get a little more
      }
    });

    // Normalize sum to 1.0
    const sum = weights.reduce((a, b) => a + b, 0);
    return weights.map(w => w / sum);
  };

  const weights = getAttentionWeights(selectedWordIdx, words.length);

  return (
    <div className="lab-card">
      <div style={{ marginBottom: '1rem' }}>
        <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
          Click a word to see which other words it pays attention to. The numbers are a hand-made example, not output from a real model. Try “it” and “tired”.
        </p>
      </div>

      {/* Sentence Input */}
      <div style={{ marginBottom: '1.5rem' }}>
        <input
          type="text"
          aria-label="Your sentence"
          value={sentence}
          onChange={(e) => {
            setSentence(e.target.value);
            setSelectedWordIdx(0);
            recordLabStep('attention');
          }}
          style={{ width: '100%', padding: '0.6rem 0.8rem', borderRadius: '6px', backgroundColor: 'var(--bg-darker)', border: '1px solid var(--border-color)', color: '#fff', fontSize: '0.9rem' }}
        />
      </div>

      {/* Interactive Word Tokens Canvas with Attention Arc Lines */}
      <div style={{
        padding: '2rem 1.5rem',
        backgroundColor: 'var(--bg-darker)',
        borderRadius: '10px',
        border: '1px solid var(--border-color)',
        marginBottom: '1.5rem',
        position: 'relative'
      }}>
        <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)', display: 'block', marginBottom: '1.2rem' }}>
          Selected word: <strong style={{ color: 'var(--line-2)' }}>"{words[selectedWordIdx]}"</strong>
        </span>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.8rem', alignItems: 'center' }}>
          {words.map((w, idx) => {
            const isSelected = idx === selectedWordIdx;
            const weight = weights[idx] || 0;
            const alpha = Math.min(1, Math.max(0.15, weight * 2.5));

            return (
              <button
                type="button"
                aria-pressed={isSelected}
                key={idx}
                onClick={() => {
                  setSelectedWordIdx(idx);
                  recordLabStep('attention');
                }}
                style={{
                  padding: '0.5rem 0.8rem',
                  borderRadius: '6px',
                  backgroundColor: isSelected ? 'var(--color-primary)' : `rgba(79, 140, 255, ${alpha})`,
                  color: '#fff',
                  fontWeight: isSelected ? 800 : 500,
                  fontSize: '0.9rem',
                  cursor: 'pointer',
                  border: isSelected ? '2px solid #fff' : '1px solid transparent',
                  boxShadow: isSelected ? '0 0 15px rgba(79, 140, 255, 0.6)' : 'none',
                  transition: 'all 0.2s ease',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center'
                }}
              >
                <span>{w}</span>
                <span style={{ fontSize: '0.9rem', opacity: 0.85, marginTop: '0.2rem' }}>
                  {(weight * 100).toFixed(0)}%
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Explanation Banner */}
      <div style={{
        padding: '1rem',
        borderRadius: '8px',
        backgroundColor: 'rgba(245, 196, 81, 0.08)',
        borderLeft: '4px solid var(--color-accent)',
        fontSize: '0.9rem',
        color: 'var(--text-secondary)'
      }}>
        <strong style={{ color: 'var(--color-accent)', display: 'block', marginBottom: '0.2rem' }}>
          "{words[selectedWordIdx]}" looks at
        </strong>
        {words[selectedWordIdx]?.toLowerCase() === 'it' && words.some(w => w.toLowerCase() === 'animal')
          ? 'Most of its attention outside itself goes to “animal”. That is how the model works out what “it” stands for.'
          : 'The model compares the query of this word with the key of every word. A higher match means more attention, and all shares add up to 100%.'}
      </div>
    </div>
  );
};
