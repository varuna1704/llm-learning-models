import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from './Link';
import type { Route } from '../router';
import { Markdown } from './Markdown';
import { loadEmbedder, type Embedder } from '../lib/embedder';
import {
  answerFromModels, cleanQuery, decodeIndex, keywordSearch, semanticSearch,
  KEYWORD_MAYBE, KEYWORD_THRESHOLD, SEMANTIC_MAYBE, SEMANTIC_THRESHOLD,
  type LessonDoc, type Match, type SearchIndex
} from '../lib/search';

interface TutorLink { label: string; to: Route }

interface ChatMessage {
  id: number;
  sender: 'user' | 'assistant';
  text: string;
  links?: TutorLink[];
}

interface ChatTutorProps {
  isOpen: boolean;
  onToggle: (open: boolean) => void;
  /** A question asked from another part of the page. A new id sends it, even with the same text. */
  question?: { id: number; text: string } | null;
}

const SUGGESTIONS = ['How does an LLM work?', 'What is a token?', 'Why do models make things up?', 'Which model is cheapest?'];

const WELCOME: ChatMessage = {
  id: 0,
  sender: 'assistant',
  text: 'Ask me about anything in these lessons. I search the lessons on this site and show you the best match. I run in your browser, so your questions are not sent to an AI service. The first time you open me, I download a small language model (about 30 MB).'
};

// Glossary terms have no page of their own, so they point to the chapter that teaches them.
const GLOSSARY_CHAPTER: Record<string, string> = {
  token: 'token-embeddings-attention', context_window: 'context-engineering', embedding: 'token-embeddings-attention', vector_database: 'vector-search',
  attention: 'token-embeddings-attention', system_prompt: 'context-engineering', function_calling: 'tool-registry', temperature: 'inference-sampling',
  hallucination: 'failure-modes', fine_tuning: 'fine-tuning',
  kv_cache: 'modern-models', mixture_of_experts: 'modern-models', quantization: 'running-models', lora: 'fine-tuning', distillation: 'how-models-learn',
  mcp_term: 'mcp', thinking_tokens: 'reasoning-models'
};

const linkFor = (doc: LessonDoc): TutorLink => ({
  label: doc.type === 'glossary' ? `Chapter about ${doc.title.toLowerCase()}` : doc.title,
  to: {
    page: 'topic',
    topic: doc.topicSlug || GLOSSARY_CHAPTER[doc.id] || 'llm-models',
    ...(doc.type === 'node' ? { diagram: doc.diagramId, node: doc.id } : {})
  }
});

const sameRoute = (a: TutorLink, b: TutorLink) => JSON.stringify(a.to) === JSON.stringify(b.to);

function toReply(matches: Match[], sure: number, maybe: number): Pick<ChatMessage, 'text' | 'links'> {
  const [best, ...rest] = matches;
  const uniqueLinks = (list: Match[], first?: TutorLink) =>
    list.map(m => linkFor(m.doc)).reduce<TutorLink[]>((all, l) => (all.some(x => sameRoute(x, l)) ? all : [...all, l]), first ? [first] : []).slice(0, 3);

  if (best && best.score >= sure) {
    const { doc } = best;
    return {
      text: `### ${doc.title}\n\n${doc.short}${doc.simple ? `\n\n${doc.simple}` : ''}`,
      links: uniqueLinks(rest.filter(m => m.score >= Math.max(sure, best.score - 0.25)).slice(0, 4), linkFor(doc))
    };
  }
  if (best && best.score >= maybe) {
    return { text: 'I am not sure which lesson answers that. These are the closest:', links: uniqueLinks(matches.slice(0, 4)) };
  }
  return {
    text: 'That is not covered in these lessons. I can help with how models read, write and learn, and with prompts, RAG, tools, MCP, agents, testing, security and the models list.'
  };
}

const MAX_WAIT_MS = 8000;

/** On a slow connection the model can take minutes. Nobody should wait that long for an answer. */
const withinTime = (loading: Promise<Embedder> | null): Promise<Embedder | null> =>
  Promise.race([
    loading?.catch(() => null) ?? Promise.resolve(null),
    new Promise<null>(resolve => { setTimeout(() => resolve(null), MAX_WAIT_MS); })
  ]);

/** Word search missing a question does not prove the lessons don't cover it, so this does not claim that. */
const wordSearchMiss = (matches: Match[]): Pick<ChatMessage, 'text' | 'links'> => {
  const near = toReply(matches.filter(m => m.score > 0.2).slice(0, 3), 2, 0);
  return near.links
    ? { text: 'I am still loading and can only search by words for now. These lessons are the closest:', links: near.links }
    : { text: 'I found nothing by searching for those words. My better search is still loading, so ask again in a minute, or name a topic such as tokens, attention or RAG.' };
};

export const ChatTutor: React.FC<ChatTutorProps> = ({ isOpen, onToggle, question }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME]);
  const [input, setInput] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'ready' | 'basic'>('idle');
  const [progress, setProgress] = useState(0);
  const [thinking, setThinking] = useState(false);

  const nextId = useRef(1);
  const indexRef = useRef<Promise<SearchIndex> | null>(null);
  const embedderRef = useRef<Promise<Embedder> | null>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const lastQuestion = useRef(0);
  const statusRef = useRef(status);
  useEffect(() => { statusRef.current = status; }, [status]);

  const getIndex = useCallback(() => {
    indexRef.current ??= fetch('/search_index.json')
      .then(res => {
        if (!res.ok) throw new Error(`search_index.json: ${res.status}`);
        return res.json();
      })
      .then(decodeIndex)
      .catch(err => {
        indexRef.current = null; // Try again with the next question.
        throw err;
      });
    return indexRef.current;
  }, []);

  // After a failed download, closing and opening the tutor tries again.
  useEffect(() => { if (!isOpen) setStatus(prev => (prev === 'basic' ? 'idle' : prev)); }, [isOpen]);

  // The language model is about 23 MB, so it only loads once someone opens the tutor.
  useEffect(() => {
    if (!isOpen || status !== 'idle') return;
    setStatus('loading');
    setProgress(0);
    getIndex().catch(() => {});
    embedderRef.current = loadEmbedder(setProgress);
    embedderRef.current.then(
      () => setStatus('ready'),
      err => {
        console.error('The tutor could not load its language model and uses word search:', err);
        embedderRef.current = null;
        setStatus('basic');
      }
    );
  }, [isOpen, status, getIndex]);

  const ask = useCallback(async (raw: string) => {
    const text = raw.trim();
    if (!text) return;
    setInput('');
    setMessages(prev => [...prev, { id: nextId.current++, sender: 'user', text }]);
    setThinking(true);

    let reply: Pick<ChatMessage, 'text' | 'links'>;
    try {
      const fromModels = answerFromModels(text);
      if (fromModels) {
        reply = { text: fromModels, links: [{ label: 'Open the models list', to: { page: 'models' } }] };
      } else {
        const index = await getIndex();
        // A clear match by words can be shown at once. Anything else waits for the language model.
        const byWords = keywordSearch(index.docs, text);
        const isReady = statusRef.current === 'ready';
        const embedder = isReady || !byWords[0] || byWords[0].score < 1 ? await withinTime(embedderRef.current) : null;
        if (embedder) {
          const { data } = await embedder(cleanQuery(text), { pooling: 'mean', normalize: true });
          reply = toReply(semanticSearch(index, data), SEMANTIC_THRESHOLD, SEMANTIC_MAYBE);
        } else {
          reply = toReply(byWords, KEYWORD_THRESHOLD, KEYWORD_MAYBE);
          if (!reply.links) reply = wordSearchMiss(byWords);
        }
      }
    } catch (err) {
      console.error('Tutor search failed:', err);
      reply = { text: 'I could not load the lessons. Check your connection and ask again.' };
    }
    setMessages(prev => [...prev, { id: nextId.current++, sender: 'assistant', ...reply }]);
    setThinking(false);
  }, [getIndex]);

  useEffect(() => {
    if (question && question.id !== lastQuestion.current) {
      lastQuestion.current = question.id;
      void ask(question.text);
    }
  }, [question, ask]);

  // Show the start of a new answer, not its end.
  useEffect(() => {
    const log = logRef.current;
    const last = log?.querySelector<HTMLElement>('.chat-bubble:last-of-type');
    if (log && last && messages.length > 1) log.scrollTop = Math.max(0, last.offsetTop - log.offsetTop - 60);
  }, [messages, isOpen]);

  useEffect(() => {
    if (isOpen && window.matchMedia('(min-width: 1025px)').matches) inputRef.current?.focus();
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <section
      className="tutor"
      aria-label="Tutor"
      onKeyDown={e => { if (e.key === 'Escape') { e.stopPropagation(); onToggle(false); } }}
    >
      <header className="tutor-header">
        <div>
          <h2>Tutor</h2>
          <p role="status">
            {status === 'loading' && `Getting ready${progress ? `, ${progress}%` : ''}. You can already ask.`}
            {status === 'ready' && 'Ready. Searches by meaning.'}
            {status === 'basic' && 'Using simple word search.'}
          </p>
        </div>
        <button type="button" className="icon-btn" onClick={() => onToggle(false)} aria-label="Close tutor">×</button>
      </header>

      <div className="chat-messages" ref={logRef} role="log" aria-live="polite">
        {messages.map(msg => (
          <div key={msg.id} className={`chat-bubble ${msg.sender}`}>
            {msg.sender === 'user' ? msg.text : <Markdown text={msg.text} />}
            {msg.links && msg.links.length > 0 && (
              <div className="chat-links">
                {msg.links.map(l => <Link key={l.label} to={l.to}>{l.label}</Link>)}
              </div>
            )}
          </div>
        ))}
        {thinking && <p className="chat-thinking">{status === 'loading' ? 'I will answer as soon as I am ready…' : 'Searching the lessons…'}</p>}
        {messages.length === 1 && (
          <div className="chat-suggestions">
            {SUGGESTIONS.map(s => <button type="button" key={s} onClick={() => void ask(s)}>{s}</button>)}
          </div>
        )}
      </div>

      <form className="chat-input-form" onSubmit={e => { e.preventDefault(); void ask(input); }}>
        <input
          ref={inputRef}
          type="text"
          className="chat-input"
          aria-label="Your question"
          placeholder="Ask a question"
          value={input}
          onChange={e => setInput(e.target.value)}
        />
        <button type="submit" className="btn btn-primary" disabled={!input.trim()}>Ask</button>
      </form>
    </section>
  );
};
