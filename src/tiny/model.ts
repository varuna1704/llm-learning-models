/**
 * A complete language model in one file: karpathy's stories260K (MIT licence), about 260,000 numbers,
 * trained on short children's stories. Every chance and every attention share on this site comes from here.
 */
export interface Step {
  /** Token the model has just read. */
  id: number;
  /** Raw score for each token in the vocabulary, for the place after this one. */
  logits: Float32Array;
  /** attention[layer][head][earlier position]: shares that add up to 1. */
  attention: Float32Array[][];
  /** The token's numbers before the first layer and after each one. */
  stages: Float32Array[];
}

export interface Candidate { id: number; text: string; chance: number }

type Matrix = Float32Array;

const FILE = '/tiny/stories260k.bin';
export const BOS = 1;
const EOS = 2;

export class TinyModel {
  readonly dim: number; readonly hidden: number; readonly layers: number; readonly heads: number;
  readonly kvHeads: number; readonly vocabSize: number; readonly maxLength: number; readonly parameters: number;
  readonly pieces: string[];
  private readonly rank: number[];
  private readonly ids = new Map<string, number>();
  private readonly t: Record<string, Matrix> = {};

  constructor(file: ArrayBuffer) {
    const [dim, hidden, layers, heads, kv, vocab, length, textBytes] = new Int32Array(file, 0, 8);
    this.dim = dim; this.hidden = hidden; this.layers = layers; this.heads = heads;
    this.kvHeads = kv; this.vocabSize = vocab; this.maxLength = length;
    const vocabulary: [string, number][] = JSON.parse(new TextDecoder().decode(new Uint8Array(file, 32, textBytes)));
    this.pieces = vocabulary.map(v => v[0]);
    this.rank = vocabulary.map(v => v[1]);
    this.pieces.forEach((p, i) => { if (!this.ids.has(p)) this.ids.set(p, i); });

    const kvDim = kv * (dim / heads);
    const shapes: [string, number, number][] = [
      ['emb', vocab, dim], ['normAtt', layers, dim], ['wq', layers * dim, dim], ['wk', layers * kvDim, dim], ['wv', layers * kvDim, dim],
      ['wo', layers * dim, dim], ['normFfn', layers, dim], ['w1', layers * hidden, dim], ['w2', layers * dim, hidden], ['w3', layers * hidden, dim], ['normOut', 1, dim]
    ];
    let at = 32 + textBytes;
    let total = 0;
    for (const [name, rows, cols] of shapes) {
      const scale = new Float32Array(file, at, rows);
      at += rows * 4;
      const small = new Int8Array(file, at, rows * cols);
      at += Math.ceil((rows * cols) / 4) * 4;
      const full = new Float32Array(rows * cols);
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) full[r * cols + c] = small[r * cols + c] * scale[r];
      this.t[name] = full;
      total += rows * cols;
    }
    this.parameters = total;
  }

  /** The numbers a token turns into before anything else happens to it. */
  embedding(id: number): Float32Array {
    return this.t.emb.slice(id * this.dim, (id + 1) * this.dim);
  }

  /** Text of a token as it appears in a sentence. */
  text(id: number): string {
    if (id === BOS || id === EOS) return '';
    const p = this.pieces[id];
    const byte = /^<0x([0-9A-F]{2})>$/.exec(p);
    return byte ? String.fromCharCode(parseInt(byte[1], 16)) : p;
  }

  /** Byte-pair encoding: start from single characters, then keep joining the best-known pair. */
  encode(input: string, trace?: (ids: number[]) => void): number[] {
    const text = input.replace(/\s+/g, ' ').trim();
    if (!text) return [];
    let ids: number[] = [];
    for (const ch of ' ' + text) {
      const id = this.ids.get(ch);
      if (id !== undefined) ids.push(id);
      else for (const b of new TextEncoder().encode(ch)) ids.push(b + 3);
    }
    trace?.(ids);
    for (;;) {
      let best = -Infinity, at = -1, joined = -1;
      for (let i = 0; i < ids.length - 1; i++) {
        const id = this.ids.get(this.pieces[ids[i]] + this.pieces[ids[i + 1]]);
        if (id !== undefined && this.rank[id] > best) { best = this.rank[id]; at = i; joined = id; }
      }
      if (at < 0) return ids;
      ids = [...ids.slice(0, at), joined, ...ids.slice(at + 2)];
      trace?.(ids);
    }
  }

  start(): Session { return new Session(this); }

  /** A copy whose numbers are rounded to a few bits, one scale per row. Used by the "Shrink the model" lab. */
  rounded(bits: number): TinyModel {
    const copy: TinyModel = Object.create(TinyModel.prototype);
    Object.assign(copy, this);
    const levels = 2 ** (bits - 1) - 1;
    (copy as unknown as { t: Record<string, Matrix> }).t = Object.fromEntries(Object.entries(this.t).map(([name, w]) => {
      if (name.startsWith('norm')) return [name, w];
      const cols = name === 'w2' ? this.hidden : this.dim;
      const out = new Float32Array(w.length);
      for (let r = 0; r < w.length; r += cols) {
        let max = 1e-9;
        for (let c = 0; c < cols; c++) max = Math.max(max, Math.abs(w[r + c]));
        const scale = max / levels;
        for (let c = 0; c < cols; c++) out[r + c] = Math.round(w[r + c] / scale) * scale;
      }
      return [name, out];
    }));
    return copy;
  }

  /** @internal */
  weights(name: string): Matrix { return this.t[name]; }
}

const multiply = (out: Float32Array, m: Matrix, offset: number, x: Float32Array) => {
  const cols = x.length;
  for (let r = 0; r < out.length; r++) {
    let sum = 0;
    for (let c = 0, k = offset + r * cols; c < cols; c++) sum += m[k + c] * x[c];
    out[r] = sum;
  }
};

const rmsNorm = (x: Float32Array, m: Matrix, offset: number) => {
  let sum = 0;
  for (const v of x) sum += v * v;
  const scale = 1 / Math.sqrt(sum / x.length + 1e-5);
  return x.map((v, i) => v * scale * m[offset + i]);
};

export function softmaxInPlace(x: Float32Array) {
  let max = -Infinity, sum = 0;
  for (const v of x) if (v > max) max = v;
  for (let i = 0; i < x.length; i++) sum += x[i] = Math.exp(x[i] - max);
  for (let i = 0; i < x.length; i++) x[i] /= sum;
  return x;
}

/** Compares a token's numbers with every word in the vocabulary. */
export function scores(m: TinyModel, x: Float32Array): Float32Array {
  const out = new Float32Array(m.vocabSize);
  multiply(out, m.weights('emb'), 0, rmsNorm(x, m.weights('normOut'), 0));
  return out;
}

/** One text being read. It keeps the keys and values of earlier tokens, so each new token is quick (the KV cache). */
export class Session {
  readonly steps: Step[] = [];
  private readonly keys: Float32Array[][];
  private readonly values: Float32Array[][];
  private readonly m: TinyModel;

  constructor(m: TinyModel) {
    this.m = m;
    this.keys = Array.from({ length: m.layers }, () => []);
    this.values = Array.from({ length: m.layers }, () => []);
  }

  get length() { return this.steps.length; }
  get isFull() { return this.length >= this.m.maxLength; }

  /** Forget everything after this many tokens. */
  rewind(length: number) {
    this.steps.length = Math.min(this.steps.length, length);
    for (const l of [...this.keys, ...this.values]) l.length = Math.min(l.length, length);
  }

  /** A copy up to this many tokens, to try something out without changing the original. */
  fork(length: number): Session {
    const copy = new Session(this.m);
    copy.steps.push(...this.steps.slice(0, length));
    this.keys.forEach((k, l) => copy.keys[l].push(...k.slice(0, length)));
    this.values.forEach((v, l) => copy.values[l].push(...v.slice(0, length)));
    return copy;
  }

  read(id: number): Step {
    const { m } = this;
    const { dim, hidden, heads, kvHeads } = m;
    const size = dim / heads, kvDim = kvHeads * size, shared = heads / kvHeads, pos = this.length;
    const x = m.embedding(id);
    const attention: Float32Array[][] = [];
    const stages = [x.slice()];

    const rotate = (v: Float32Array) => {
      for (let i = 0; i < v.length; i += 2) {
        const angle = pos / Math.pow(10000, (i % size) / size), c = Math.cos(angle), s = Math.sin(angle);
        const a = v[i], b = v[i + 1];
        v[i] = a * c - b * s;
        v[i + 1] = a * s + b * c;
      }
    };

    for (let l = 0; l < m.layers; l++) {
      const h = rmsNorm(x, m.weights('normAtt'), l * dim);
      const q = new Float32Array(dim), k = new Float32Array(kvDim), v = new Float32Array(kvDim);
      multiply(q, m.weights('wq'), l * dim * dim, h);
      multiply(k, m.weights('wk'), l * kvDim * dim, h);
      multiply(v, m.weights('wv'), l * kvDim * dim, h);
      rotate(q); rotate(k);
      this.keys[l][pos] = k;
      this.values[l][pos] = v;

      const mixed = new Float32Array(dim);
      attention.push(Array.from({ length: heads }, (_, head) => {
        const kvStart = Math.floor(head / shared) * size;
        const shares = new Float32Array(pos + 1);
        for (let p = 0; p <= pos; p++) {
          let score = 0;
          for (let i = 0; i < size; i++) score += q[head * size + i] * this.keys[l][p][kvStart + i];
          shares[p] = score / Math.sqrt(size);
        }
        softmaxInPlace(shares);
        for (let p = 0; p <= pos; p++) for (let i = 0; i < size; i++) mixed[head * size + i] += shares[p] * this.values[l][p][kvStart + i];
        return shares;
      }));
      const out = new Float32Array(dim);
      multiply(out, m.weights('wo'), l * dim * dim, mixed);
      for (let i = 0; i < dim; i++) x[i] += out[i];

      const f = rmsNorm(x, m.weights('normFfn'), l * dim);
      const a = new Float32Array(hidden), b = new Float32Array(hidden);
      multiply(a, m.weights('w1'), l * hidden * dim, f);
      multiply(b, m.weights('w3'), l * hidden * dim, f);
      for (let i = 0; i < hidden; i++) a[i] = (a[i] / (1 + Math.exp(-a[i]))) * b[i];
      multiply(out, m.weights('w2'), l * hidden * dim, a);
      for (let i = 0; i < dim; i++) x[i] += out[i];
      stages.push(x.slice());
    }

    const step = { id, logits: scores(m, x), attention, stages };
    this.steps.push(step);
    return step;
  }
}

/** The likeliest next tokens, with their chances at this temperature. */
export function topCandidates(m: TinyModel, step: Step, count: number, temperature = 1): Candidate[] {
  const chances = softmaxInPlace(step.logits.map(v => v / Math.max(temperature, 0.01)));
  return Array.from(chances, (chance, id) => ({ id, chance, text: m.text(id) }))
    .sort((a, b) => b.chance - a.chance).slice(0, count);
}

/** What the guess would be if the model stopped after each layer. */
export const guessesByLayer = (m: TinyModel, step: Step, count: number) =>
  step.stages.map(x => topCandidates(m, { ...step, logits: scores(m, x) }, count));

/** A token can be part of a word. This follows the likeliest path to the end of that word. */
export function finishWord(m: TinyModel, session: Session, length: number, id: number): string {
  if (!/[a-z]$/i.test(m.text(id))) return '';
  const trial = session.fork(length);
  let step = trial.read(id);
  let rest = '';
  for (let i = 0; i < 6; i++) {
    const [next] = topCandidates(m, step, 1);
    if (!/^[a-z']+$/i.test(next.text)) return rest;
    rest += next.text;
    step = trial.read(next.id);
  }
  return rest;
}

/** Average attention of all heads (or some of them). Place 0 is the start marker. */
export function averageAttention(step: Step, layers?: number[]): Float32Array {
  const chosen = step.attention.filter((_, l) => !layers || layers.includes(l)).flat();
  const out = new Float32Array(chosen[0].length);
  for (const head of chosen) head.forEach((v, i) => { out[i] += v / chosen.length; });
  return out;
}

/** Picks one token by its chance. Only tokens inside the top share (topP) can win. */
export function pickNext(m: TinyModel, step: Step, temperature: number, topP: number, random: () => number): Candidate {
  const all = topCandidates(m, step, m.vocabSize, temperature).filter(c => c.id > BOS);
  let share = 0;
  const kept: Candidate[] = [];
  for (const c of all) { kept.push(c); share += c.chance; if (share >= topP) break; }
  let r = random() * share;
  return kept.find(c => (r -= c.chance) <= 0) ?? kept[0];
}

export const isEnd = (id: number) => id === BOS || id === EOS;

/** Repeatable random numbers, so the first story is the same for everyone. */
export function seededRandom(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

let loading: Promise<TinyModel> | null = null;
export function loadTinyModel(): Promise<TinyModel> {
  loading ??= fetch(FILE)
    .then(r => { if (!r.ok) throw new Error(`Model file: ${r.status}`); return r.arrayBuffer(); })
    .then(buffer => new TinyModel(buffer))
    .catch(err => { loading = null; throw err; });
  return loading;
}
