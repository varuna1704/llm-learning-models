import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BOS, guessesByLayer, isEnd, pickNext, seededRandom, type Candidate, type Session, type TinyModel } from '../../tiny/model';
import { marksFor, percent, showToken, useTiny } from '../../tiny/reading';
import { Chances, TokenText } from '../../tiny/view';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { Link } from '../Link';

const FIRST_SEED = 44;
const FIRST_START = 'One day, a little cat';
const STARTS = [FIRST_START, 'Once upon a time, there was a little girl', 'Tom had a big red ball. He', 'It was a sunny day. Lily and her mom'];
const PACE_MS = 60;

interface Story { ids: number[]; given: number; session: Session }

const endsSentence = (text: string) => /[.!?]["”]?$/.test(text);

export const Stage: React.FC = () => {
  const { model, failed } = useTiny();
  const [story, setStory] = useState<Story | null>(null);
  const [chosen, setChosen] = useState<number | null>(null);
  const [writing, setWriting] = useState(false);
  const [draft, setDraft] = useState('');
  const timer = useRef(0);
  const round = useRef(0);
  const still = useReducedMotion();

  const write = useCallback((m: TinyModel, start: Story, seed: number, atLeast: number, thenShow?: (s: Story) => number) => {
    window.clearTimeout(timer.current);
    const random = seededRandom(seed);
    let current = start;
    let added = 0;
    const next = (): boolean => {
      const step = current.session.steps[current.ids.length];
      const c = pickNext(m, step, 0.7, 0.85, random);
      if (isEnd(c.id)) return false;
      current.session.read(c.id);
      current = { ...current, ids: [...current.ids, c.id] };
      added++;
      return !(added >= atLeast && endsSentence(c.text)) && added < atLeast + 30 && current.ids.length < 200;
    };
    const finish = () => { setStory(current); setWriting(false); if (thenShow) setChosen(thenShow(current)); };
    if (still) { while (next()); finish(); return; }
    setStory(current);
    setWriting(true);
    const tick = () => {
      const more = next();
      setStory(current);
      if (more) timer.current = window.setTimeout(tick, PACE_MS);
      else finish();
    };
    timer.current = window.setTimeout(tick, 350);
  }, [still]);

  const begin = useCallback((m: TinyModel, text: string, seed: number, atLeast: number, show?: (s: Story) => number) => {
    const ids = m.encode(text).slice(0, 80);
    const session = m.start();
    session.read(BOS);
    ids.forEach(id => session.read(id));
    setChosen(null);
    write(m, { ids, given: ids.length, session }, seed, atLeast, show);
  }, [write]);

  useEffect(() => {
    // Start on "They": its guesses are easy to follow for someone who has just arrived.
    if (model) begin(model, FIRST_START, FIRST_SEED, 46, s => Math.max(s.given, s.ids.findIndex(id => model.text(id) === ' They')));
    return () => window.clearTimeout(timer.current);
  }, [model, begin]);

  const at = story ? Math.min(chosen ?? story.ids.length - 1, story.ids.length - 1) : -1;
  const marks = useMemo(() => (story && at >= 0 ? marksFor(story.session, at) : undefined), [story, at]);

  const change = (c: Candidate) => {
    if (!model || !story) return;
    const session = story.session.fork(at + 1);
    session.read(c.id);
    setChosen(at);
    write(model, { ids: [...story.ids.slice(0, at), c.id], given: Math.min(story.given, at), session }, Date.now(), 24);
  };
  const another = () => { if (model) begin(model, STARTS[++round.current % STARTS.length], Date.now(), 42); };

  const word = model && story && at >= 0 ? model.text(story.ids[at]) : '';

  return (
    <>
      <section className="stage" aria-label="A small language model, writing">
        <div className="stage-story">
          {model && story
            ? <TokenText model={model} ids={story.ids} label="The story. Choose a word to look inside." marks={marks} selected={at} onSelect={setChosen}>{writing && <i className="caret" />}</TokenText>
            : <p className="tokens">{FIRST_START}<i className="caret" /></p>}
          {failed && <p className="lab-note">The small model did not load. Check your connection and reload the page. The lessons below work without it.</p>}
          <form className="stage-tools" onSubmit={e => { e.preventDefault(); if (model && draft.trim()) { begin(model, draft, Date.now(), 36); setDraft(''); } }}>
            <input type="text" aria-label="Start a story yourself" placeholder="Start a story yourself" maxLength={160} value={draft} onChange={e => setDraft(e.target.value)} />
            <button type="submit" className="btn" disabled={!model || !draft.trim()}>Let it continue</button>
            <button type="button" className="text-btn" disabled={!model} onClick={another}>Write another story</button>
          </form>
        </div>

        <div className="stage-side">
          {model && story && at >= 0 ? (
            <>
              <h2>{at < story.given ? <>Given to the model: <q>{showToken(word)}</q></> : <>It wrote <q>{showToken(word)}</q></>}</h2>
              <p>{at < story.given ? 'Its own guesses for this place:' : 'It could also have said:'}</p>
              <Chances model={model} session={story.session} at={at} taken={story.ids[at]} onPick={change} pickLabel="Change the story to" />
              <p className="hint">Click a bar to change the story from there.</p>
            </>
          ) : <p className="hint" role="status">{failed ? '' : 'Waking up the model…'}</p>}
        </div>

        <ul className="legend">
          <li><i className="key-chosen" /> The word you chose</li>
          <li><i className="key-marked" /> What the model looked at to write it</li>
        </ul>
      </section>

      {model && story && at >= 0 && <Trace model={model} story={story} at={at} />}
    </>
  );
};

/** Five steps from text to word, all taken from the model while it wrote the chosen word. */
const Trace: React.FC<{ model: TinyModel; story: Story; at: number }> = ({ model, story, at }) => {
  const step = story.session.steps[at];
  const before = story.ids.slice(Math.max(0, at - 9), at);
  const previous = at > 0 ? story.ids[at - 1] : BOS;
  const numbers = useMemo(() => Array.from(model.embedding(previous)), [model, previous]);
  const largest = Math.max(...numbers.map(Math.abs));
  const layers = useMemo(() => guessesByLayer(model, step, 3).slice(1), [model, step]);
  const name = (place: number) => (place === 0 ? 'start' : showToken(model.text(story.ids[place - 1])));
  const word = showToken(model.text(story.ids[at]));

  return (
    <section className="trace" aria-labelledby="trace-title">
      <h2 id="trace-title">How it got to <q>{word}</q></h2>
      <p className="section-lead">These are the model’s real numbers. Choose another word in the story and they change.</p>
      <ol>
        <li>
          <div><h3>Cut the text into tokens</h3><p>The model never sees letters. It sees numbers from a list of {model.vocabSize} pieces.</p><Link to={{ page: 'labs', lab: 'tokenizer' }}>Tokenizer lab</Link></div>
          <ul className="trace-ids">{before.map((id, i) => <li key={i}><b>{showToken(model.text(id))}</b>{id}</li>)}{before.length === 0 && <li><b>start</b>{BOS}</li>}</ul>
        </li>
        <li>
          <div><h3>Turn each token into {model.dim} numbers</h3><p>These are the numbers for <q>{previous === BOS ? 'start' : showToken(model.text(previous))}</q>. Bars go up for positive and down for negative.</p><Link to={{ page: 'labs', lab: 'embedding' }}>Embeddings lab</Link></div>
          <svg className="trace-vector" preserveAspectRatio="none" viewBox={`0 0 ${numbers.length * 6} 80`} role="img" aria-label={`${numbers.length} numbers between ${(-largest).toFixed(1)} and ${largest.toFixed(1)}`}>
            {numbers.map((v, i) => { const h = (Math.abs(v) / largest) * 38; return <rect key={i} x={i * 6} width="4" y={v > 0 ? 40 - h : 40} height={h} />; })}
          </svg>
        </li>
        <li>
          <div><h3>Look back</h3><p>{model.layers} layers with {model.heads} heads each. Every box shows the word that head looked at most. Stronger yellow means more attention.</p><Link to={{ page: 'labs', lab: 'attention' }}>Self-attention lab</Link></div>
          <table className="trace-heads">
            <tbody>
              {step.attention.map((heads, l) => (
                <tr key={l}>
                  <th scope="row">Layer {l + 1}</th>
                  {heads.map((shares, h) => {
                    let best = 0;
                    shares.forEach((v, i) => { if (v > shares[best]) best = i; });
                    return <td key={h} style={{ '--m': shares[best].toFixed(2) } as React.CSSProperties}>{name(best)}</td>;
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </li>
        <li>
          <div><h3>Improve the guess</h3><p>If it had to answer after each layer, this is what it would say. The last line is what counts.</p><Link to={{ page: 'labs', lab: 'transformer' }}>Transformer block lab</Link></div>
          <ol className="trace-layers">
            {layers.map((guesses, l) => <li key={l}><span>Layer {l + 1}</span>{guesses.map(g => <span key={g.id} className={g.id === story.ids[at] ? 'hit' : ''}>{showToken(g.text)} <small>{percent(g.chance)}</small></span>)}</li>)}
          </ol>
        </li>
        <li>
          <div><h3>Pick one, and start again</h3><p>It picks by chance, so a less likely word can win. Then the new word is added to the text and all five steps repeat for the next one.</p><Link to={{ page: 'labs', lab: 'sampling' }}>Sampling lab</Link></div>
          <p className="trace-pick"><q>{word}</q></p>
        </li>
      </ol>
    </section>
  );
};
