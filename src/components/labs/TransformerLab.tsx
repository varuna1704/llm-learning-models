import React, { useMemo, useState } from 'react';
import { recordLabStep } from '../../data/progress';
import { guessesByLayer } from '../../tiny/model';
import { percent, showToken, useReading, useTiny } from '../../tiny/reading';
import { Waiting } from '../../tiny/view';
import { Choices, Note, TextField } from './kit';

const EXAMPLES = ['Once upon a', 'Tom went to the park with his', 'Lily was very sad. Her mom gave her a big'];
const PARTS = [
  { id: 'attention', name: 'Attention', text: 'Words exchange information. “It” can collect what it needs from “ball”. This is the only part where words see each other.', formula: 'x = x + attention(norm(x))' },
  { id: 'ffn', name: 'Feed-forward', text: 'Each word works on its own. Its numbers are widened, changed and narrowed again. Much of what a model knows is stored here.', formula: 'x = x + feed_forward(norm(x))' },
  { id: 'residual', name: 'The + sign', text: 'Each part adds to the numbers instead of replacing them. Nothing learned earlier is lost, which makes deep models possible to train. This is called a residual connection.', formula: 'x + …' },
  { id: 'norm', name: 'Norm', text: 'Brings the numbers back to a steady size before each part. The 2017 design did this after each part. Newer models do it before, because training is steadier.', formula: 'x / size(x)' }
];

export const TransformerLab: React.FC = () => {
  const { model, failed } = useTiny();
  const [text, setText] = useState(EXAMPLES[1]);
  const [part, setPart] = useState('attention');
  const reading = useReading(model, text);
  const rows = useMemo(() => (model && reading ? guessesByLayer(model, reading.session.steps[reading.ids.length], 4) : []), [model, reading]);
  if (!model || !reading) return <Waiting failed={failed} />;
  const act = (fn: () => void) => { fn(); recordLabStep('transformer'); };
  const final = rows[rows.length - 1]?.[0]?.id;
  const current = PARTS.find(p => p.id === part)!;

  return (
    <>
      <TextField lab="transformer" label="The text so far" value={text} onChange={setText} />
      <div className="chip-row">{EXAMPLES.map(e => <button type="button" key={e} className="btn" aria-pressed={text === e} onClick={() => act(() => setText(e))}>{e}…</button>)}</div>
      <h2>Its best guesses after each block</h2>
      <ol className="trace-layers large">
        {rows.map((guesses, l) => (
          <li key={l}><span>{l === 0 ? 'Before' : `Block ${l}`}</span>{guesses.map(g => <span key={g.id} className={g.id === final ? 'hit' : ''}>{showToken(g.text)} <small>{percent(g.chance)}</small></span>)}</li>
        ))}
      </ol>
      <Note>Blue marks the final answer, so you can see in which block it appears. Before the first block the model only knows the last token, so it guesses that token itself. This way of looking inside is called the logit lens.</Note>
      <h2>What is in one block</h2>
      <Choices label="Part of the block" value={part} onChange={v => act(() => setPart(v))} options={PARTS.map(p => ({ value: p.id, label: p.name }))} />
      <div className="part-detail"><p>{current.text}</p><pre><code>{current.formula}</code></pre></div>
    </>
  );
};
