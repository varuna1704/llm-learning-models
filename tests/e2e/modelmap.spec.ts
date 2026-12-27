import { test, expect } from '@playwright/test';

test('home leads to the labs, and Back returns', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1, name: /Learn how large language models/ })).toBeVisible();
  await page.getByRole('link', { name: 'Start with the first lab' }).click();
  await expect(page).toHaveURL('/labs/tokenizer');
  await expect(page).toHaveTitle('Tokenizer lab | ModelMap');
  await page.getByRole('navigation', { name: 'Labs' }).getByRole('link', { name: /Embeddings/ }).click();
  await expect(page).toHaveURL('/labs/embedding');
  await page.goBack();
  await expect(page.getByRole('heading', { level: 1, name: 'Tokenizer' })).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL('/');
});

test('using a lab completes it and the progress is saved', async ({ page }) => {
  await page.goto('/labs/transformer');
  for (const name of ['Feed-Forward', 'LayerNorm #1', 'LayerNorm #2']) await page.getByRole('button', { name }).click();
  await expect(page.getByText('Lab completed')).toBeVisible();
  await page.reload();
  await expect(page.getByText('Lab completed')).toBeVisible();
  await page.getByRole('button', { name: /Your progress/ }).click();
  await expect(page.getByRole('dialog')).toContainText('1 / 14');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
});

test('every step of a diagram can be clicked and Back closes it', async ({ page }) => {
  await page.goto('/topic/llm-models');
  await page.locator('[data-node-id="models_reasoning"]').click();
  await expect(page.getByRole('heading', { level: 2, name: 'Reasoning Models' })).toBeVisible();
  await expect(page).toHaveURL('/topic/llm-models/node/models_reasoning');
  // The panel must not cover another step.
  await page.locator('[data-node-id="models_open"]').click();
  await expect(page.getByRole('heading', { level: 2, name: 'Open-Weights / Local' })).toBeVisible();
  await page.goBack();
  await expect(page.getByRole('heading', { level: 2, name: 'Reasoning Models' })).toBeVisible();
  await page.goBack();
  await expect(page.locator('.explanation-panel')).toHaveCount(0);
});

test('a quiz can be finished and marks the chapter', async ({ page }) => {
  await page.goto('/topic/llm-models');
  await page.getByRole('button', { name: 'Take the quiz' }).click();
  for (const [i, answer] of [0, 1, 1].entries()) {
    await page.locator(`[data-option-index="${answer}"]`).click();
    await page.getByRole('button', { name: i === 2 ? 'Finish quiz' : 'Next question' }).click();
  }
  await expect(page.getByText('This chapter is now marked as done')).toBeVisible();
  await expect(page.getByRole('link', { name: /Kinds of AI Model Done/ })).toBeVisible();
});

test('the main menu works with the keyboard', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.sidebar')).toBeVisible(); // the app has replaced the static page
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  for (let i = 0; i < 3; i++) await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: /^Labs/ })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL('/labs');
});

test('each page has one canonical link and its own title', async ({ page }) => {
  await page.goto('/topic/rag');
  await expect(page).toHaveTitle(/Retrieval-Augmented Generation/);
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /\/topic\/rag$/);
  await page.goto('/no-such-page');
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
});

test('the tutor answers, and admits what it does not know', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Ask the tutor' }).click();
  await page.getByLabel('Your question').fill('What is a token?');
  await page.keyboard.press('Enter');
  await expect(page.locator('.chat-bubble.assistant').last()).toContainText('basic unit of text');
  await page.getByLabel('Your question').fill('what is the capital of india');
  await page.keyboard.press('Enter');
  await expect(page.locator('.chat-bubble.assistant').last()).toContainText('not covered', { timeout: 15_000 });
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
    for (const path of ['/', '/labs', '/labs/sampling', '/models', '/topic/rag/node/rag_query']) {
      await page.goto(path);
      await expect(page.locator('main h1')).toBeVisible();
      expect(await page.evaluate(() => document.querySelector('main')!.scrollWidth <= window.innerWidth), path).toBe(true);
    }
    await page.getByRole('button', { name: 'Menu' }).click();
    await page.getByRole('link', { name: 'AI models' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'AI models' })).toBeVisible();
  });
});
