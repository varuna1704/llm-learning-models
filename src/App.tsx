import React, { useCallback, useEffect, useRef, useState } from 'react';
import { CURRICULUM, loadTopicDetails, type Topic } from './data/curriculum';
import { LABS } from './data/labs';
import { BADGES, recordQuizResult, recordVisit, unlockedCount, useProgress } from './data/progress';
import { MODELS_LAST_UPDATED } from './data/models';
import { Homepage } from './components/homepage/Homepage';
import { LabIndex } from './components/labs/LabIndex';
import { DiagramCanvas } from './components/DiagramCanvas';
import { ExplanationPanel } from './components/ExplanationPanel';
import { ChatTutor } from './components/ChatTutor';
import { ModelLibrary } from './components/ModelLibrary';
import { GlossaryTooltip, TextWithGlossary } from './components/GlossaryTooltip';
import { Markdown } from './components/Markdown';
import { Modal } from './components/Modal';
import { ProgressModal } from './components/progress/ProgressModal';
import { Link } from './components/Link';
import { navigate, toPath, useRoute, type Route } from './router';
import { applySeo } from './seo';

type TopicRoute = Extract<Route, { page: 'topic' }>;

const noop = () => {};

function TopicPage({ route, onAskTutor, onPanelChange }: { route: TopicRoute; onAskTutor: (q: string) => void; onPanelChange: (open: boolean) => void }) {
  const [details, setDetails] = useState<Topic | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [quizOpen, setQuizOpen] = useState(false);
  const [isSimple, setIsSimple] = useState(false);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [tooltip, setTooltip] = useState<{ id: string; x: number; y: number } | null>(null);

  const meta = CURRICULUM.find(t => t.slug === route.topic)!;

  useEffect(() => {
    let isCurrent = true;
    setFailed(false);
    loadTopicDetails(route.topic)
      .then(d => { if (isCurrent) setDetails(d); })
      .catch(err => {
        console.error('Could not load the chapter:', err);
        if (isCurrent) setFailed(true);
      });
    return () => { isCurrent = false; };
  }, [route.topic, attempt]);

  // The address decides which diagram and step are open, so Back, Forward and shared links all work.
  const diagram = details
    ? (route.diagram && details.subDiagrams[route.diagram])
      || Object.values(details.subDiagrams).find(s => s.nodes.some(n => n.id === route.node))
      || details.subDiagrams[details.rootDiagramId]
    : null;
  const node = diagram?.nodes.find(n => n.id === route.node) || null;
  const isRoot = !details || diagram?.id === details.rootDiagramId;
  const diagramParam = isRoot ? undefined : diagram?.id;
  const mode = quizOpen ? 'quiz' : 'node';
  const panelOpen = quizOpen || !!node;

  useEffect(() => { onPanelChange(panelOpen); return () => onPanelChange(false); }, [panelOpen, onPanelChange]);
  useEffect(() => { setQuizOpen(false); setTooltip(null); }, [route]);

  const goTo = (next: { diagram?: string; node?: string }) => navigate({ page: 'topic', topic: route.topic, ...next });

  const breadcrumbs = [meta.title];
  if (details && diagram && !isRoot) {
    const parent = Object.values(details.subDiagrams).flatMap(s => s.nodes).find(n => n.childDiagramId === diagram.id);
    breadcrumbs.push(parent?.label || diagram.title);
  }

  const showTerm = (id: string, e: React.MouseEvent) => {
    const r = e.currentTarget.getBoundingClientRect();
    setTooltip({ id, x: Math.min(window.innerWidth - 140, Math.max(140, r.left + r.width / 2)), y: r.top });
  };

  return (
    <div className="topic-page">
      <header className="topic-head">
        <div>
          <h1>{meta.title}</h1>
          <p>{meta.summary}</p>
        </div>
        <button type="button" className="btn btn-primary" disabled={!details?.quiz?.length} onClick={() => setQuizOpen(true)}>Take the quiz</button>
      </header>

      <div className={`topic-body ${panelOpen ? 'with-panel' : ''}`}>
        {failed ? (
          <div className="empty">
            <p>This chapter did not load. Check your connection.</p>
            <button type="button" className="btn" onClick={() => setAttempt(a => a + 1)}>Try again</button>
          </div>
        ) : !diagram ? (
          <p className="empty" role="status">Loading the diagram…</p>
        ) : (
          <DiagramCanvas
            subDiagram={diagram}
            selectedNode={node}
            onSelectNode={n => (n ? goTo({ diagram: diagramParam, node: n.id }) : node && goTo({ diagram: diagramParam }))}
            breadcrumbs={breadcrumbs}
            onNavigateBreadcrumb={() => goTo({})}
            zoom={zoom}
            onZoomChange={setZoom}
            pan={pan}
            onPanChange={setPan}
          />
        )}

        {panelOpen && (
          <ExplanationPanel
            key={mode === 'quiz' ? 'quiz' : node?.id}
            node={node}
            mode={mode}
            onClose={() => { if (quizOpen) setQuizOpen(false); else goTo({ diagram: diagramParam }); }}
            onStartQuiz={() => setQuizOpen(true)}
            onQuizFinished={(score, total) => recordQuizResult(route.topic, score, total)}
            onHoverTerm={showTerm}
            onLeaveTerm={() => setTooltip(null)}
            onExploreSubDiagram={id => goTo({ diagram: id })}
            onOpenFullScreen={() => setIsFullScreen(true)}
            onAskTutor={onAskTutor}
            isSimple={isSimple}
            onToggleDepth={setIsSimple}
            quiz={details?.quiz || []}
            topicTitle={meta.title}
          />
        )}
      </div>

      <GlossaryTooltip termId={tooltip?.id || null} position={tooltip} />

      {isFullScreen && node && (
        <Modal title={node.label} onClose={() => setIsFullScreen(false)}>
          <p className="panel-short-desc">{node.shortExplanation}</p>
          <p className="panel-long-desc">{node.simpleExplanation}</p>
          <div className="panel-long-desc">
            <Markdown text={node.detailedExplanation} renderText={t => <TextWithGlossary text={t} onHoverTerm={noop} onLeaveTerm={noop} onClickTerm={noop} />} />
          </div>
        </Modal>
      )}
    </div>
  );
}

export default function App() {
  const route = useRoute();
  const progress = useProgress();
  const [menuOpen, setMenuOpen] = useState(false);
  const [isProgressOpen, setIsProgressOpen] = useState(false);
  const [isTutorOpen, setIsTutorOpen] = useState(false);
  const [question, setQuestion] = useState<{ id: number; text: string } | null>(null);
  const [panelOpen, setPanelOpen] = useState(false);
  const mainRef = useRef<HTMLElement>(null);
  const pageKey = route.page === 'topic' ? `topic/${route.topic}` : toPath(route);

  useEffect(() => { recordVisit(); }, []);
  useEffect(() => { applySeo(route); setMenuOpen(false); }, [route]);
  useEffect(() => { mainRef.current?.scrollTo?.(0, 0); }, [pageKey]);
  // On a phone the tutor covers the page, so it steps aside when one of its links is used.
  useEffect(() => {
    if (window.matchMedia('(max-width: 1024px)').matches) setIsTutorOpen(false);
  }, [route]);

  const askTutor = useCallback((text: string) => {
    setQuestion(prev => ({ id: (prev?.id || 0) + 1, text }));
    setIsTutorOpen(true);
  }, []);

  const current = (on: boolean) => (on ? { 'aria-current': 'page' as const } : {});

  return (
    <div className="app-container">
      <a className="skip-link" href="#main">Skip to content</a>

      <div className="topbar">
        <Link className="brand" to={{ page: 'home' }}><BrandMark />ModelMap</Link>
        <button type="button" className="btn" onClick={() => setIsTutorOpen(true)}>Tutor</button>
        <button type="button" className="btn" aria-expanded={menuOpen} aria-controls="sidebar" onClick={() => setMenuOpen(o => !o)}>{menuOpen ? 'Close' : 'Menu'}</button>
      </div>

      <div className="sidebar" id="sidebar" data-open={menuOpen}>
        <Link className="brand" to={{ page: 'home' }}><BrandMark />ModelMap</Link>
        <nav aria-label="Main">
          <ul>
            <li><Link className="nav-item" to={{ page: 'home' }} {...current(route.page === 'home')}>Overview</Link></li>
            <li><Link className="nav-item" to={{ page: 'labs' }} {...current(route.page === 'labs')}>Labs <small>{progress.completedLabs.length}/{LABS.length}</small></Link></li>
            <li><Link className="nav-item" to={{ page: 'models' }} {...current(route.page === 'models')}>AI models</Link></li>
            <li><button type="button" className="nav-item" onClick={() => { setMenuOpen(false); setIsProgressOpen(true); }}>Your progress <small>{unlockedCount(progress)}/{BADGES.length}</small></button></li>
          </ul>
          <h2>Chapters</h2>
          <ul>
            {CURRICULUM.map(topic => (
              <li key={topic.id}>
                <Link className="nav-item" to={{ page: 'topic', topic: topic.slug }} {...current(route.page === 'topic' && route.topic === topic.slug)}>
                  {topic.title}{progress.completedTopics.includes(topic.slug) && <small>Done</small>}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <p className="sidebar-foot">
          Built by <a href="https://varuna-nikam.vercel.app/">Varuna Nikam</a><br />
          Model data checked {MODELS_LAST_UPDATED}
        </p>
      </div>

      <main id="main" className="main-content" ref={mainRef} tabIndex={-1}>
        {route.page === 'home' && <Homepage />}
        {route.page === 'labs' && <LabIndex labId={route.lab} />}
        {route.page === 'models' && <ModelLibrary />}
        {route.page === 'topic' && <TopicPage key={route.topic} route={route} onAskTutor={askTutor} onPanelChange={setPanelOpen} />}
        {route.page === 'notfound' && (
          <div className="page">
            <h1>Page not found</h1>
            <p>This address does not match any lab or chapter.</p>
            <p className="hero-actions"><Link className="btn btn-primary" to={{ page: 'home' }}>Go to the overview</Link><Link className="btn" to={{ page: 'labs' }}>See all labs</Link></p>
          </div>
        )}
      </main>

      <div className={panelOpen ? 'tutor-dock beside-panel' : 'tutor-dock'}>
        <ChatTutor isOpen={isTutorOpen} onToggle={setIsTutorOpen} question={question} />
      </div>

      {isProgressOpen && <ProgressModal onClose={() => setIsProgressOpen(false)} />}
    </div>
  );
}

const BrandMark = () => (
  <svg viewBox="0 0 32 32" width="28" height="28" aria-hidden="true">
    <path d="M4 25V9l12 11L28 9v16" fill="none" stroke="var(--line-1)" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" />
    <circle cx="16" cy="20" r="4" fill="var(--bg-dark)" stroke="#fff" strokeWidth="2.5" />
  </svg>
);
