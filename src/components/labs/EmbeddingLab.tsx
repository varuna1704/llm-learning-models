import React, { useEffect, useMemo, useState } from 'react';
import { recordLabStep } from '../../data/progress';
import { loadEmbedder, type Embedder } from '../../lib/embedder';
import { Waiting } from '../../tiny/view';
import { Note } from './kit';

interface Word { word: string; vector: Float32Array; x: number; y: number }
interface WordFile { words: string[]; dims: number; mean: number[]; axes: [number[], number[]]; vectors: string }

let embedder: Promise<Embedder> | null = null;
const dot = (a: ArrayLike<number>, b: ArrayLike<number>) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i] * b[i]; return s; };

const W = 640, H = 420;
/** Pushes labels apart just enough to read them. */
function spread(points: { word: string; x: number; y: number }[]) {
  const out = points.map(p => ({ ...p }));
  for (let round = 0; round < 200; round++) {
    for (let i = 0; i < out.length; i++) for (let j = 0; j < i; j++) {
      const a = out[i], b = out[j];
      const needX = (a.word.length + b.word.length) * 4 + 14, dx = a.x - b.x, dy = a.y - b.y;
      if (Math.abs(dx) < needX && Math.abs(dy) < 22) { const push = (22 - Math.abs(dy)) / 4 + 0.2, way = dy >= 0 ? 1 : -1; a.y += push * way; b.y -= push * way; }
    }
    out.forEach(p => { p.x = Math.max(40, Math.min(W - 40, p.x)); p.y = Math.max(14, Math.min(H - 14, p.y)); });
  }
  return out;
}

export const EmbeddingLab: React.FC = () => {
  const [file, setFile] = useState<WordFile | null>(null);
  const [failed, setFailed] = useState(false);
  const [extra, setExtra] = useState<{ word: string; vector: Float32Array }[]>([]);
  const [chosen, setChosen] = useState('ring');
  const [draft, setDraft] = useState('');
  const [status, setStatus] = useState('');

  useEffect(() => {
    let isCurrent = true;
    fetch('/words.json').then(r => (r.ok ? r.json() : Promise.reject(new Error(String(r.status))))).then(f => { if (isCurrent) setFile(f); }, () => { if (isCurrent) setFailed(true); });
    return () => { isCurrent = false; };
  }, []);

  const words = useMemo<Word[]>(() => {
    if (!file) return [];
    const bytes = new Int8Array(Uint8Array.from(atob(file.vectors), c => c.charCodeAt(0)).buffer);
    const all = [...file.words.map((word, i) => ({ word, vector: Float32Array.from(bytes.slice(i * file.dims, (i + 1) * file.dims), v => v / 127) })), ...extra];
    const flat = all.map(w => { const c = w.vector.map((v, d) => v - file.mean[d]); return { word: w.word, x: dot(c, file.axes[0]), y: dot(c, file.axes[1]) }; });
    const placed = spread(flat.map(p => ({ word: p.word, x: 50 + ((p.x + 0.62) / 1.04) * (W - 100), y: 20 + ((0.5 - p.y) / 1.05) * (H - 40) })));
    return all.map((w, i) => ({ ...w, x: placed[i].x, y: placed[i].y }));
  }, [file, extra]);

  if (!file) return <Waiting failed={failed} />;
  const current = words.find(w => w.word === chosen) ?? words[0];
  const nearest = words.filter(w => w !== current).map(w => ({ ...w, score: dot(w.vector, current.vector) })).sort((a, b) => b.score - a.score);
  const choose = (word: string) => { setChosen(word); recordLabStep('embedding'); };

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    const word = draft.trim().toLowerCase();
    if (!word) return;
    setDraft('');
    if (words.some(w => w.word === word)) { choose(word); return; }
    setStatus('Loading the language model (23 MB, only the first time)…');
    try {
      embedder ??= loadEmbedder(p => setStatus(`Loading the language model, ${p}%`));
      const { data } = await (await embedder)(word, { pooling: 'mean', normalize: true });
      setExtra(prev => [...prev, { word, vector: Float32Array.from(data as ArrayLike<number> & Iterable<number>) }]);
      choose(word);
      setStatus('');
    } catch (err) {
      console.error('Embedding failed:', err);
      embedder = null;
      setStatus('The language model did not load. Check your connection and try again.');
    }
  };

  return (
    <>
      <div className="lab-cols wide-left">
        <div className="map-scroll"><svg className="word-map" viewBox={`0 0 ${W} ${H}`} role="group" aria-label="Map of words">
          {nearest.slice(0, 3).map(n => <line key={n.word} x1={current.x} y1={current.y} x2={n.x} y2={n.y} />)}
          {words.map(w => {
            const close = nearest.findIndex(n => n.word === w.word);
            return (
              <g key={w.word} role="button" tabIndex={0} aria-pressed={w === current} className={w === current ? 'on' : close < 3 && close >= 0 ? 'near' : ''}
                onClick={() => choose(w.word)} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(w.word); } }}>
                <rect x={w.x - w.word.length * 4.4 - 7} y={w.y - 12} width={w.word.length * 8.8 + 14} height="24" rx="4" />
                <text x={w.x} y={w.y + 5} textAnchor="middle">{w.word}</text>
              </g>
            );
          })}
        </svg></div>
        <div>
          <h2>Closest to <q>{current.word}</q></h2>
          <ol className="chances">
            {nearest.slice(0, 6).map(n => <li key={n.word}><button type="button" onClick={() => choose(n.word)}><span className="word"><b>{n.word}</b></span><span className="bar"><i style={{ width: `${Math.max(2, n.score * 100)}%` }} /></span><span className="share">{n.score.toFixed(2)}</span></button></li>)}
          </ol>
          <form className="inline-form" onSubmit={e => void add(e)}>
            <input type="text" aria-label="Your own word" placeholder="Your own word" maxLength={24} value={draft} onChange={e => setDraft(e.target.value)} />
            <button type="submit" className="btn" disabled={!draft.trim()}>Add</button>
          </form>
          {status && <Note>{status}</Note>}
        </div>
      </div>
      <Note>Each word is really a list of {file.dims} numbers, made by the same small model the tutor uses. The bars compare all {file.dims}. The map can show only two directions, so some neighbours look further apart than they are, and labels are nudged so you can read them. 1.00 would be the same meaning.</Note>
    </>
  );
};
