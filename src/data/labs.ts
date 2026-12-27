export interface LabMeta {
  id: string;
  title: string;
  category: 'Text in' | 'Inside the model' | 'Text out' | 'Building with it' | 'Keeping it safe';
  desc: string;
}

export const LABS: LabMeta[] = [
  { id: 'tokenizer', title: 'Tokenizer', category: 'Text in', desc: 'Split a sentence into tokens and see the number each token becomes.' },
  { id: 'embedding', title: 'Embeddings', category: 'Text in', desc: 'See how words with similar meanings sit close together on a map.' },
  { id: 'positional', title: 'Positional encoding', category: 'Text in', desc: 'Find out how a model knows which word came first.' },
  { id: 'attention', title: 'Self-attention', category: 'Inside the model', desc: 'Click a word to see which other words it looks at.' },
  { id: 'multihead', title: 'Multi-head attention', category: 'Inside the model', desc: 'Compare what four attention heads focus on in one sentence.' },
  { id: 'transformer', title: 'Transformer block', category: 'Inside the model', desc: 'Take one block apart: attention, normalisation and feed-forward.' },
  { id: 'nexttoken', title: 'Next-token prediction', category: 'Text out', desc: 'Turn raw scores into the chance of each next word.' },
  { id: 'sampling', title: 'Sampling', category: 'Text out', desc: 'Move temperature, Top-K and Top-P and watch the chances change.' },
  { id: 'context', title: 'Context window', category: 'Text out', desc: 'Fill the window and see which words get forgotten.' },
  { id: 'prompting', title: 'Prompt engineering', category: 'Building with it', desc: 'Compare four versions of a prompt, from vague to precise.' },
  { id: 'rag', title: 'RAG pipeline', category: 'Building with it', desc: 'Ask a question and see which notes get picked for the prompt.' },
  { id: 'agent', title: 'Agent loop', category: 'Building with it', desc: 'Step through an agent that thinks, uses a tool and answers.' },
  { id: 'hallucination', title: 'Hallucination', category: 'Keeping it safe', desc: 'See why a model can sound sure and still be wrong.' },
  { id: 'security', title: 'Prompt injection', category: 'Keeping it safe', desc: 'Watch an injection attack, then see the defence.' }
];

export const LAB_IDS = LABS.map(l => l.id);
