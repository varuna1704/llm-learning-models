import React from 'react';
import { TokenizerLab } from './TokenizerLab';
import { EmbeddingLab } from './EmbeddingLab';
import { PositionalEncodingLab } from './PositionalEncodingLab';
import { SelfAttentionLab } from './SelfAttentionLab';
import { MultiHeadAttentionLab } from './MultiHeadAttentionLab';
import { TransformerBlockLab } from './TransformerBlockLab';
import { NextTokenPredictionLab } from './NextTokenPredictionLab';
import { SamplingLab } from './SamplingLab';
import { ContextWindowLab } from './ContextWindowLab';
import { RagLab } from './RagLab';
import { AgentLab } from './AgentLab';
import { PromptEngineeringLab } from './PromptEngineeringLab';
import { HallucinationLab } from './HallucinationLab';
import { PromptInjectionLab } from './PromptInjectionLab';
import { LABS } from '../../data/labs';
import { STEPS_TO_COMPLETE, useProgress } from '../../data/progress';
import { Link } from '../Link';

const COMPONENTS: Record<string, React.FC> = {
  tokenizer: TokenizerLab, embedding: EmbeddingLab, positional: PositionalEncodingLab, attention: SelfAttentionLab,
  multihead: MultiHeadAttentionLab, transformer: TransformerBlockLab, nexttoken: NextTokenPredictionLab, sampling: SamplingLab,
  context: ContextWindowLab, rag: RagLab, agent: AgentLab, prompting: PromptEngineeringLab, hallucination: HallucinationLab,
  security: PromptInjectionLab
};

const CATEGORIES = [...new Set(LABS.map(l => l.category))];

export const LabIndex: React.FC<{ labId?: string }> = ({ labId }) => {
  const progress = useProgress();
  const isDone = (id: string) => progress.completedLabs.includes(id);

  if (!labId) {
    return (
      <div className="page">
        <header className="page-head">
          <div>
            <h1>Interactive labs</h1>
            <p>Small experiments, one idea each. They are simplified so you can see the idea clearly.</p>
          </div>
          <p className="page-count">{progress.completedLabs.length} of {LABS.length} completed</p>
        </header>
        {CATEGORIES.map((category, i) => (
          <section key={category} className="lab-group" style={{ '--line': `var(--line-${i + 1})` } as React.CSSProperties}>
            <h2>{category}</h2>
            <ul>
              {LABS.filter(l => l.category === category).map(lab => (
                <li key={lab.id}>
                  <Link to={{ page: 'labs', lab: lab.id }}>
                    <i className={`stop lab ${isDone(lab.id) ? 'done' : ''}`} />
                    <strong>{lab.title}</strong>
                    <span>{lab.desc}</span>
                    {isDone(lab.id) && <small>Done</small>}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    );
  }

  const at = LABS.findIndex(l => l.id === labId);
  const lab = LABS[at];
  const previous = LABS[at - 1];
  const next = LABS[at + 1];
  const Lab = COMPONENTS[lab.id];

  return (
    <div className="page lab-page" style={{ '--line': `var(--line-${CATEGORIES.indexOf(lab.category) + 1})` } as React.CSSProperties}>
      <Link className="back-link" to={{ page: 'labs' }}>All labs</Link>
      <header className="page-head">
        <div>
          <h1>{lab.title}</h1>
          <p>{lab.desc}</p>
        </div>
        <p className="page-count" role="status">
          {isDone(lab.id) ? 'Lab completed' : `Try it ${STEPS_TO_COMPLETE} times to complete this lab`}
        </p>
      </header>
      <Lab key={lab.id} />
      <nav className="lab-nav" aria-label="Labs">
        {previous ? <Link to={{ page: 'labs', lab: previous.id }}><small>Previous</small>{previous.title}</Link> : <span />}
        {next ? <Link to={{ page: 'labs', lab: next.id }}><small>Next</small>{next.title}</Link> : <Link to={{ page: 'topic', topic: 'evaluation' }}><small>Next</small>Evaluation chapter</Link>}
      </nav>
    </div>
  );
};
