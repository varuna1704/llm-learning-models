import React, { useMemo, useState } from 'react';
import { recordLabStep } from '../../data/progress';
import { sampleDistribution, type Candidate } from '../../lib/sampling';
import { BOS, finishWord, topCandidates } from '../../tiny/model';
import { percent, showToken, useReading, useTiny } from '../../tiny/reading';
import { TokenText, Waiting } from '../../tiny/view';
import { Note, TextField } from './kit';

const SLIDERS = [
  { key: 'temperature', label: 'Temperature', min: 0, max: 2, step: 0.1, digits: 1, help: 'Low: nearly always the likeliest word. High: unlikely words get a real chance.' },
  { key: 'topK', label: 'Top-K', min: 1, max: 40, step: 1, digits: 0, help: 'Keep only this many of the likeliest words.' },
  { key: 'topP', label: 'Top-P', min: 0.1, max: 1, step: 0.05, digits: 2, help: 'Keep the likeliest words until their chances add up to this share.' },
  { key: 'penalty', label: 'Repeat penalty', min: 0, max: 2, step: 0.1, digits: 1, help: 'Lowers the score of words that are already in the text.' }
] as const;

const SHOWN = 10;

export const SamplingLab: React.FC = () => {
  const { model, failed } = useTiny();
  const [text, setText] = useState('Lily went outside. She was very');
  const [settings, setSettings] = useState({ temperature: 0.8, topK: 40, topP: 0.9, penalty: 0 });
  const [results, setResults] = useState<string[]>([]);
  const reading = useReading(model, text);
  const candidates = useMemo<(Candidate & { id: number; rest: string })[]>(() => {
    if (!model || !reading) return [];
    const step = reading.session.steps[reading.ids.length];
    return topCandidates(model, step, 60).filter(c => c.id > BOS)
      .map((c, i) => ({ id: c.id, token: c.text, rest: i < SHOWN ? finishWord(model, reading.session, reading.ids.length + 1, c.id) : '', score: step.logits[c.id], used: reading.ids.filter(x => x === c.id).length }));
  }, [model, reading]);
  if (!model || !reading) return <Waiting failed={failed} />;

  const chances = sampleDistribution(candidates, settings);
  const alive = chances.filter(c => c.chance > 0).length;
  const max = Math.max(...chances.map(c => c.chance));

  /** Writes a few more tokens with these settings, always from the same start. */
  const run = () => {
    const session = reading.session.fork(reading.ids.length + 1);
    const used = [...reading.ids];
    let out = '';
    for (let i = 0; i < 26; i++) {
      const step = session.steps[used.length];
      const options = topCandidates(model, step, 60).filter(c => c.id > BOS).map(c => ({ id: c.id, token: c.text, score: step.logits[c.id], used: used.filter(u => u === c.id).length }));
      const dist = sampleDistribution(options, settings);
      let r = Math.random();
      const at = Math.max(0, dist.findIndex(d => (r -= d.chance) <= 0));
      out += options[at].token;
      used.push(options[at].id);
      session.read(options[at].id);
      if (/[.!?]$/.test(options[at].token)) break;
    }
    setResults(prev => [out.trim(), ...prev].slice(0, 6));
    recordLabStep('sampling');
  };

  return (
    <>
      <TextField lab="sampling" label="The text so far" value={text} onChange={v => { setText(v); setResults([]); }} />
      <div className="lab-cols">
        <div className="sliders">
          {SLIDERS.map(s => (
            <label key={s.key} className="slider">
              <span>{s.label} <strong>{settings[s.key].toFixed(s.digits)}</strong></span>
              <input type="range" min={s.min} max={s.max} step={s.step} value={settings[s.key]} onChange={e => setSettings(prev => ({ ...prev, [s.key]: Number(e.target.value) }))}
                onPointerUp={() => recordLabStep('sampling')} onKeyUp={() => recordLabStep('sampling')} />
              <small>{s.help}</small>
            </label>
          ))}
        </div>
        <div>
          <h2>{alive === 1 ? 'Only 1 token can win' : `${alive === candidates.length ? 'More than ' : ''}${alive} tokens can win`}</h2>
          <ol className="chances">
            {chances.slice(0, SHOWN).map((c, i) => <li key={i} className={c.chance === 0 ? 'cut' : ''}><div><span className="word"><b>{showToken(c.token)}</b>{candidates[i].rest}</span><span className="bar"><i style={{ width: `${(c.chance / max) * 100}%` }} /></span><span className="share">{c.chance === 0 ? 'cut' : percent(c.chance)}</span></div></li>)}
          </ol>
        </div>
      </div>
      <div className="results">
        <button type="button" className="btn btn-primary" onClick={run}>Finish the sentence</button>
        <ul>{results.map((r, i) => <li key={results.length - i}><TokenText model={model} ids={reading.ids} label="Start" /> <q>{r}</q></li>)}</ul>
      </div>
      <Note>Press the button a few times at temperature 0, then at 2. Every chance comes from the real model.</Note>
    </>
  );
};
