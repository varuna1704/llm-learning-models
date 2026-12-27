import { chapter } from '../chapter';

export const inferenceSamplingTopic = chapter({
  id: 'inference_sampling', slug: 'inference-sampling', root: 'sampling_root',
  title: 'How a model picks the next word',
  summary: 'How a model writes one token at a time, and what temperature, Top-P and streaming change.',
  steps: [
    {
      id: 'samp_logits', label: 'Scores become chances', type: 'llm',
      shortExplanation: 'The model gives every token in its vocabulary a score. Softmax turns the scores into chances.',
      simpleExplanation: 'Every word gets a number of lottery tickets. Good words get many, odd words very few.',
      detailedExplanation: `The raw scores are called **logits**. They can be any number. **Softmax** makes them positive and lets them add up to 100%.

### Example
\`\`\`python
import numpy as np

logits = np.array([2.0, 1.0, 0.1])
chances = np.exp(logits) / np.exp(logits).sum()
print(chances.round(2))     # [0.66 0.24 0.1 ]
\`\`\`

### Why it matters
A chance says how likely a word is in this place. It does not say whether the sentence is true.`
    },
    {
      id: 'samp_temp', label: 'Temperature and Top-P', type: 'process',
      shortExplanation: 'These settings decide how often a less likely word may win.',
      simpleExplanation: 'Temperature is the courage dial. At zero the model always plays safe.',
      detailedExplanation: `| Setting | What it does |
| --- | --- |
| **Temperature** | Divides the scores. Below 1 the favourite gets stronger, above 1 the field gets more even. |
| **Top-K** | Only the K likeliest tokens may win. |
| **Top-P** | Only the likeliest tokens that together reach P may win. |

### Example
\`\`\`python
def pick(logits, temperature=0.8, top_p=0.9):
    if temperature == 0:
        return int(np.argmax(logits))
    p = np.exp((logits - logits.max()) / temperature)
    p /= p.sum()
    order = np.argsort(-p)
    keep = order[: np.searchsorted(np.cumsum(p[order]), top_p) + 1]
    return int(np.random.choice(keep, p=p[keep] / p[keep].sum()))
\`\`\`

### Common mistakes
- Changing temperature and Top-P at the same time. Change one, or you won't know what helped.
- Expecting temperature 0 to give exactly the same text every time. It is close, but not guaranteed.
- Sending a temperature to a model that does not accept one. Several reasoning models ignore or refuse this setting.`
    },
    {
      id: 'samp_stream', label: 'Add it and repeat', type: 'output',
      shortExplanation: 'The chosen token joins the text, and the whole process runs again for the next one.',
      simpleExplanation: 'It writes one word, reads everything again and writes the next. It never plans the whole page in one go.',
      detailedExplanation: `This continues until the model picks a special end token or reaches your limit. Each token can be shown as soon as it exists, which is called **streaming**.

### Example
\`\`\`python
with client.messages.stream(
    model="claude-sonnet-5-6", max_tokens=300,
    messages=[{"role": "user", "content": "Tell me a short story."}],
) as stream:
    for text in stream.text_stream:
        print(text, end="", flush=True)
\`\`\`

### Why it matters
A reply that takes 8 seconds feels slow. The same reply feels quick when the first words appear after half a second.

### Interview questions
- What does temperature do to the scores?
- What is the difference between Top-K and Top-P?
- Why can one unlucky word change the rest of an answer?`
    }
  ]
});
