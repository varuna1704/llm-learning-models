import { test, expect } from '@playwright/test';

test('the model on the first page writes, explains and can be changed', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1, name: 'Read a language model’s mind' })).toBeVisible();
  await expect(page.getByRole('heading', { name: /It wrote .*They/ })).toBeVisible({ timeout: 15_000 });
  const story = page.getByRole('group', { name: /The story/ });
  await expect(story).toContainText('They saw a big, red box.');
  await page.getByRole('button', { name: /Change the story to “He”/ }).click();
  await expect(story).toContainText('his mom. He');
  await expect(page.getByRole('heading', { name: /It wrote .*He/ })).toBeVisible();
  await expect(page.getByRole('heading', { name: /How it got to .*He/ })).toBeVisible();
});

test('a visitor can start their own story', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const story = page.getByRole('group', { name: /The story/ });
  await expect(story).toContainText('inside.');
  await page.getByLabel('Start a story yourself').fill('A small dog found a shoe');
  await page.keyboard.press('Enter');
  await expect(story).toContainText('A small dog found a shoe');
  expect((await story.innerText()).length).toBeGreaterThan(60);
});

test('the course leads through labs and chapters, and Back returns', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Start with the first lab' }).click();
  await expect(page).toHaveURL('/labs/tokenizer');
  await expect(page).toHaveTitle('Tokenizer lab | ModelMap');
  await page.getByRole('navigation', { name: 'Lessons' }).getByRole('link', { name: /Embeddings/ }).click();
  await expect(page).toHaveURL('/labs/embedding');
  await page.goBack();
  await expect(page.getByRole('heading', { level: 1, name: 'Tokenizer' })).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL('/');
});

test('every lab opens and shows something', async ({ page }) => {
  const problems: string[] = [];
  page.on('pageerror', e => problems.push(e.message));
  await page.goto('/labs');
  const links = await page.locator('.course li a').evaluateAll(as => as.map(a => a.getAttribute('href')!));
  expect(links).toHaveLength(15);
  for (const href of links) {
    await page.goto(href);
    await expect(page.locator('.lab .lab-note').first(), href).toBeVisible();
  }
  expect(problems).toEqual([]);
});

test('using a lab completes it and the progress is saved', async ({ page }) => {
  await page.goto('/labs/transformer');
  for (const name of ['Feed-forward', 'The + sign', 'Norm']) await page.getByRole('button', { name, exact: true }).click();
  await expect(page.getByText('Lab completed')).toBeVisible();
  await page.reload();
  await expect(page.getByText('Lab completed')).toBeVisible();
  await page.getByRole('button', { name: /Your progress/ }).click();
  await expect(page.getByRole('dialog')).toContainText('1 / 15');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
});

test('the diagram moves to a step, and a shared link opens there', async ({ page }) => {
  await page.goto('/topic/llm-models');
  await page.locator('[data-node-id="models_reasoning"]').click();
  await expect(page).toHaveURL('/topic/llm-models/node/models_reasoning');
  await expect(page.getByRole('heading', { name: 'Reasoning models' })).toBeInViewport();
  await page.goto('/topic/mcp/node/mcp_safety');
  await expect(page.getByRole('heading', { name: 'Staying safe' })).toBeInViewport();
  await expect(page.locator('[data-node-id="mcp_safety"]')).toHaveAttribute('aria-current', 'step');
});

test('the main menu works with the keyboard', async ({ page }) => {
  await page.goto('/models');
  await expect(page.locator('.topbar')).toBeVisible(); // the app has replaced the static page
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Course', exact: true })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL('/course');
});

test('each page has one canonical link and its own title', async ({ page }) => {
  await page.goto('/topic/rag');
  await expect(page).toHaveTitle(/Retrieval-augmented generation/);
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /\/topic\/rag$/);
  await page.goto('/no-such-page');
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
});

test('the tutor answers, and admits what it does not know', async ({ page }) => {
  await page.goto('/course');
  await page.getByRole('button', { name: 'Ask the tutor' }).click();
  await page.getByLabel('Your question').fill('What is a token?');
  await page.keyboard.press('Enter');
  await expect(page.locator('.chat-bubble.assistant').last()).toContainText('basic unit of text');
  await page.getByLabel('Your question').fill('what is the capital of india');
  await page.keyboard.press('Enter');
  await expect(page.locator('.chat-bubble.assistant').last()).toContainText('not covered', { timeout: 15_000 });
  await page.getByLabel('Your question').fill('how do i connect my tool to different ai apps');
  await page.keyboard.press('Enter');
  await expect(page.locator('.chat-bubble.assistant').last()).toContainText(/plug|open standard/, { timeout: 15_000 });
});

test('models can be compared', async ({ page }) => {
  await page.goto('/models');
  await page.getByLabel('Compare GPT-6 Luna').check();
  await page.getByLabel('Compare Claude Haiku 5.5').check();
  await page.getByRole('button', { name: 'Compare 2 models' }).click();
  await expect(page.getByRole('dialog').getByRole('table')).toContainText('Claude Haiku 5.5');
});

test.describe('on a phone', () => {
  test.use({ viewport: { width: 360, height: 740 } });
  test('nothing is cut off and the menu works', async ({ page }) => {
    for (const path of ['/', '/course', '/labs', '/labs/sampling', '/labs/embedding', '/labs/multihead', '/models', '/topic/tool-registry', '/topic/brain-agent-loop']) {
      await page.goto(path);
      await expect(page.locator('main h1')).toBeVisible();
      await page.waitForTimeout(400);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), path).toBe(true);
    }
    await page.getByRole('button', { name: 'Menu' }).click();
    await page.getByRole('link', { name: 'AI models' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'AI models' })).toBeVisible();
  });
});
