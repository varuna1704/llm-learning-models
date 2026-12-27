import React from 'react';
import { CURRICULUM } from '../../data/curriculum';
import { LABS } from '../../data/labs';
import { useProgress } from '../../data/progress';
import { Link } from '../Link';
import { LearningMap } from './LearningMap';
import { LlmPipelinePreview } from './LlmPipelinePreview';

export const Homepage: React.FC = () => {
  const progress = useProgress();
  const nextLab = LABS.find(l => !progress.completedLabs.includes(l.id));
  const started = progress.completedLabs.length > 0;

  return (
    <div className="page home">
      <section className="hero">
        <h1>Learn how large language models actually work</h1>
        <p>
          Follow the route from a line of text to a finished answer. Click through {CURRICULUM.length} diagrams and
          try {LABS.length} small labs, right here in your browser.
        </p>
        <div className="hero-actions">
          {nextLab
            ? <Link className="btn btn-primary btn-lg" to={{ page: 'labs', lab: nextLab.id }}>{started ? `Continue: ${nextLab.title}` : 'Start with the first lab'}</Link>
            : <Link className="btn btn-primary btn-lg" to={{ page: 'labs' }}>See all labs</Link>}
          <Link className="btn btn-lg" to={{ page: 'topic', topic: CURRICULUM[0].slug }}>Open the diagrams</Link>
        </div>
      </section>

      <LearningMap />
      <LlmPipelinePreview />

      <section>
        <h2>All {CURRICULUM.length} chapters</h2>
        <ol className="chapter-list">
          {CURRICULUM.map(topic => (
            <li key={topic.id}>
              <Link to={{ page: 'topic', topic: topic.slug }}>
                <strong>{topic.title}</strong>
                <span>{topic.summary}</span>
              </Link>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
};
