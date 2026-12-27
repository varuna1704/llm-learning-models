import React from 'react';
import { GLOSSARY } from '../data/curriculum';

const KEYS = Object.keys(GLOSSARY).sort((a, b) => b.length - a.length);
const PATTERN = new RegExp(`\\b(${KEYS.map(k => k.replace(/_/g, '[\\s-]+')).join('|')})s?\\b`, 'gi');

export interface TermSpot { id: string; x: number; y: number }

/** Underlines the first use of each glossary term. Call it once per lesson step. */
export function makeGlossaryText(onShow: (t: TermSpot | null) => void) {
  const seen = new Set<string>();
  return (text: string): React.ReactNode => {
    const parts: React.ReactNode[] = [];
    let last = 0;
    for (const match of text.matchAll(PATTERN)) {
      const id = match[1].toLowerCase().replace(/[\s-]+/g, '_');
      if (!GLOSSARY[id] || seen.has(id)) continue;
      seen.add(id);
      const show = (e: React.SyntheticEvent) => {
        const r = e.currentTarget.getBoundingClientRect();
        onShow({ id, x: Math.min(window.innerWidth - 160, Math.max(160, r.left + r.width / 2)), y: r.top });
      };
      parts.push(text.slice(last, match.index), (
        <button type="button" key={match.index} className="term" onMouseEnter={show} onFocus={show} onClick={show} onMouseLeave={() => onShow(null)} onBlur={() => onShow(null)}>{match[0]}</button>
      ));
      last = match.index + match[0].length;
    }
    return parts.length ? <>{parts}{text.slice(last)}</> : text;
  };
}
