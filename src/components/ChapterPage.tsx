import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { CURRICULUM, loadTopicDetails, type DiagramNode, type Topic } from '../data/curriculum';
import { COURSE, partOf } from '../data/course';
import { recordQuizResult, useProgress } from '../data/progress';
import { lastMove, navigate, type Route } from '../router';
import { FlowMap } from './FlowMap';
import { LessonNav } from './LessonNav';
import { Link } from './Link';
import { TermCard } from './Glossary';
import { makeGlossaryText, type TermSpot } from './glossaryText';
import { Markdown } from './Markdown';
import { Quiz } from './Quiz';

type TopicRoute = Extract<Route, { page: 'topic' }>;

export const ChapterPage: React.FC<{ route: TopicRoute; onAskTutor: (q: string) => void }> = ({ route, onAskTutor }) => {
  const [details, setDetails] = useState<Topic | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [short, setShort] = useState(false);
  const [visible, setVisible] = useState<string | null>(null);
  const [term, setTerm] = useState<TermSpot | null>(null);
  const progress = useProgress();
  const meta = CURRICULUM.find(t => t.slug === route.topic)!;
  const part = partOf('chapter', route.topic);

  useEffect(() => {
    let isCurrent = true;
    setFailed(false);
    loadTopicDetails(route.topic).then(
      d => { if (isCurrent) setDetails(d); },
      err => { console.error('Could not load the chapter:', err); if (isCurrent) setFailed(true); }
    );
    return () => { isCurrent = false; };
  }, [route.topic, attempt]);

  const root = details?.subDiagrams[details.rootDiagramId];

  // The address decides which step is shown, so links from the tutor and shared links open at the right place.
  useEffect(() => {
    if (!details || !route.node) return;
    const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.getElementById(route.node)?.scrollIntoView?.({ behavior: smooth && !lastMove.wasBack ? 'smooth' : 'auto', block: 'start' });
  }, [details, route.node]);

  // Marks the step you are reading in the diagram.
  useEffect(() => {
    if (!root || typeof IntersectionObserver === 'undefined') return;
    const seen = new Set<string>();
    const watcher = new IntersectionObserver(entries => {
      entries.forEach(e => (e.isIntersecting ? seen.add(e.target.id) : seen.delete(e.target.id)));
      setVisible(root.nodes.find(n => seen.has(n.id))?.id ?? null);
    }, { rootMargin: '-120px 0px -60% 0px' });
    root.nodes.forEach(n => { const el = document.getElementById(n.id); if (el) watcher.observe(el); });
    return () => watcher.disconnect();
  }, [root, short]);

  useEffect(() => {
    const hide = () => setTerm(null);
    window.addEventListener('scroll', hide, { passive: true });
    return () => window.removeEventListener('scroll', hide);
  }, []);

  const select = useCallback((id: string) => {
    if (id === route.node) document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    else navigate({ page: 'topic', topic: route.topic, node: id });
  }, [route.node, route.topic]);
  const glossary = useMemo(() => () => makeGlossaryText(setTerm), []);

  const step = (n: DiagramNode, inner = false): React.ReactNode => {
    const child = n.childDiagramId ? details?.subDiagrams[n.childDiagramId] : undefined;
    const Heading = inner ? 'h3' : 'h2';
    return (
      <section key={n.id} id={n.id} className={inner ? 'step inner' : 'step'}>
        <Heading>{n.label}</Heading>
        <p className="step-lead">{n.shortExplanation}</p>
        <p className="step-simple">{n.simpleExplanation}</p>
        {!short && <Markdown text={n.detailedExplanation} makeRenderText={glossary} />}
        {!short && child?.nodes.map(c => step(c, true))}
        {!inner && <button type="button" className="text-btn" onClick={() => onAskTutor(`What is ${n.label}?`)}>Ask the tutor about this</button>}
      </section>
    );
  };

  return (
    <div className="page chapter">
      <header className="chapter-head">
        <p><Link to={{ page: 'course' }}>Part {COURSE.indexOf(part) + 1}: {part.title}</Link></p>
        <h1>{meta.title}</h1>
        <p className="chapter-lead">{meta.summary}</p>
      </header>

      {failed ? (
        <div className="empty"><p>This chapter did not load. Check your connection.</p><button type="button" className="btn" onClick={() => setAttempt(a => a + 1)}>Try again</button></div>
      ) : !details || !root ? <p className="empty" role="status">Loading the chapter…</p> : (
        <div className="chapter-body">
          <div className="chapter-side">
            <FlowMap diagram={root} current={visible} onSelect={select} />
            <div className="switch" role="group" aria-label="Length">
              <button type="button" aria-pressed={!short} onClick={() => setShort(false)}>Full lesson</button>
              <button type="button" aria-pressed={short} onClick={() => setShort(true)}>Short version</button>
            </div>
          </div>
          <article>
            {root.nodes.map(n => step(n))}
            {details.quiz && details.quiz.length > 0 && (
              <section className="step" id="quiz">
                <h2>Check yourself</h2>
                {progress.completedTopics.includes(route.topic) && <p className="step-simple">You have already passed this one.</p>}
                <Quiz questions={details.quiz} onFinished={(score, total) => recordQuizResult(route.topic, score, total)} />
              </section>
            )}
          </article>
        </div>
      )}
      <LessonNav kind="chapter" id={route.topic} />
      <TermCard spot={term} />
    </div>
  );
};
