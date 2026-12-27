import React, { useState } from 'react';
import { recordLabStep } from '../../data/progress';
import { softmax } from '../../lib/sampling';

interface TokenPrediction {
  token: string;
  logit: number;
}

const PREDICTIONS_MAP: { [prompt: string]: TokenPrediction[] } = {
  'The capital of France is': [
    { token: ' Paris', logit: 14.2 },
    { token: ' London', logit: 10.4 },
    { token: ' Berlin', logit: 9.8 },
    { token: ' a', logit: 9.4 },
    { token: ' located', logit: 9.0 }
  ],
  'Water consists of hydrogen and': [
    { token: ' oxygen', logit: 15.1 },
    { token: ' carbon', logit: 10.9 },
    { token: ' nitrogen', logit: 10.2 },
    { token: ' helium', logit: 9.3 }
  ],
  'To be or not to': [
    { token: ' be', logit: 16.5 },
    { token: ' live', logit: 11.4 },
    { token: ' exist', logit: 10.3 }
  ]
};

export const NextTokenPredictionLab: React.FC = () => {
  const [prompt, setPrompt] = useState('The capital of France is');
  const options = PREDICTIONS_MAP[prompt];
  const chances = softmax(options.map(o => o.logit));
  const candidates = options.map((o, i) => ({ ...o, prob: Number((chances[i] * 100).toFixed(1)) }));

  return (
    <div className="lab-card">
      <div style={{ marginBottom: '1rem' }}>
        <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
          A model gives every token in its vocabulary a score. Softmax turns the scores into chances that add up to 100%. The scores here are examples and only a few candidates are shown.
        </p>
      </div>

      {/* Preset Prompt Selectors */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        {Object.keys(PREDICTIONS_MAP).map((p) => (
          <button
            key={p}
            className={`btn ${prompt === p ? 'btn-primary' : ''}`}
            onClick={() => {
              setPrompt(p);
              recordLabStep('nexttoken');
            }}
            aria-pressed={prompt === p}
            style={{ fontSize: '0.9rem' }}
          >
            {p}…
          </button>
        ))}
      </div>

      {/* Prompt Preview */}
      <div style={{
        padding: '1rem',
        borderRadius: '8px',
        backgroundColor: 'var(--bg-darker)',
        border: '1px solid var(--border-color)',
        marginBottom: '1.5rem',
        fontSize: '1rem',
        color: '#fff'
      }}>
        <span>{prompt}</span>
        <span style={{
          display: 'inline-block',
          marginLeft: '4px',
          padding: '0.2rem 0.5rem',
          borderRadius: '4px',
          backgroundColor: 'var(--color-primary)',
          fontWeight: 700
        }}>
          {candidates[0].token}
        </span>
      </div>

      {/* Candidate Probabilities Breakdown */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        <strong style={{ fontSize: '0.9rem', color: '#fff' }}>Scores and chances</strong>

        {candidates.map((cand, idx) => (
          <div
            key={idx}
            style={{
              padding: '0.8rem 1rem',
              borderRadius: '8px',
              backgroundColor: 'var(--bg-darker)',
              border: '1px solid var(--border-color)',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.3rem'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <strong style={{ color: '#fff', fontSize: '0.9rem' }}>"{cand.token}"</strong>
                <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>score {cand.logit}</span>
              </div>
              <strong style={{ color: 'var(--color-accent)', fontSize: '0.9rem' }}>{cand.prob}%</strong>
            </div>

            <div style={{ height: '6px', width: '100%', backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: '3px', overflow: 'hidden' }}>
              <div
                style={{
                  height: '100%',
                  width: `${cand.prob}%`,
                  backgroundColor: idx === 0 ? 'var(--color-accent)' : 'var(--color-primary)',
                  transition: 'width 0.3s ease'
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
