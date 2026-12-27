import React, { useState } from 'react';
import { recordLabStep } from '../../data/progress';
import { keywordSearch, type LessonDoc } from '../../lib/search';
import { Note, TextField } from './kit';

const note = (id: string, short: string): LessonDoc => ({ type: 'glossary', id, title: '', short });
const NOTES: LessonDoc[] = [
  note('1', 'The shop opens at 10 in the morning and closes at 8 in the evening. It is closed on Mondays.'),
  note('2', 'Orders can be returned within 7 days if the item is unused and has its box.'),
  note('3', 'Delivery takes 3 to 5 days inside India. Delivery is free above 999 rupees.'),
  note('4', 'Silver should be stored in a dry bag and cleaned with a soft cloth.')
];
const QUESTIONS = ['How long does delivery take?', 'Can I return an order?', 'How do I clean silver?', 'Who is the owner?'];

export const RagLab: React.FC = () => {
  const [question, setQuestion] = useState(QUESTIONS[0]);
  const [useNotes, setUseNotes] = useState(true);
  const ranked = keywordSearch(NOTES, question);
  const scores = NOTES.map(n => ({ note: n, score: Math.min(1, ranked.find(r => r.doc.id === n.id)?.score || 0) })).sort((a, b) => b.score - a.score);
  const found = scores.filter(s => s.score >= 0.3).slice(0, 2);

  return (
    <>
      <div className="chip-row">
        {QUESTIONS.map(q => <button type="button" key={q} className="btn" aria-pressed={q === question} onClick={() => { setQuestion(q); recordLabStep('rag'); }}>{q}</button>)}
      </div>
      <TextField lab="rag" label="Or type your own question" value={question} onChange={setQuestion} />
      <div className="lab-cols">
        <div>
          <h2>1. Search the shop’s notes</h2>
          <ul className="note-list">
            {scores.map(({ note: n, score }) => (
              <li key={n.id} className={found.some(f => f.note.id === n.id) ? 'found' : ''}><span>{n.short}</span><strong>{Math.round(score * 100)}%</strong></li>
            ))}
          </ul>
        </div>
        <div>
          <h2>2. Build the prompt</h2>
          <label className="check"><input type="checkbox" checked={useNotes} onChange={e => { setUseNotes(e.target.checked); recordLabStep('rag'); }} /> Add the notes that were found</label>
          <pre className="wrap" tabIndex={0}><code>{useNotes
            ? `Answer using only these notes.\nIf they don't have the answer, say so.\n\nNotes:\n${found.length ? found.map(f => `- ${f.note.short}`).join('\n') : '(nothing found)'}\n\nQuestion: ${question}`
            : `Question: ${question}`}</code></pre>
          <h2>3. What to expect</h2>
          <p className={`outcome ${useNotes ? 'good' : 'bad'}`}>
            {!useNotes ? 'The model has no facts about this shop. It has to guess, and a guess can sound just as sure as a fact.'
              : found.length ? 'The model can read the answer from the note, and you can check which note it used.'
              : 'No note matches, so the model should say it does not know. That is better than a guess.'}
          </p>
        </div>
      </div>
      <Note>This lab compares words. Real systems also compare meaning with embeddings, so they find “shipping” when the note says “delivery”.</Note>
    </>
  );
};
