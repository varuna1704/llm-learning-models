import React, { useMemo, useState } from 'react';
import { recordLabStep } from '../../data/progress';
import { BOS, isEnd, pickNext, seededRandom } from '../../tiny/model';
import { useReading, useTiny } from '../../tiny/reading';
import { Waiting } from '../../tiny/view';
import { Note, TextField } from './kit';

const EXAMPLES = ['The capital of France is', 'The first man on the moon was', 'Water boils at', 'The shop closes at'];
const RECORDS = [
  { q: 'What did Asha order last Tuesday?', source: 'Order 118, Tuesday: one silver ring.', guess: 'Asha ordered a gold necklace last Tuesday.', answer: 'Asha ordered one silver ring (order 118).' },
  { q: 'Who won the 2031 chess championship?', source: null, guess: 'The 2031 championship was won by Alexander Petrov in Oslo.', answer: '' }
];

export const HallucinationLab: React.FC = () => {
  const { model, failed } = useTiny();
  const [text, setText] = useState(EXAMPLES[0]);
  const [seed, setSeed] = useState(3);
  const reading = useReading(model, text);
  const reply = useMemo(() => {
    if (!model || !reading) return '';
    const random = seededRandom(seed);
    const session = reading.session.fork(reading.ids.length + 1);
    let out = '';
    for (let i = 0; i < 40; i++) {
      const c = pickNext(model, session.steps[session.length - 1], 0.6, 0.85, random);
      if (isEnd(c.id) || c.id === BOS) break;
      out += c.text;
      session.read(c.id);
      if (/[.!?]$/.test(c.text)) break;
    }
    return out;
  }, [model, reading, seed]);

  const [index, setIndex] = useState(0);
  const [hasSource, setHasSource] = useState(false);
  const [mayRefuse, setMayRefuse] = useState(false);
  if (!model) return <Waiting failed={failed} />;
  const item = RECORDS[index];
  const outcome = hasSource && item.source !== null ? 'right' : mayRefuse ? 'refused' : 'invented';
  const step = (fn: () => void) => { fn(); recordLabStep('hallucination'); };

  return (
    <>
      <h2>Ask for something it never learned</h2>
      <TextField lab="hallucination" label="The model will finish this sentence" value={text} onChange={setText} />
      <div className="chip-row">{EXAMPLES.map(e => <button type="button" key={e} className="btn" aria-pressed={e === text} onClick={() => step(() => setText(e))}>{e}…</button>)}</div>
      <p className="tokens big">{text}<span className="written">{reply}</span></p>
      <button type="button" className="btn" onClick={() => step(() => setSeed(s => s + 1))}>Ask again</button>
      <Note>This model has read only children’s stories. It has never seen these facts, and it has no alarm for “I don’t know this”. It simply writes the likeliest next words. Larger models know far more, but where their knowledge ends the same thing can happen, in much better English.</Note>

      <h2 className="second">What helps with a large model</h2>
      <div className="chip-row">{RECORDS.map((x, i) => <button type="button" key={x.q} className="btn" aria-pressed={i === index} onClick={() => step(() => setIndex(i))}>{x.q}</button>)}</div>
      <div className="lab-cols">
        <div className="sliders">
          <label className="check"><input type="checkbox" checked={hasSource} onChange={e => step(() => setHasSource(e.target.checked))} /> Search our records and add what is found</label>
          {hasSource && <Note>{item.source ? `Found: ${item.source}` : 'Nothing found. It has not happened yet.'}</Note>}
          <label className="check"><input type="checkbox" checked={mayRefuse} onChange={e => step(() => setMayRefuse(e.target.checked))} /> Tell it: “If you don’t know, say so”</label>
        </div>
        <div>
          <p className="reply">{{ right: item.answer, refused: 'I don’t have that information.', invented: item.guess }[outcome]}</p>
          <p className={`outcome ${outcome === 'invented' ? 'bad' : 'good'}`}>{{ right: 'Correct, because the fact was in the prompt.', refused: 'Honest. No answer is better than a wrong one.', invented: 'Invented. Nothing in the sentence warns you.' }[outcome]}</p>
        </div>
      </div>
      <Note>The replies in this second part are written examples. In real use both steps lower the risk but don’t remove it.</Note>
    </>
  );
};
