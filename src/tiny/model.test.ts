import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { averageAttention, BOS, finishWord, guessesByLayer, pickNext, seededRandom, TinyModel, topCandidates } from './model';
import { readText } from './reading';

const bytes = fs.readFileSync('public/tiny/stories260k.bin');
const model = new TinyModel(new Uint8Array(bytes).buffer);
const sum = (xs: ArrayLike<number>) => Array.from(xs).reduce((a, b) => a + b, 0);

describe('the small model', () => {
  it('writes the same story as the original program', () => {
    // First sentences that llama2.c prints for this model at temperature 0 (see its doc/stories260K.md).
    const session = model.start();
    let step = session.read(BOS);
    let text = '';
    while (text.length < 185) {
      const [best] = topCandidates(model, step, 1);
      text += best.text;
      step = session.read(best.id);
    }
    expect(text.trim()).toMatch(/^Once upon a time, there was a little girl named Lily\. She loved to play outside in the park\. One day, she saw a big, red ball\. She wanted to play with it, but it was too high\./);
  });

  it('turns text into tokens and back', () => {
    for (const t of ['Tom had a red ball.', 'Zoë paid 5 €']) {
      const ids = model.encode(t);
      expect(ids.every(id => id >= 0 && id < model.vocabSize)).toBe(true);
      if (/^[ -~]+$/.test(t)) expect(ids.map(id => model.text(id)).join('')).toBe(` ${t}`);
    }
    expect(model.encode('   ')).toEqual([]);
  });

  it('gives chances and attention that add up to 1', () => {
    const { ids, session } = readText(model, 'Lily went to the park');
    const step = session.steps[ids.length];
    expect(sum(topCandidates(model, step, model.vocabSize).map(c => c.chance))).toBeCloseTo(1, 4);
    for (const layer of step.attention) for (const head of layer) expect(sum(head)).toBeCloseTo(1, 4);
    expect(sum(averageAttention(step))).toBeCloseTo(1, 4);
  });

  it('reads the same after a fork, and leaves the original alone', () => {
    const { ids, session } = readText(model, 'Tom went to the park with his');
    const before = topCandidates(model, session.steps[ids.length], 3);
    const copy = session.fork(3);
    ids.slice(2).forEach(id => copy.read(id));
    expect(topCandidates(model, copy.steps[ids.length], 3).map(c => c.id)).toEqual(before.map(c => c.id));
    expect(session.length).toBe(ids.length + 1);
    expect(before[0].text).toBe(' mom');
  });

  it('finishes a word that is split into tokens', () => {
    const { ids, session } = readText(model, 'Tim had a big red truck. He lost his');
    const [best] = topCandidates(model, session.steps[ids.length], 1);
    expect((best.text + finishWord(model, session, ids.length + 1, best.id)).trim()).toBe('truck');
  });

  it('ends its layer-by-layer guesses with the real answer', () => {
    const { ids, session } = readText(model, 'Once upon a');
    const step = session.steps[ids.length];
    const layers = guessesByLayer(model, step, 1);
    expect(layers).toHaveLength(model.layers + 1);
    expect(layers[model.layers][0].id).toBe(topCandidates(model, step, 1)[0].id);
    expect(layers[model.layers][0].text).toBe(' time');
  });

  it('tells the same story for the same seed', () => {
    const story = () => {
      const random = seededRandom(5);
      const { session, ids } = readText(model, 'One day');
      let step = session.steps[ids.length];
      return Array.from({ length: 20 }, () => { const c = pickNext(model, step, 0.8, 0.9, random); step = session.read(c.id); return c.id; });
    };
    expect(story()).toEqual(story());
  });

  it('rounds a copy, not itself', () => {
    const before = Array.from(model.embedding(300));
    const small = model.rounded(2);
    expect(new Set(Array.from(small.embedding(300)).map(v => v.toFixed(4).replace('-0.0000', '0.0000'))).size).toBeLessThanOrEqual(3);
    expect(Array.from(model.embedding(300))).toEqual(before);
  });
});
