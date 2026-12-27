import { chapter } from '../chapter';

export const modernModelsTopic = chapter({
  id: 'modern_models', slug: 'modern-models', root: 'modern_root',
  title: 'What changed inside newer models',
  summary: 'The transformer from 2017 is still the base. These four changes make today’s models faster, larger and able to read much more.',
  steps: [
    {
      id: 'modern_rope', label: 'Rotary positions', type: 'process',
      shortExplanation: 'The position of a word is stored by turning its numbers, not by adding a pattern to them.',
      simpleExplanation: 'Each word gets a small clock. The further along the sentence, the more the hands have turned.',
      detailedExplanation: `The 2017 paper added waves to each word. Most open models now use **rotary position embeddings** (RoPE). Pairs of numbers in the query and the key are turned by an angle that grows with the position.

### Why it matters
When two words are compared, only the difference between their angles counts. So "three words back" looks the same at the start and at the end of a long text.

### See it for yourself
The small model on this site uses RoPE. The Positional encoding lab shows its real clock hands.`
    },
    {
      id: 'modern_kv', label: 'KV cache and shared heads', type: 'memory',
      shortExplanation: 'The model keeps its notes on earlier words, so it does not have to read them again for every new token.',
      simpleExplanation: 'It writes down notes for each word once, then only makes notes for the newest word.',
      detailedExplanation: `Each new token looks back at all earlier ones. Their keys and values never change, so they are saved. This is the **KV cache**.

### Why it matters
Without it, writing 1,000 tokens would mean reading the whole text 1,000 times. With it, the first token is slow and the rest are quick. This is also why long chats need so much memory.

### Shared heads
To make the cache smaller, several query heads share one set of keys and values. That is **grouped-query attention**. The model on this site does it too: 8 query heads share 4 sets.

### Prompt caching
API providers use the same idea. If many requests start with the same long text, the saved notes are reused and that part costs less.

### Interview questions
- Why does the KV cache grow with the length of the text?
- Why is the first token slower than the ones after it?`
    },
    {
      id: 'modern_moe', label: 'Mixture of experts', type: 'llm',
      shortExplanation: 'A very large model that uses only a small part of itself for each token.',
      simpleExplanation: 'A big office where each question goes to the two people best suited to it, not to everyone.',
      detailedExplanation: `In a **mixture of experts** (MoE), the feed-forward part of a block is split into many smaller networks. A small router picks a few of them for each token.

### Reading the numbers
A model may list two sizes: total parameters and active parameters. The total decides how much memory you need. The active number has more to do with the speed.

### Common mistakes
- Thinking each expert has a human topic such as law or cooking. The split is learned and rarely that tidy.
- Assuming a model with few active parameters fits on a small computer. All the experts still have to be loaded.`
    },
    {
      id: 'modern_speed', label: 'Guess ahead', type: 'process',
      shortExplanation: 'A small fast model writes a few tokens ahead, and the large model checks them all at once.',
      simpleExplanation: 'A junior drafts the next few words. The expert reads them in one look and keeps the ones it agrees with.',
      detailedExplanation: `Checking several tokens takes about as long as writing one, because the checking happens side by side. **Speculative decoding** uses this. A small draft model guesses a few tokens, and the large model keeps those that fit its own chances.

### Why it matters
Done properly, the text has the same quality as the large model alone. It only arrives sooner.

### Try it yourself
- In the Next-token lab, find a place where one word has a chance above 95%. A draft model would get that one right almost every time.`
    }
  ]
});
