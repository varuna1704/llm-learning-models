import { chapter } from '../chapter';

export const runningModelsTopic = chapter({
  id: 'running_models', slug: 'running-models', root: 'run_root',
  title: 'Running a model yourself',
  summary: 'How much memory a model needs, what quantization does to it and when an API is the better choice.',
  steps: [
    {
      id: 'run_memory', label: 'Will it fit?', type: 'concept',
      shortExplanation: 'Multiply the number of parameters by the bytes used for each one.',
      simpleExplanation: 'Count the numbers in the model and how much space each number takes.',
      detailedExplanation: `| Format | Bytes per number | A model with 8 billion parameters |
| --- | --- | --- |
| 16-bit | 2 | 16 GB |
| 8-bit | 1 | 8 GB |
| 4-bit | 0.5 | 4 GB |

Add some space for the KV cache. It grows with the length of the text and the number of users.

### See it for yourself
The model on this site has 260,032 parameters stored in 8 bits. Its file is about 280 KB, smaller than many photos.`
    },
    {
      id: 'run_quant', label: 'Quantization', type: 'process',
      shortExplanation: 'Store each number with fewer digits. The model gets smaller and faster, and a little less exact.',
      simpleExplanation: 'Write 3.14 instead of 3.14159265. Mostly you won’t notice, until you round too far.',
      detailedExplanation: `The weights are rounded to a small set of values. With 8 bits there are 256 of them, with 4 bits only 16. Methods used in practice keep a separate scale for each small group of numbers, so the rounding hurts less.

### See it for yourself
Open the **Shrink the model** lab. It rounds the real model on this site to 6, 4, 3 or 2 bits while you read what it writes.

### Names you will meet
- **GGUF**: a file format used by llama.cpp and Ollama.
- **Q4_K_M**: a common 4-bit mix, and a sensible first try.
- **AWQ** and **GPTQ**: methods made for graphics cards.`
    },
    {
      id: 'run_local', label: 'On your computer', type: 'tool',
      shortExplanation: 'Tools such as Ollama and LM Studio download a model and give you a local address to call.',
      simpleExplanation: 'You install one app, choose a model and chat with it, even without internet.',
      detailedExplanation: `### Example with Ollama
\`\`\`python
import requests

reply = requests.post("http://localhost:11434/api/chat", json={
    "model": "llama3.1",
    "messages": [{"role": "user", "content": "Explain RAG in one sentence."}],
    "stream": False,
})
print(reply.json()["message"]["content"])
\`\`\`

### In the browser
Small models can also run inside a web page, as the tutor and the story model on this site do. The visitor's text never leaves their device.`
    },
    {
      id: 'run_serve', label: 'API or your own server', type: 'process',
      shortExplanation: 'An API is cheaper until your use is high and steady, or your data must not leave.',
      simpleExplanation: 'Take a taxi for a few trips. Buy a car if you drive all day.',
      detailedExplanation: `A graphics card in the cloud costs the same whether it is busy or idle. An API costs nothing while nobody is using it.

### Run it yourself when
- The data is not allowed to leave your systems.
- You have steady, high use.
- You need a model you tuned yourself.

### Serving many people
Tools such as **vLLM** put requests from different people into the same batch and add new ones as others finish. This is called **continuous batching**.

### Two speeds to measure
- **Time to first token**: how long until something appears.
- **Tokens per second**: how fast the rest arrives.`
    }
  ]
});
