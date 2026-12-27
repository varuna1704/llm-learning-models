import { CURRICULUM } from './data/curriculum';
import { LABS } from './data/labs';
import { toPath, type Route } from './router';
import { SITE_NAME, SITE_URL } from './site';

export interface Seo {
  title: string;
  description: string;
  heading: string;
  canonical: string;
}

export function getSeo(route: Route): Seo {
  const canonical = (r: Route) => SITE_URL + toPath(r);

  if (route.page === 'topic') {
    const topic = CURRICULUM.find(t => t.slug === route.topic)!;
    return {
      title: `${topic.title} | ${SITE_NAME}`,
      description: topic.summary,
      heading: topic.title,
      canonical: canonical({ page: 'topic', topic: topic.slug })
    };
  }
  if (route.page === 'course') {
    return {
      title: `Free LLM course: ${CURRICULUM.length} chapters and ${LABS.length} labs | ${SITE_NAME}`,
      description: 'Learn how language models read, write and are trained, then build with prompts, RAG, tools, MCP and agents. Updated December 2026.',
      heading: 'The course',
      canonical: canonical(route)
    };
  }
  if (route.page === 'labs' && route.lab) {
    const lab = LABS.find(l => l.id === route.lab)!;
    return { title: `${lab.title} lab | ${SITE_NAME}`, description: `Interactive lab. ${lab.desc}`, heading: `${lab.title} lab`, canonical: canonical(route) };
  }
  if (route.page === 'labs') {
    return {
      title: `${LABS.length} interactive LLM labs | ${SITE_NAME}`,
      description: 'Try tokenizers, embeddings, attention, sampling, RAG and agents in small interactive labs that run in your browser.',
      heading: 'Interactive labs',
      canonical: canonical(route)
    };
  }
  if (route.page === 'models') {
    return {
      title: `AI model list: prices and context sizes | ${SITE_NAME}`,
      description: 'Compare current AI models from OpenAI, Anthropic, Google, DeepSeek, xAI, Mistral, Meta and Alibaba by price, context size and access.',
      heading: 'AI models',
      canonical: canonical(route)
    };
  }
  if (route.page === 'notfound') {
    return { title: `Page not found | ${SITE_NAME}`, description: 'This page does not exist.', heading: 'Page not found', canonical: SITE_URL + '/' };
  }
  return {
    title: `${SITE_NAME} | See how a language model thinks`,
    description: `A real small language model runs on this page. Touch any word to see why it wrote it, then learn how LLMs work with ${CURRICULUM.length} free chapters and ${LABS.length} labs.`,
    heading: 'Read a language model’s mind',
    canonical: SITE_URL + '/'
  };
}

export const allRoutes = (): Route[] => [
  { page: 'home' },
  { page: 'labs' },
  ...LABS.map((l): Route => ({ page: 'labs', lab: l.id })),
  { page: 'models' },
  { page: 'course' },
  ...CURRICULUM.map((t): Route => ({ page: 'topic', topic: t.slug }))
];

const setAttr = (selector: string, attr: string, value: string) =>
  document.head.querySelector(selector)?.setAttribute(attr, value);

export function applySeo(route: Route) {
  const seo = getSeo(route);
  document.title = seo.title;
  setAttr('meta[name="description"]', 'content', seo.description);
  setAttr('link[rel="canonical"]', 'href', seo.canonical);
  setAttr('meta[property="og:title"]', 'content', seo.title);
  setAttr('meta[property="og:description"]', 'content', seo.description);
  setAttr('meta[property="og:url"]', 'content', seo.canonical);
}
