import React from 'react';
import { COURSE, isLessonDone } from '../data/course';
import { useProgress } from '../data/progress';
import { Link } from './Link';

/** The five parts in order. Labs and chapters are mixed, because trying something comes before reading about it. */
export const Course: React.FC = () => {
  const progress = useProgress();
  return (
    <div className="course">
      {COURSE.map((part, i) => (
        <section key={part.id} aria-labelledby={`part-${part.id}`}>
          <div className="course-part">
            <h3 id={`part-${part.id}`}>{i + 1}. {part.title}</h3>
            <p>{part.promise}</p>
            <small>{part.lessons.filter(l => isLessonDone(l, progress)).length} of {part.lessons.length} done</small>
          </div>
          <ul>
            {part.lessons.map(l => {
              const done = isLessonDone(l, progress);
              return (
                <li key={l.kind + l.id}>
                  <Link to={l.to} className={done ? 'done' : ''}>
                    <span className="course-kind">{l.kind === 'lab' ? 'Lab' : 'Read'}</span>
                    <span><strong>{l.title}</strong>{l.isNew && <em>New</em>}<span className="course-desc">{l.desc}</span></span>
                    {done && <small>Done</small>}
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
};
