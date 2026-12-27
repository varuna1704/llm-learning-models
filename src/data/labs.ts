export interface LabMeta {
  id: string;
  title: string;
  desc: string;
  /** True when the numbers come from the small model that runs on this page. */
  live: boolean;
}

export const LABS: LabMeta[] = [
  { id: 'tokenizer', title: 'Tokenizer', live: true, desc: 'Watch a sentence being joined, piece by piece, into the tokens a model reads.' },
  { id: 'embedding', title: 'Embeddings', live: true, desc: 'See how words with similar meanings end up close together.' },
  { id: 'positional', title: 'Positional encoding', live: true, desc: 'Turn the clock hands that tell a model which word came first.' },
  { id: 'attention', title: 'Self-attention', live: true, desc: 'Click a word to see which earlier words the model looks at.' },
  { id: 'multihead', title: 'Multi-head attention', live: true, desc: 'Compare what 8 attention heads look at in the same sentence.' },
  { id: 'transformer', title: 'Transformer block', live: true, desc: 'Ask the model for its best guess after every layer, and see it change its mind.' },
  { id: 'nexttoken', title: 'Next-token prediction', live: true, desc: 'Write a sentence with the model by choosing from its own guesses.' },
  { id: 'sampling', title: 'Sampling', live: true, desc: 'Move temperature, Top-K and Top-P and watch real chances change.' },
  { id: 'context', title: 'Context window', live: true, desc: 'Take away what the model can see, and find out what it forgets.' },
  { id: 'shrink', title: 'Shrink the model', live: true, desc: 'Round the model’s numbers to fewer bits until its stories fall apart.' },
  { id: 'prompting', title: 'Prompt engineering', live: false, desc: 'Compare four versions of a prompt, from vague to precise.' },
  { id: 'rag', title: 'RAG pipeline', live: false, desc: 'Ask a question and see which notes get picked for the prompt.' },
  { id: 'agent', title: 'Agent loop', live: false, desc: 'Run an agent one step at a time, and decide what it may do.' },
  { id: 'hallucination', title: 'Hallucination', live: true, desc: 'Ask the small model for facts it never learned, and see how sure it sounds.' },
  { id: 'security', title: 'Prompt injection', live: false, desc: 'Hide an order in a harmless email, then see which defences hold.' }
];

export const LAB_IDS = LABS.map(l => l.id);
