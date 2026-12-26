// The voice server (api/voice.mjs), run here as it is, with a stand-in for Google.
import { test, expect } from '@playwright/test';

const URL_ = 'http://localhost:5174/api/voice', APP = 'https://appassets.androidplatform.net';
const audio = Buffer.concat([Buffer.from('RIFF0000WAVEfmt '), Buffer.alloc(600)]).toString('base64');
let POST, OPTIONS, asked, google;
const real = globalThis.fetch;
test.beforeAll(async () => { ({ POST, OPTIONS } = await import('../api/voice.mjs')); });
test.beforeEach(() => {
  process.env.GEMINI_API_KEY = 'server-key'; asked = [];
  google = () => new Response(JSON.stringify({ steps: [{ type: 'model_output', content: [{ type: 'text', text: '{"heard":"tea 20","actions":[{"do":"add","kind":"expense","amount":20,"note":"Tea","category":"Food"}]}' }] }] }));
  globalThis.fetch = async (u, o) => { asked.push({ u: String(u), h: o.headers, b: JSON.parse(o.body) }); return google(); };
});
test.afterEach(() => { globalThis.fetch = real; delete process.env.GEMINI_API_KEY; });
const ask = (body, headers = {}) => POST(new Request(URL_, { method: 'POST', headers: { origin: APP, 'content-type': 'application/json', ...headers }, body: typeof body === 'string' ? body : JSON.stringify(body) }));
const q = (more = {}) => ({ id: 'p' + Math.random(), audio, heard: [], today: '2026-12-26', weekday: 'Saturday', currency: 'INR', language: '', expense: ['Food'], income: ['Salary'], list: [], ...more });

test('answers the app, with the key only on the way to Google', async () => {
  const r = await ask(q({ list: [{ id: 3, kind: 'expense', amount: 5, note: 'x'.repeat(500), category: 'Food', date: '2026-12-26', extra: 'no' }] }));
  expect(r.status).toBe(200); expect(r.headers.get('access-control-allow-origin')).toBe(APP);
  const t = await r.text(); expect(JSON.parse(t).actions[0].note).toBe('Tea'); expect(t).not.toContain('server-key');
  expect(asked[0].h['x-goog-api-key']).toBe('server-key'); expect(asked[0].b.store).toBe(false);
  expect(asked[0].b.system_instruction).not.toContain('x'.repeat(61)); expect(asked[0].b.system_instruction).not.toContain('extra');
  expect(OPTIONS(new Request(URL_, { method: 'OPTIONS', headers: { origin: APP } })).status).toBe(204);
});
test('refuses other sites, other questions, too much, and places the free plan may not serve', async () => {
  expect((await ask(q(), { origin: 'https://example.com' })).status).toBe(403);
  expect((await ask('not json')).status).toBe(400);
  expect((await ask(q({ audio: 'aGVsbG8='.repeat(60) }))).status).toBe(400);
  expect((await ask(q({ audio: audio + 'A'.repeat(1.4e6) }))).status).toBe(400);
  expect((await ask(q(), { 'x-vercel-ip-country': 'DE' })).status).toBe(451);
  expect(asked).toHaveLength(0);
});
test('one phone gets its share of the day, others go on', async () => {
  for (let i = 0; i < 60; i++) expect((await ask(q({ id: 'same' }), { 'x-real-ip': '1.1.1.1' })).status).toBe(200);
  const r = await ask(q({ id: 'same' }), { 'x-real-ip': '1.1.1.1' }); expect(r.status).toBe(429); expect(await r.json()).toEqual({ why: 'limit' });
  expect((await ask(q({ id: 'other' }), { 'x-real-ip': '1.1.1.1' })).status).toBe(200);
});
test('Google’s limit, a bad key and a missing key are told apart, and the reason for a key stays on the server', async () => {
  const quiet = console.error; console.error = () => {};
  google = () => new Response('{}', { status: 429 }); expect((await ask(q())).status).toBe(429);
  google = () => new Response('{"reason":"API_KEY_INVALID"}', { status: 400 }); let r = await ask(q()); expect(r.status).toBe(503); expect(await r.json()).toEqual({ why: 'net' });
  delete process.env.GEMINI_API_KEY; expect((await ask(q())).status).toBe(503);
  console.error = quiet;
});
