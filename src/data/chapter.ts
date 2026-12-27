import type { DiagramEdge, DiagramNode, Topic } from './curriculum';

type Step = Pick<DiagramNode, 'id' | 'label' | 'type' | 'shortExplanation' | 'simpleExplanation' | 'detailedExplanation'> & { at?: [column: number, row: number] };

/** Builds a chapter with one diagram. Without "at", the steps follow each other in one row. */
export function chapter(c: { id: string; slug: string; title: string; summary: string; root: string; steps: Step[]; edges?: [string, string, string?][] }): Topic {
  const nodes = c.steps.map(({ at, ...s }, i): DiagramNode => ({ ...s, x: (at?.[0] ?? i) * 200, y: (at?.[1] ?? 0) * 110, width: 160, height: 70 }));
  const edges: DiagramEdge[] = c.edges
    ? c.edges.map(([from, to, label]) => ({ from, to, label }))
    : nodes.slice(1).map((n, i) => ({ from: nodes[i].id, to: n.id }));
  return { id: c.id, slug: c.slug, title: c.title, summary: c.summary, rootDiagramId: c.root, subDiagrams: { [c.root]: { id: c.root, title: c.title, nodes, edges } } };
}
