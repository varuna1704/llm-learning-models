import React from 'react';
import { COURSE, partOf } from '../../data/course';
import { LABS } from '../../data/labs';
import { STEPS_TO_COMPLETE, useProgress } from '../../data/progress';
import { LessonNav } from '../LessonNav';
import { Link } from '../Link';
import { AgentLab } from './AgentLab';
import { AttentionLab } from './AttentionLab';
import { ContextWindowLab } from './ContextWindowLab';
import { EmbeddingLab } from './EmbeddingLab';
import { HallucinationLab } from './HallucinationLab';
import { InjectionLab } from './InjectionLab';
import { MultiHeadLab } from './MultiHeadLab';
import { NextTokenLab } from './NextTokenLab';
import { PositionalEncodingLab } from './PositionalEncodingLab';
import { PromptLab } from './PromptLab';
import { RagLab } from './RagLab';
import { SamplingLab } from './SamplingLab';
import { ShrinkLab } from './ShrinkLab';
import { TokenizerLab } from './TokenizerLab';
import { TransformerLab } from './TransformerLab';

const COMPONENTS: Record<string, React.FC> = {
  tokenizer: TokenizerLab, embedding: EmbeddingLab, positional: PositionalEncodingLab, attention: AttentionLab, multihead: MultiHeadLab,
  transformer: TransformerLab, nexttoken: NextTokenLab, sampling: SamplingLab, context: ContextWindowLab, shrink: ShrinkLab,
  rag: RagLab, agent: AgentLab, prompting: PromptLab, hallucination: HallucinationLab, security: InjectionLab
};

export const LabIndex: React.FC<{ labId?: string }> = ({ labId }) => {
  const progress = useProgress();
  const isDone = (id: string) => progress.completedLabs.includes(id);

  if (!labId) {
    return (
      <div className="page">
        <header className="page-head">
          <h1>Labs</h1>
          <p>One idea each, and nothing to install. In {LABS.filter(l => l.live).length} of the {LABS.length} labs the numbers are real: they come from small models running in your browser.</p>
        </header>
        <div className="course">
          {COURSE.map(part => (
            <section key={part.id}>
              <div className="course-part"><h3>{part.title}</h3><p>{part.promise}</p></div>
              <ul>
                {part.lessons.filter(l => l.kind === 'lab').map(l => (
                  <li key={l.id}><Link to={l.to} className={isDone(l.id) ? 'done' : ''}>
                    <span className="course-kind">{LABS.find(x => x.id === l.id)!.live ? 'Real' : 'Example'}</span>
                    <span><strong>{l.title}</strong>{l.isNew && <em>New</em>}<span className="course-desc">{l.desc}</span></span>
                    {isDone(l.id) && <small>Done</small>}
                  </Link></li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    );
  }

  const lab = LABS.find(l => l.id === labId)!;
  const part = partOf('lab', labId);
  const Lab = COMPONENTS[lab.id];
  return (
    <div className="page lab-page">
      <header className="chapter-head">
        <p><Link to={{ page: 'course' }}>Part {COURSE.indexOf(part) + 1}: {part.title}</Link></p>
        <h1>{lab.title}</h1>
        <p className="chapter-lead">{lab.desc}</p>
        <p className="lab-status" role="status">{isDone(lab.id) ? 'Lab completed' : `Try it ${STEPS_TO_COMPLETE} times to complete this lab`}</p>
      </header>
      <div className="lab"><Lab key={lab.id} /></div>
      <LessonNav kind="lab" id={lab.id} />
    </div>
  );
};
