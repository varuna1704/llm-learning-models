import React, { useMemo, useState } from 'react';
import { recordLabStep } from '../../data/progress';
import { BOS, isEnd, pickNext, seededRandom, type TinyModel } from '../../tiny/model';
import { useTiny } from '../../tiny/reading';
import { Waiting } from '../../tiny/view';
import { Choices, Note } from './kit';

const START = 'Once upon a time, there was a little girl';
const BITS = [8, 6, 5, 4, 3, 2];

function story(m: TinyModel, seed: number): string {
  const random = seededRandom(seed);
  const session = m.start();
  let step = session.read(BOS);
  m.encode(START).forEach(id => { step = session.read(id); });
  let out = '';
  for (let i = 0; i < 90; i++) {
    const c = pickNext(m, step, 0.7, 0.85, random);
    if (isEnd(c.id)) break;
    out += c.text;
    if (i > 50 && /[.!?]$/.test(c.text)) break;
    step = session.read(c.id);
  }
  return out;
}

export const ShrinkLab: React.FC = () => {
  const { model, failed } = useTiny();
  const [bits, setBits] = useState(8);
  const [seed, setSeed] = useState(7);
  const text = useMemo(() => (model ? story(bits === 8 ? model : model.rounded(bits), seed) : ''), [model, bits, seed]);
  const sample = useMemo(() => {
    if (!model) return [];
    const m = bits === 8 ? model : model.rounded(bits);
    return Array.from(m.embedding(300).slice(0, 48));
  }, [model, bits]);
  if (!model) return <Waiting failed={failed} />;
  const act = (fn: () => void) => { fn(); recordLabStep('shrink'); };
  const max = Math.max(...sample.map(Math.abs));

  return (
    <>
      <p className="field-label">Bits for each number</p>
      <Choices label="Bits" value={bits} onChange={b => act(() => setBits(b))} options={BITS.map(b => ({ value: b, label: String(b) }))} />
      <div className="shrink-facts">
        <p><strong>{Math.round((model.parameters * bits) / 8 / 1000)} KB</strong> for all {model.parameters.toLocaleString('en')} numbers</p>
        <p><strong>{2 ** bits - 1}</strong> possible values for each number</p>
        <svg viewBox="0 0 288 60" role="img" aria-label="48 of the model's numbers after rounding">{sample.map((v, i) => { const h = (Math.abs(v) / max) * 29; return <rect key={i} x={i * 6} width="4" y={v > 0 ? 30 - h : 30} height={Math.max(0.5, h)} />; })}</svg>
      </div>
      <p className="tokens big">{START}<span className="written">{text}</span></p>
      <div className="chip-row"><button type="button" className="btn" onClick={() => act(() => setSeed(s => s + 1))}>Another story</button></div>
      <Note>This is quantization, done to the real model while you watch. The file on this site uses 8 bits. At 6 and 5 the stories hold up. At 4 small slips appear, at 3 it invents words, and at 2 only noise is left. Large models survive 4 bits much better, because they have more numbers to share the damage, and good methods round in small groups.</Note>
    </>
  );
};
