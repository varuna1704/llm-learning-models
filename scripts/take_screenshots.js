// Updates the README pictures and public/og.png. Run "npm run build && npm run preview" first, then "npm run screenshots".
import { chromium } from '@playwright/test';

const BASE = process.env.BASE_URL || 'http://localhost:4173';
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const page = await browser.newPage({ viewport: { width: 1360, height: 850 } });
await page.emulateMedia({ reducedMotion: 'reduce' }); // the story is written at once
const shot = name => page.screenshot({ path: `screenshots/${name}.png` });
const open = async (path, ready) => { await page.goto(BASE + path); await page.waitForSelector(ready); await page.waitForTimeout(500); };

await open('/', '.stage .chances');
await shot('home');
await open('/topic/mcp', '.flow');
await shot('diagram');
await open('/labs/transformer', '.trace-layers');
await page.evaluate(() => window.scrollTo(0, 250));
await page.waitForTimeout(300);
await shot('lab');

// The picture shown when someone shares a link.
await page.setViewportSize({ width: 1200, height: 630 });
await open('/', '.stage .chances');
await page.addStyleTag({ content: '.topbar nav, .topbar .btn, .stage-tools, .hint { display: none !important } .topbar > div, .page { padding-left: 3.5rem; padding-right: 3.5rem } .stage { grid-template-columns: 1fr 20rem }' });
await page.waitForTimeout(300);
await page.screenshot({ path: 'public/og.png' });

await browser.close();
