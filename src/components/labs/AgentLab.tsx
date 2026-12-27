import React, { useState } from 'react';
import { recordLabStep } from '../../data/progress';
import { Note } from './kit';

type Entry = { who: 'You' | 'Model' | 'Tool' | 'Code'; text: string; code?: boolean };
interface Turn { entry: Entry; ask?: boolean }

const GOAL = 'Order 1182 arrived broken. Please sort it out.';
const PLAN: Turn[] = [
  { entry: { who: 'Model', text: 'I need to see the order first.\nget_order(order_id="1182")', code: true } },
  { entry: { who: 'Tool', text: '{"id": "1182", "item": "silver ring", "price": 499, "delivered": "2 days ago"}', code: true } },
  { entry: { who: 'Model', text: 'Delivered 2 days ago. I will check the return rule.\nsearch_notes(query="broken item")', code: true } },
  { entry: { who: 'Tool', text: '"Broken items: refund or replacement within 7 days."', code: true } },
  { entry: { who: 'Model', text: 'It is inside the 7 days. I would like to refund it.\nrefund(order_id="1182", amount=499)', code: true }, ask: true }
];

export const AgentLab: React.FC = () => {
  const [at, setAt] = useState(0);
  const [decision, setDecision] = useState<'yes' | 'no' | null>(null);
  const log: Entry[] = [{ who: 'You', text: GOAL }, ...PLAN.slice(0, at).map(p => p.entry)];
  const waiting = at > 0 && PLAN[at - 1].ask && decision === null;
  if (decision === 'yes') log.push({ who: 'Code', text: 'A person approved the refund. The function runs.' }, { who: 'Tool', text: '{"refunded": 499}', code: true }, { who: 'Model', text: 'I’m sorry the ring arrived broken. I have refunded 499 rupees for order 1182.' });
  if (decision === 'no') log.push({ who: 'Code', text: 'A person refused. The refund does not run, and the model is told why: "Offer a replacement first."' }, { who: 'Model', text: 'I’m sorry the ring arrived broken. Would you like a new one? If you prefer, I can ask for a refund instead.' });
  const steps = log.filter(e => e.who === 'Model').length;
  const act = (fn: () => void) => { fn(); recordLabStep('agent'); };

  return (
    <>
      <ol className="log" aria-live="polite">
        {log.map((e, i) => <li key={i} className={e.who.toLowerCase()}><strong>{e.who}</strong><p className={e.code ? 'code' : ''}>{e.text}</p></li>)}
      </ol>
      {waiting ? (
        <div className="approve" role="group" aria-label="Approval">
          <p><strong>Your code stops here.</strong> A refund moves money, so it needs a person.</p>
          <button type="button" className="btn btn-primary" onClick={() => act(() => setDecision('yes'))}>Approve the refund</button>
          <button type="button" className="btn" onClick={() => act(() => setDecision('no'))}>Refuse, offer a new ring</button>
        </div>
      ) : decision === null ? (
        <button type="button" className="btn btn-primary" onClick={() => act(() => setAt(a => a + 1))}>{at % 2 === 0 ? 'Let the model decide' : 'Run the tool'}</button>
      ) : (
        <button type="button" className="btn" onClick={() => { setAt(0); setDecision(null); }}>Start again</button>
      )}
      <Note>Model steps so far: {steps}. The model only <em>asks</em> for a tool. Your code runs it, and the result goes back to the model. This is a written example, and the order is made up.</Note>
    </>
  );
};
