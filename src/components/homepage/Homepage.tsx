import React from 'react';
import { CURRICULUM } from '../../data/curriculum';
import { LABS } from '../../data/labs';
import { isLessonDone, LESSONS } from '../../data/course';
import { useProgress } from '../../data/progress';
import { Course } from '../Course';
import { Link } from '../Link';
import { Stage } from './Stage';

export const Homepage: React.FC = () => {
  const progress = useProgress();
  const next = LESSONS.find(l => !isLessonDone(l, progress));
  const started = LESSONS.some(l => isLessonDone(l, progress));

  return (
    <div className="page home">
      <header className="hero">
        <h1>Read a language model’s mind</h1>
        <p>A small, real one is writing on this page. Touch any word to see what it was looking at, and what it nearly said instead.</p>
      </header>

      <Stage />

      <section id="course" aria-labelledby="course-title">
        <div className="course-head">
          <h2 id="course-title">The course</h2>
          <p>{CURRICULUM.length} short chapters and {LABS.length} labs, from the first token to your own AI agent. Free, and nothing to install. Updated December 2026.</p>
          {next && <Link className="btn btn-primary btn-lg" to={next.to}>{started ? `Continue: ${next.title}` : 'Start with the first lab'}</Link>}
        </div>
        <Course />
      </section>

      <section className="about" aria-labelledby="about-title">
        <h2 id="about-title">About the model on this page</h2>
        <p>It has 260,032 numbers inside and has read only short children’s stories. The large models you know have billions, but they work in the same steps. It runs on your own device, so what you type is not sent anywhere.</p>
        <p>The model is <a href="https://github.com/karpathy/llama2.c">stories260K by Andrej Karpathy</a>, shared under the MIT licence.</p>
      </section>
    </div>
  );
};
