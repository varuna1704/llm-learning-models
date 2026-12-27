import React, { useState } from 'react';
import { recordLabStep } from '../../data/progress';

export const ContextWindowLab: React.FC = () => {
  const [maxContext, setMaxContext] = useState<number>(32); // Small window for visual demonstration
  const [prompt, setPrompt] = useState('Chapter 1: The journey began in a distant land. Chapter 2: The hero found a mysterious key inside the ancient cave. Chapter 3: Opening the door revealed a golden chest. Chapter 4: What was inside the chest?');

  const tokens = prompt.trim().split(/\s+/);
  const totalTokens = tokens.length;
  const isOverflowing = totalTokens > maxContext;
  const activeTokens = tokens.slice(Math.max(0, totalTokens - maxContext));
  const evictedTokens = isOverflowing ? tokens.slice(0, totalTokens - maxContext) : [];

  return (
    <div className="lab-card">
      <div style={{ marginBottom: '1rem' }}>
        <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
          A model can only read a limited number of tokens at once. Many chat apps drop the oldest text when the window is full, so the model no longer sees it. Here each word counts as one token.
        </p>
      </div>

      {/* Controls */}
      <div style={{ display: 'flex', gap: '1.5rem', marginBottom: '1.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
        <div style={{ flexGrow: 1 }}>
          <label style={{ fontSize: '0.9rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.3rem' }}>
            Window size
          </label>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            {[16, 32, 64, 128].map((size) => (
              <button
                key={size}
                className={`btn ${maxContext === size ? 'btn-primary' : ''}`}
                onClick={() => {
                  setMaxContext(size);
                  recordLabStep('context');
                }}
                style={{ fontSize: '0.9rem', fontWeight: 700 }}
              >
                {size} tokens
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', gap: '1rem', fontSize: '0.9rem' }}>
          <div>
            <span style={{ color: 'var(--text-muted)' }}>In the window: </span>
            <strong style={{ color: isOverflowing ? '#d64545' : '#12805c' }}>{activeTokens.length} / {maxContext}</strong>
          </div>
          <div>
            <span style={{ color: 'var(--text-muted)' }}>Dropped: </span>
            <strong style={{ color: '#d64545' }}>{evictedTokens.length} tokens</strong>
          </div>
        </div>
      </div>

      {/* Input Text Area */}
      <div style={{ marginBottom: '1.5rem' }}>
        <textarea
          aria-label="Your text"
          value={prompt}
          onChange={(e) => {
            setPrompt(e.target.value);
            recordLabStep('context');
          }}
          rows={3}
          style={{ width: '100%', padding: '0.8rem', borderRadius: '8px', backgroundColor: 'var(--bg-darker)', border: '1px solid var(--border-color)', color: '#fff', fontSize: '0.9rem', outline: 'none' }}
        />
      </div>

      {/* Visual Memory Track */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {/* Active Tokens Box */}
        <div style={{ padding: '1rem', borderRadius: '8px', backgroundColor: 'rgba(16, 185, 129, 0.08)', border: '1px solid rgba(16, 185, 129, 0.3)' }}>
          <strong style={{ color: '#34d399', fontSize: '0.9rem', display: 'block', marginBottom: '0.5rem' }}>
            The model can see this
          </strong>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
            {activeTokens.map((tok, i) => (
              <span key={i} style={{ padding: '0.2rem 0.5rem', borderRadius: '4px', backgroundColor: '#0f6b4c', color: '#fff', fontSize: '0.9rem', fontWeight: 600 }}>
                {tok}
              </span>
            ))}
          </div>
        </div>

        {/* Evicted Tokens Box */}
        {evictedTokens.length > 0 && (
          <div style={{ padding: '1rem', borderRadius: '8px', backgroundColor: 'rgba(239, 68, 68, 0.08)', border: '1px solid rgba(239, 68, 68, 0.3)' }}>
            <strong style={{ color: '#f87171', fontSize: '0.9rem', display: 'block', marginBottom: '0.5rem' }}>
              The model no longer sees this
            </strong>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', opacity: 0.7 }}>
              {evictedTokens.map((tok, i) => (
                <span key={i} style={{ padding: '0.2rem 0.5rem', borderRadius: '4px', backgroundColor: '#9b2c2c', color: '#fff', fontSize: '0.9rem', textDecoration: 'line-through' }}>
                  {tok}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
