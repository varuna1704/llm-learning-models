import React, { useState } from 'react';
import { recordLabStep } from '../../data/progress';
import { Choices, Note } from './kit';

const VERSIONS = [
  { id: 'vague', label: 'Vague', adds: 'Nothing. The model has to guess the reader, the length and the tone.', prompt: 'Write a product description for a ring.',
    reply: 'Introducing our stunning ring! Crafted with love and attention to detail, this exquisite piece is the perfect addition to any jewellery collection. Whether you are dressing up or keeping it casual…' },
  { id: 'facts', label: 'With facts', adds: 'The facts. Now nothing has to be invented.', prompt: 'Write a product description for a ring.\n\nFacts: 925 silver, adjustable, small leaf design, 2.1 grams.',
    reply: 'This beautiful 925 silver ring features a charming leaf design. Weighing just 2.1 grams, it is light and comfortable, and the adjustable band makes sure it fits perfectly…' },
  { id: 'goal', label: 'With a goal', adds: 'The reader, the length and what to leave out.', prompt: 'Write a product description for a ring.\n\nFacts: 925 silver, adjustable, small leaf design, 2.1 grams.\n\nIt is for a phone screen. The reader is buying a gift and worries about the size.\nTwo sentences, under 30 words. No words like "stunning" or "exquisite".',
    reply: 'Not sure of the size? This light 925 silver ring adjusts to fit, so you can choose it as a gift without asking first.' },
  { id: 'example', label: 'With an example', adds: 'One example of the style. It often teaches more than a paragraph of rules.', prompt: 'Write a product description for a ring.\n\nFacts: 925 silver, adjustable, small leaf design, 2.1 grams.\n\nIt is for a phone screen. The reader is buying a gift and worries about the size.\nTwo sentences, under 30 words. No words like "stunning" or "exquisite".\n\n<example>\nA thin silver chain with one small moon. Long enough for a high neckline.\n</example>',
    reply: 'A small silver leaf on an open band. It adjusts to fit, so you don’t need to know the size.' }
];

export const PromptLab: React.FC = () => {
  const [id, setId] = useState('vague');
  const v = VERSIONS.find(x => x.id === id)!;
  const before = VERSIONS[VERSIONS.indexOf(v) - 1]?.prompt ?? '';
  const common = v.prompt.startsWith(before) ? before.length : 0;
  return (
    <>
      <Choices label="Version of the prompt" value={id} onChange={x => { setId(x); recordLabStep('prompting'); }} options={VERSIONS.map(x => ({ value: x.id, label: x.label }))} />
      <div className="lab-cols">
        <div><h2>The prompt</h2><pre className="wrap" tabIndex={0}><code>{v.prompt.slice(0, common)}<mark>{common ? v.prompt.slice(common) : ''}</mark>{common ? '' : v.prompt}</code></pre></div>
        <div><h2>A typical reply</h2><p className="reply">{v.reply}</p><p><strong>What this version adds:</strong> {v.adds}</p></div>
      </div>
      <Note>The replies are written examples. Yellow marks what is new in the prompt. Notice that the best prompt has no magic words. It only says what a new colleague would also need to know.</Note>
    </>
  );
};
