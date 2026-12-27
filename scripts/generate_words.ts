// Builds public/words.json for the Embeddings lab: real vectors for a few everyday words, and a flat map of them.
import { env, pipeline } from '@huggingface/transformers';
import fs from 'node:fs';
import path from 'node:path';

env.allowRemoteModels = false;
env.localModelPath = path.resolve('public/models') + '/';

const WORDS = ['king', 'queen', 'prince', 'palace', 'crown', 'cat', 'kitten', 'dog', 'puppy', 'lion', 'horse', 'laptop', 'software', 'website', 'robot', 'keyboard',
  'ring', 'necklace', 'silver', 'gold', 'bracelet', 'rice', 'bread', 'mango', 'tea', 'coffee', 'happy', 'sad', 'angry', 'excited', 'river', 'ocean', 'rain', 'mountain', 'train', 'bus', 'bicycle', 'airport'];
const embed = await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2', { dtype: 'q8' });
const vectors: number[][] = [];
for (const w of WORDS) vectors.push(Array.from((await embed(w, { pooling: 'mean', normalize: true })).data as Float32Array));

// Two main directions of the cloud of words (principal components), found by power iteration.
const dims = vectors[0].length;
const mean = Array.from({ length: dims }, (_, d) => vectors.reduce((a, v) => a + v[d], 0) / vectors.length);
const direction = (others: number[][]) => {
  let u = Array.from({ length: dims }, (_, d) => Math.sin(d * 1.7 + others.length));
  for (let round = 0; round < 300; round++) {
    const next = new Array<number>(dims).fill(0);
    for (const v of vectors) {
      const dot = v.reduce((a, x, d) => a + (x - mean[d]) * u[d], 0);
      v.forEach((x, d) => { next[d] += dot * (x - mean[d]); });
    }
    for (const o of others) { const dot = next.reduce((a, x, d) => a + x * o[d], 0); o.forEach((x, d) => { next[d] -= dot * x; }); }
    const size = Math.hypot(...next);
    u = next.map(x => x / size);
  }
  return u;
};
const a = direction([]);
const b = direction([a]);
const round = (xs: number[]) => xs.map(x => Number(x.toFixed(5)));
fs.writeFileSync('public/words.json', JSON.stringify({
  words: WORDS, dims, mean: round(mean), axes: [round(a), round(b)],
  vectors: Buffer.from(Int8Array.from(vectors.flat().map(v => Math.round(v * 127))).buffer).toString('base64')
}));
const at = (v: number[]) => [a, b].map(u => v.reduce((s, x, d) => s + (x - mean[d]) * u[d], 0).toFixed(2)).join(',');
console.log(WORDS.map((w, i) => `${w} ${at(vectors[i])}`).join(' | '), fs.statSync('public/words.json').size);
