import React from 'react';
import type { SubDiagram } from '../data/curriculum';

const W = 300, H = 60, GAP = 40;

/** Breaks a label into lines that fit the box. */
const wrap = (label: string, max: number) => label.split(' ').reduce<string[]>((lines, word) => {
  const last = lines[lines.length - 1];
  if (last !== undefined && (last + ' ' + word).length <= max) lines[lines.length - 1] = `${last} ${word}`;
  else lines.push(word);
  return lines;
}, []);

interface Props { diagram: SubDiagram; current: string | null; onSelect: (id: string) => void }

/** The chapter's diagram, read from top to bottom. It stays beside the text and shows where you are. */
export const FlowMap: React.FC<Props> = ({ diagram, current, onSelect }) => {
  const levels = [...new Set(diagram.nodes.map(n => n.x))].sort((a, b) => a - b);
  const placed = diagram.nodes.map(node => {
    const row = diagram.nodes.filter(n => n.x === node.x).sort((a, b) => a.y - b.y);
    const width = row.length === 1 ? 200 : (W - 12 * (row.length - 1)) / row.length;
    const left = row.length === 1 ? (W - width) / 2 : row.indexOf(node) * (width + 12);
    return { node, level: levels.indexOf(node.x), left, width, top: levels.indexOf(node.x) * (H + GAP) };
  });
  const find = (id: string) => placed.find(p => p.node.id === id);
  const hasReturn = diagram.edges.some(e => (find(e.from)?.level ?? 0) > (find(e.to)?.level ?? 0));
  const height = levels.length * (H + GAP) - GAP;

  return (
    <svg className="flow" viewBox={`-2 -2 ${W + 4 + (hasReturn ? 30 : 0)} ${height + 4}`} role="group" aria-label={`Diagram: ${diagram.title}`}>
      <defs><marker id="arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0l8 4-8 4z" /></marker></defs>
      {diagram.edges.map(e => {
        const a = find(e.from), b = find(e.to);
        if (!a || !b) return null;
        const ax = a.left + a.width / 2, bx = b.left + b.width / 2;
        if (a.level > b.level) {
          const x1 = a.left + a.width, y1 = a.top + H / 2, x2 = b.left + b.width, y2 = b.top + H / 2;
          return <path key={e.from + e.to} className="edge" d={`M${x1} ${y1}h46q12 0 12-12V${y2 + 12}q0-12-12-12H${x2 + 3}`} markerEnd="url(#arrow)" />;
        }
        if (b.level - a.level > 1) {
          const y1 = a.top + H / 2, y2 = b.top + H / 2;
          return <path key={e.from + e.to} className="edge" d={`M${a.left} ${y1}h-26q-12 0-12 12V${y2 - 12}q0 12 12 12H${b.left - 3}`} markerEnd="url(#arrow)" />;
        }
        const y1 = a.top + H, y2 = b.top - 3, mid = (y1 + y2) / 2;
        return <path key={e.from + e.to} className="edge" d={`M${ax} ${y1}C${ax} ${mid} ${bx} ${mid} ${bx} ${y2}`} markerEnd="url(#arrow)" />;
      })}
      {placed.map(({ node, left, width, top }) => {
        const lines = wrap(node.label, width / 8.4);
        return (
          <g key={node.id} role="button" tabIndex={0} data-node-id={node.id} aria-current={node.id === current ? 'step' : undefined} className="flow-node"
            onClick={() => onSelect(node.id)} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect(node.id); } }}>
            <rect x={left} y={top} width={width} height={H} rx="6" />
            <text x={left + width / 2} y={top + H / 2 + 5 - (lines.length - 1) * 9} textAnchor="middle">
              {lines.map((l, i) => <tspan key={i} x={left + width / 2} dy={i ? 18 : 0}>{l}</tspan>)}
            </text>
          </g>
        );
      })}
    </svg>
  );
};
