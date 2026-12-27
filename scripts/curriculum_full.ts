import { llmModelsTopic } from '../src/data/chapters/llm_models';
import { jsonMemoryTopic } from '../src/data/chapters/json_memory';
import { tokenEmbeddingsAttentionTopic } from '../src/data/chapters/token_embeddings_attention';
import { inferenceSamplingTopic } from '../src/data/chapters/inference_sampling';
import { ragTopic } from '../src/data/chapters/rag';
import { brainAgentLoopTopic } from '../src/data/chapters/brain_agent_loop';
import { toolRegistryTopic } from '../src/data/chapters/tool_registry';
import { workedExamplesTopic } from '../src/data/chapters/worked_examples';
import { vectorSearchTopic } from '../src/data/chapters/vector_search';
import { evaluationTopic } from '../src/data/chapters/evaluation';
import { failureModesTopic } from '../src/data/chapters/failure_modes';
import { securityTopic } from '../src/data/chapters/security';
import { libraryBasicsTopic } from '../src/data/chapters/library_basics';

export const CURRICULUM_FULL = [
  llmModelsTopic,
  jsonMemoryTopic,
  tokenEmbeddingsAttentionTopic,
  inferenceSamplingTopic,
  ragTopic,
  brainAgentLoopTopic,
  toolRegistryTopic,
  workedExamplesTopic,
  vectorSearchTopic,
  evaluationTopic,
  failureModesTopic,
  securityTopic,
  libraryBasicsTopic
];
