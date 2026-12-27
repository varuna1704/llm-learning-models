import { MODELS, MODELS_LAST_UPDATED, type AIModel } from '../data/models';

export interface LessonDoc {
  type: 'glossary' | 'topic' | 'node';
  id: string;
  title: string;
  topicTitle?: string;
  topicSlug?: string;
  diagramId?: string;
  short: string;
  simple?: string;
  questions?: string[];
}

export interface SearchIndex {
  dims: number;
  docs: LessonDoc[];
  owners: number[]; // owners[i] is the doc that vector i belongs to
  vectors: Int8Array;
}

export interface Match {
  doc: LessonDoc;
  score: number;
}

/** At or above this score the tutor answers. Between the two it only suggests lessons. Below, it says it doesn't know. */
export const SEMANTIC_THRESHOLD = 0.45;
export const SEMANTIC_MAYBE = 0.35;
export const KEYWORD_THRESHOLD = 0.6;
export const KEYWORD_MAYBE = 0.45;

export function decodeIndex(raw: { dims: number; docs: LessonDoc[]; owners: number[]; vectors: string }): SearchIndex {
  const bytes = Uint8Array.from(atob(raw.vectors), c => c.charCodeAt(0));
  return { dims: raw.dims, docs: raw.docs, owners: raw.owners, vectors: new Int8Array(bytes.buffer) };
}

export const cleanQuery = (q: string) => q.toLowerCase().replace(/[?!.]+$/g, '').replace(/\s+/g, ' ').trim();

/** Compares meaning. Each lesson has several vectors (text and example questions); its best one counts. */
export function semanticSearch(index: SearchIndex, query: ArrayLike<number>): Match[] {
  const best = new Float32Array(index.docs.length).fill(-1);
  for (let v = 0; v < index.owners.length; v++) {
    let dot = 0;
    const at = v * index.dims;
    for (let d = 0; d < index.dims; d++) dot += index.vectors[at + d] * query[d];
    dot /= 127;
    if (dot > best[index.owners[v]]) best[index.owners[v]] = dot;
  }
  return index.docs.map((doc, i) => ({ doc, score: best[i] })).sort((a, b) => b.score - a.score);
}

const STOP = new Set(('a an and are as at be been but by can could did do does each else for from get give had has have he her here him his how i if in into is it its just let like made make makes many may me might more most much must my new no not of on one or our out please put say should show so some tell than that the their them then there these they thing things this those to too two up us use used uses using very was way we were what when where which who why will with work works would you your explain about mean means difference between').split(' '));

const stem = (w: string) => {
  if (w.length > 5 && w.endsWith('ing')) return w.slice(0, -3).replace(/(.)\1$/, '$1');
  if (w.length > 4 && w.endsWith('ies')) return w.slice(0, -3) + 'y';
  if (w.length > 4 && w.endsWith('ed')) return w.slice(0, -2).replace(/(.)\1$/, '$1');
  if (w.length > 3 && w.endsWith('s') && !w.endsWith('ss')) return w.slice(0, -1);
  return w;
};

const words = (text: string) => (text.toLowerCase().match(/[a-z0-9]+/g) || []).filter(w => !STOP.has(w)).map(stem);

/**
 * Used while the language model is loading or if it can't load.
 * A question only matches when most of its important words are in the lesson, so unrelated questions get no answer.
 */
export function keywordSearch(docs: LessonDoc[], query: string): Match[] {
  const asked = [...new Set(words(query))];
  if (!asked.length) return [];
  const prepared = docs.map(doc => ({
    doc,
    title: new Set(words(doc.title)),
    body: new Set(words([doc.title, doc.short, doc.simple, ...(doc.questions || [])].join(' ')))
  }));
  const weight = (w: string) => {
    const n = prepared.filter(p => p.body.has(w)).length;
    return Math.log(1 + docs.length / (n + 0.5));
  };
  const weights = asked.map(weight);
  const total = weights.reduce((a, b) => a + b, 0);
  return prepared
    .map(({ doc, title, body }) => {
      let score = 0;
      asked.forEach((w, i) => { if (body.has(w)) score += weights[i]; });
      score /= total;
      // Of two lessons with the same words, prefer the one that is named after them.
      const named = title.size ? asked.filter(w => title.has(w)).length / title.size : 0;
      return { doc, score: score + named * 0.2 };
    })
    .sort((a, b) => b.score - a.score);
}

const money = (n: number) => `$${n.toFixed(2)}`;
export const formatContext = (thousands: number) =>
  thousands >= 1000 ? `${Number((thousands / 1000).toFixed(1))}M tokens` : `${thousands}K tokens`;

/** Questions about real models are answered from the model list, not from the lessons. */
export function answerFromModels(query: string, models: AIModel[] = MODELS): string | null {
  const q = cleanQuery(query);
  const squash = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');

  const named = models
    .filter(m => {
      const name = squash(m.name.replace(/\(.*\)/, ''));
      return name.length > 3 ? squash(q).includes(name) : q.split(/[^a-z0-9-]+/).includes(name);
    })
    .sort((a, b) => b.name.length - a.name.length)[0];
  if (named) {
    const facts = [
      `**${named.name}** is made by ${named.provider}. ${named.whyItMatters}`,
      named.statusNote,
      named.contextWindow ? `Context window: ${formatContext(named.contextWindow)}.` : '',
      named.pricePerMillionInput !== undefined && named.pricePerMillionOutput !== undefined
        ? `Price per million tokens: ${money(named.pricePerMillionInput)} in, ${money(named.pricePerMillionOutput)} out.` : ''
    ];
    return facts.filter(Boolean).join('\n\n');
  }

  if (!/\b(models?|llms?|ai)\b/.test(q)) return null;
  const current = models.filter(m => m.status === 'current');
  const checked = `Checked ${MODELS_LAST_UPDATED}. Prices change, so open the provider’s page before you decide.`;

  if (/\b(cheap|cheapest|lowest price|low cost|least expensive|affordable)\b/.test(q)) {
    const priced = current.filter(m => m.pricePerMillionInput !== undefined && m.pricePerMillionOutput !== undefined)
      .sort((a, b) => (a.pricePerMillionInput! + a.pricePerMillionOutput!) - (b.pricePerMillionInput! + b.pricePerMillionOutput!))
      .slice(0, 3);
    return `The lowest-priced current models on our list, per million tokens:\n\n${priced.map(m => `- **${m.name}**: ${money(m.pricePerMillionInput!)} in, ${money(m.pricePerMillionOutput!)} out`).join('\n')}\n\nOpen-weight models have no token price if you run them yourself, but you pay for the hardware.\n\n${checked}`;
  }
  if (/\b(largest|biggest|longest|most)\b.*\b(context|memory)\b/.test(q)) {
    const max = Math.max(...current.map(m => m.contextWindow || 0));
    const top = current.filter(m => (m.contextWindow || 0) >= 1000).map(m => m.name);
    return `The largest context windows on our list are about ${formatContext(Math.min(max, 1000))}. These models offer it:\n\n${top.map(n => `- ${n}`).join('\n')}\n\n${checked}`;
  }
  return null;
}
