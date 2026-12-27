# ModelMap

Learn how large language models work, with 13 clickable diagrams, 14 small interactive labs, a quiz for each chapter and a tutor that searches the lessons.

**Live site:** https://llm-learining-models.vercel.app

![The learning map on the homepage](screenshots/home.png)

## What it does

- **Learning map.** One route through every lab and chapter. Finished stops are filled in.
- **Diagrams.** Click a step to read it in simple or detailed form. There is also a list view.
- **Labs.** Tokenizer, embeddings, attention, sampling, RAG, agents, prompt injection and more. They are simplified teaching examples, not real models, and each lab says what is simplified.
- **Tutor.** Finds the lesson that best matches your question. A small language model (`all-MiniLM-L6-v2`) runs in the browser, so questions are not sent to an AI service. If the model can't load, the tutor uses word search. If the lessons don't cover a question, it says so.
- **AI models.** Current models with price, context size and a link to the source, plus older models marked as retired.
- **Progress.** Labs, quizzes, badges and days in a row, saved in your browser only.

| | |
|---|---|
| ![A diagram step](screenshots/diagram.png) | ![A quiz](screenshots/quiz.png) |
| ![The sampling lab](screenshots/lab.png) | ![The tutor](screenshots/tutor.png) |

## Run it

You need [Node.js](https://nodejs.org/) 22 or newer.

```bash
git clone https://github.com/varuna1704/llm-learning-models.git
cd llm-learning-models
npm install
npm run dev
```

Then open http://localhost:5173.

| Command | What it does |
|---|---|
| `npm run build` | Builds the site into `dist/`, with one HTML file per page for search engines |
| `npm run preview` | Shows the built site |
| `npm test` | Unit tests |
| `npm run test:e2e` | Browser tests. Run `npx playwright install chromium` once first |
| `npm run lint` | Code checks |
| `npm run build-embeddings` | Rebuilds the tutor's search data. **Run this after you change any lesson, glossary term or tutor question** |

## Where things are

| Path | What is in it |
|---|---|
| `src/data/chapters/` | The lessons |
| `src/data/quizzes.ts` | Quiz questions |
| `src/data/models.ts` | The AI model list. Check each `sourceUrl`, then update `MODELS_LAST_UPDATED` |
| `src/data/tutorQuestions.ts` | Everyday questions that help the tutor understand people |
| `src/components/labs/` | The 14 labs |
| `src/site.ts` | The public web address. Also change it in `public/robots.txt` and here if the site moves |

## Built with

React 19, TypeScript, Vite, Transformers.js, Vitest and Playwright. Hosted on Vercel.

## Licence

[MIT](LICENSE). Made by [Varuna Nikam](https://varuna-nikam.vercel.app/).
