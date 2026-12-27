import { CURRICULUM } from './curriculum';
import { LABS } from './labs';
import type { UserProgressState } from './progress';
import type { Route } from '../router';

export interface Lesson { kind: 'lab' | 'chapter'; id: string; title: string; desc: string; isNew: boolean; to: Route }
export interface Part { id: string; title: string; promise: string; lessons: Lesson[] }

/** Added or rewritten in the December 2026 update. */
const NEW = new Set(['modern-models', 'how-models-learn', 'reasoning-models', 'multimodal', 'fine-tuning', 'running-models', 'context-engineering', 'mcp', 'shrink']);

const lab = (id: string): Lesson => {
  const l = LABS.find(x => x.id === id);
  if (!l) throw new Error(`No lab "${id}"`);
  return { kind: 'lab', id, title: l.title, desc: l.desc, isNew: NEW.has(id), to: { page: 'labs', lab: id } };
};
const chapter = (slug: string): Lesson => {
  const c = CURRICULUM.find(x => x.slug === slug);
  if (!c) throw new Error(`No chapter "${slug}"`);
  return { kind: 'chapter', id: slug, title: c.title, desc: c.summary, isNew: NEW.has(slug), to: { page: 'topic', topic: slug } };
};

export const COURSE: Part[] = [
  { id: 'read', title: 'How a model reads', promise: 'Follow a sentence as it turns into tokens, numbers and connections.',
    lessons: [lab('tokenizer'), lab('embedding'), lab('positional'), chapter('token-embeddings-attention'), lab('attention'), lab('multihead')] },
  { id: 'write', title: 'How a model writes', promise: 'See every word it could have said, and why it chose this one.',
    lessons: [lab('nexttoken'), lab('sampling'), chapter('inference-sampling'), lab('transformer'), lab('context'), chapter('modern-models')] },
  { id: 'made', title: 'How a model is made', promise: 'Training, thinking, pictures and sound, and running one yourself.',
    lessons: [chapter('how-models-learn'), chapter('reasoning-models'), chapter('multimodal'), chapter('llm-models'), chapter('fine-tuning'), chapter('running-models'), lab('shrink')] },
  { id: 'build', title: 'Building with models', promise: 'From a first request in Python to an agent that uses your tools.',
    lessons: [chapter('library-basics'), chapter('worked-examples'), lab('prompting'), chapter('context-engineering'), chapter('vector-search'), chapter('rag'), lab('rag'), chapter('json-memory'), chapter('tool-registry'), chapter('mcp'), chapter('brain-agent-loop'), lab('agent')] },
  { id: 'trust', title: 'Trusting the result', promise: 'Find the mistakes and the attacks before your users do.',
    lessons: [lab('hallucination'), chapter('failure-modes'), chapter('evaluation'), lab('security'), chapter('security')] }
];

export const LESSONS = COURSE.flatMap(p => p.lessons);
export const partOf = (kind: Lesson['kind'], id: string) => COURSE.find(p => p.lessons.some(l => l.kind === kind && l.id === id))!;
export function neighbours(kind: Lesson['kind'], id: string) {
  const at = LESSONS.findIndex(l => l.kind === kind && l.id === id);
  return { previous: LESSONS[at - 1], next: LESSONS[at + 1] };
}
export const isLessonDone = (l: Lesson, p: UserProgressState) => (l.kind === 'lab' ? p.completedLabs : p.completedTopics).includes(l.id);
