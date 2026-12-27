import React, { useState } from 'react';
import { recordLabStep } from '../../data/progress';
import { marksFrom, percent, showToken, useReading, useTiny } from '../../tiny/reading';
import { TokenText, Waiting } from '../../tiny/view';
import { Choices, Note, TextField } from './kit';

export const MultiHeadLab: React.FC = () => {
  const { model, failed } = useTiny();
  const [text, setText] = useState('Tom had a dog named Max. Lily loved to play with');
  const [layer, setLayer] = useState(2);
  const [chosen, setChosen] = useState<number | null>(null);
  const reading = useReading(model, text);
  if (!model || !reading) return <Waiting failed={failed} />;
  const at = Math.min(chosen ?? reading.ids.length - 1, reading.ids.length - 1);
  const act = (fn: () => void) => { fn(); recordLabStep('multihead'); };

  return (
    <>
      <TextField lab="multihead" label="Your sentence" value={text} onChange={v => { setText(v); setChosen(null); }} maxLength={90} />
      {reading.ids.length > 0 && (
        <>
          <p className="field-label">Choose a word</p>
          <TokenText model={model} ids={reading.ids} label="Your sentence. Choose a word." selected={at} onSelect={i => act(() => setChosen(i))} className="big" />
          <Choices label="Layer" value={layer} onChange={v => act(() => setLayer(v))} options={Array.from({ length: model.layers }, (_, l) => ({ value: l, label: `Layer ${l + 1}` }))} />
          <ul className="heads">
            {reading.session.steps[at + 1].attention[layer].map((shares, h) => {
              let best = 0;
              shares.forEach((v, i) => { if (v > shares[best]) best = i; });
              return (
                <li key={h}>
                  <p><strong>Head {h + 1}</strong> looks at <q>{best === 0 ? 'start marker' : showToken(model.text(reading.ids[best - 1]))}</q> <small>{percent(shares[best])}</small></p>
                  <TokenText model={model} ids={reading.ids} label={`Head ${h + 1}`} marks={marksFrom(shares).map((m, i) => m * Math.min(1, (shares[i + 1] / 0.4)))} />
                </li>
              );
            })}
          </ul>
        </>
      )}
      <Note>All 8 heads read the same text at the same time, and each looks for something else. Real heads rarely have a tidy job such as “grammar”. Some look at the word before, some at a name, and some rest on the start marker. The next layer combines what they found.</Note>
    </>
  );
};
