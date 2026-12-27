import React, { useState } from 'react';
import { recordLabStep } from '../../data/progress';

const QUESTIONS = [
  { q: 'What did Asha order last Tuesday?', source: 'Order 118, Tuesday: one silver ring.', guess: 'Asha ordered a gold necklace last Tuesday.', answer: 'Asha ordered one silver ring (order 118).' },
  { q: 'Who won the 2031 chess championship?', source: null, guess: 'The 2031 championship was won by Alexander Petrov in Oslo.', answer: '' }
];

export const HallucinationLab: React.FC = () => {
  const [index, setIndex] = useState(0);
  const [hasSource, setHasSource] = useState(false);
  const [mayRefuse, setMayRefuse] = useState(false);
  const item = QUESTIONS[index];
  const grounded = hasSource && item.source !== null;
  const outcome = grounded ? 'right' : mayRefuse ? 'refused' : 'invented';
  const reply = { right: item.answer, refused: 'I don’t have that information.', invented: item.guess }[outcome];
  const step = (fn: () => void) => { fn(); recordLabStep('hallucination'); };

  return (
    <div className="lab-card">
      <p>A model predicts likely words. It has no built-in alarm for “I never learned this”, so a gap in its knowledge can come out as a confident sentence.</p>
      <div className="chip-row">
        {QUESTIONS.map((x, i) => <button type="button" key={x.q} className="btn" aria-pressed={i === index} onClick={() => step(() => setIndex(i))}>{x.q}</button>)}
      </div>
      <div className="lab-cols">
        <div className="lab-controls">
          <h2>Help the model</h2>
          <label className="check"><input type="checkbox" checked={hasSource} onChange={e => step(() => setHasSource(e.target.checked))} /> Search our records and add what is found</label>
          {hasSource && <p className="lab-note">{item.source ? `Found: ${item.source}` : 'Nothing found. It has not happened yet.'}</p>}
          <label className="check"><input type="checkbox" checked={mayRefuse} onChange={e => step(() => setMayRefuse(e.target.checked))} /> Tell it: “If you don’t know, say so”</label>
        </div>
        <div>
          <h2>Likely reply</h2>
          <p className="lab-prompt">{reply}</p>
          <p className={`outcome ${outcome === 'invented' ? 'bad' : 'good'}`}>
            {{ right: 'Correct, because the fact was in the prompt.', refused: 'Honest. No answer is better than a wrong one.', invented: 'Invented. Nothing in the sentence warns you.' }[outcome]}
          </p>
          <p className="lab-note">This is a simplified example. In real use both steps lower the risk but don’t remove it. A low temperature makes replies more repeatable, not more true.</p>
        </div>
      </div>
    </div>
  );
};
