import { chapter } from '../chapter';

export const ragTopic = chapter({
  id: 'rag', slug: 'rag', root: 'rag_root',
  title: 'Retrieval-augmented generation (RAG)',
  summary: 'How an app finds the right passages in your documents and adds them to the prompt, so answers rest on your own facts.',
  steps: [
    {
      id: 'rag_query', label: 'A question', type: 'input',
      shortExplanation: 'The user asks something the model was never trained on.',
      simpleExplanation: 'An open-book exam: before answering, the model is handed the right page.',
      detailedExplanation: `A model knows nothing about your shop, your notes or this morning's news. **RAG** finds matching passages and puts them in the prompt.

### Example
\`\`\`python
prompt = f"""Answer using only these notes. If they don't have the answer, say so.

<notes>
{notes}
</notes>

Question: {question}"""
\`\`\`

### Do you need it?
If all your documents fit comfortably in the context window, paste them in and use prompt caching. It is simpler. RAG helps when there is too much text, it changes often, or each user may see only some of it.`
    },
    {
      id: 'rag_chunks', label: 'Prepare the documents', type: 'process',
      shortExplanation: 'Documents are cut into passages, and each passage gets an embedding.',
      simpleExplanation: 'You cut the book into cards and file them by meaning.',
      detailedExplanation: `### Cutting well
- Cut at headings and paragraphs, not in the middle of a sentence.
- A few hundred words per passage is a good start.
- Let neighbouring passages overlap a little.
- Keep the source with each one: document, heading, page and date.

### Give each passage its context
"It costs 499 rupees" is useless alone. Add the document title and heading to the text before you embed it. This one step often improves the search more than a better model.`
    },
    {
      id: 'rag_retrieve', label: 'Search', type: 'database',
      shortExplanation: 'Search by meaning and by words, then let a second model put the best results first.',
      simpleExplanation: 'Two people search in different ways. A third picks the best of what they found.',
      detailedExplanation: `| Step | Good at |
| --- | --- |
| Search by meaning (embeddings) | "shipping" also finds "delivery" |
| Search by words (BM25) | Names, codes, order numbers |
| **Hybrid** | Both lists merged |
| **Reranking** | A slower model reads the top 50 and sorts them |

### Agentic search
Instead of one fixed search, give the model a search tool. It can look at the results, change its words and search again. This is slower, and better for questions that need several facts.`
    },
    {
      id: 'rag_generate', label: 'Answer with sources', type: 'llm',
      shortExplanation: 'The model answers from the passages and says which one it used.',
      simpleExplanation: 'It answers and points to the line on the page.',
      detailedExplanation: `### Ask for
- An answer from the passages only.
- The number of the passage behind each statement.
- "I couldn't find that" when nothing fits.

### Common mistakes
- Adding twenty passages just in case. The weak ones distract the model.
- Blaming the model when the right passage was never found. Test the search on its own first.
- Forgetting permissions. Filter by what this user may see **before** the search.

### Try it yourself
- Set a minimum score. If the best passage is below it, reply that nothing was found.

### Interview questions
- What is the difference between RAG and fine-tuning?
- The answer is wrong. How do you find out whether the search or the model failed?`
    }
  ]
});
