import type { QuizQuestion } from './curriculum';

export const QUIZZES: { [topicId: string]: QuizQuestion[] } = {
  llm_models: [
    {
      question: "What is the main difference between Closed-Source APIs and Open-Weights models?",
      options: [
        "Open-weights can be run locally on private hardware",
        "APIs are always cheaper to operate",
        "Open-weights are only created by academic research labs",
        "APIs are open-source and editable"
      ],
      correctAnswerIndex: 0,
      explanation: "Open-weights models allow access to the model parameters, meaning you can download and run them on your own hardware, whereas closed-source models require using an external cloud API."
    },
    {
      question: "Which category of model is optimized for small size and low power, often running on edge devices?",
      options: [
        "Frontier APIs",
        "SLMs (Small Language Models)",
        "Reasoning Models",
        "Vector Databases"
      ],
      correctAnswerIndex: 1,
      explanation: "SLMs (Small Language Models) are designed to have fewer parameters, making them cheap and fast enough to run locally or on resource-constrained devices."
    },
    {
      question: "What is the primary feature of 'Reasoning Models' ?",
      options: [
        "They generate text much faster",
        "They run a chain of thought before returning the final token",
        "They are cheap to run",
        "They don't use self-attention query vectors"
      ],
      correctAnswerIndex: 1,
      explanation: "Reasoning models use dynamic compute-at-inference to execute internal planning and thinking cycles before generating the output."
    }
  ],
  json_memory: [
    {
      question: "Why does an assistant need memory outside the model?",
      options: [
        "The model forgets everything after each request",
        "The model is too heavy",
        "JSON is faster than Python",
        "To make the replies longer"
      ],
      correctAnswerIndex: 0,
      explanation: "A model has no memory between requests. Your app has to save and return what matters."
    },
    {
      question: "Why write to a temporary file first and then swap it in?",
      options: [
        "It saves space",
        "It encrypts the data",
        "So a crash can't leave half a file",
        "JSON requires it"
      ],
      correctAnswerIndex: 2,
      explanation: "The swap happens in one step. Either the old file is there or the new one, never a broken one."
    },
    {
      question: "When is a JSON file no longer enough?",
      options: [
        "After ten facts",
        "When several people use it at the same time",
        "When the facts are in Hindi",
        "When the model changes"
      ],
      correctAnswerIndex: 1,
      explanation: "Two writers can overwrite each other. A database handles that safely."
    }
  ],
  token_embeddings_attention: [
    {
      question: "What is the goal of Byte-Pair Encoding (BPE)?",
      options: [
        "To compute cosine similarity",
        "To split text into sub-word tokens based on frequency",
        "To convert tokens to vector coordinates",
        "To run self-attention queries"
      ],
      correctAnswerIndex: 1,
      explanation: "BPE iteratively merges the most frequent pairs of bytes/characters to create a vocabulary of sub-words."
    },
    {
      question: "How does a dense embedding represent a word?",
      options: [
        "As a single unique integer index",
        "As a high-dimensional vector of floating-point numbers",
        "As an HTML string",
        "As a list of characters"
      ],
      correctAnswerIndex: 1,
      explanation: "Embeddings map tokens to a continuous vector space where semantically similar words are positioned closer together."
    },
    {
      question: "What is the function of the 'Query' vector in self-attention?",
      options: [
        "To represent what the current token is looking for",
        "To store the value of the token",
        "To tokenize input characters",
        "To filter out stop words"
      ],
      correctAnswerIndex: 0,
      explanation: "In self-attention, each token projects a Query vector which is matched against all tokens' Key vectors to determine attention weights."
    }
  ],
  inference_sampling: [
    {
      question: "How does a temperature of 0.0 affect model generation?",
      options: [
        "It makes the model highly random",
        "It makes the model deterministic (always picks the highest probability token)",
        "It stops token generation immediately",
        "It increases context length"
      ],
      correctAnswerIndex: 1,
      explanation: "A temperature of 0.0 makes the sampling greedy, always choosing the token with the maximum logit value."
    },
    {
      question: "What does Top-P (Nucleus) sampling do?",
      options: [
        "Filters tokens to the top K most likely options",
        "Filters tokens to the smallest set whose cumulative probability exceeds P",
        "Multiplies logits by P",
        "Forces the model to output punctuation"
      ],
      correctAnswerIndex: 1,
      explanation: "Top-P sampling selects from the smallest subset of tokens whose combined probability sums to at least P."
    },
    {
      question: "Why is token streaming preferred in conversational UIs?",
      options: [
        "It reduces the model's computation time",
        "It improves perceived latency by displaying tokens as they are generated",
        "It prevents hallucinations",
        "It reduces memory usage of the model"
      ],
      correctAnswerIndex: 1,
      explanation: "Displaying tokens one-by-one as they are decoded makes the interface feel highly responsive to users."
    }
  ],
  rag: [
    {
      question: "When is RAG the right choice?",
      options: [
        "Always",
        "When there is too much text for the window, or it changes often",
        "When the model is too polite",
        "When you need a new writing style"
      ],
      correctAnswerIndex: 1,
      explanation: "If everything fits in the window, pasting it in with prompt caching is simpler."
    },
    {
      question: "What does reranking do?",
      options: [
        "Deletes old documents",
        "Translates the question",
        "Sorts the first results again with a more careful model",
        "Cuts documents into passages"
      ],
      correctAnswerIndex: 2,
      explanation: "A quick search finds many candidates. A slower model puts the best ones on top."
    },
    {
      question: "The answer is wrong. What do you check first?",
      options: [
        "Whether the right passage was found at all",
        "The font",
        "The model's age",
        "The number of users"
      ],
      correctAnswerIndex: 0,
      explanation: "If the passage was never found, no model could have answered. Test the search on its own."
    }
  ],
  brain_agent_loop: [
    {
      question: "When is a fixed workflow better than an agent?",
      options: [
        "When you want surprises",
        "When the steps are always the same",
        "When there are no users",
        "Never"
      ],
      correctAnswerIndex: 1,
      explanation: "If you can list the steps beforehand, ordinary code is cheaper, faster and easier to test."
    },
    {
      question: "What stops an agent from looping forever?",
      options: [
        "A maximum number of steps in your code",
        "A polite prompt",
        "A larger model",
        "A lower temperature"
      ],
      correctAnswerIndex: 0,
      explanation: "The limit has to be in your code, because the model may not notice that it is stuck."
    },
    {
      question: "Which action should wait for a person's approval?",
      options: [
        "Reading a public web page",
        "Adding two numbers",
        "Sending an email to a customer",
        "Looking up the weather"
      ],
      correctAnswerIndex: 2,
      explanation: "Sending, paying, deleting and publishing can't easily be undone."
    }
  ],
  tool_registry: [
    {
      question: "Who runs the function when a model uses a tool?",
      options: [
        "The model itself",
        "The model's maker",
        "Your own code",
        "The browser, always"
      ],
      correctAnswerIndex: 2,
      explanation: "The model only returns a name and arguments. Your code decides whether to run it."
    },
    {
      question: "The model sends wrong arguments. What should your code do?",
      options: [
        "Stop without a word",
        "Send the error text back, so the model can correct itself",
        "Guess the right values",
        "Delete the tool"
      ],
      correctAnswerIndex: 1,
      explanation: "A clear error message is often enough for the model to fix its next request."
    },
    {
      question: "What does structured output guarantee?",
      options: [
        "That the facts are true",
        "That the answer is short",
        "That the answer is free",
        "That the JSON fits your schema"
      ],
      correctAnswerIndex: 3,
      explanation: "The shape is guaranteed. The values can still be wrong, so test them too."
    }
  ],
  worked_examples: [
    {
      question: "What is the purpose of the python-dotenv library?",
      options: [
        "To load environment variables (like API keys) from a local .env file",
        "To compile Python scripts",
        "To fetch weather API endpoints",
        "To run local open-weights AIs"
      ],
      correctAnswerIndex: 0,
      explanation: "`python-dotenv` loads key-value configurations from `.env` to prevent hardcoding sensitive credentials in source code."
    },
    {
      question: "When calling Anthropic's Claude API, what is the role of max_tokens?",
      options: [
        "It dictates the temperature",
        "It sets the limit on generated response tokens",
        "It limits the size of the input prompt",
        "It scales the dimension of vectors"
      ],
      correctAnswerIndex: 1,
      explanation: "`max_tokens` caps the length of the model's completion to prevent runaway generation."
    },
    {
      question: "Why is Pydantic commonly used in Python LLM applications?",
      options: [
        "To perform fast matrix math",
        "To validate and parse structured model outputs",
        "To index text files",
        "To draw flowcharts"
      ],
      correctAnswerIndex: 1,
      explanation: "Pydantic enables robust data validation and type enforcement, parsing LLM JSON strings into structured Python objects."
    }
  ],
  vector_search: [
    {
      question: "What is the formula for Cosine Similarity between unit-normalized vectors?",
      options: [
        "Sum of vector values",
        "Dot product of the two vectors",
        "Euclidean distance",
        "TF-IDF ratio"
      ],
      correctAnswerIndex: 1,
      explanation: "Since unit vectors have a magnitude of 1.0, their cosine similarity equals their simple dot product."
    },
    {
      question: "How does Dense Search differ from Sparse Search (TF-IDF)?",
      options: [
        "Dense search is always faster",
        "Dense search matches semantic concepts, while sparse matches exact keywords",
        "Dense search is stored in text files",
        "Dense search does not use embeddings"
      ],
      correctAnswerIndex: 1,
      explanation: "Dense search leverages deep learning representations to capture meaning and synonyms, whereas sparse matches raw vocabulary words."
    },
    {
      question: "What indexing technique is commonly used to speed up vector database lookups?",
      options: [
        "Tiktoken BPE dictionaries",
        "HNSW (Hierarchical Navigable Small World)",
        "JSON serialization",
        "Logits temperature scaling"
      ],
      correctAnswerIndex: 1,
      explanation: "HNSW builds graphs to find approximate nearest neighbors in logarithmic time instead of scanning every vector."
    }
  ],
  evaluation: [
    {
      question: "Where do the best test cases come from?",
      options: [
        "Real questions and mistakes that people reported",
        "The model's own ideas only",
        "Other companies' adverts",
        "Random letters"
      ],
      correctAnswerIndex: 0,
      explanation: "Real cases show what your users do, and every reported mistake is a test you were missing."
    },
    {
      question: "Why run each case more than once?",
      options: [
        "To use up the budget",
        "Because the first run is never counted",
        "Because answers vary from run to run",
        "To warm up the model"
      ],
      correctAnswerIndex: 2,
      explanation: "A case that passes two times out of three looks fine if you run it only once."
    },
    {
      question: "How should you check an agent that says 'I have cancelled the order'?",
      options: [
        "Believe it",
        "Look in the database to see whether the order is cancelled",
        "Ask it again",
        "Count the words"
      ],
      correctAnswerIndex: 1,
      explanation: "Check the real result, not the sentence about it."
    }
  ],
  failure_modes: [
    {
      question: "What does temperature 0 do for the truth of an answer?",
      options: [
        "Nothing. It only makes answers more repeatable",
        "It guarantees it",
        "It halves the errors",
        "It turns on web search"
      ],
      correctAnswerIndex: 0,
      explanation: "The likeliest words can still be wrong words."
    },
    {
      question: "Why add a random delay between retries?",
      options: [
        "To look human",
        "So that all clients don't come back at the same moment",
        "To save memory",
        "Because servers like random numbers"
      ],
      correctAnswerIndex: 1,
      explanation: "Without it, everyone who failed together retries together, and the server is busy again."
    },
    {
      question: "Which request should you not retry?",
      options: [
        "One that failed because the server was busy",
        "One that timed out",
        "One that was refused because the key is wrong",
        "One that lost its connection"
      ],
      correctAnswerIndex: 2,
      explanation: "It will fail in the same way every time. Fix the key instead."
    }
  ],
  security: [
    {
      question: "What is indirect prompt injection?",
      options: [
        "A user typing a rude message",
        "An attack hidden in something the model reads, such as a web page or an email",
        "A slow internet connection",
        "A wrong password"
      ],
      correctAnswerIndex: 1,
      explanation: "The user sees nothing unusual, which makes it more dangerous for agents."
    },
    {
      question: "An agent reads private files, reads email from strangers and can send email. What is the best first step?",
      options: [
        "Add 'be careful' to the prompt",
        "Use a larger model",
        "Block the word 'ignore'",
        "Remove one of the three abilities or require approval for sending"
      ],
      correctAnswerIndex: 3,
      explanation: "The three together allow a leak. Taking one away holds even when the model is fooled."
    },
    {
      question: "Where should permissions be checked?",
      options: [
        "In your code, with the user's own rights",
        "In the system prompt",
        "In the tool's description",
        "In the chat window"
      ],
      correctAnswerIndex: 0,
      explanation: "A prompt can be talked around. Code can't."
    }
  ],
  library_basics: [
    {
      question: "What does the 'os' library do in Python?",
      options: [
        "Performs vector cosine similarity calculations",
        "Provides functions to interact with the operating system (paths, files, variables)",
        "Tokenizes strings",
        "Loads transformers"
      ],
      correctAnswerIndex: 1,
      explanation: "The `os` module allows Python scripts to read environment variables, check files, and interact with the filesystem."
    },
    {
      question: "Why is the 'pathlib' module preferred over 'os.path' in modern Python?",
      options: [
        "It uses object-oriented path structures instead of raw strings",
        "It is much faster to run",
        "It encrypts file contents",
        "It automatically loads JSON datasets"
      ],
      correctAnswerIndex: 0,
      explanation: "`pathlib.Path` offers a cleaner, cross-platform, object-oriented API for path manipulations."
    },
    {
      question: "What is the purpose of Python's 'typing' module?",
      options: [
        "To speed up string parsing",
        "To enable static type checking and improve code IDE completion",
        "To execute terminal commands",
        "To structure RAG chunks"
      ],
      correctAnswerIndex: 1,
      explanation: "Type hints enable static analysis tools (like mypy) and IDEs to flag type mismatches before runtime."
    }
  ],
  how_models_learn: [
    {
      question: "What does a model learn to do during pretraining?",
      options: [
        "Answer questions politely",
        "Guess the next token in real text",
        "Search the web for facts",
        "Follow a list of grammar rules"
      ],
      correctAnswerIndex: 1,
      explanation: "Pretraining is one task repeated on a huge amount of text: guess the next token. Grammar, facts and some reasoning come out of that."
    },
    {
      question: "Why do people compare two answers instead of writing the perfect one?",
      options: [
        "Writing is not allowed",
        "Comparing makes the model smaller",
        "Choosing the better answer is much easier than writing an ideal one",
        "The model can only read short texts"
      ],
      correctAnswerIndex: 2,
      explanation: "Most people can say which answer is better, even when they could not write a perfect one. Preference training uses that."
    },
    {
      question: "Which task suits reinforcement learning with checked answers best?",
      options: [
        "Code that has to pass a set of tests",
        "A poem about the sea",
        "A friendly greeting",
        "Choosing a favourite colour"
      ],
      correctAnswerIndex: 0,
      explanation: "A program can run the tests and give a clear yes or no. A poem has no such check."
    }
  ],
  modern_models: [
    {
      question: "What does the KV cache store?",
      options: [
        "The whole internet",
        "Keys and values of earlier tokens",
        "The user's password",
        "Answers to common questions"
      ],
      correctAnswerIndex: 1,
      explanation: "Earlier keys and values never change, so the model keeps them and only works out those of the newest token."
    },
    {
      question: "A mixture-of-experts model lists 400B total and 20B active parameters. What must fit in memory?",
      options: [
        "Only the 20B active ones",
        "Nothing, it runs in the cloud",
        "Half of the total",
        "All 400B, because any expert may be needed next"
      ],
      correctAnswerIndex: 3,
      explanation: "The router can pick different experts for every token, so all of them have to be loaded. The active number mostly affects speed."
    },
    {
      question: "What happens to the quality with speculative decoding, done properly?",
      options: [
        "It stays the same, only the speed changes",
        "It drops by half",
        "It becomes random",
        "It depends on the screen size"
      ],
      correctAnswerIndex: 0,
      explanation: "The large model checks every drafted token and keeps only those that fit its own chances."
    }
  ],
  reasoning_models: [
    {
      question: "Why can writing out steps improve an answer?",
      options: [
        "It hides mistakes",
        "Longer text is always better",
        "Each token gives the model more work time, and later steps can build on earlier ones",
        "It switches off attention"
      ],
      correctAnswerIndex: 2,
      explanation: "The model does a fixed amount of work per token. More tokens before the answer means more work on the problem."
    },
    {
      question: "You set a very low output limit on a reasoning model and get an empty answer. Why?",
      options: [
        "The thinking used up the limit",
        "The model was offended",
        "Temperature was too high",
        "The question had a typing mistake"
      ],
      correctAnswerIndex: 0,
      explanation: "Thinking tokens usually count towards the output limit, so nothing was left for the answer."
    },
    {
      question: "What should a prompt for a reasoning model focus on?",
      options: [
        "Every small step in order",
        "The goal, the limits and how the result is checked",
        "Capital letters for important words",
        "A long list of examples of wrong answers"
      ],
      correctAnswerIndex: 1,
      explanation: "The model can plan the steps itself. It can't guess what a good result looks like for you."
    }
  ],
  multimodal: [
    {
      question: "How does a model read a photo?",
      options: [
        "It asks a person to describe it",
        "It reads the file name",
        "It turns the photo into a sentence first, always",
        "It cuts the photo into patches and turns each one into a vector"
      ],
      correctAnswerIndex: 3,
      explanation: "The patches become vectors in the same space as words, so attention can connect the two."
    },
    {
      question: "Which job needs the most careful checking?",
      options: [
        "Describing a sunset",
        "Counting 43 similar beads in a tray",
        "Writing alt text for a logo",
        "Saying whether a photo shows a ring"
      ],
      correctAnswerIndex: 1,
      explanation: "Exact counts of many similar objects are a known weak spot."
    },
    {
      question: "Why should text inside a picture be treated as untrusted?",
      options: [
        "It can contain a prompt injection",
        "It is always spelled wrongly",
        "It uses too many tokens",
        "Models can't read it"
      ],
      correctAnswerIndex: 0,
      explanation: "A model reads words in a picture like any other text, including hidden orders."
    }
  ],
  context_engineering: [
    {
      question: "Your answers are poor. What should you look at first?",
      options: [
        "The colour of the button",
        "A larger model",
        "The full request that was really sent to the model",
        "The temperature"
      ],
      correctAnswerIndex: 2,
      explanation: "Often a fact is missing or two instructions disagree. You only see that in the full request."
    },
    {
      question: "Where should text that changes with every request go, if you use prompt caching?",
      options: [
        "At the end",
        "At the very start",
        "In the model name",
        "It makes no difference"
      ],
      correctAnswerIndex: 0,
      explanation: "The cache works up to the first difference. Put the stable part first and the changing part last."
    },
    {
      question: "What is compaction?",
      options: [
        "Deleting the system prompt",
        "Replacing an old part of the conversation with a summary",
        "Using shorter words",
        "Saving the model in 4 bits"
      ],
      correctAnswerIndex: 1,
      explanation: "It frees space in the window while keeping decisions, open problems and names."
    }
  ],
  mcp: [
    {
      question: "What problem does MCP solve?",
      options: [
        "Models are too large",
        "Prompts are too short",
        "Every app needed its own connection to every tool",
        "Python is too slow"
      ],
      correctAnswerIndex: 2,
      explanation: "With one common standard, a server is written once and works in any app that speaks MCP."
    },
    {
      question: "How does the model know when to use your MCP tool?",
      options: [
        "From the tool's name, description and schema",
        "From the size of the file",
        "It tries every tool in turn",
        "You have to press a button"
      ],
      correctAnswerIndex: 0,
      explanation: "The docstring and type hints become the description and the schema, so they need to be clear."
    },
    {
      question: "What changed in the July 2026 version of MCP?",
      options: [
        "Tools were removed",
        "The opening handshake and sessions are gone, and each request stands on its own",
        "It only works on phones now",
        "It now belongs to one company"
      ],
      correctAnswerIndex: 1,
      explanation: "Any copy of a server can answer any request, which makes servers easier to run on normal web hosting."
    }
  ],
  fine_tuning_chapter: [
    {
      question: "Your shop's prices change every week. How should the model get them?",
      options: [
        "Fine-tune every week",
        "Train a new model",
        "Look them up when the question comes (RAG or a tool)",
        "Raise the temperature"
      ],
      correctAnswerIndex: 2,
      explanation: "Facts that change belong outside the model, where you can update them at once."
    },
    {
      question: "What does LoRA train?",
      options: [
        "Every number in the model",
        "Only the tokenizer",
        "Nothing, it is a prompt",
        "A small add-on beside the frozen model"
      ],
      correctAnswerIndex: 3,
      explanation: "The original weights stay as they are. Two thin matrices are trained and their product is added."
    },
    {
      question: "How do you find out whether fine-tuning helped?",
      options: [
        "Compare it with the original model and a good prompt on unseen examples",
        "Check that the file is larger",
        "Ask the tuned model",
        "Look at the training examples only"
      ],
      correctAnswerIndex: 0,
      explanation: "Only examples that were kept aside show whether it learned the task or just memorised the data."
    }
  ],
  running_models: [
    {
      question: "How much memory do the weights of an 8-billion-parameter model need in 4 bits?",
      options: [
        "About 32 GB",
        "About 4 GB",
        "About 400 MB",
        "About 80 GB"
      ],
      correctAnswerIndex: 1,
      explanation: "4 bits is half a byte, and 8 billion times half a byte is 4 GB. The KV cache needs some more."
    },
    {
      question: "What does quantization do?",
      options: [
        "Adds more layers",
        "Translates the model",
        "Stores each number with fewer digits",
        "Removes the tokenizer"
      ],
      correctAnswerIndex: 2,
      explanation: "The model gets smaller and faster, and a little less exact."
    },
    {
      question: "When is an API usually the better choice?",
      options: [
        "When your use is low or goes up and down",
        "When data may never leave your building",
        "When you must run your own tuned model",
        "When you have idle graphics cards"
      ],
      correctAnswerIndex: 0,
      explanation: "A server costs money while it is idle. An API costs nothing while nobody uses it."
    }
  ]
};
