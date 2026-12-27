import { beforeEach, describe, expect, it } from 'vitest';
import { answerFromModels, decodeIndex, keywordSearch, semanticSearch, KEYWORD_THRESHOLD } from './search';
import { sampleDistribution } from './sampling';
import { CURRICULUM, GLOSSARY, loadTopicDetails } from '../data/curriculum';
import { LAB_IDS } from '../data/labs';
import { LESSONS } from '../data/course';
import { MODELS } from '../data/models';
import { BADGES, isUnlocked, loadUserProgress, recordLabStep, recordQuizResult, recordVisit, resetProgressCache, unlockedCount } from '../data/progress';
import { parseRoute, toPath } from '../router';
import { allRoutes, getSeo } from '../seo';
import rawIndex from '../../public/search_index.json';

const index = decodeIndex(rawIndex as Parameters<typeof decodeIndex>[0]);

describe('tutor search', () => {
  it('does not answer questions that have nothing to do with the lessons', () => {
    for (const q of ['what is the capital of india', 'how to make pasta', 'who won the cricket world cup', 'tell me a joke', 'the', '']) {
      const best = keywordSearch(index.docs, q)[0];
      expect(best === undefined || best.score < KEYWORD_THRESHOLD, q).toBe(true);
    }
  });

  it('finds the right lesson by words', () => {
    expect(keywordSearch(index.docs, 'What is a token?')[0].doc.id).toBe('token');
    expect(keywordSearch(index.docs, 'what is self-attention')[0].doc.id).toBe('attention');
  });

  it('finds a lesson by its own vector', () => {
    const at = index.owners.findIndex(o => index.docs[o].id === 'hallucination');
    const vector = Array.from(index.vectors.slice(at * index.dims, (at + 1) * index.dims), v => v / 127);
    const best = semanticSearch(index, vector)[0];
    expect(best.doc.id).toBe('hallucination');
    expect(best.score).toBeGreaterThan(0.95);
  });

  it('covers every glossary term and links only to diagrams that exist', async () => {
    for (const id of Object.keys(GLOSSARY)) expect(index.docs.some(d => d.id === id), id).toBe(true);
    for (const doc of index.docs.filter(d => d.type === 'node')) {
      const topic = await loadTopicDetails(doc.topicSlug!);
      expect(topic.subDiagrams[doc.diagramId!]?.nodes.some(n => n.id === doc.id), doc.id).toBe(true);
    }
  });

  it('answers model questions from the model list', () => {
    expect(answerFromModels('which model is cheapest')).toContain('GPT-6 Luna');
    expect(answerFromModels('What is o1?')).toContain('OpenAI');
    expect(answerFromModels('what is a token?')).toBeNull();
  });
});

describe('sampling', () => {
  const words = [{ token: 'a', score: 3, used: 1 }, { token: 'b', score: 2, used: 0 }, { token: 'c', score: 1, used: 0 }];
  const base = { temperature: 1, topK: 3, topP: 1, penalty: 0 };
  const chances = (s: Partial<typeof base>) => sampleDistribution(words, { ...base, ...s }).map(w => w.chance);
  const total = (xs: number[]) => xs.reduce((a, b) => a + b, 0);

  it('always adds up to 100%', () => {
    for (const s of [{}, { topK: 2 }, { topP: 0.5 }, { temperature: 0 }, { penalty: 2 }]) expect(total(chances(s))).toBeCloseTo(1);
  });
  it('picks only the likeliest word at temperature 0', () => expect(chances({ temperature: 0 })).toEqual([1, 0, 0]));
  it('cuts words with Top-K and Top-P', () => {
    expect(chances({ topK: 2 })[2]).toBe(0);
    expect(chances({ topP: 0.5 })).toEqual([1, 0, 0]);
  });
  it('lowers a word that was already used', () => expect(chances({ penalty: 2 })[0]).toBeLessThan(chances({})[0]));
});

describe('progress', () => {
  beforeEach(() => { localStorage.clear(); resetProgressCache(); });
  const complete = (id: string) => { recordLabStep(id); recordLabStep(id); recordLabStep(id); };

  it('needs more than one click to complete a lab', () => {
    recordLabStep('rag');
    expect(loadUserProgress().completedLabs).toEqual([]);
    complete('rag');
    expect(loadUserProgress().completedLabs).toEqual(['rag']);
  });

  it('can reach every lab, and gives the last badge only at the end', () => {
    const expert = BADGES.find(b => b.id === 'llm_expert')!;
    LAB_IDS.slice(0, -1).forEach(complete);
    expect(isUnlocked(expert, loadUserProgress())).toBe(false);
    complete(LAB_IDS[LAB_IDS.length - 1]);
    expect(loadUserProgress().completedLabs).toHaveLength(LAB_IDS.length);
    expect(unlockedCount(loadUserProgress())).toBe(BADGES.length);
  });

  it('counts days in a row and starts again after a gap', () => {
    recordVisit(new Date(2026, 11, 30));
    recordVisit(new Date(2026, 11, 30, 23));
    expect(loadUserProgress().streakDays).toBe(1);
    recordVisit(new Date(2026, 11, 31));
    expect(recordVisit(new Date(2027, 0, 1)).streakDays).toBe(3);
    expect(recordVisit(new Date(2027, 0, 5)).streakDays).toBe(1);
  });

  it('marks a chapter only when the quiz is passed', () => {
    recordQuizResult('rag', 1, 3);
    expect(loadUserProgress().completedTopics).toEqual([]);
    recordQuizResult('rag', 2, 3);
    expect(loadUserProgress().completedTopics).toEqual(['rag']);
  });

  it('survives broken or old saved data', () => {
    localStorage.setItem('modelmap_user_progress_v2', '{"completedLabs":["rag","rag","gone"],"streakDays":"x"}');
    expect(loadUserProgress()).toMatchObject({ completedLabs: ['rag'], completedTopics: [], streakDays: 0 });
  });
});

describe('pages', () => {
  it('reads back every address it writes', () => {
    for (const route of allRoutes()) expect(toPath(parseRoute(toPath(route)))).toBe(toPath(route));
    expect(parseRoute('/topic/rag/node/rag_query', '?subDiagram=rag_root')).toMatchObject({ topic: 'rag', node: 'rag_query', diagram: 'rag_root' });
  });
  it('treats unknown addresses as not found', () => {
    for (const p of ['/abc', '/topic/nope', '/labs/nope', '/topic', '/models/x', '/topic/rag/node', '/%E0%A4%A']) expect(parseRoute(p).page, p).toBe('notfound');
  });
  it('gives every page its own title, description and canonical', () => {
    const all = allRoutes().map(getSeo);
    for (const key of ['title', 'description', 'canonical'] as const) expect(new Set(all.map(s => s[key])).size, key).toBe(all.length);
  });
  it('has every lab and chapter in the course exactly once', () => {
    expect(LESSONS.filter(l => l.kind === 'lab').map(l => l.id).sort()).toEqual([...LAB_IDS].sort());
    expect(LESSONS.filter(l => l.kind === 'chapter').map(l => l.id).sort()).toEqual(CURRICULUM.map(c => c.slug).sort());
  });
  it('connects only steps that exist, and uses each step id once', async () => {
    const seen = new Set<string>();
    for (const t of CURRICULUM) for (const d of Object.values((await loadTopicDetails(t.slug)).subDiagrams)) {
      const ids = d.nodes.map(n => n.id);
      for (const id of ids) { expect(seen.has(id), id).toBe(false); seen.add(id); }
      for (const e of d.edges) expect(ids.includes(e.from) && ids.includes(e.to), `${e.from} to ${e.to}`).toBe(true);
    }
  });
  it('loads every chapter with a diagram and a quiz', async () => {
    for (const t of CURRICULUM) {
      const topic = await loadTopicDetails(t.slug);
      expect(topic.subDiagrams[t.rootDiagramId], t.slug).toBeTruthy();
      expect(topic.quiz!.length, t.slug).toBeGreaterThan(0);
      for (const q of topic.quiz!) expect(q.options[q.correctAnswerIndex]).toBeTruthy();
    }
  });
});

describe('model list', () => {
  it('has unique ids, and a source for every current model', () => {
    expect(new Set(MODELS.map(m => m.id)).size).toBe(MODELS.length);
    for (const m of MODELS) {
      if (m.status === 'current') expect(m.sourceUrl, m.name).toMatch(/^https:/);
      else expect(m.statusNote, m.name).toBeTruthy();
    }
  });
});
