// End-to-end checks of the main flows, on a phone-sized screen.
// Run: npm test   (starts its own server on port 5174)
import { test, expect } from '@playwright/test';

const KEY = 'expense-manager.v1';
const today = () => new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD in local time

// A stand-in microphone: whatever is in window.__say is "heard" once listening starts.
const fakeMic = () => {
  class FakeSR {
    start() {
      setTimeout(() => {
        this.onstart && this.onstart();
        setTimeout(() => {
          const text = window.__say || '';
          const r = [{ transcript: text }]; r.isFinal = true;
          this.onresult && this.onresult({ resultIndex: 0, results: [r] });
        }, 50);
      }, 10);
    }
    stop() { setTimeout(() => this.onend && this.onend(), 10); }
    abort() { this.stop(); }
  }
  window.SpeechRecognition = FakeSR;
  window.webkitSpeechRecognition = FakeSR;
};

let errors;
test.beforeEach(async ({ page }) => {
  errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error' && !/fonts\.g|Failed to load resource|ERR_INTERNET_DISCONNECTED/.test(m.text())) errors.push(m.text()); });
  await page.addInitScript(fakeMic);
});
test.afterEach(() => expect(errors, 'no errors in the page').toEqual([]));

const saved = page => page.evaluate(k => Object.values((JSON.parse(localStorage.getItem(k) || '{}').items) || {}), KEY);

test('opens with the right name and an empty today', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle('Expense Manager');
  await expect(page.locator('#todayList')).toContainText('Nothing here yet');
});

test('type an expense, it shows today and survives a reload', async ({ page }) => {
  await page.goto('/');
  await page.locator('#dock [data-type="expense"]').click();
  await expect(page.locator('#D-type')).toBeVisible();
  for (const k of '250') await page.locator(`#kp [data-kp="${k}"]`).click();
  await page.locator('#tyNote').fill('lunch');
  await page.locator('#tyAdd').click();
  await expect(page.locator('#D-type')).toBeHidden();
  await expect(page.locator('#todayList')).toContainText('Lunch');
  await page.reload();
  await expect(page.locator('#todayList')).toContainText('Lunch');
  const items = await saved(page);
  expect(items).toHaveLength(1);
  expect(items[0]).toMatchObject({ kind: 'expense', amount: 250, note: 'Lunch', date: today() });
});

test('voice: several entries in one sentence, with a correction, then Save all', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => { window.__say = 'lunch 200 and auto 50 no auto 80'; });
  await page.locator('#dock [data-speak]').click();
  await expect(page.locator('#D-speak')).toBeVisible();
  await expect(page.locator('#spItems')).toContainText('Lunch', { timeout: 5000 });
  await expect(page.locator('#spItems')).toContainText('80');
  await page.locator('#spDone').click();
  await expect.poll(async () => (await saved(page)).map(e => e.amount).sort((a, b) => a - b)).toEqual([80, 200]);
  await expect(page.locator('#todayList')).toContainText('Auto');
});

test('Tamil and Tanglish number words', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => { window.__say = 'tea nooru'; });
  await page.locator('#dock [data-speak]').click();
  await expect(page.locator('#spItems')).toContainText('100', { timeout: 5000 });
  await page.locator('#spDone').click();
  await expect.poll(async () => (await saved(page)).map(e => e.amount)).toEqual([100]);
});

test('export a CSV, then delete and undo', async ({ page }) => {
  const d = today();
  await page.addInitScript(([k, d]) => {
    if (!localStorage.getItem(k)) localStorage.setItem(k, JSON.stringify({ items: {
      a1: { kind: 'expense', amount: 200, note: 'Lunch', cat: 'Food', date: d, repeat: false, at: 1 },
      a2: { kind: 'income', amount: 5000, note: 'Salary', cat: 'Salary', date: d, repeat: false, at: 2 } } }));
  }, [KEY, d]);
  await page.goto('/');
  await page.locator('.tab[data-tab="you"]').click();
  await page.locator('#youBody [data-open="export"]').click();
  await expect(page.locator('#D-export')).toBeVisible();
  const [dl] = await Promise.all([page.waitForEvent('download'), page.locator('#exGo').click()]);
  expect(dl.suggestedFilename()).toMatch(/^expenses-\d{4}-\d{2}\.csv$/);
  const csv = await (await dl.createReadStream()).toArray().then(b => Buffer.concat(b).toString('utf8'));
  expect(csv).toContain('Date,Type,Item,Category,Amount');
  expect(csv).toContain('Lunch');
  await expect(page.locator('#toast')).toContainText('Delete these from the app?');
  await page.locator('#toast button').click();
  await expect.poll(async () => (await saved(page)).length).toBe(0);
  await page.locator('#toast button', { hasText: 'Undo' }).click();
  await expect.poll(async () => (await saved(page)).length).toBe(2);
});

test('sample data fills Insights and saves nothing', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'See it with sample data' }).click();
  await page.locator('.tab[data-tab="ins"]').click();
  await expect(page.locator('#insBody')).not.toBeEmpty();
  await expect(page.locator('#insBody')).toContainText(/compare|went/i);
  expect(await saved(page)).toHaveLength(0);
});

test('can be installed: manifest, icons and offline worker', async ({ page, request }) => {
  await page.goto('/');
  const m = await (await request.get('/manifest.webmanifest')).json();
  expect(m.name).toBe('Expense Manager');
  for (const i of m.icons) expect((await request.get('/' + i.src)).ok(), i.src).toBeTruthy();
  await expect.poll(() => page.evaluate(async () => !!(await navigator.serviceWorker.getRegistration())), { timeout: 10000 }).toBe(true);
});

test('opens with no internet after the first visit', async ({ page, context }) => {
  await page.goto('/');
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload(); // the worker now controls the page and has saved its files
  await context.setOffline(true);
  await page.reload();
  await expect(page).toHaveTitle('Expense Manager');
  await expect(page.locator('#dock [data-speak]')).toBeVisible();
  await context.setOffline(false);
});
