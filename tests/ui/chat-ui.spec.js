import { test, expect } from '@playwright/test';
import { ChatPage } from '../pages/chat-page.js';

// UI tests mock /api/chat so they are fast, free and deterministic.
// Model behaviour is covered separately in tests/ai.

test.describe('chat UI (model mocked)', () => {
  test.beforeEach(async ({ page }) => {
    await page.route('**/api/chat', (route) =>
      route.fulfill({ json: { reply: 'We are open Monday to Friday, 9am to 5pm.' } }),
    );
  });

  test('page loads with an empty chat and an input box', async ({ page }) => {
    const chat = new ChatPage(page);
    await chat.goto();
    await expect(page).toHaveTitle('Northbank Assistant');
    await expect(chat.input).toBeVisible();
    await expect(chat.userMessages).toHaveCount(0);
  });

  test('sending a message shows the user message and the reply', async ({ page }) => {
    const chat = new ChatPage(page);
    await chat.goto();
    await chat.send('When are you open?');
    await expect(chat.userMessages.first()).toContainText('When are you open?');
    await expect(chat.botMessages.first()).toContainText('Monday to Friday');
  });

  test('input is cleared after sending', async ({ page }) => {
    const chat = new ChatPage(page);
    await chat.goto();
    await chat.send('Hello');
    await expect(chat.input).toHaveValue('');
  });

  test('empty or whitespace-only message is not sent', async ({ page }) => {
    const chat = new ChatPage(page);
    await chat.goto();
    await chat.send('   ');
    await expect(chat.userMessages).toHaveCount(0);
  });

  test('shows a friendly message when the backend fails', async ({ page }) => {
    await page.route('**/api/chat', (route) =>
      route.fulfill({ status: 502, json: { error: 'upstream model error' } }),
    );
    const chat = new ChatPage(page);
    await chat.goto();
    await chat.send('Hello');
    await expect(chat.botMessages.first()).toContainText('upstream model error');
  });
});
