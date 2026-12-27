import { useCallback, useEffect, useRef, useState } from 'react';
import { isLessonDone, LESSONS } from './data/course';
import { recordVisit, useProgress } from './data/progress';
import { MODELS_LAST_UPDATED } from './data/models';
import { Homepage } from './components/homepage/Homepage';
import { ChapterPage } from './components/ChapterPage';
import { Course } from './components/Course';
import { LabIndex } from './components/labs/LabIndex';
import { ChatTutor } from './components/ChatTutor';
import { ModelLibrary } from './components/ModelLibrary';
import { ProgressModal } from './components/progress/ProgressModal';
import { Link } from './components/Link';
import { lastMove, toPath, useRoute, type Route } from './router';
import { applySeo } from './seo';

const MENU: { label: string; to: Route; pages: Route['page'][] }[] = [
  { label: 'Course', to: { page: 'course' }, pages: ['course', 'topic'] },
  { label: 'Labs', to: { page: 'labs' }, pages: ['labs'] },
  { label: 'AI models', to: { page: 'models' }, pages: ['models'] }
];

export default function App() {
  const route = useRoute();
  const progress = useProgress();
  const [menuOpen, setMenuOpen] = useState(false);
  const [isProgressOpen, setIsProgressOpen] = useState(false);
  const [isTutorOpen, setIsTutorOpen] = useState(false);
  const [question, setQuestion] = useState<{ id: number; text: string } | null>(null);
  const firstPage = useRef(true);
  const pageKey = route.page === 'topic' ? `topic/${route.topic}` : toPath(route);
  const done = LESSONS.filter(l => isLessonDone(l, progress)).length;

  useEffect(() => { recordVisit(); }, []);
  useEffect(() => { applySeo(route); setMenuOpen(false); }, [route]);
  useEffect(() => {
    if (firstPage.current) { firstPage.current = false; return; }
    if (!lastMove.wasBack) window.scrollTo(0, 0);
  }, [pageKey]);
  // On a phone the tutor covers the page, so it steps aside when one of its links is used.
  useEffect(() => {
    if (window.matchMedia('(max-width: 900px)').matches) setIsTutorOpen(false);
  }, [route]);

  const askTutor = useCallback((text: string) => {
    setQuestion(prev => ({ id: (prev?.id || 0) + 1, text }));
    setIsTutorOpen(true);
  }, []);

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <header className="topbar">
        <div>
          <Link className="brand" to={{ page: 'home' }}><BrandMark />ModelMap</Link>
          <button type="button" className="btn menu-btn" aria-expanded={menuOpen} aria-controls="menu" onClick={() => setMenuOpen(o => !o)}>{menuOpen ? 'Close' : 'Menu'}</button>
          <nav id="menu" aria-label="Main" data-open={menuOpen}>
            {MENU.map(m => <Link key={m.label} to={m.to} aria-current={m.pages.includes(route.page) ? 'page' : undefined}>{m.label}</Link>)}
            <button type="button" onClick={() => { setMenuOpen(false); setIsProgressOpen(true); }}>Your progress <small>{done}/{LESSONS.length}</small></button>
          </nav>
          <button type="button" className="btn" onClick={() => setIsTutorOpen(o => !o)} aria-expanded={isTutorOpen}>Ask the tutor</button>
        </div>
      </header>

      <main id="main" tabIndex={-1}>
        {route.page === 'home' && <Homepage />}
        {route.page === 'course' && (
          <div className="page">
            <header className="page-head"><h1>The course</h1><p>Five parts, in an order that works for a beginner. Already know the basics? Start at any part.</p></header>
            <Course />
          </div>
        )}
        {route.page === 'labs' && <LabIndex labId={route.lab} />}
        {route.page === 'models' && <ModelLibrary />}
        {route.page === 'topic' && <ChapterPage key={route.topic} route={route} onAskTutor={askTutor} />}
        {route.page === 'notfound' && (
          <div className="page">
            <header className="page-head"><h1>Page not found</h1><p>This address does not match any lab or chapter.</p></header>
            <p className="chip-row"><Link className="btn btn-primary" to={{ page: 'home' }}>Go to the first page</Link><Link className="btn" to={{ page: 'course' }}>See the course</Link></p>
          </div>
        )}
      </main>

      <footer className="footer">
        <p>Made by <a href="https://varuna-nikam.vercel.app/">Varuna Nikam</a>. The code is on <a href="https://github.com/varuna1704/llm-learning-models">GitHub</a>.</p>
        <p>Model prices checked {MODELS_LAST_UPDATED}.</p>
      </footer>

      {isTutorOpen && <ChatTutor isOpen onToggle={setIsTutorOpen} question={question} />}
      {isProgressOpen && <ProgressModal onClose={() => setIsProgressOpen(false)} />}
    </>
  );
}

const BrandMark = () => (
  <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true">
    <rect width="32" height="32" rx="6" fill="#ffc933" />
    <path d="M8 23V10l8 7 8-7v13" fill="none" stroke="#0e1b2a" strokeWidth="3.6" strokeLinejoin="round" strokeLinecap="round" />
  </svg>
);
