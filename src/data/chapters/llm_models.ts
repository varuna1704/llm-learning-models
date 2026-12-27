import type { Topic } from '../curriculum';

export const llmModelsTopic: Topic = {
  id: 'llm_models',
  title: 'Kinds of AI model',
  slug: 'llm-models',
  summary: 'Learn the classifications of modern frontier models, their stable taxonomy, and current state-of-the-art snapshots.',
  rootDiagramId: 'models_root',
  subDiagrams: {
    models_root: {
      id: 'models_root',
      title: 'LLM Classification Taxonomy',
      nodes: [
        {
          id: 'models_start',
          label: 'Four questions to ask',
          x: 50,
          y: 150,
          width: 160,
          height: 70,
          type: 'concept',
          shortExplanation: 'Model names change every month. These four questions stay the same.',
          simpleExplanation: 'Like choosing a vehicle: first decide between a van, a scooter and a truck, then look at brands.',
          detailedExplanation: `| Question | Why it matters |
| --- | --- |
| Can I download it? | Privacy, cost and freedom to change it |
| How large is it? | Price, speed and where it can run |
| What can it read? | Text only, or also pictures, sound and video |
| Can it think first? | Better on hard problems, slower and dearer on easy ones |

### How to choose
- Write down 20 real examples of your task.
- Try a small, cheap model first.
- Move up only if it fails on examples that matter.

### Common mistakes
- Picking the model at the top of a public ranking. Your task is not in that ranking.
- Tying your code to one name. Keep the model name in one setting, so you can change it in a minute.`
        },
        {
          id: 'models_closed',
          label: 'Closed models (API)',
          x: 270,
          y: 50,
          width: 160,
          height: 70,
          type: 'llm',
          shortExplanation: 'Commercial models accessed exclusively via web APIs.',
          simpleExplanation: 'AI models run by big companies on their supercomputers. You pay per word and access them over the internet.',
          detailedExplanation: `Closed-source models (e.g., GPT, Claude and Gemini) are hosted by providers who keep weights private and charge per input/output token.

### Examples (checked 27 December 2026)
| Model | Provider | Input ($/M tokens) | Output ($/M tokens) | Good for |
| --- | --- | --- | --- | --- |
| **Claude Sonnet 5.6** | Anthropic | $2.00 | $10.00 | Coding and agents at a mid price |
| **GPT-6.2 Sol** | OpenAI | $2.00 | $10.00 | General work at a mid price |
| **Gemini 3.8 Flash** | Google | $0.75 | $3.75 | Text, image, audio and video input |

Prices change often. The Models page lists more models and links to each provider's own price page.

### Code Example (Syntax)
\`\`\`python
# Initializing a closed-source frontier model
from anthropic import Anthropic
client = Anthropic(api_key="sk-...")
response = client.messages.create(
    model="claude-sonnet-5-6",
    max_tokens=200,
    messages=[{"role": "user", "content": "Hello"}]
)
\`\`\``
        },
        {
          id: 'models_open',
          label: 'Open-weight models',
          x: 270,
          y: 250,
          width: 160,
          height: 70,
          type: 'llm',
          shortExplanation: 'Models whose parameters are open for download and local hosting.',
          simpleExplanation: 'AIs where you can download the actual brain files and run them on your own computer for free.',
          detailedExplanation: `Open-weights models (e.g., Qwen, Muse Glimmer, Llama) allow complete access to network weights, enabling private hosting, fine-tuning, and zero-data-leakage compliance.

### Examples (checked 27 December 2026)
| Model | Provider | Size | Good for |
| --- | --- | --- | --- |
| **Muse Glimmer** | Meta | 30 billion parameters | Local agents on one graphics card |
| **Qwen3.8-27B** | Alibaba | 27 billion parameters | Text, image and video on your own hardware |
| **Llama 3.1 8B** | Meta | 8 billion parameters | Small and older, but easy to run on a laptop |

### Code Example (Local Run)
\`\`\`python
# Running local Llama 3.1 via Ollama
import requests

response = requests.post(
    "http://localhost:11434/api/generate",
    json={"model": "llama3.1", "prompt": "Why is the sky blue?"}
)
print(response.json()["response"])
\`\`\``
        },
        {
          id: 'models_reasoning',
          label: 'Reasoning models',
          x: 480,
          y: 150,
          width: 160,
          height: 70,
          type: 'process',
          shortExplanation: 'Models that output chain-of-thought steps before answering.',
          simpleExplanation: 'AIs that take a deep breath and think step-by-step behind the scenes before showing you the answer.',
          detailedExplanation: `Reasoning models (e.g., OpenAI o1 and DeepSeek-R1) generate silent, structured reasoning steps (Chain-of-Thought) before writing the final output. This allows them to self-correct and solve complex math, logic, and coding problems.

### Key Takeaway
**IMPORTANT**: You do not need to learn every new LLM name. Learn the Transformer fundamentals. Modern models are just advanced layers on top of the same self-attention and matrix mechanics.

### How it started
- **OpenAI o1** (2024) made this style of model well known. It has since been retired.
- **DeepSeek-R1** (2025) showed the same idea with open weights.
- Today most leading models can think before they answer, so "reasoning" is often a setting and not a separate model.`
        }
      ],
      edges: [
        { from: 'models_start', to: 'models_closed', animated: true },
        { from: 'models_start', to: 'models_open', animated: true },
        { from: 'models_closed', to: 'models_reasoning', animated: true },
        { from: 'models_open', to: 'models_reasoning', animated: true }
      ]
    }
  }
};
