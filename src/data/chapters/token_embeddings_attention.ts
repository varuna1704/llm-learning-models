import { chapter } from '../chapter';

export const tokenEmbeddingsAttentionTopic = chapter({
  id: 'token_embeddings_attention', slug: 'token-embeddings-attention', root: 'tea_root',
  title: 'Tokens, embeddings and attention',
  summary: 'How a model reads text: it cuts it into tokens, turns them into vectors and links them with attention.',
  steps: [
    {
      id: 'tea_tokenization', label: 'Cut into tokens', type: 'process',
      shortExplanation: 'Text is cut into pieces called tokens, and each piece becomes a number.',
      simpleExplanation: 'A model can’t read letters. It gets a list of numbers, like a shopping list written in item codes.',
      detailedExplanation: `A token is a word, a part of a word or a sign. The list of all pieces a model knows is its **vocabulary**. Common words are one token, rare words are built from several.

### How the list is made
**Byte-pair encoding** (BPE) starts with single characters. It finds the pair that appears together most often in the training text, joins it into a new piece and repeats this many thousand times.

### Example
\`\`\`python
import tiktoken

enc = tiktoken.get_encoding("o200k_base")
ids = enc.encode("Varuna builds AI")
print(ids)                               # a short list of whole numbers
print([enc.decode([i]) for i in ids])    # the piece behind each number
\`\`\`
tiktoken holds the vocabularies of OpenAI models. Other companies use their own, so its count is only an estimate for them.

### Why it matters to you
- You pay per token, and the context window is measured in tokens.
- In English a token is about ¾ of a word. Hindi and Marathi usually need more tokens for the same sentence.
- Models are clumsy with letters. "How many r's are in strawberry?" is hard when the word arrives as one or two numbers.`
    },
    {
      id: 'tea_embeddings', label: 'Turn into vectors', type: 'process',
      shortExplanation: 'Each token becomes a long list of numbers that places it on a map of meaning.',
      simpleExplanation: 'Words get addresses. "Ring" and "necklace" live in the same street, "bicycle" lives across town.',
      detailedExplanation: `The number of a token means nothing in itself: 291 is not close to 292. So each token has its own list of learned numbers, an **embedding**. In training, words that are used in similar ways move closer together.

### Two uses of the same word
- **Token embeddings** are the first layer inside a language model.
- **Text embeddings** turn a whole sentence into one vector. Search and RAG use these.

### Compare two sentences
\`\`\`python
from sentence_transformers import SentenceTransformer

model = SentenceTransformer("all-MiniLM-L6-v2")
a, b, c = model.encode(["How do I return a ring?", "I want my money back", "It is raining"])
print(model.similarity(a, b), model.similarity(a, c))   # the first is clearly higher
\`\`\`

### Common mistakes
- Comparing vectors from two different models. Each model has its own map.
- Expecting opposites to be far apart. "Hot" and "cold" are used in the same places, so they are quite close.`
    },
    {
      id: 'tea_attention', label: 'Look at other words', type: 'process',
      shortExplanation: 'Attention lets each token collect information from the tokens before it.',
      simpleExplanation: 'In "Tom lost his ball, he was sad", the word "he" has to find Tom. Attention does the finding.',
      detailedExplanation: `Each token makes three vectors:

| Vector | Think of it as |
| --- | --- |
| **Query** | What am I looking for? |
| **Key** | What do I have to offer? |
| **Value** | What do I pass on if you choose me? |

A query is compared with every earlier key. Good matches get a large share, and the values are mixed in those shares.

### The whole calculation
\`\`\`python
import numpy as np

def attention(Q, K, V):
    scores = Q @ K.T / np.sqrt(K.shape[-1])            # compare, keep the numbers moderate
    ahead = np.triu(np.ones_like(scores), k=1) == 1
    scores[ahead] = -np.inf                            # a token can't look into the future
    shares = np.exp(scores - scores.max(-1, keepdims=True))
    shares /= shares.sum(-1, keepdims=True)            # softmax: every row adds up to 1
    return shares @ V
\`\`\`

### Many heads
A layer does this several times side by side. Each **head** can look for something else: the word before, a name, the last verb.`
    },
    {
      id: 'tea_block', label: 'Repeat, layer by layer', type: 'llm',
      shortExplanation: 'Attention and a small network form one block. A model stacks many of them.',
      simpleExplanation: 'First the words talk to each other, then each one thinks for itself. Then the next round begins.',
      detailedExplanation: `After attention, a **feed-forward** network works on each token alone. Together they form one **transformer block**. The small model on this site has 5 blocks. Large ones often have several dozen.

Each block adds to the numbers instead of replacing them, so early information is not lost. After the last block, the vector of the last token is compared with the whole vocabulary. That gives a score for every possible next token.

### See it for yourself
The Transformer block lab shows the best guess after every layer. You can watch the model change its mind.

### Interview questions
- What are query, key and value?
- Why are the scores divided by the square root of the vector size?
- Why is a token not allowed to look ahead?`
    }
  ]
});
