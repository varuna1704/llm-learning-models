import React, { useState } from 'react';
import { recordLabStep } from '../../data/progress';

interface AttentionHead {
  id: number;
  name: string;
  focus: string;
  color: string;
  weights: number[]; // hand-made example, one value per word
}

const HEADS: AttentionHead[] = [
  { id: 1, name: '1. Grammar', focus: 'Links the subject to its verb: “cat” with “sat” and “was”', color: '#2f6de0', weights: [0.2, 0.6, 1, 0.95, 0.3, 0.2, 0.5, 0.1, 0.5, 0.7, 0.9] },
  { id: 2, name: '2. What “it” means', focus: 'Links “it” back to “cat”', color: '#0f7f8c', weights: [0.1, 0.4, 1, 0.1, 0.05, 0.05, 0.2, 0.1, 1, 0.1, 0.3] },
  { id: 3, name: '3. Nearby words', focus: 'Looks at the words next to “sat”', color: '#b7710a', weights: [0.3, 0.4, 0.6, 1, 0.6, 0.4, 0.3, 0.2, 0.15, 0.1, 0.1] },
  { id: 4, name: '4. Topic', focus: 'Groups the things in the scene: “cat”, “mat”, “tired”', color: '#12805c', weights: [0.05, 0.4, 1, 0.6, 0.1, 0.05, 0.9, 0.05, 0.3, 0.1, 0.7] }
];

export const MultiHeadAttentionLab: React.FC = () => {
  const [activeHeadId, setActiveHeadId] = useState(1);
  const activeHead = HEADS.find(h => h.id === activeHeadId) || HEADS[0];

  const sentence = 'The small cat sat on the mat because it was tired.';
  const tokens = sentence.split(' ');

  return (
    <div className="lab-card">
      <div style={{ marginBottom: '1rem' }}>
        <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
          A transformer runs many attention heads side by side, and each can learn to notice something different. Choose a head to see its words light up. This is a hand-made example: real heads are rarely this tidy.
        </p>
      </div>

      {/* Head Selector Tabs */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        {HEADS.map((head) => {
          const isActive = head.id === activeHeadId;
          return (
            <button
              key={head.id}
              aria-pressed={isActive}
              onClick={() => {
                setActiveHeadId(head.id);
                recordLabStep('multihead');
              }}
              style={{
                padding: '0.6rem 1rem',
                borderRadius: '8px',
                backgroundColor: isActive ? head.color : 'var(--bg-darker)',
                color: '#fff',
                border: `1px solid ${isActive ? '#fff' : 'var(--border-color)'}`,
                fontSize: '0.9rem',
                fontWeight: 700,
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
            >
              {head.name}
            </button>
          );
        })}
      </div>

      {/* Active Head Detail Card */}
      <div style={{
        padding: '1.25rem',
        borderRadius: '10px',
        backgroundColor: 'var(--bg-darker)',
        border: `1px solid ${activeHead.color}`,
        marginBottom: '1.5rem'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
          <strong style={{ color: activeHead.color, fontSize: '1rem' }}>
            Head {activeHead.name}
          </strong>
        </div>
        <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', margin: 0 }}>
          {activeHead.focus}
        </p>
      </div>

      {/* Token Attention Matrix Preview */}
      <div style={{
        padding: '1.2rem',
        borderRadius: '8px',
        backgroundColor: 'var(--bg-code)',
        border: '1px solid var(--border-color)'
      }}>
        <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.8rem' }}>
          Brighter means more attention
        </span>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
          {tokens.map((tok, idx) => (
            <div
              key={idx}
              style={{
                padding: '0.4rem 0.7rem',
                borderRadius: '6px',
                backgroundColor: activeHead.color,
                opacity: 0.18 + activeHead.weights[idx] * 0.82,
                color: '#fff',
                fontWeight: 600,
                fontSize: '0.9rem'
              }}
            >
              {tok}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
