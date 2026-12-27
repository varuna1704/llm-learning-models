import React, { useMemo, useRef } from 'react';
import { BOS, finishWord, topCandidates, type Candidate, type Session, type TinyModel } from './model';
import { percent, showToken } from './reading';

/** Shown in a lab until the model is there. */
export const Waiting: React.FC<{ failed: boolean }> = ({ failed }) => (
  <p className="empty" role="status">{failed ? 'The small model did not load. Check your connection and reload the page.' : 'Loading the small model (280 KB)…'}</p>
);

interface TokenTextProps {
  model: TinyModel;
  ids: number[];
  label: string;
  /** 0 to 1 for each token: how strongly it is marked. */
  marks?: number[];
  selected?: number | null;
  onSelect?: (index: number) => void;
  /** Shows where one token ends and the next begins. */
  split?: boolean;
  className?: string;
  children?: React.ReactNode;
}

/** Text the model has read or written. Every token can be chosen with the mouse, by touch or with the arrow keys. */
export const TokenText: React.FC<TokenTextProps> = ({ model, ids, label, marks, selected = null, onSelect, split, className = '', children }) => {
  const box = useRef<HTMLParagraphElement>(null);
  const move = (e: React.KeyboardEvent) => {
    if (!onSelect || selected === null) return;
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const next = Math.max(0, Math.min(ids.length - 1, selected + step));
    onSelect(next);
    box.current?.querySelector<HTMLElement>(`[data-token="${next}"]`)?.focus();
  };

  return (
    <p className={`tokens ${split ? 'split' : ''} ${className}`} ref={box} role={onSelect ? 'group' : undefined} aria-label={onSelect ? label : undefined} onKeyDown={move}>
      {ids.map((id, i) => {
        const text = model.text(id);
        if (text === '\n') return <br key={i} />;
        const isSelected = i === selected;
        const strength = marks?.[i] ?? 0;
        const lead = text.startsWith(' ') ? ' ' : '';
        const style = !isSelected && strength > 0.08 ? { '--m': strength.toFixed(2) } as React.CSSProperties : undefined;
        const cls = `tok ${isSelected ? 'on' : style ? 'marked' : ''}`;
        const body = text.slice(lead.length);
        return (
          <React.Fragment key={i}>
            {lead}
            {onSelect
              ? <span role="button" tabIndex={i === (selected ?? 0) ? 0 : -1} aria-pressed={isSelected} data-token={i} className={cls} style={style}
                  onClick={() => onSelect(i)} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect(i); } }}>{body}</span>
              : <span className={cls} style={style}>{body}</span>}
          </React.Fragment>
        );
      })}
      {children}
    </p>
  );
};

interface ChancesProps {
  model: TinyModel;
  session: Session;
  /** Look at the guesses made after this many tokens. */
  at: number;
  count?: number;
  /** The token that was really used here. */
  taken?: number;
  onPick?: (c: Candidate) => void;
  pickLabel?: string;
}

/** The model's best guesses for one place, longest bar first. */
export const Chances: React.FC<ChancesProps> = ({ model, session, at, count = 6, taken, onPick, pickLabel = 'Use' }) => {
  const rows = useMemo(() => {
    const step = session.steps[at];
    if (!step) return [];
    const all = topCandidates(model, step, model.vocabSize);
    const best = all.filter(c => c.id > BOS).slice(0, count);
    // The word that was used always stays in the list, even if it was a long shot.
    if (taken !== undefined && !best.some(c => c.id === taken)) best[best.length - 1] = all.find(c => c.id === taken)!;
    return best.map(c => ({ ...c, rest: finishWord(model, session, at + 1, c.id) }));
  }, [model, session, at, count, taken]);
  const max = rows[0]?.chance ?? 1;

  return (
    <ol className="chances">
      {rows.map(c => {
        const isTaken = c.id === taken;
        const body = (
          <>
            <span className="word"><b>{showToken(c.text)}</b>{c.rest}</span>
            <span className="bar"><i style={{ width: `${Math.max(1.5, (c.chance / max) * 100)}%` }} /></span>
            <span className="share">{percent(c.chance)}</span>
          </>
        );
        return (
          <li key={c.id} className={isTaken ? 'taken' : ''}>
            {onPick && !isTaken ? <button type="button" aria-label={`${pickLabel} “${showToken(c.text)}${c.rest}”, ${percent(c.chance)}`} onClick={() => onPick(c)}>{body}</button> : <div>{body}</div>}
          </li>
        );
      })}
    </ol>
  );
};
