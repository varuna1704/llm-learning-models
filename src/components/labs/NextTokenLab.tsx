import React, { useState } from 'react';
import { recordLabStep } from '../../data/progress';
import { BOS, type Session } from '../../tiny/model';
import { useReading, useTiny } from '../../tiny/reading';
import { Chances, TokenText, Waiting } from '../../tiny/view';
import { Note, TextField } from './kit';

export const NextTokenLab: React.FC = () => {
  const { model, failed } = useTiny();
  const [text, setText] = useState('Tom and Lily went to the park. They saw a');
  const [added, setAdded] = useState<{ ids: number[]; session: Session } | null>(null);
  const reading = useReading(model, text);
  if (!model || !reading) return <Waiting failed={failed} />;
  const ids = [...reading.ids, ...(added?.ids ?? [])];
  const session = added?.session ?? reading.session;

  const extend = (id: number) => {
    const next = session.fork(ids.length + 1);
    next.read(id);
    setAdded({ ids: [...(added?.ids ?? []), id], session: next });
    recordLabStep('nexttoken');
  };
  const undo = () => {
    if (!added) return;
    const shorter = added.ids.slice(0, -1);
    setAdded(shorter.length ? { ids: shorter, session: added.session.fork(reading.ids.length + shorter.length + 1) } : null);
  };

  return (
    <>
      <TextField lab="nexttoken" label="Begin with" value={text} onChange={v => { setText(v); setAdded(null); }} />
      <div className="lab-cols wide-left">
        <div>
          <TokenText model={model} ids={ids} label="The text" className="big"><i className="caret" /></TokenText>
          {added && <div className="chip-row"><button type="button" className="btn" onClick={undo}>Undo</button><button type="button" className="btn" onClick={() => setAdded(null)}>Start again</button></div>}
        </div>
        <div>
          <h2>What comes next?</h2>
          <Chances model={model} session={session} at={ids.length} count={8} onPick={c => { if (c.id > BOS && !session.isFull) extend(c.id); }} pickLabel="Add" />
        </div>
      </div>
      <Note>Click a bar to add it. The model gives each of its {model.vocabSize} tokens a score, and a formula called softmax turns the scores into chances that add up to 100%. When a token is only part of a word, the lighter letters show how the model would most likely finish it.</Note>
    </>
  );
};
