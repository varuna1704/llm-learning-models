import { chapter } from '../chapter';

export const vectorSearchTopic = chapter({
  id: 'vector_search', slug: 'vector-search', root: 'vector_search_root',
  title: 'Search by words and by meaning',
  summary: 'Keyword search compared with embeddings, from a small script to a vector database.',
  steps: [
    {
      id: 'v_search_tfidf', label: 'Search by words', type: 'process',
      shortExplanation: 'Count shared words, and give rare words more weight.',
      simpleExplanation: 'Like the index at the back of a book. Fast and exact, but it only finds the word you typed.',
      detailedExplanation: `**TF-IDF** and its improved version **BM25** score a text higher when it contains your words often, and when those words are rare elsewhere. "Order 1182" is a strong clue, "the" is none.

### Example
\`\`\`python
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

notes = ["Delivery takes 3 to 5 days", "Clean silver with a soft cloth"]
vec = TfidfVectorizer()
table = vec.fit_transform(notes)
print(cosine_similarity(vec.transform(["how long is delivery"]), table))
\`\`\`

### Good at
Names, product codes, error messages and quotes.`
    },
    {
      id: 'v_search_dense', label: 'Search by meaning', type: 'process',
      shortExplanation: 'Turn the question and every text into vectors, and find the closest ones.',
      simpleExplanation: 'You ask for "shipping time" and it finds the note about delivery.',
      detailedExplanation: `### Example
\`\`\`python
from sentence_transformers import SentenceTransformer

model = SentenceTransformer("all-MiniLM-L6-v2")
notes = ["Delivery takes 3 to 5 days", "Clean silver with a soft cloth"]
scores = model.similarity(model.encode("shipping time"), model.encode(notes))
print(scores)     # the first note wins, without one shared word
\`\`\`

### Weak spots
- Exact codes. "Order 1182" and "Order 1128" look almost the same.
- The word "not". "With nuts" and "without nuts" are close neighbours.

### Use both
**Hybrid search** runs both and merges the two lists. For most real projects this is the best starting point.`
    },
    {
      id: 'v_search_prod', label: 'Millions of texts', type: 'database',
      shortExplanation: 'A vector database finds close neighbours without comparing every vector.',
      simpleExplanation: 'In a big city you ask someone in the right district. You don’t knock on every door.',
      detailedExplanation: `Up to some tens of thousands of texts, comparing all of them is quick enough. Beyond that, an index such as **HNSW** links each vector to its neighbours and jumps from one to the next. It can miss a result now and then, and is far faster.

### Which one?
| Situation | Try |
| --- | --- |
| A small project | A NumPy array in memory |
| You already use PostgreSQL | The pgvector extension |
| Very many texts and heavy use | A dedicated service such as Qdrant, Weaviate or Pinecone |

### Common mistakes
- Making the vectors again at every start. Save them.
- Changing the embedding model and keeping the old vectors. All texts must be embedded again.

### Try it yourself
- Write five notes and ten questions. Count how often each kind of search puts the right note first.

### Interview questions
- When does search by words beat search by meaning?
- Why does an HNSW index sometimes miss the best result?`
    }
  ]
});
