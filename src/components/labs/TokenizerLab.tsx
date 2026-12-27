import React, { useMemo, useState } from 'react';
import { recordLabStep } from '../../data/progress';
import { showToken, useTiny } from '../../tiny/reading';
import { Waiting } from '../../tiny/view';
import { Note, TextField } from './kit';

export const TokenizerLab: React.FC = () => {
  const { model, failed } = useTiny();
  const [text, setText] = useState('The unbelievable kitten jumped over the garden wall');
  const [step, setStep] = useState<number | null>(null);
  const stages = useMemo(() => {
    const all: number[][] = [];
    model?.encode(text, ids => all.push(ids));
    return all;
  }, [model, text]);

  if (!model) return <Waiting failed={failed} />;
  const last = Math.max(0, stages.length - 1);
  const at = Math.min(step ?? last, last);
  const ids = stages[at] ?? [];
  const before = stages[at - 1];
  const joined = before && at < last ? ids.findIndex((id, i) => id !== before[i]) : -1;

  return (
    <>
      <TextField lab="tokenizer" label="Your sentence" value={text} onChange={v => { setText(v); setStep(null); }} />
      <label className="slider">
        <span>{at === 0 ? 'Start: single characters' : at === last ? `Finished after ${last} joins` : `Join ${at} of ${last}: “${model.pieces[ids[joined]] ?? ''}”`}</span>
        <input type="range" min={0} max={last} value={at} onChange={e => setStep(Number(e.target.value))} onPointerUp={() => recordLabStep('tokenizer')} onKeyUp={() => recordLabStep('tokenizer')} />
      </label>
      <ul className="token-row" aria-label="Tokens">
        {ids.map((id, i) => <li key={i} className={i === joined ? 'fresh' : ''}><b>{showToken(model.text(id)) === 'space' ? '␣' : model.text(id).replace(/^ /, '␣')}</b><small>{id}</small></li>)}
      </ul>
      <p className="big-fact"><strong>{text.length} characters</strong> became <strong>{ids.length} tokens</strong></p>
      <Note>The rule is simple: look at all neighbours, join the pair that ranks highest in the vocabulary, and repeat. ␣ is a space, which belongs to the word after it. This model knows only 512 pieces, so rare words stay in bits. Large models know 100,000 or more, and most common words are a single token.</Note>
    </>
  );
};
