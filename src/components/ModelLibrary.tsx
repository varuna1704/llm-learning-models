import React, { useState } from 'react';
import { MODELS, MODELS_LAST_UPDATED, type AIModel } from '../data/models';
import { formatContext } from '../lib/search';
import { Modal } from './Modal';

/** Written by hand to show how one prompt can be answered in different ways. Not output from real models. */
const SAMPLE_ANSWERS: { prompt: string; answers: { style: string; text: string; code?: boolean }[] }[] = [
  {
    prompt: 'Explain quantum computing in 2 sentences.',
    answers: [
      { style: 'Formal', text: 'Quantum computing uses superposition and entanglement to process certain kinds of information. Instead of ordinary bits it uses qubits, which can hold a mix of 0 and 1.' },
      { style: 'Plain words', text: 'A normal computer tries answers using switches that are on or off. A quantum computer uses qubits that can be a bit of both, which makes a few special problems much faster to solve.' },
      { style: 'Shows its thinking first', text: 'Thinking: the user wants two sentences. First qubits, then why they help.\n\nQubits can represent a combination of 0 and 1. This lets quantum computers solve some specific problems faster than ordinary ones.' }
    ]
  },
  {
    prompt: 'Write a Python function to check if a string is a palindrome.',
    answers: [
      { style: 'Short', code: true, text: 'def is_palindrome(s: str) -> bool:\n    s = "".join(c.lower() for c in s if c.isalnum())\n    return s == s[::-1]' },
      { style: 'With a docstring', code: true, text: 'def is_palindrome(text: str) -> bool:\n    """Return True if text reads the same backwards,\n    ignoring case and punctuation."""\n    clean = [c.lower() for c in text if c.isalnum()]\n    return clean == clean[::-1]' },
      { style: 'Two pointers, uses less memory', code: true, text: 'def is_palindrome(s: str) -> bool:\n    left, right = 0, len(s) - 1\n    while left < right:\n        if not s[left].isalnum():\n            left += 1\n        elif not s[right].isalnum():\n            right -= 1\n        elif s[left].lower() != s[right].lower():\n            return False\n        else:\n            left += 1\n            right -= 1\n    return True' }
    ]
  }
];

const STATUS_LABEL: Record<AIModel['status'], string> = { current: 'Current', retiring: 'Ending soon', retired: 'Retired', older: 'Older' };
const MAX_COMPARE = 4;

const access = (m: AIModel) => (m.isOpenWeight === undefined ? 'Not stated' : m.isOpenWeight ? 'Open weights' : 'API only');
const price = (m: AIModel) =>
  m.pricePerMillionInput !== undefined && m.pricePerMillionOutput !== undefined
    ? `$${m.pricePerMillionInput.toFixed(2)} in, $${m.pricePerMillionOutput.toFixed(2)} out`
    : m.isOpenWeight ? 'Depends on who hosts it' : 'Not stated';
const context = (m: AIModel) => (m.contextWindow ? formatContext(m.contextWindow) : m.modality === 'Image generation' ? 'Does not apply' : 'Not stated');

const ROWS: { label: string; value: (m: AIModel) => React.ReactNode }[] = [
  { label: 'Status', value: m => <>{STATUS_LABEL[m.status]}{m.statusNote && <small>{m.statusNote}</small>}</> },
  { label: 'Released', value: m => m.releaseDate || 'Not stated' },
  { label: 'Context window', value: context },
  { label: 'Price per 1M tokens', value: m => <>{price(m)}{m.priceNote && <small>{m.priceNote}</small>}</> },
  { label: 'Access', value: access },
  { label: 'Input', value: m => m.modality || 'Not stated' },
  { label: 'Good to know', value: m => m.whyItMatters }
];

export const ModelLibrary: React.FC = () => {
  const [view, setView] = useState<'models' | 'samples'>('models');
  const [showOld, setShowOld] = useState(false);
  const [search, setSearch] = useState('');
  const [provider, setProvider] = useState('All');
  const [accessFilter, setAccessFilter] = useState('All');
  const [compared, setCompared] = useState<string[]>([]);
  const [isCompareOpen, setIsCompareOpen] = useState(false);
  const [promptIdx, setPromptIdx] = useState(0);

  const query = search.toLowerCase().trim();
  const matches = MODELS.filter(m =>
    (!query || [m.name, m.provider, ...m.strengths].some(t => t.toLowerCase().includes(query))) &&
    (provider === 'All' || m.provider === provider) &&
    (accessFilter === 'All' || (accessFilter === 'Open weights' ? m.isOpenWeight === true : m.isOpenWeight === false)));
  const current = matches.filter(m => m.status === 'current');
  const old = matches.filter(m => m.status !== 'current');
  const shown = showOld ? [...current, ...old] : current;
  const selected = compared.map(id => MODELS.find(m => m.id === id)!);
  const isFull = compared.length >= MAX_COMPARE;

  const toggle = (id: string) => setCompared(prev => (prev.includes(id) ? prev.filter(x => x !== id) : prev.length < MAX_COMPARE ? [...prev, id] : prev));

  const card = (m: AIModel) => (
    <li key={m.id} className={`model-card ${m.status}`}>
      <div className="model-card-header">
        <div>
          <span className="model-provider">{m.provider}</span>
          <h3>{m.name}</h3>
        </div>
        {m.status !== 'current' && <span className={`status-badge ${m.status}`}>{STATUS_LABEL[m.status]}</span>}
      </div>
      <p>{m.whyItMatters}</p>
      {m.statusNote && <p className="model-status-note">{m.statusNote}</p>}
      <dl>
        <div><dt>Context</dt><dd>{context(m)}</dd></div>
        <div><dt>Price per 1M tokens</dt><dd>{price(m)}{m.priceNote && <small>{m.priceNote}</small>}</dd></div>
        <div><dt>Access</dt><dd>{access(m)}</dd></div>
        {m.releaseDate && <div><dt>Released</dt><dd>{m.releaseDate}</dd></div>}
      </dl>
      <div className="model-card-foot">
        <label>
          <input type="checkbox" checked={compared.includes(m.id)} disabled={isFull && !compared.includes(m.id)} onChange={() => toggle(m.id)} />
          Compare<span className="sr-only"> {m.name}</span>
        </label>
        {m.sourceUrl && <a href={m.sourceUrl} target="_blank" rel="noreferrer">Source<span className="sr-only"> for {m.name}</span></a>}
      </div>
    </li>
  );

  const sample = SAMPLE_ANSWERS[promptIdx];

  return (
    <div className="page models-page">
      <header className="page-head">
        <div>
          <h1>AI models</h1>
          <p>Current models compared on price, context size and access. Checked {MODELS_LAST_UPDATED}. Prices change, so open the source before you decide.</p>
        </div>
        <div className="toggle-switch-wrapper" role="group" aria-label="View">
          <button type="button" className={`toggle-switch-btn ${view === 'models' ? 'active' : ''}`} aria-pressed={view === 'models'} onClick={() => setView('models')}>Model list</button>
          <button type="button" className={`toggle-switch-btn ${view === 'samples' ? 'active' : ''}`} aria-pressed={view === 'samples'} onClick={() => setView('samples')}>Sample answers</button>
        </div>
      </header>

      {view === 'samples' ? (
        <section>
          <h2>One prompt, different answers</h2>
          <p className="note">These answers were written by hand to show different styles. They are not live and don’t come from a real model.</p>
          <div className="chip-row" role="group" aria-label="Choose a prompt">
            {SAMPLE_ANSWERS.map((s, i) => (
              <button type="button" key={s.prompt} className="btn" aria-pressed={i === promptIdx} onClick={() => setPromptIdx(i)}>{s.prompt}</button>
            ))}
          </div>
          <div className="sample-grid">
            {sample.answers.map(a => (
              <article key={a.style}>
                <h3>{a.style}</h3>
                {a.code ? <pre tabIndex={0}><code>{a.text}</code></pre> : <p>{a.text}</p>}
              </article>
            ))}
          </div>
        </section>
      ) : (
        <>
          <div className="library-filters">
            <label className="grow">Search
              <input type="search" value={search} onChange={e => setSearch(e.target.value)} placeholder="Name, company or strength" />
            </label>
            <label>Company
              <select value={provider} onChange={e => setProvider(e.target.value)}>
                {['All', ...new Set(MODELS.map(m => m.provider))].map(p => <option key={p}>{p}</option>)}
              </select>
            </label>
            <label>Access
              <select value={accessFilter} onChange={e => setAccessFilter(e.target.value)}>
                {['All', 'Open weights', 'API only'].map(a => <option key={a}>{a}</option>)}
              </select>
            </label>
            <label className="check">
              <input type="checkbox" checked={showOld} onChange={e => setShowOld(e.target.checked)} />
              Show {old.length} older models
            </label>
          </div>

          <p className="sr-only" role="status">{shown.length} models shown</p>
          {shown.length > 0
            ? <ul className="models-grid">{shown.map(card)}</ul>
            : <p className="empty">No current model matches. {old.length > 0 ? 'Tick “Show older models” to see older ones.' : 'Try a shorter search or set the filters back to All.'}</p>}
        </>
      )}

      {selected.length > 0 && view === 'models' && (
        <div className="compare-bar" role="region" aria-label="Models to compare">
          <ul>
            {selected.map(m => (
              <li key={m.id}>{m.name}<button type="button" onClick={() => toggle(m.id)} aria-label={`Remove ${m.name}`}>×</button></li>
            ))}
          </ul>
          <span>{isFull ? `${MAX_COMPARE} is the maximum` : selected.length === 1 ? 'Pick one more to compare' : ''}</span>
          <button type="button" className="btn btn-primary" disabled={selected.length < 2} onClick={() => setIsCompareOpen(true)}>Compare {selected.length} models</button>
        </div>
      )}

      {isCompareOpen && (
        <Modal title="Compare models" onClose={() => setIsCompareOpen(false)}>
          <div className="md-table" tabIndex={0}>
            <table className="compare-table">
              <thead><tr><th scope="col"><span className="sr-only">Detail</span></th>{selected.map(m => <th scope="col" key={m.id}>{m.name}<small>{m.provider}</small></th>)}</tr></thead>
              <tbody>{ROWS.map(r => <tr key={r.label}><th scope="row">{r.label}</th>{selected.map(m => <td key={m.id}>{r.value(m)}</td>)}</tr>)}</tbody>
            </table>
          </div>
        </Modal>
      )}
    </div>
  );
};
