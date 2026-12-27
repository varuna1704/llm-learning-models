import { useEffect, useMemo, useState } from 'react';
import { averageAttention, BOS, loadTinyModel, type Session, type TinyModel } from './model';

export function useTiny(): { model: TinyModel | null; failed: boolean } {
  const [state, setState] = useState<{ model: TinyModel | null; failed: boolean }>({ model: null, failed: false });
  useEffect(() => {
    let isCurrent = true;
    loadTinyModel().then(
      model => { if (isCurrent) setState({ model, failed: false }); },
      err => { console.error('The small model did not load:', err); if (isCurrent) setState({ model: null, failed: true }); }
    );
    return () => { isCurrent = false; };
  }, []);
  return state;
}

export interface Reading { ids: number[]; session: Session }

/** Reads a whole text. steps[i] is the state after the start marker and the first i tokens. */
export function readText(model: TinyModel, text: string, limit = 120): Reading {
  const ids = model.encode(text).slice(0, limit);
  const session = model.start();
  session.read(BOS);
  ids.forEach(id => session.read(id));
  return { ids, session };
}
export const useReading = (model: TinyModel | null, text: string) => useMemo(() => (model ? readText(model, text) : null), [model, text]);

/** Attention spread over the visible tokens, scaled so the strongest one is 1. The start marker is left out. */
export function marksFrom(shares: ArrayLike<number>): number[] {
  const visible = Array.from(shares).slice(1);
  const max = Math.max(...visible, 1e-6);
  return visible.map(v => v / max);
}
export const marksFor = (session: Session, at: number, layers?: number[]) => marksFrom(averageAttention(session.steps[at], layers));

export const percent = (x: number) => (x >= 0.995 ? '100%' : x >= 0.1 ? `${Math.round(x * 100)}%` : x >= 0.01 ? `${(x * 100).toFixed(1)}%` : 'under 1%');
export const showToken = (text: string) => (text === '\n' ? 'new line' : text.trim() === '' ? 'space' : text.trim());
