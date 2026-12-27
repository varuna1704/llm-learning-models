/**
 * Everyday ways of asking about a lesson, keyed by glossary id, chapter slug or diagram node id.
 * They are embedded with the lesson text, so the tutor also understands questions that don't use the technical word.
 */
export const TUTOR_QUESTIONS: Record<string, string[]> = {
  // Glossary
  token: ['what is a token', 'how is text split into pieces', 'how many words is one token', 'what is bpe', 'what is byte pair encoding'],
  context_window: ['how much text can a model read at once', 'why does the chatbot forget earlier messages', 'what is the maximum prompt length'],
  embedding: ['how does a computer know two words mean the same', 'how are words turned into numbers', 'what is a vector'],
  vector_database: ['where are embeddings stored', 'what is pinecone or chroma used for'],
  attention: ['how does the model know which words matter', 'how does self attention work', 'what is a transformer', 'how does a transformer work'],
  system_prompt: ['how do I give the assistant a role', 'how do I set rules for the chatbot'],
  function_calling: ['how can a model use tools', 'can an llm call an api', 'what is tool use'],
  temperature: ['how do I make answers more creative', 'why do I get a different answer each time', 'what does the temperature setting do'],
  hallucination: ['why do models make things up', 'why does ai give wrong answers', 'why does ai invent facts', 'why does a chatbot sound sure when it is wrong'],
  kv_cache: ['why is the first word slow and the rest fast', 'what is the kv cache'],
  quantization: ['what does 4 bit mean', 'what is a gguf file', 'how do I make a model smaller'],
  lora: ['what is lora', 'what is qlora', 'what is an adapter'],
  mixture_of_experts: ['what is moe', 'what are active parameters'],
  distillation: ['how do small models learn from big ones'],
  fine_tuning: ['how do I train a model on my own data', 'what is the difference between fine-tuning and prompting', 'should I fine tune or use rag'],

  // Chapters
  'llm-models': ['what kinds of ai models are there', 'what is the difference between open and closed models', 'which model should I choose'],
  'json-memory': ['how can a chatbot remember me between chats', 'how do I save facts for my assistant'],
  'token-embeddings-attention': ['how does a model read text', 'what happens to my prompt inside the model'],
  'inference-sampling': ['how does the model pick what to say next', 'how does an llm generate text', 'how does chatgpt choose the next word', 'how does chatgpt work', 'how does an llm work', 'how do large language models work', 'explain how an llm works from first principles'],
  rag: ['how does rag work', 'what is rag', 'how do I let a bot read my pdf files', 'how can ai answer from my own documents', 'how do I connect an llm to my files'],
  'brain-agent-loop': ['what is an ai agent', 'how do agents work', 'what is the react loop', 'how does an agent decide what to do next'],
  'tool-registry': ['how do I add a tool to my agent', 'how does my code run the function the model asked for'],
  'worked-examples': ['show me example code', 'how do I call an llm from python', 'how do I use the anthropic sdk'],
  'vector-search': ['how does semantic search work', 'what is the difference between keyword search and semantic search'],
  evaluation: ['how do I test my ai app', 'how do I know if my prompt is good', 'how do I measure answer quality'],
  'failure-modes': ['what can go wrong with an llm app', 'how do I handle rate limits', 'how do I keep api costs low'],
  security: ['how do I stop prompt injection', 'what is prompt injection', 'is my chatbot safe from hackers', 'where should I store my api key'],
  'how-models-learn': ['how is an llm trained', 'what is pretraining', 'what is rlhf', 'what is reinforcement learning', 'where does a model get its knowledge'],
  'modern-models': ['what is new in modern transformers', 'why are new models faster'],
  'reasoning-models': ['how do reasoning models work', 'when should I use thinking mode', 'what is chain of thought', 'should I turn on extended thinking'],
  multimodal: ['how does ai understand images', 'how does a model read a picture', 'how does ai generate images', 'what is a diffusion model', 'can a model watch video'],
  'context-engineering': ['what is context engineering', 'what should I put in the prompt', 'how do I handle a very long conversation'],
  mcp: ['what is mcp', 'how do I build an mcp server', 'how do I connect my tool to claude or chatgpt'],
  'fine-tuning': ['should I fine tune', 'how do I fine tune a model', 'how many examples do I need for fine tuning'],
  'running-models': ['how much memory does a model need', 'how do I run a model on my laptop', 'what is ollama', 'should I host my own model'],
  'library-basics': ['which python libraries do I need', 'what python basics should I know'],

  samp_temp: ['what is top p', 'what is top k', 'what is nucleus sampling'],
  models_open: ['can I run a model on my own computer', 'what are open weights', 'which model is free'],
  models_closed: ['what is a closed source model', 'why do I pay per token'],
  models_reasoning: ['what is a reasoning model', 'why do some models think before answering'],
  context_cache: ['how does prompt caching work', 'how do I make repeated prompts cheaper'],
  reg_structured: ['how do I get json from a model', 'what is structured output'],
  rag_chunks: ['how should I split documents into chunks', 'what chunk size should I use'],
  modern_speed: ['what is speculative decoding'],
  learn_rl: ['what is reward hacking']
};
