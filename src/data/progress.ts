import { useSyncExternalStore } from 'react';
import { LAB_IDS } from './labs';

export interface AchievementBadge {
  id: string;
  title: string;
  description: string;
  icon: string;
  labs: string[]; // every lab that has to be completed
}

export const BADGES: AchievementBadge[] = [
  { id: 'tokenizer_expert', title: 'Tokenizer', icon: '🪙', labs: ['tokenizer'], description: 'Complete the Tokenizer lab.' },
  { id: 'embedding_explorer', title: 'Embedding Explorer', icon: '📐', labs: ['embedding', 'positional'], description: 'Complete the Embeddings and Positional encoding labs.' },
  { id: 'attention_master', title: 'Attention', icon: '👁️', labs: ['attention', 'multihead'], description: 'Complete the Self-attention and Multi-head attention labs.' },
  { id: 'transformer_architect', title: 'Transformer Architect', icon: '🧱', labs: ['transformer'], description: 'Complete the Transformer block lab.' },
  { id: 'decoder', title: 'Decoder', icon: '🎲', labs: ['nexttoken', 'sampling', 'context'], description: 'Complete the Next-token, Sampling and Context window labs.' },
  { id: 'prompt_engineer', title: 'Prompt Engineer', icon: '✍️', labs: ['prompting'], description: 'Complete the Prompt engineering lab.' },
  { id: 'system_builder', title: 'System Builder', icon: '🤖', labs: ['rag', 'agent'], description: 'Complete the RAG pipeline and Agent loop labs.' },
  { id: 'security_explorer', title: 'Safety', icon: '🛡️', labs: ['hallucination', 'security'], description: 'Complete the Hallucination and Prompt injection labs.' },
  { id: 'llm_expert', title: 'All Labs', icon: '🎓', labs: LAB_IDS, description: `Complete all ${LAB_IDS.length} labs.` }
];

export interface UserProgressState {
  completedLabs: string[];
  completedTopics: string[]; // chapters whose quiz was passed
  streakDays: number;
  lastActiveDate: string;
}

const STORAGE_KEY = 'modelmap_user_progress_v2';
/** A lab counts as completed after this many interactions, so one stray click is not enough. */
export const STEPS_TO_COMPLETE = 3;
/** Share of quiz questions that have to be right for a chapter to count. */
export const QUIZ_PASS_MARK = 0.6;

const localDay = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const empty = (): UserProgressState => ({ completedLabs: [], completedTopics: [], streakDays: 0, lastActiveDate: '' });

const strings = (value: unknown): string[] =>
  Array.isArray(value) ? [...new Set(value.filter((v): v is string => typeof v === 'string'))] : [];

function read(): UserProgressState {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    if (!raw || typeof raw !== 'object') return empty();
    return {
      completedLabs: strings(raw.completedLabs).filter(id => LAB_IDS.includes(id)),
      completedTopics: strings(raw.completedTopics),
      streakDays: Number.isFinite(raw.streakDays) ? Math.max(0, raw.streakDays) : 0,
      lastActiveDate: typeof raw.lastActiveDate === 'string' ? raw.lastActiveDate : ''
    };
  } catch {
    return empty();
  }
}

let state: UserProgressState | null = null;
const listeners = new Set<() => void>();
const steps: Record<string, number> = {};

export const loadUserProgress = (): UserProgressState => (state ??= read());

function update(next: UserProgressState) {
  state = next;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Private mode or full storage: progress still works until the page is closed.
  }
  listeners.forEach(fn => fn());
}

/** Forgets the in-memory copy, so the next read comes from storage. Used by tests. */
export function resetProgressCache() {
  state = null;
  Object.keys(steps).forEach(k => delete steps[k]);
}

/** Counts today's visit. Yesterday extends the streak, a missed day starts it again at 1. */
export function recordVisit(now: Date = new Date()): UserProgressState {
  const current = loadUserProgress();
  const today = localDay(now);
  if (current.lastActiveDate === today && current.streakDays > 0) return current;
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const streakDays = current.lastActiveDate === localDay(yesterday) ? current.streakDays + 1 : 1;
  update({ ...current, streakDays, lastActiveDate: today });
  return loadUserProgress();
}

/** Call on every real interaction inside a lab. */
export function recordLabStep(labId: string): UserProgressState {
  const current = loadUserProgress();
  if (!LAB_IDS.includes(labId) || current.completedLabs.includes(labId)) return current;
  steps[labId] = (steps[labId] || 0) + 1;
  if (steps[labId] >= STEPS_TO_COMPLETE) {
    update({ ...current, completedLabs: [...current.completedLabs, labId] });
  }
  return loadUserProgress();
}

export function recordQuizResult(topicSlug: string, score: number, total: number): UserProgressState {
  const current = loadUserProgress();
  if (total > 0 && score / total >= QUIZ_PASS_MARK && !current.completedTopics.includes(topicSlug)) {
    update({ ...current, completedTopics: [...current.completedTopics, topicSlug] });
  }
  return loadUserProgress();
}

export const isUnlocked = (badge: AchievementBadge, p: UserProgressState) =>
  badge.labs.every(id => p.completedLabs.includes(id));

export const unlockedCount = (p: UserProgressState) => BADGES.filter(b => isUnlocked(b, p)).length;

const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => { listeners.delete(fn); };
};

export const useProgress = () => useSyncExternalStore(subscribe, loadUserProgress);
