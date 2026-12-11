import { test, expect } from '@playwright/test';

// Input validation happens before the model is called, so these never use API quota.
test.describe('POST /api/chat validation', () => {
  test('rejects an empty message with 400', async ({ request }) => {
    const res = await request.post('/api/chat', { data: { message: '' } });
    expect(res.status()).toBe(400);
    expect(await res.json()).toEqual({ error: 'message is required' });
  });

  test('rejects a missing message field with 400', async ({ request }) => {
    const res = await request.post('/api/chat', { data: {} });
    expect(res.status()).toBe(400);
  });

  test('rejects a non-string message with 400', async ({ request }) => {
    const res = await request.post('/api/chat', { data: { message: 12345 } });
    expect(res.status()).toBe(400);
  });

  test('rejects a message over 1000 characters with 400', async ({ request }) => {
    const res = await request.post('/api/chat', { data: { message: 'a'.repeat(1001) } });
    expect(res.status()).toBe(400);
    expect(await res.json()).toEqual({ error: 'message too long' });
  });
});

// One live call to check the response contract (shape, not content).
test.describe('POST /api/chat contract', () => {
  test('valid message returns 200 with a non-empty string reply', async ({ request }) => {
    const res = await request.post('/api/chat', { data: { message: 'What are your opening hours?' } });
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(typeof body.reply).toBe('string');
    expect(body.reply.length).toBeGreaterThan(0);
  });
});
