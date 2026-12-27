import React, { useMemo, useState } from 'react';
import { recordLabStep } from '../../data/progress';
import { BOS } from '../../tiny/model';
import { useReading, useTiny } from '../../tiny/reading';
import { Chances, TokenText, Waiting } from '../../tiny/view';
import { Note, TextField } from './kit';

export const ContextWindowLab: React.FC = () => {
  const { model, failed } = useTiny();
  const [text, setText] = useState('Tim had a big red truck. He went to the park with his mom. Tim was sad because he lost his');
  const [size, setSize] = useState(200);
  const reading = useReading(model, text);
  const kept = reading ? reading.ids.slice(-Math.min(size, reading.ids.length)) : [];
  const start = kept.length;
  const session = useMemo(() => {
    if (!model || !reading) return null;
    const s = model.start();
    s.read(BOS);
    reading.ids.slice(-start || reading.ids.length).forEach(id => s.read(id));
    return s;
  }, [model, reading, start]);
  if (!model || !reading || !session) return <Waiting failed={failed} />;
  const total = reading.ids.length;
  const dropped = reading.ids.slice(0, total - start);

  return (
    <>
      <TextField lab="context" label="The text so far" value={text} onChange={setText} />
      <label className="slider">
        <span>Window: the last <strong>{start}</strong> of {total} tokens</span>
        <input type="range" min={1} max={Math.max(1, total)} value={start} onChange={e => setSize(Number(e.target.value))} onPointerUp={() => recordLabStep('context')} onKeyUp={() => recordLabStep('context')} />
      </label>
      <div className="window-text">
        {dropped.length > 0 && <TokenText model={model} ids={dropped} label="Forgotten" className="big gone" />}
        <TokenText model={model} ids={kept} label="In the window" className="big" />
      </div>
      <div className="lab-cols">
        <div><h2>With the full text</h2><Chances model={model} session={reading.session} at={total} /></div>
        <div><h2>With only the window</h2><Chances model={model} session={session} at={start} /></div>
      </div>
      <Note>Make the window smaller and compare the two lists. What is outside the window does not exist for the model. This one can hold {model.maxLength} tokens. Large models hold hundreds of thousands, but a very long chat reaches the limit too.</Note>
    </>
  );
};
