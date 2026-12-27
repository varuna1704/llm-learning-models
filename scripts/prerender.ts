// Runs after "vite build". Writes one HTML file per page, with its own title, description and text,
// so search engines and link previews get the right content. Also writes 404.html and sitemap.xml.
import fs from 'node:fs';
import path from 'node:path';
import { CURRICULUM_FULL } from './curriculum_full';
import { CURRICULUM } from '../src/data/curriculum';
import { LABS } from '../src/data/labs';
import { COURSE } from '../src/data/course';
import { MODELS, MODELS_LAST_UPDATED } from '../src/data/models';
import { allRoutes, getSeo } from '../src/seo';
import { toPath, type Route } from '../src/router';
import { SITE_URL } from '../src/site';

const DIST = path.resolve('dist');
const template = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const link = (r: Route, text: string) => `<a href="${esc(toPath(r))}">${esc(text)}</a>`;
const list = (items: string[]) => `<ul>${items.map(i => `<li>${i}</li>`).join('')}</ul>`;

const labLinks = () => list(LABS.map(l => `${link({ page: 'labs', lab: l.id }, l.title)}: ${esc(l.desc)}`));
const topicLinks = () => list(CURRICULUM.map(t => `${link({ page: 'topic', topic: t.slug }, t.title)}: ${esc(t.summary)}`));

function content(route: Route): string {
  if (route.page === 'home') return `<h2>Labs</h2>${labLinks()}<h2>Chapters</h2>${topicLinks()}`;
  if (route.page === 'course') return COURSE.map(p => `<h2>${esc(p.title)}</h2><p>${esc(p.promise)}</p>${list(p.lessons.map(l => `${link(l.to, l.title)}: ${esc(l.desc)}`))}`).join('');
  if (route.page === 'labs') return route.lab ? '' : labLinks();
  if (route.page === 'models') {
    return `<p>Checked ${MODELS_LAST_UPDATED}.</p>` + list(MODELS.filter(m => m.status === 'current').map(m => `<strong>${esc(m.name)}</strong> (${esc(m.provider)}). ${esc(m.whyItMatters)}`));
  }
  if (route.page === 'topic') {
    const chapter = CURRICULUM_FULL.find(c => c.slug === route.topic);
    if (!chapter) throw new Error(`No chapter for ${route.topic}`);
    return Object.values(chapter.subDiagrams).flatMap(s => s.nodes)
      .map(n => `<h2>${esc(n.label)}</h2><p>${esc(n.shortExplanation)} ${esc(n.simpleExplanation)}</p>`).join('');
  }
  return '';
}

function render(route: Route): string {
  const seo = getSeo(route);
  const set = (html: string, pattern: RegExp, value: string) => {
    if (!pattern.test(html)) throw new Error(`index.html has no match for ${pattern}`);
    return html.replace(pattern, (_all, a: string, b: string) => a + esc(value) + b);
  };
  let html = template;
  html = set(html, /(<title>)[^<]*(<\/title>)/, seo.title);
  html = set(html, /(<meta name="description" content=")[^"]*(")/, seo.description);
  html = set(html, /(<link rel="canonical" href=")[^"]*(")/, seo.canonical);
  html = set(html, /(<meta property="og:title" content=")[^"]*(")/, seo.title);
  html = set(html, /(<meta property="og:description" content=")[^"]*(")/, seo.description);
  html = set(html, /(<meta property="og:url" content=")[^"]*(")/, seo.canonical);
  html = set(html, /(<meta property="og:image" content=")[^"]*(")/, `${SITE_URL}/og.png`);
  if (route.page === 'notfound') html = html.replace('</title>', '</title>\n    <meta name="robots" content="noindex" />');
  const nav = `<nav>${link({ page: 'home' }, 'Home')} | ${link({ page: 'course' }, 'Course')} | ${link({ page: 'labs' }, 'Labs')} | ${link({ page: 'models' }, 'AI models')}</nav>`;
  return html.replace('<div id="root"></div>', () =>
    `<div id="root"><div class="prerender"><h1>${esc(seo.heading)}</h1><p>${esc(seo.description)}</p>${content(route)}${nav}</div></div>`);
}

const routes = allRoutes();
for (const route of routes) {
  const file = path.join(DIST, toPath(route), 'index.html');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, render(route));
}
fs.writeFileSync(path.join(DIST, '404.html'), render({ page: 'notfound' }));
fs.writeFileSync(path.join(DIST, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${routes.map(r => `  <url><loc>${getSeo(r).canonical}</loc></url>`).join('\n')}\n</urlset>\n`);
console.log(`Wrote ${routes.length} pages, 404.html and sitemap.xml`);
