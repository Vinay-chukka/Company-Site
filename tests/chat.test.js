import test from 'node:test';
import assert from 'node:assert/strict';
import { answerFaq } from '../src/chat/knowledge.js';
import { handleChat } from '../server/chat.js';

const request = (message, history = []) => new Request('https://preview.example/api/chat', {
  method: 'POST', headers: { origin: 'https://preview.example', 'content-type': 'application/json' },
  body: JSON.stringify({ message, history }),
});

test('verified prices and wedding project link work without an API key', async () => {
  assert.match(answerFaq('website pricing'), /₹1,999/);
  assert.match(answerFaq('What are your website prices?'), /₹1,999/);
  assert.match(answerFaq('wedding website'), /sainathreddy-manisha/);
  const result = await handleChat(request('How much does a website cost?'), {});
  assert.equal((await result.json()).source, 'faq');
});

test('private data is stopped before any AI request', async () => {
  const result = await handleChat(request('Call me at +91 9876543210'), {});
  assert.equal((await result.json()).source, 'privacy');
});

test('cross-origin requests and oversized messages are rejected', async () => {
  const foreign = new Request('https://preview.example/api/chat', {
    method: 'POST', headers: { origin: 'https://foreign.example', 'content-type': 'application/json' }, body: '{"message":"hello"}',
  });
  assert.equal((await handleChat(foreign, {})).status, 403);
  assert.equal((await handleChat(request('x'.repeat(801)), {})).status, 400);
});

test('AI calls use approved facts and a server-side key, with a failure fallback', async () => {
  const original = globalThis.fetch;
  const calls = [];
  globalThis.fetch = async (url, init) => {
    calls.push({ url, init });
    return new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: 'Tell me more about your business.' }] } }] }), { status: 200 });
  };
  const env = {
    GEMINI_API_KEY: 'test-only',
    CHAT_RATE_LIMIT: { limit: async () => ({ success: true }) },
    CHAT_GLOBAL_LIMIT: { limit: async () => ({ success: true }) },
    CHAT_BUDGET: { get: async () => null, put: async () => {} },
  };
  try {
    const response = await handleChat(request('Can you guide my idea?'), env);
    assert.equal((await response.json()).source, 'ai');
    assert.equal(calls.length, 1);
    assert.equal(calls[0].init.headers['x-goog-api-key'], 'test-only');
    assert.match(calls[0].init.body, /PageOrigin/);
    globalThis.fetch = async () => new Response('', { status: 429 });
    assert.equal((await (await handleChat(request('Can you guide my idea?'), env)).json()).source, 'fallback');
  } finally { globalThis.fetch = original; }
});
