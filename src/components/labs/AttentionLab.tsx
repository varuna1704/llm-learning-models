import React, { useMemo, useState } from 'react';
import { recordLabStep } from '../../data/progress';
import { averageAttention } from '../../tiny/model';
import { marksFrom, percent, showToken, useReading, useTiny } from '../../tiny/reading';
import { TokenText, Waiting } from '../../tiny/view';
import { Choices, Note, TextField } from './kit';

const EXAMPLES = ['Tom had a big red ball. He wanted to play with it.', 'Lily was sad because she lost her toy.', 'The cat saw a bird. The bird was scared.'];

export const AttentionLab: React.FC = () => {
  const { model, failed } = useTiny();
  const [text, setText] = useState(EXAMPLES[0]);
  const [chosen, setChosen] = useState<number | null>(null);
  const [layer, setLayer] = useState(-1);
  const reading = useReading(model, text);
  const at = reading ? Math.min(chosen ?? reading.ids.length - 2, reading.ids.length - 1) : 0;
  const shares = useMemo(() => (reading && reading.ids.length > 0 ? averageAttention(reading.session.steps[at + 1], layer < 0 ? undefined : [layer]) : null), [reading, at, layer]);

  if (!model || !reading) return <Waiting failed={failed} />;
  const act = (fn: () => void) => { fn(); recordLabStep('attention'); };
  const ranked = shares ? Array.from(shares).map((v, i) => ({ v, i })).sort((a, b) => b.v - a.v).slice(0, 6) : [];

  return (
    <>
      <TextField lab="attention" label="Your sentence" value={text} onChange={v => { setText(v); setChosen(null); }} />
      <div className="chip-row">{EXAMPLES.map((e, i) => <button type="button" key={e} className="btn" aria-pressed={text === e} onClick={() => act(() => { setText(e); setChosen(null); })}>Example {i + 1}</button>)}</div>
      {reading.ids.length > 0 && shares && (
        <>
          <Choices label="Layer" value={layer} onChange={v => act(() => setLayer(v))} options={[{ value: -1, label: 'All layers' }, ...Array.from({ length: model.layers }, (_, l) => ({ value: l, label: `Layer ${l + 1}` }))]} />
          <div className="lab-cols wide-left">
            <TokenText model={model} ids={reading.ids} label="Your sentence. Choose a word." marks={marksFrom(shares)} selected={at} onSelect={i => act(() => setChosen(i))} className="big" />
            <div>
              <h2><q>{showToken(model.text(reading.ids[at]))}</q> looks at</h2>
              <ol className="chances looks">
                {ranked.map(r => <li key={r.i}><div><span className="word"><b>{r.i === 0 ? 'start marker' : showToken(model.text(reading.ids[r.i - 1]))}</b>{r.i - 1 === at ? ' (itself)' : ''}</span><span className="bar"><i style={{ width: `${(r.v / ranked[0].v) * 100}%` }} /></span><span className="share">{percent(r.v)}</span></div></li>)}
              </ol>
            </div>
          </div>
        </>
      )}
      <Note>These shares come from the real model, averaged over its {model.heads} heads. A word can only look back, never ahead, because the words after it don’t exist yet while the model writes. Some attention goes to the start marker or a full stop. A head that finds nothing useful parks its attention there.</Note>
    </>
  );
};
