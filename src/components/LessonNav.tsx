import React from 'react';
import { neighbours, type Lesson } from '../data/course';
import { Link } from './Link';

const name = (l: Lesson) => `${l.title}${l.kind === 'lab' ? ' (lab)' : ''}`;

export const LessonNav: React.FC<{ kind: Lesson['kind']; id: string }> = ({ kind, id }) => {
  const { previous, next } = neighbours(kind, id);
  return (
    <nav className="lesson-nav" aria-label="Lessons">
      {previous ? <Link to={previous.to}><small>Previous</small>{name(previous)}</Link> : <span />}
      {next ? <Link to={next.to}><small>Next</small>{name(next)}</Link> : <Link to={{ page: 'course' }}><small>That was the last lesson</small>Back to the course</Link>}
    </nav>
  );
};
