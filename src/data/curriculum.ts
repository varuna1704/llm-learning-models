export interface DiagramNode {
  id: string;
  label: string;
  x: number;
  y: number;
  width: number;
  height: number;
  type: 'input' | 'process' | 'database' | 'llm' | 'output' | 'memory' | 'tool' | 'concept';
  shortExplanation: string;
  detailedExplanation: string; // HTML or Markdown format
  simpleExplanation: string; // ELI5 simplified format
  childDiagramId?: string; // Links to nested sub-diagrams
}

export interface DiagramEdge {
  from: string;
  to: string;
  label?: string;
  animated?: boolean;
}

export interface SubDiagram {
  id: string;
  title: string;
  parentId?: string; // links back to parent node ID
  nodes: DiagramNode[];
  edges: DiagramEdge[];
}

export interface TopicMetadata {
  id: string;
  title: string;
  slug: string;
  summary: string;
  rootDiagramId: string;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswerIndex: number;
  explanation: string;
}

export interface Topic extends TopicMetadata {
  subDiagrams: { [key: string]: SubDiagram };
  quiz?: QuizQuestion[];
}

export interface GlossaryTerm {
  id: string;
  term: string;
  definition: string;
  details: string;
}

export const GLOSSARY: { [key: string]: GlossaryTerm } = {
  token: {
    id: 'token',
    term: 'Token',
    definition: 'The basic unit of text processed by an LLM. A token represents a word, part of a word, or punctuation.',
    details: 'LLMs do not read text letter-by-letter or word-by-word. Instead, they break text down into tokens. In English, 1 token is roughly 4 characters or 0.75 words. For example, the word "amazing" might be split into "am" and "azing", while common words like "the" are usually a single token.'
  },
  context_window: {
    id: 'context_window',
    term: 'Context Window',
    definition: 'The maximum limit of tokens an LLM can read and consider at one time when generating a response.',
    details: 'Think of the context window as the model\'s short-term memory during a single conversation. It includes the entire prompt, system instructions, chat history, and the generated response. If a conversation exceeds this window, the model starts forgetting the earliest parts of the chat.'
  },
  embedding: {
    id: 'embedding',
    term: 'Embedding',
    definition: 'A list of numbers (a vector) representing the semantic meaning of a piece of text.',
    details: 'Embedding models translate words, sentences, or paragraphs into hundreds of dimensions of coordinates. Words with similar meanings (like "king" and "queen", or "dog" and "puppy") are positioned close to each other in this high-dimensional mathematical space.'
  },
  vector_database: {
    id: 'vector_database',
    term: 'Vector Database',
    definition: 'A specialized database designed to store and search embeddings efficiently.',
    details: 'Unlike regular databases that look for exact keyword matches, vector databases find items based on semantic similarity. They index and query embeddings in fractions of a second, making them the standard storage backend for RAG applications.'
  },
  attention: {
    id: 'attention',
    term: 'Attention Mechanism',
    definition: 'A mathematical formula that allows the LLM to focus on specific related words when processing a sentence.',
    details: 'Introduced in the 2017 "Attention Is All You Need" paper, Self-Attention calculates how much weight each word in a prompt should place on every other word. For example, in the sentence "The bank of the river," attention helps the model know "bank" refers to land, whereas in "The money in the bank," it refers to a financial institution.'
  },
  system_prompt: {
    id: 'system_prompt',
    term: 'System Prompt',
    definition: 'Core instructions given to an LLM before the user prompt to define its role, tone, and boundaries.',
    details: 'System prompts are injected at the very top of the context window. They set the rules for the assistant, e.g., "You are a helpful chemistry tutor. Keep answers brief and do not write code." Models are trained to give it priority, but a clever attack can still get around it, so never put secrets in it.'
  },
  function_calling: {
    id: 'function_calling',
    term: 'Function Calling / Tool Use',
    definition: 'An LLM ability to output a structured command (like JSON) specifying a tool and parameters to run.',
    details: 'LLMs cannot execute code or query databases directly. However, they can read a tool\'s description (e.g., a weather API tool) and generate a JSON query matching the tool\'s interface. The app host executes the tool and passes the results back to the LLM to finish its response.'
  },
  temperature: {
    id: 'temperature',
    term: 'Temperature',
    definition: 'A setting that controls the randomness/creativity of the model\'s generated text.',
    details: 'Temperature usually ranges from 0 to 1 or 2, depending on the provider. A low temperature (e.g., 0.1) makes the model predictable, deterministic, and analytical. A high temperature (e.g., 0.9) makes the model more varied, with more surprises and more mistakes.'
  },
  hallucination: {
    id: 'hallucination',
    term: 'Hallucination',
    definition: 'A phenomenon where an LLM generates factually incorrect information confidently.',
    details: 'Because LLMs are next-token predictors rather than database search engines, they generate text based on probability. If they lack information on a topic, they will still try to write plausible-sounding sentences that may be entirely made up.'
  },
  fine_tuning: {
    id: 'fine_tuning',
    term: 'Fine-Tuning',
    definition: 'The process of training an existing pre-trained LLM on a specific dataset to customize its style, tone, or domain knowledge.',
    details: 'Unlike prompting, fine-tuning modifies the actual weights of the neural network. It requires substantial compute resources and training data. It is best used for teaching a model a specific writing style, formatting standard, or niche vocabulary rather than retrieval tasks.'
  },
  kv_cache: {
    id: 'kv_cache',
    term: 'KV cache',
    definition: 'Saved notes on earlier tokens, so the model does not have to read them again for each new one.',
    details: 'Each new token looks back at the keys and values of all earlier tokens. They never change, so the model keeps them. This makes writing much faster and is the main reason why long chats need a lot of memory.'
  },
  quantization: {
    id: 'quantization',
    term: 'Quantization',
    definition: 'Storing a model’s numbers with fewer digits, so it becomes smaller and faster.',
    details: 'A weight normally takes 16 bits. With 8 or 4 bits the model needs a half or a quarter of the memory, and the answers get only slightly less exact. Below 4 bits the quality usually drops quickly.'
  },
  lora: {
    id: 'lora',
    term: 'LoRA',
    definition: 'A cheap way to fine-tune: the model stays as it is, and only a small add-on is trained.',
    details: 'LoRA stands for low-rank adaptation. Beside a large matrix it trains two thin ones, often less than 1% of the size. The result is a small file that can be switched on and off.'
  },
  mcp_term: {
    id: 'mcp_term',
    term: 'Model Context Protocol',
    definition: 'An open standard that lets any AI app use the same tools and data sources.',
    details: 'A server offers tools and data, and an AI app connects to it. Because both sides speak the same language, a server is written once and works in many apps.'
  },
  thinking_tokens: {
    id: 'thinking_tokens',
    term: 'Thinking tokens',
    definition: 'Text a model writes for itself before the answer, to work through a problem.',
    details: 'They help with maths, code and planning. They also take time and are usually charged like normal output.'
  },
  mixture_of_experts: {
    id: 'mixture_of_experts',
    term: 'Mixture of experts',
    definition: 'A large model split into many small networks, of which only a few are used for each token.',
    details: 'This makes a very large model fast, because most of it rests at any moment. All parts still have to be in memory.'
  },
  distillation: {
    id: 'distillation',
    term: 'Distillation',
    definition: 'Training a small model on the answers of a large one.',
    details: 'The small model learns to copy the behaviour of the large one for a fraction of the cost per answer.'
  }
};

export const CURRICULUM: TopicMetadata[] = [
  {
    id: 'token_embeddings_attention',
    title: 'Tokens, embeddings and attention',
    slug: 'token-embeddings-attention',
    summary: 'How a model reads text: it cuts it into tokens, turns them into vectors and links them with attention.',
    rootDiagramId: 'tea_root'
  },
  {
    id: 'inference_sampling',
    title: 'How a model picks the next word',
    slug: 'inference-sampling',
    summary: 'How a model writes one token at a time, and what temperature, Top-P and streaming change.',
    rootDiagramId: 'sampling_root'
  },
  {
    id: 'modern_models',
    title: 'What changed inside newer models',
    slug: 'modern-models',
    summary: 'The transformer from 2017 is still the base. These four changes make today’s models faster, larger and able to read much more.',
    rootDiagramId: 'modern_root'
  },
  {
    id: 'how_models_learn',
    title: 'How a model is trained',
    slug: 'how-models-learn',
    summary: 'From random numbers to a helpful assistant: pretraining, examples of good answers, human preferences and practice with checked answers.',
    rootDiagramId: 'learn_root'
  },
  {
    id: 'reasoning_models',
    title: 'Models that think before they answer',
    slug: 'reasoning-models',
    summary: 'What thinking tokens are, when they are worth paying for and how to prompt a model that reasons.',
    rootDiagramId: 'reasoning_root'
  },
  {
    id: 'multimodal',
    title: 'Images, sound and video',
    slug: 'multimodal',
    summary: 'How one model can read a photo, a voice note and a paragraph: everything becomes a list of vectors.',
    rootDiagramId: 'multi_root'
  },
  {
    id: 'llm_models',
    title: 'Kinds of AI model',
    slug: 'llm-models',
    summary: 'Closed APIs, open weights and reasoning models, and four questions that help you choose.',
    rootDiagramId: 'models_root'
  },
  {
    id: 'fine_tuning_chapter',
    title: 'Fine-tuning and LoRA',
    slug: 'fine-tuning',
    summary: 'When it makes sense to change the model itself, how LoRA makes it affordable and how to tell whether it worked.',
    rootDiagramId: 'tune_root'
  },
  {
    id: 'running_models',
    title: 'Running a model yourself',
    slug: 'running-models',
    summary: 'How much memory a model needs, what quantization does to it and when an API is the better choice.',
    rootDiagramId: 'run_root'
  },
  {
    id: 'library_basics',
    title: 'Python basics',
    slug: 'library-basics',
    summary: 'The small set of Python tools the other chapters use: os, pathlib and type hints.',
    rootDiagramId: 'lib_basics_root'
  },
  {
    id: 'worked_examples',
    title: 'Calling a model from Python',
    slug: 'worked-examples',
    summary: 'Working code with requests, pydantic, python-dotenv and the Anthropic SDK.',
    rootDiagramId: 'examples_root'
  },
  {
    id: 'context_engineering',
    title: 'Context engineering',
    slug: 'context-engineering',
    summary: 'Prompting is what you ask. Context engineering is everything the model sees: instructions, history, documents and tool results, and what you leave out.',
    rootDiagramId: 'context_root'
  },
  {
    id: 'vector_search',
    title: 'Search by words and by meaning',
    slug: 'vector-search',
    summary: 'Keyword search compared with embeddings, from a small script to a vector database.',
    rootDiagramId: 'vector_search_root'
  },
  {
    id: 'rag',
    title: 'Retrieval-augmented generation (RAG)',
    slug: 'rag',
    summary: 'How an app finds the right passages in your documents and adds them to the prompt, so answers rest on your own facts.',
    rootDiagramId: 'rag_root'
  },
  {
    id: 'json_memory',
    title: 'Memory between chats',
    slug: 'json-memory',
    summary: 'How an assistant can remember facts between chats, starting with one simple JSON file.',
    rootDiagramId: 'memory_root'
  },
  {
    id: 'tool_registry',
    title: 'Tools and structured output',
    slug: 'tool-registry',
    summary: 'How a model asks for a function by name, how your code runs it safely and how to get JSON you can rely on.',
    rootDiagramId: 'tool_registry_root'
  },
  {
    id: 'mcp',
    title: 'Model Context Protocol (MCP)',
    slug: 'mcp',
    summary: 'One common plug between AI apps and tools. Write a server once and any app that speaks MCP can use it.',
    rootDiagramId: 'mcp_root'
  },
  {
    id: 'brain_agent_loop',
    title: 'Agents',
    slug: 'brain-agent-loop',
    summary: 'How an agent plans a step, uses a tool, checks the result and decides what to do next.',
    rootDiagramId: 'agent_loop_root'
  },
  {
    id: 'failure_modes',
    title: 'What goes wrong',
    slug: 'failure-modes',
    summary: 'What goes wrong in AI apps: made-up facts, full context windows, busy servers and surprise bills, and how to handle each.',
    rootDiagramId: 'failure_root'
  },
  {
    id: 'evaluation',
    title: 'Testing AI apps (evals)',
    slug: 'evaluation',
    summary: 'How to test prompts, retrieval and agents against known answers instead of guessing.',
    rootDiagramId: 'evaluation_root'
  },
  {
    id: 'security',
    title: 'Security and prompt injection',
    slug: 'security',
    summary: 'How prompt injection works, why no filter fully stops it and how to limit what an attack can reach.',
    rootDiagramId: 'security_root'
  }
];

const TOPIC_LOADERS: { [slug: string]: () => Promise<Record<string, Topic>> } = {
  'token-embeddings-attention': () => import('./chapters/token_embeddings_attention'),
  'inference-sampling': () => import('./chapters/inference_sampling'),
  'modern-models': () => import('./chapters/modern_models'),
  'how-models-learn': () => import('./chapters/how_models_learn'),
  'reasoning-models': () => import('./chapters/reasoning_models'),
  'multimodal': () => import('./chapters/multimodal'),
  'llm-models': () => import('./chapters/llm_models'),
  'fine-tuning': () => import('./chapters/fine_tuning'),
  'running-models': () => import('./chapters/running_models'),
  'library-basics': () => import('./chapters/library_basics'),
  'worked-examples': () => import('./chapters/worked_examples'),
  'context-engineering': () => import('./chapters/context_engineering'),
  'vector-search': () => import('./chapters/vector_search'),
  'rag': () => import('./chapters/rag'),
  'json-memory': () => import('./chapters/json_memory'),
  'tool-registry': () => import('./chapters/tool_registry'),
  'mcp': () => import('./chapters/mcp'),
  'brain-agent-loop': () => import('./chapters/brain_agent_loop'),
  'failure-modes': () => import('./chapters/failure_modes'),
  'evaluation': () => import('./chapters/evaluation'),
  'security': () => import('./chapters/security')
};

/** Loads a chapter. The menu entry above decides its title, address and summary, so they can't drift apart. */
export const loadTopicDetails = async (slug: string): Promise<Topic> => {
  const meta = CURRICULUM.find(t => t.slug === slug);
  const loader = TOPIC_LOADERS[slug];
  if (!meta || !loader) throw new Error(`Unknown topic slug: ${slug}`);
  const [module, { QUIZZES }] = await Promise.all([loader(), import('./quizzes')]);
  const topic = Object.values(module)[0];
  return { ...topic, ...meta, quiz: QUIZZES[meta.id] ?? [] };
};
