import React, { useState } from 'react';
import { recordLabStep } from '../../data/progress';
import { Note, TextField } from './kit';

const HANDS = [0, 1, 2, 3].map(i => 1 / Math.pow(10000, (i * 2) / 8));

const Dial: React.FC<{ angle: number }> = ({ angle }) => (
  <svg viewBox="0 0 40 40" className="dial" aria-hidden="true">
    <circle cx="20" cy="20" r="17" />
    <line x1="20" y1="20" x2={20 + 14 * Math.sin(angle)} y2={20 - 14 * Math.cos(angle)} />
  </svg>
);

export const PositionalEncodingLab: React.FC = () => {
  const [sentence, setSentence] = useState('dog bites man');
  const [shift, setShift] = useState(0);
  const words = sentence.trim().split(/\s+/).filter(Boolean).slice(0, 8);

  return (
    <>
      <TextField lab="positional" label="Your sentence (up to 8 words)" value={sentence} onChange={setSentence} maxLength={80} />
      <div className="chip-row">
        <button type="button" className="btn" onClick={() => { setSentence(words.slice().reverse().join(' ')); recordLabStep('positional'); }}>Reverse the words</button>
      </div>
      <label className="slider">
        <span>Text in front of the sentence: {shift} words</span>
        <input type="range" min={0} max={40} value={shift} onChange={e => setShift(Number(e.target.value))} onPointerUp={() => recordLabStep('positional')} onKeyUp={() => recordLabStep('positional')} />
      </label>
      <ul className="dials">
        {words.map((w, i) => (
          <li key={i}>
            <strong>{w}</strong><small>place {shift + i + 1}</small>
            <div>{HANDS.map((speed, h) => <Dial key={h} angle={(shift + i) * speed} />)}</div>
          </li>
        ))}
      </ul>
      <Note>Attention alone would treat “dog bites man” and “man bites dog” the same. So each word’s numbers are turned by an angle that depends on its place. The first hand turns fast, the last one hardly moves. Move the slider: all hands turn, but the angle <em>between</em> two neighbours stays the same. That is how the model knows “one word later” anywhere in a text.</Note>
      <Note>This method is called rotary position embedding (RoPE). The small model on this site uses exactly these four speeds, and so do most current open models with longer lists. The first transformer, in 2017, added waves to the numbers instead.</Note>
    </>
  );
};
