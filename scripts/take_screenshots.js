// Updates the README pictures and public/og.png. Run "npm run build && npm run preview" first, then "npm run screenshots".
import { chromium } from '@playwright/test';

const BASE = process.env.BASE_URL || 'http://localhost:4173';
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
const shot = name => page.screenshot({ path: `screenshots/${name}.png` });

await page.goto(BASE);
await page.waitForSelector('.map-svg');
await page.waitForTimeout(500);
await shot('home');

await page.goto(`${BASE}/topic/token-embeddings-attention`);
await page.locator('.node-group').nth(1).click();
await page.waitForTimeout(400);
await shot('diagram');

await page.getByRole('button', { name: 'Take the quiz' }).first().click();
await page.locator('.quiz-option-btn').first().click();
await shot('quiz');

await page.goto(`${BASE}/labs/sampling`);
await page.getByRole('button', { name: 'Pick the next word' }).click();
await shot('lab');

await page.goto(BASE);
await page.getByRole('button', { name: 'Ask the tutor' }).click();
await page.getByLabel('Your question').fill('What is a token?');
await page.keyboard.press('Enter');
await page.waitForSelector('.chat-bubble.assistant h3');
await shot('tutor');

await page.goto(`${BASE}/models`);
await page.waitForTimeout(300);
await shot('models');

// The picture shown when someone shares a link.
await page.setViewportSize({ width: 1200, height: 630 });
await page.goto(BASE);
await page.addStyleTag({ content: '.sidebar,.tutor-dock,.hero-actions,.map-head{display:none!important}.page{padding-top:2rem!important;zoom:0.84}.home>section{margin-bottom:2.75rem!important}' });
await page.waitForTimeout(400);
await page.screenshot({ path: 'public/og.png' });

await browser.close();
