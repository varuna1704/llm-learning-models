// Builds public/search_index.json: the lesson texts plus their vectors, made with the same model the browser uses.
import { env, pipeline } from '@huggingface/transformers';
import fs from 'node:fs';
import path from 'node:path';
import { CURRICULUM_FULL } from './curriculum_full';
import { CURRICULUM, GLOSSARY } from '../src/data/curriculum';
import { TUTOR_QUESTIONS } from '../src/data/tutorQuestions';
import type { LessonDoc } from '../src/lib/search';

env.allowRemoteModels = false;
env.localModelPath = path.resolve('public/models') + '/';

const docs: LessonDoc[] = [];
for (const term of Object.values(GLOSSARY)) {
  docs.push({ type: 'glossary', id: term.id, title: term.term, short: term.definition, simple: term.details });
}
for (const chapter of CURRICULUM_FULL) {
  const meta = CURRICULUM.find(t => t.slug === chapter.slug);
  if (!meta) throw new Error(`Chapter "${chapter.slug}" is missing from the menu in curriculum.ts`);
  if (!chapter.subDiagrams[meta.rootDiagramId]) throw new Error(`"${meta.rootDiagramId}" is not a diagram in "${meta.slug}"`);
  docs.push({ type: 'topic', id: meta.slug, title: meta.title, topicTitle: meta.title, topicSlug: meta.slug, diagramId: meta.rootDiagramId, short: meta.summary });
  for (const [diagramId, diagram] of Object.entries(chapter.subDiagrams)) {
    for (const node of diagram.nodes) {
      docs.push({ type: 'node', id: node.id, title: node.label, topicTitle: meta.title, topicSlug: meta.slug, diagramId, short: node.shortExplanation, simple: node.simpleExplanation });
    }
  }
}
const known = new Set(docs.map(d => d.id));
for (const id of Object.keys(TUTOR_QUESTIONS)) if (!known.has(id)) throw new Error(`tutorQuestions.ts: "${id}" matches no lesson`);
docs.forEach(d => { if (TUTOR_QUESTIONS[d.id]) d.questions = TUTOR_QUESTIONS[d.id]; });

const embed = await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2', { dtype: 'q8' });
const owners: number[] = [];
const vectors: number[] = [];
let dims = 0;
for (const [i, doc] of docs.entries()) {
  const texts = [`${doc.title}. ${doc.short}`, ...(doc.simple ? [`${doc.title}. ${doc.simple}`] : []), ...(doc.questions || [])];
  for (const text of texts) {
    const out = await embed(text.toLowerCase(), { pooling: 'mean', normalize: true });
    const data = Array.from(out.data as Float32Array);
    dims = data.length;
    owners.push(i);
    vectors.push(...data.map(v => Math.round(v * 127)));
  }
}
fs.writeFileSync('public/search_index.json', JSON.stringify({ dims, docs, owners, vectors: Buffer.from(Int8Array.from(vectors).buffer).toString('base64') }));
console.log(`${docs.length} lessons, ${owners.length} vectors, ${Math.round(fs.statSync('public/search_index.json').size / 1024)} KB`);
