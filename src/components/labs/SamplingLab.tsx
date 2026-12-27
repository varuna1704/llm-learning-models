import React, { useState } from 'react';
import { recordLabStep } from '../../data/progress';
import { sampleDistribution, type Candidate } from '../../lib/sampling';

// Made-up scores for the next word after "The cat sat on the".
const CANDIDATES: Candidate[] = [
  { token: 'mat', score: 5.2, used: 1 }, { token: 'floor', score: 4.6, used: 0 }, { token: 'sofa', score: 4.3, used: 0 },
  { token: 'roof', score: 3.6, used: 0 }, { token: 'chair', score: 3.4, used: 0 }, { token: 'keyboard', score: 2.5, used: 0 },
  { token: 'moon', score: 1.1, used: 0 }, { token: 'idea', score: 0.2, used: 0 }
];

const SLIDERS = [
  { key: 'temperature', label: 'Temperature', min: 0, max: 2, step: 0.1, help: 'Low: always the likeliest word. High: unlikely words get a real chance.' },
  { key: 'topK', label: 'Top-K', min: 1, max: 8, step: 1, help: 'Keep only this many of the likeliest words.' },
  { key: 'topP', label: 'Top-P', min: 0.1, max: 1, step: 0.05, help: 'Keep the likeliest words until their chances add up to this share.' },
  { key: 'penalty', label: 'Frequency penalty', min: 0, max: 2, step: 0.1, help: '“mat” was already used once in the text. This lowers its score.' }
] as const;

export const SamplingLab: React.FC = () => {
  const [settings, setSettings] = useState({ temperature: 0.7, topK: 8, topP: 0.9, penalty: 0 });
  const [picked, setPicked] = useState<string[]>([]);
  const result = sampleDistribution(CANDIDATES, settings);

  const pick = () => {
    let r = Math.random();
    const word = result.find(c => (r -= c.chance) <= 0) || result.reduce((a, b) => (a.chance > b.chance ? a : b));
    setPicked(prev => [word.token, ...prev].slice(0, 12));
    recordLabStep('sampling');
  };

  return (
    <div className="lab-card lab-cols">
      <div className="lab-controls">
        {SLIDERS.map(s => (
          <label key={s.key}>
            <span>{s.label} <strong>{s.key === 'topK' ? settings.topK : settings[s.key].toFixed(s.key === 'topP' ? 2 : 1)}</strong></span>
            <input type="range" min={s.min} max={s.max} step={s.step} value={settings[s.key]}
              onChange={e => setSettings(prev => ({ ...prev, [s.key]: Number(e.target.value) }))}
              onPointerUp={() => recordLabStep('sampling')} onKeyUp={() => recordLabStep('sampling')} />
            <small>{s.help}</small>
          </label>
        ))}
      </div>
      <div>
        <p className="lab-prompt">The cat sat on the <mark>{picked[0] || '…'}</mark></p>
        <ul className="bars" aria-label="Chance of each next word">
          {result.map(c => (
            <li key={c.token} className={c.chance === 0 ? 'cut' : ''}>
              <span>{c.token}</span>
              <span className="bar"><i style={{ width: `${c.chance * 100}%` }} /></span>
              <span>{c.chance === 0 ? 'cut' : `${(c.chance * 100).toFixed(c.chance < 0.1 ? 1 : 0)}%`}</span>
            </li>
          ))}
        </ul>
        <button type="button" className="btn btn-primary" onClick={pick}>Pick the next word</button>
        {picked.length > 0 && <p className="lab-note">Picked so far, newest first: {picked.join(', ')}</p>}
        <p className="lab-note">The starting scores are made up, but the sliders use the real formulas.</p>
      </div>
    </div>
  );
};
