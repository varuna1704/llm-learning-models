import React from 'react';
import { Link } from '../Link';
import { toPath, navigate, type Route } from '../../router';
import { useProgress } from '../../data/progress';

type Stop = { label: string; lines: string[]; lab?: string; topic?: string };
interface Line { name: string; color: string; stops: Stop[] }

const lab = (id: string, ...lines: string[]): Stop => ({ lab: id, lines, label: lines.join(' ') });
const chapter = (slug: string, ...lines: string[]): Stop => ({ topic: slug, lines, label: lines.join(' ') });

// One route through every lab and chapter, in a sensible order for a beginner.
const LINES: Line[] = [
  { name: 'Text in', color: 'var(--line-1)', stops: [
    lab('tokenizer', 'Tokenizer'), lab('embedding', 'Embeddings'), lab('positional', 'Positional', 'encoding')] },
  { name: 'Inside the model', color: 'var(--line-2)', stops: [
    lab('attention', 'Self-', 'attention'), lab('multihead', 'Multi-head', 'attention'), lab('transformer', 'Transformer', 'block'),
    chapter('token-embeddings-attention', 'Tokens to', 'attention')] },
  { name: 'Text out', color: 'var(--line-3)', stops: [
    lab('nexttoken', 'Next', 'token'), lab('sampling', 'Sampling'), lab('context', 'Context', 'window'),
    chapter('inference-sampling', 'Inference &', 'sampling')] },
  { name: 'Building with it', color: 'var(--line-4)', stops: [
    chapter('llm-models', 'Kinds of', 'model'), lab('prompting', 'Prompts'), chapter('library-basics', 'Python', 'basics'), chapter('worked-examples', 'Worked', 'examples'),
    chapter('vector-search', 'Vector', 'search'), lab('rag', 'RAG lab'), chapter('rag', 'RAG', 'explained'),
    chapter('json-memory', 'Memory'), chapter('tool-registry', 'Tools'), chapter('brain-agent-loop', 'Agents'), lab('agent', 'Agent lab')] },
  { name: 'Keeping it safe', color: 'var(--line-5)', stops: [
    lab('hallucination', 'Halluci-', 'nation'), chapter('failure-modes', 'What goes', 'wrong'), lab('security', 'Injection', 'lab'),
    chapter('security', 'Security'), chapter('evaluation', 'Testing')] }
];

const routeOf = (s: Stop): Route => (s.lab ? { page: 'labs', lab: s.lab } : { page: 'topic', topic: s.topic! });

// Three rows, read like a line of text that turns back at each end.
const W = 1160, LEFT = 100, RIGHT = 1060, ROWS = [70, 220, 370];
const GAP = (RIGHT - LEFT) / 10;
const position = (i: number) => {
  if (i < 11) return { x: LEFT + i * GAP, y: ROWS[0] };
  if (i < 22) return { x: RIGHT - (i - 11) * GAP, y: ROWS[1] };
  return { x: LEFT + (i - 22) * GAP, y: ROWS[2] };
};

export const LearningMap: React.FC = () => {
  const progress = useProgress();
  const isDone = (s: Stop) => (s.lab ? progress.completedLabs.includes(s.lab) : progress.completedTopics.includes(s.topic!));
  const describe = (s: Stop) => `${s.label.replace('- ', '-').replace('Halluci-nation', 'Hallucination')}, ${s.lab ? 'lab' : 'chapter'}${isDone(s) ? ', done' : ''}`;

  let n = 0;
  const placed = LINES.map(line => ({ ...line, stops: line.stops.map(stop => ({ stop, ...position(n++) })) }));
  const last = placed[placed.length - 1].stops.slice(-1)[0];

  // Each colour runs to the first stop of the next line, so the route never breaks.
  const segments = placed.map((line, i) => {
    const pts = line.stops.map(s => ({ x: s.x, y: s.y }));
    const next = placed[i + 1]?.stops[0];
    if (next) pts.push({ x: next.x, y: next.y });
    return pts.reduce((d, p, k) => {
      if (k === 0) return `M${p.x} ${p.y}`;
      const prev = pts[k - 1];
      if (prev.y === p.y) return `${d}H${p.x}`;
      const side = p.x > W / 2 ? 1 : -1; // the turn at the end of a row, outside the labels
      return `${d}h${58 * side}l${22 * side} 22V${p.y - 22}l${-22 * side} 22H${p.x}`;
    }, '');
  });

  return (
    <section className="learning-map" aria-labelledby="map-title">
      <div className="map-head">
        <h2 id="map-title">Your route</h2>
        <ul className="map-legend">
          <li><i className="stop lab" /> Lab</li>
          <li><i className="stop chapter" /> Chapter</li>
          <li><i className="stop lab done" /> Done</li>
        </ul>
      </div>

      <svg className="map-svg" viewBox={`0 0 ${W} 440`} role="group" aria-label="Map of all labs and chapters">
        {segments.map((d, i) => <path key={i} d={d} fill="none" stroke={LINES[i].color} strokeWidth="9" strokeLinejoin="round" />)}
        {placed.map(line => {
          const { x, y } = line.stops[0];
          return <text key={line.name} x={x} y={y - 26} className="map-line-name" style={{ fill: line.color }} textAnchor={x === RIGHT ? 'end' : 'start'} dx={x === RIGHT ? 14 : -14}>{line.name}</text>;
        })}
        {placed.flatMap(line => line.stops).map(({ stop, x, y }) => (
          <a
            key={stop.lab || stop.topic! + '-c'}
            href={toPath(routeOf(stop))}
            aria-label={describe(stop)}
            className={`map-stop ${isDone(stop) ? 'done' : ''}`}
            onClick={e => {
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
              e.preventDefault();
              navigate(routeOf(stop));
            }}
          >
            <rect x={x - 46} y={y - 18} width="92" height="74" fill="transparent" />
            {stop.lab ? <circle cx={x} cy={y} r="11" /> : <rect className="mark" x={x - 10} y={y - 10} width="20" height="20" rx="3" />}
            {isDone(stop) && <path className="tick" d={`M${x - 5} ${y}l4 4 7-8`} />}
            <text x={x} y={y + 32} textAnchor="middle">
              {stop.lines.map((l, k) => <tspan key={k} x={x} dy={k ? 16 : 0}>{l}</tspan>)}
            </text>
          </a>
        ))}
        <text x={last.x + 34} y={last.y + 5} className="map-end">End of the line</text>
      </svg>

      <ol className="map-list">
        {LINES.map(line => (
          <li key={line.name} style={{ '--line': line.color } as React.CSSProperties}>
            <h3>{line.name}</h3>
            <ol>
              {line.stops.map(s => (
                <li key={s.lab || s.topic}>
                  <Link to={routeOf(s)}>
                    <i className={`stop ${s.lab ? 'lab' : 'chapter'} ${isDone(s) ? 'done' : ''}`} />
                    {s.label.replace('Halluci- nation', 'Hallucination').replace('Self- ', 'Self-')}
                    <small>{isDone(s) ? 'Done' : s.lab ? 'Lab' : 'Chapter'}</small>
                  </Link>
                </li>
              ))}
            </ol>
          </li>
        ))}
      </ol>
    </section>
  );
};
