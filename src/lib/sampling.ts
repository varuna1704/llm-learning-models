export interface Candidate { token: string; score: number; used: number }
export interface SamplingSettings { temperature: number; topK: number; topP: number; penalty: number }

export function softmax(scores: number[], temperature = 1): number[] {
  const max = Math.max(...scores);
  const exp = scores.map(s => Math.exp((s - max) / temperature));
  const sum = exp.reduce((a, b) => a + b, 0);
  return exp.map(e => e / sum);
}

/** Frequency penalty, temperature, Top-K, then Top-P. Words that are cut get a chance of 0. */
export function sampleDistribution(candidates: Candidate[], { temperature, topK, topP, penalty }: SamplingSettings) {
  const scores = candidates.map(c => c.score - penalty * c.used);
  const probs = temperature < 0.05
    ? scores.map((s, i) => (i === scores.indexOf(Math.max(...scores)) && s === Math.max(...scores) ? 1 : 0))
    : softmax(scores, temperature);

  const order = probs.map((p, i) => ({ p, i })).sort((a, b) => b.p - a.p).slice(0, topK);
  const kept = new Set<number>();
  const kTotal = order.reduce((a, o) => a + o.p, 0);
  let sum = 0;
  for (const { p, i } of order) {
    if (p === 0) break;
    kept.add(i);
    sum += p / kTotal;
    if (sum >= topP - 1e-9) break;
  }
  const total = [...kept].reduce((a, i) => a + probs[i], 0);
  return candidates.map((c, i) => ({ token: c.token, chance: kept.has(i) ? probs[i] / total : 0 }));
}
