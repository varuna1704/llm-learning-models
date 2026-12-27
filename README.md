# ModelMap

**[llm-learning-models.vercel.app](https://llm-learning-models.vercel.app)** · See how a language model thinks, then learn how to build with one.

![A small language model writes a story. The word "They" is chosen, and the words it looked at are marked in yellow.](screenshots/home.png)

A real language model runs on the first page. Touch any word it wrote to see which earlier words it looked at and what it nearly said instead. Click another word and the story continues from there.

## What is inside

- **21 short chapters** in five parts: how a model reads, how it writes, how it is made, building with models, and trusting the result. Each has a diagram, code and a quiz.
- **15 labs.** In 11 of them the numbers are real, not examples. Look inside attention heads, watch the guess change layer by layer, or round the model to 2 bits until its stories fall apart.
- **A tutor** that searches the lessons by meaning. It runs in the browser, and questions are not sent to an AI service.
- **A list of current AI models** with prices, context sizes and a source for each.

The course was updated in December 2026 with chapters on training, reasoning models, context engineering, MCP, fine-tuning, multimodal models and running a model yourself.

| | |
| --- | --- |
| ![A chapter with its diagram](screenshots/diagram.png) | ![The Transformer block lab](screenshots/lab.png) |

## How the model runs in the browser

`src/tiny/model.ts` is a complete transformer in one file: tokenizer, rotary positions, grouped-query attention, KV cache and sampling, without a library. It loads [stories260K](https://huggingface.co/karpathy/tinyllamas) by Andrej Karpathy, a model with 260,032 parameters that was trained on short children's stories. Stored in 8 bits, it is 280 KB. A test compares its output with the original C program.

The tutor uses `all-MiniLM-L6-v2` (23 MB, loaded only when someone opens it) through Transformers.js.

## Run it

You need Node.js 22 or newer.

```bash
npm install
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm run build` | Builds the site and one HTML page per address |
| `npm test` | Unit tests |
| `npm run test:e2e` | Browser tests against the real build |
| `npm run build-embeddings` | Rebuilds the tutor's index. Run it after changing a lesson |
| `npm run screenshots` | Updates the pictures in this file and the share picture |

## Where things are

| Folder | Content |
| --- | --- |
| `src/tiny` | The small language model and the views that show its insides |
| `src/data/chapters` | The lessons |
| `src/data/course.ts` | The order of the course |
| `src/data/models.ts` | The model list |
| `src/components/labs` | The labs |

Built with React, TypeScript and Vite. Made by [Varuna Nikam](https://varuna-nikam.vercel.app/).

## Licence

MIT. The stories260K model and `all-MiniLM-L6-v2` belong to their authors and are shared under the MIT and Apache 2.0 licences.
