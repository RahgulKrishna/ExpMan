// Google voice: a real recording from Chromium's stand-in microphone, with Google's answers played by the test.
import { test, expect as base } from '@playwright/test';
import { writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const expect = base.configure({ timeout: 14000 }); // the recording repeats every 4 s, and may start half-way

// one second of quiet, one second of a voice-like sound, two of quiet, again and again
const wav = (() => {
  const R = 16000, n = R * 4, b = Buffer.alloc(44 + n * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
  b.writeUInt32LE(R, 24); b.writeUInt32LE(R * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 2, 40);
  for (let i = R; i < R * 2; i++) b.writeInt16LE(Math.round(9000 * Math.sin(i * .09) * (1 + Math.sin(i * .004)) / 2), 44 + i * 2);
  const f = join(mkdtempSync(join(tmpdir(), 'gv-')), 'say.wav'); writeFileSync(f, b); return f;
})();
test.use({ permissions: ['microphone'], launchOptions: { args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', `--use-file-for-fake-audio-capture=${wav}`] } });

const KEY = 'test-key-for-the-tests-only-000';
const phoneVoice = () => {
  class SR { start() { window.__phone = (window.__phone || 0) + 1; setTimeout(() => this.onstart && this.onstart(), 5); } stop() { setTimeout(() => this.onend && this.onend(), 5); } abort() { this.stop(); } }
  window.SpeechRecognition = window.webkitSpeechRecognition = SR;
};
const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' };
// answers: what Google says to each recording in turn; a number is an error status
async function google(page, answers, asked = [], gate = null) {
  await page.route('https://generativelanguage.googleapis.com/**', async r => {
    const q = r.request();
    if (q.method() === 'OPTIONS') return r.fulfill({ status: 204, headers: cors });
    if (q.url().includes('/models')) return r.fulfill({ status: q.headers()['x-goog-api-key'] === KEY ? 200 : 400, headers: cors, json: {} });
    const body = q.postDataJSON(), a = answers.length ? answers.shift() : { heard: '', actions: [] };
    asked.push(body); await (Array.isArray(gate) ? gate[asked.length - 1] : gate); // Google answers once the gate opens
    if (typeof a === 'number') return r.fulfill({ status: a, headers: cors, json: { error: { code: a, details: a === 400 ? [{ reason: 'API_KEY_INVALID' }] : [] } } });
    return r.fulfill({ headers: cors, json: { steps: [{ type: 'thought' }, { type: 'model_output', content: [{ type: 'text', text: JSON.stringify(a) }] }] } });
  });
  return asked;
}
const rows = page => page.locator('#spItems li:not(.gone)');
let errors;
test.beforeEach(async ({ page }) => {
  errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.addInitScript(phoneVoice);
});
test.afterEach(() => expect(errors).toEqual([]));
const withKey = page => page.addInitScript(k => localStorage.setItem('expense-manager.gkey', k), KEY);

test('the key: a wrong one is refused, a good one is kept apart from settings and backup, and can be removed', async ({ page }) => {
  await google(page, []);
  await page.goto('/');
  await page.locator('.tab[data-tab=you]').click();
  await page.locator('[data-act=gkey]').click();
  await page.locator('#gkIn').fill('some-wrong-key-that-is-long-enough'); await page.locator('#gkSave').click();
  await expect(page.locator('#gkMsg')).toContainText('didn’t accept');
  await page.locator('#gkIn').fill(KEY); await page.locator('#gkSave').click();
  await expect(page.locator('#D-gkey')).toBeHidden();
  await expect(page.locator('[data-act=gkey]')).toContainText('On.');
  await page.locator('[data-th=dark]').click();
  const at = await page.evaluate(k => Object.entries(localStorage).filter(([, v]) => v.includes(k)).map(([n]) => n), KEY);
  expect(at).toEqual(['expense-manager.gkey']);
  await page.locator('[data-act=gkey]').click(); await page.locator('#gkOff').click();
  await expect(page.locator('[data-act=gkey]')).toContainText('Off.');
  expect(await page.evaluate(() => localStorage.getItem('expense-manager.gkey'))).toBeNull();
});

test('adds, then changes and deletes by voice, and saves what is left', async ({ page }) => {
  await withKey(page);
  const asked = await google(page, [
    { heard: 'tea twenty haircut 150', actions: [{ do: 'add', kind: 'expense', amount: 20, said: 'twenty', note: 'Tea', category: 'Food' }, { do: 'add', kind: 'expense', amount: 150, note: 'Haircut', category: 'Other' }] },
    { heard: 'haircut venam, tea 30', actions: [{ do: 'delete', id: 2 }, { do: 'change', id: 1, amount: 30 }, { do: 'delete', id: 99 }] },
  ]);
  await page.goto('/');
  await page.locator('.voice').click();
  await expect(rows(page)).toHaveCount(2);
  await expect(rows(page)).toHaveCount(1);
  await expect(rows(page)).toContainText(/Tea.*30/);
  await page.locator('#spDone').click();
  await expect(page.locator('#D-speak')).toBeHidden();
  await expect(page.locator('#todayList')).toContainText('Tea');
  await expect(page.locator('#todayList')).not.toContainText('Haircut');
  // the recording is a short 16 kHz WAV, Google is told not to keep it, and it knows the list and the last words
  const w = Buffer.from(asked[0].input[0].data, 'base64');
  expect(w.toString('latin1', 0, 4)).toBe('RIFF'); expect(w.readUInt32LE(24)).toBe(16000);
  const sec = (w.length - 44) / 32000; expect(sec).toBeGreaterThan(1); expect(sec).toBeLessThan(4);
  expect(asked[0].store).toBe(false);
  expect(asked[1].system_instruction).toContain('"id":2'); expect(asked[1].system_instruction).toContain('tea twenty haircut 150');
  expect(asked[1].input[0].data.length).toBeLessThan(asked[0].input[0].data.length * 1.6); // only the new words travel, so it stays quick
  expect(await page.evaluate(() => window.__phone)).toBeUndefined();
});

test('a name shows at once and waits for its amount; a new name and amount change the same row', async ({ page }) => {
  await withKey(page);
  let open, next; const gate = [new Promise(ok => { open = ok; }), new Promise(ok => { next = ok; })];
  // every word the drop has shown: each stays only a moment, so none is missed on a slow computer
  await page.addInitScript(() => { window.__says = []; new MutationObserver(l => l.forEach(m => window.__says.push(m.target.dataset.says))).observe(document, { subtree: true, attributes: true, attributeFilter: ['data-says'] }); });
  const said = () => page.evaluate(() => window.__says);
  await google(page, [
    { heard: 'phone', keys: ['phone'], actions: [{ do: 'wait', note: 'Phone' }] },
    { heard: '1600', actions: [{ do: 'add', kind: 'expense', amount: 1600, note: 'Phone', category: 'Shopping' }] },
    { heard: 'not phone, mobile phone, and 16000', actions: [{ do: 'change', id: 1, note: 'Mobile phone', amount: 16000 }] },
  ], [], gate);
  await page.goto('/'); await page.locator('.voice').click();
  await expect(page.locator('#wave')).toHaveClass(/reading/);
  await expect(page.locator('#spAi')).toBeHidden(); await expect(page.locator('#spItems li')).toHaveCount(0); // only the drop shows it is reading
  await expect(page.locator('#wave')).toHaveAttribute('data-says', 'Thinking');
  open();
  await expect.poll(said).toContain('Oh, Phone?'); await expect.poll(said).toContain('How much?');
  await expect(rows(page)).toContainText(/Phone.*How much\?/); await expect(page.locator('#spH')).toBeHidden();
  await expect(page.locator('#spCap b')).toHaveText('phone');
  await expect(page.locator('#spDone')).toBeDisabled(); next();
  await expect(rows(page)).toContainText(/Phone.*1,600/);
  await expect(rows(page)).toHaveCount(1);
  await expect(page.locator('#spItems li.sel')).toHaveCount(1);
  await expect(rows(page)).toContainText(/Mobile phone.*16,000/);
  await expect(rows(page)).toHaveCount(1);
});

for (const [name, answers, says] of [['free limit reached', [429, 429], 'free limit'], ['wrong key', [400], 'didn’t accept the key'], ['Google is down', [503, 503, 503, 503], 'Couldn’t reach Google']])
  test(`${name}: the phone’s own voice goes on`, async ({ page }) => {
    await withKey(page); await google(page, answers);
    await page.goto('/'); await page.locator('.voice').click();
    await expect(page.locator('#spMsg')).toContainText(says);
    await expect(page.locator('#spState')).toContainText('Drop AI is listening');
    expect(await page.evaluate(() => window.__phone)).toBe(1);
  });

test('no internet: the phone’s own voice from the start', async ({ page, context }) => {
  await withKey(page); await page.goto('/'); await context.setOffline(true);
  await page.locator('.voice').click();
  await expect(page.locator('#spState')).toContainText('Drop AI is listening');
  expect(await page.evaluate(() => window.__phone)).toBe(1);
});

test('one model is busy: the next one answers; closing stops the microphone and drops a late answer', async ({ page }) => {
  await withKey(page);
  const asked = await google(page, [429, { heard: 'tea 20', actions: [{ do: 'add', kind: 'expense', amount: 20, note: 'Tea', category: 'Food' }] }]);
  await page.goto('/');
  await page.evaluate(() => { const g = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices); navigator.mediaDevices.getUserMedia = async o => (window.__st = await g(o)); });
  await page.locator('.voice').click();
  await expect(rows(page)).toHaveCount(1);
  expect(asked[0].model).not.toBe(asked[1].model);
  await page.locator('#spCancel').click(); await page.locator('#spDrop').click();
  await expect.poll(() => page.evaluate(() => window.__st.getTracks()[0].readyState)).toBe('ended'); // the close event comes a moment later
  await page.locator('.voice').click();
  await expect(rows(page)).toHaveCount(0);
});

test('a new person: asked once, no key, the server answers; or their phone’s own voice', async ({ page }) => {
  await page.addInitScript(() => { window.VOICE_URL = 'http://localhost:5174/api/voice'; });
  const got = [];
  await page.route('**/api/voice', r => { got.push(r.request().postDataJSON()); return r.fulfill({ json: got.length === 1 ? { heard: 'tea 20', actions: [{ do: 'add', kind: 'expense', amount: 20, note: 'Tea', category: 'Food' }] } : { heard: '', actions: [] } }); });
  await page.goto('/'); await page.locator('.voice').click();
  await expect(page.locator('#D-gask')).toBeVisible(); await expect(page.locator('#D-speak')).toBeHidden();
  await page.locator('#gaYes').click();
  await expect(rows(page)).toContainText('Tea');
  expect(got[0].audio).toMatch(/^UklG/); expect(got[0].id.length).toBeGreaterThan(5); expect(got[0].expense).toContain('Food');
  await page.locator('#spDone').click(); await expect(page.locator('#D-speak')).toBeHidden();
  await page.locator('.tab[data-tab=you]').click();
  await page.locator('[data-act=gvtg]').click(); await expect(page.locator('[data-act=gvtg]')).toHaveAttribute('aria-checked', 'false');
  await page.evaluate(() => scrollTo(0, 0)); await expect(page.locator('.kbd')).toBeVisible(); // small while scrolled down
  await page.locator('.voice').click(); await expect(page.locator('#spState')).toContainText('Drop AI is listening');
  expect(await page.evaluate(() => window.__phone)).toBe(1);
});

test('a new category by voice: it is made, the entry moves into it, and it stays', async ({ page }) => {
  await withKey(page);
  await google(page, [
    { heard: 'coffee 200', actions: [{ do: 'add', kind: 'expense', amount: 200, note: 'Coffee', category: 'Food' }] },
    { heard: 'make a category pet care, put the coffee there', actions: [{ do: 'category', kind: 'expense', category: 'Pet care' }, { do: 'change', id: 1, category: 'pet care' }] },
    { heard: 'category food', actions: [{ do: 'category', kind: 'expense', category: 'food' }] },
  ]);
  await page.goto('/'); await page.locator('.voice').click();
  await expect(rows(page)).toContainText(/Coffee.*Food/);
  await expect(page.locator('#spMsg')).toHaveText('Pet care is a category now');
  await expect(rows(page).locator('.tag').last()).toHaveText('Pet care');
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('expense-manager.v1')).settings.cats.expense)).toEqual(['Pet care']);
  await page.locator('#spDone').click();
  await expect(page.locator('#todayList')).toContainText('Pet care');
});

test('talk with no price: the name waits, a price nobody said is not taken, and the name can change', async ({ page }) => {
  await withKey(page);
  const asked = await google(page, [
    { heard: 'went out and bought bread', keys: ['bread'], actions: [{ do: 'add', kind: 'expense', amount: 40, said: '40', note: 'Bread', category: 'Food' }] },
    { heard: 'not bread, sambar', actions: [{ do: 'change', id: 1, note: 'Sambar', amount: 35 }] },
    { heard: 'half kg irubathu rupees', actions: [{ do: 'change', id: 1, amount: 20, said: 'irubathu' }] },
    { heard: 'grandma gave 2,000', actions: [{ do: 'add', kind: 'income', amount: 2000, note: 'Gift', category: 'Gift' }, { do: 'wait', note: 'Cake', kind: 'expense', category: 'Food' }] },
    { heard: 'call the gift grandma gift', actions: [{ do: 'change', id: 2, note: 'Grandma gift' }] },
  ]);
  await page.goto('/'); await page.locator('.voice').click();
  await expect(rows(page)).toContainText(/Bread.*How much\?/); await expect(page.locator('#spDone')).toBeDisabled();
  await expect(page.locator('#spCap')).toHaveText('went out and bought bread');
  await expect(rows(page)).toContainText(/Sambar.*How much\?/);
  await expect(rows(page)).toContainText(/Sambar.*20/); await expect(rows(page)).toHaveCount(1);
  expect(asked[1].system_instruction).toContain('"amount":0,"note":"Bread"');
  await expect(rows(page).filter({ hasText: 'Grandma gift' })).toContainText('2,000');
  await expect(rows(page)).toHaveCount(3);
  await expect(page.locator('#spDone')).toHaveText('Add 2');
  await page.locator('#spDone').click();
  await expect(page.locator('#toast')).toContainText('Cake left out, no amount');
});

test('talk that is not about money changes nothing, and a joining word is never a name', async ({ page }) => {
  await withKey(page);
  const asked = await google(page, [
    { heard: 'which is sent to google', about: 'other', actions: [{ do: 'wait', note: 'Which' }] },
    { heard: 'which is sent to google', about: 'money', actions: [{ do: 'wait', note: 'Which' }, { do: 'wait', note: 'This one' }, { do: 'wait', note: 'இது' }] },
    { heard: 'that was 80 and google one 130', about: 'money', actions: [{ do: 'add', kind: 'expense', amount: 80, note: 'That', category: 'Food' }, { do: 'add', kind: 'expense', amount: 130, note: 'Google Play', category: 'Bills' }] },
  ]);
  await page.goto('/'); await page.locator('.voice').click();
  await expect(rows(page)).toHaveCount(2);
  await expect(rows(page).filter({ hasText: 'Google Play' })).toContainText('130');
  await expect(rows(page).filter({ hasText: '80' })).toContainText('Food');
  await expect(page.locator('#spItems')).not.toContainText(/Which|This|That|இது/);
  expect(asked[0].generation_config.thinking_level).toBe('low');
});

test('a story in pieces: a price finds its name, a repeat is not added again, "one more" is, and a removal is done once', async ({ page }) => {
  await withKey(page);
  const cab = { do: 'add', kind: 'expense', amount: 300, said: '300', note: 'Cab', category: 'Transport' };
  const asked = await google(page, [
    { heard: 'we went to that new hotel, cab was 300', about: 'money', actions: [{ do: 'wait', kind: 'expense', note: 'Hotel food', category: 'Food' }, cab] },
    { heard: 'Priya also came, it came to 800', about: 'money', actions: [{ do: 'change', id: 1, amount: 800, said: '800' }] },
    { heard: 'so cab 300, hotel 800', about: 'money', actions: [cab] },
    { heard: 'one more cab 300', about: 'money', actions: [cab] },
    { heard: 'remove that cab', about: 'money', actions: [{ do: 'delete', id: 2 }] },
  ]);
  await page.goto('/'); await page.locator('.voice').click();
  const food = rows(page).filter({ hasText: 'Hotel food' }), cabs = rows(page).filter({ hasText: 'Cab' });
  await expect(food).toContainText('How much?'); await expect(food).toContainText('800');
  await expect(page.locator('#spMsg')).toContainText('Cab is already in the list'); await expect(cabs).toHaveCount(1);
  await expect(cabs).toHaveCount(2);
  await expect(cabs).toHaveCount(1); await expect(food).toHaveCount(1);
  expect(asked[2].system_instruction).toContain('we went to that new hotel, cab was 300 Priya also came, it came to 800');
});

test('quick: a slow model is not waited for, and after a short trouble the same words are asked again', async ({ page }) => {
  await withKey(page);
  const tea = { heard: 'tea 20', about: 'money', actions: [{ do: 'add', kind: 'expense', amount: 20, said: '20', note: 'Tea', category: 'Food' }] }, asked = [];
  await page.route('https://generativelanguage.googleapis.com/**', async r => {
    const q = r.request(); if (q.method() === 'OPTIONS') return r.fulfill({ status: 204, headers: cors });
    const n = asked.push(q.postDataJSON());
    if (n === 1) return; // never answers
    if (n === 2 || n > 4) return r.fulfill({ headers: cors, json: { steps: [{ type: 'model_output', content: [{ type: 'text', text: JSON.stringify(n === 2 ? tea : { heard: 'auto 50', about: 'money', actions: n === 5 ? [{ ...tea.actions[0], note: 'Auto', amount: 50, said: '50' }] : [] }) }] }] } });
    return r.fulfill({ status: 503, headers: cors, json: {} });
  });
  await page.goto('/'); await page.locator('.voice').click();
  await expect.poll(() => asked.length).toBe(1);
  await expect(rows(page)).toHaveCount(1, { timeout: 6000 });
  expect(asked[1].model).not.toBe(asked[0].model); expect(asked[1].input[0].data).toBe(asked[0].input[0].data);
  await expect(rows(page)).toHaveCount(2);
  expect(asked[4].input[0].data.slice(64, 4000)).toBe(asked[2].input[0].data.slice(64, 4000)); // past the file's head, the same sound
  expect(await page.evaluate(() => window.__phone)).toBeUndefined();
});

test('a question goes to Google as sound only, and the answer is worked out here', async ({ page }) => {
  await withKey(page);
  await page.addInitScript(() => localStorage.setItem('expense-manager.v1', localStorage.getItem('expense-manager.v1') || '{}'));
  const asked = await google(page, [{ heard: 'food ku evlo achu', what: 'spent', category: 'Food' }, { heard: 'okay thanks', what: 'none' }]);
  await page.goto('/'); await page.locator('[data-act=demo]').click(); await page.locator('.voice').click(); await page.locator('[data-mode=ask]').click();
  await expect(page.locator('#askBox')).toContainText('food ku evlo achu'); await expect(page.locator('#askBox')).toContainText('on food this month');
  await expect(page.locator('.bbl h3').first()).toHaveText(/[1-9]/); await expect(page.locator('#spItems li')).toHaveCount(0);
  await expect(page.locator('#askBox')).toContainText('I can’t work that out');
  expect(asked[0].system_instruction).toContain('asks one question'); expect(asked[0].system_instruction).not.toMatch(/Groceries|Lunch/);
});

test('our own sounds: each is short, neither silent nor harsh', async ({ page }) => {
  await withKey(page); await google(page, []);
  await page.goto('/');
  const got = await page.evaluate(async () => {
    const out = {}, snd = window.__snd;
    for (const n of snd.names) {
      const c = new OfflineAudioContext(1, 48000 * 1.5, 48000); snd.play(c, snd.room(c), n, 0);
      const d = (await c.startRendering()).getChannelData(0); let top = 0, last = 0;
      d.forEach((v, i) => { const a = Math.abs(v); if (a > top) top = a; if (a > .002) last = i; });
      out[n] = { top, sec: last / 48000 };
    }
    return out;
  });
  for (const [n, v] of Object.entries(got)) { expect(v.top, n).toBeGreaterThan(.08); expect(v.top, n).toBeLessThan(.5); expect(v.sec, n).toBeLessThan(.8); }
});
