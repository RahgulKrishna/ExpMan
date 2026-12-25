// Back up to a file and restore from it.
import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';

const KEY = 'expense-manager.v1';
const seed = { items: { a1: { kind: 'expense', amount: 200, date: '2026-12-01', note: 'Lunch', cat: 'Food', repeat: false, at: 1 }, a2: { kind: 'income', amount: 50000, date: '2026-12-01', note: 'Salary', cat: 'Salary', repeat: true, at: 2 } }, settings: { currency: 'INR', budget: 30000, name: 'Test' } };
const store = page => page.evaluate(k => JSON.parse(localStorage.getItem(k) || '{"items":{}}'), KEY);
const you = async page => { await page.goto('/'); await page.locator('.tab[data-tab=you]').click(); };
const give = (page, data, name = 'b.json') => page.locator('#bkFile').setInputFiles({ name, mimeType: 'application/json', buffer: Buffer.from(typeof data === 'string' ? data : JSON.stringify(data)) });
const toast = page => page.locator('#toast');

let errors;
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(e.message)); });
test.afterEach(() => expect(errors).toEqual([]));

test('back up, lose everything, restore: entries and settings return, Undo takes them out', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(([k, v]) => localStorage.setItem(k, JSON.stringify(v)), [KEY, seed]);
  await you(page);
  const [dl] = await Promise.all([page.waitForEvent('download'), page.locator('[data-act=backup]').click()]);
  expect(dl.suggestedFilename()).toMatch(/^expense-manager-backup-\d{4}-\d\d-\d\d\.json$/);
  const file = readFileSync(await dl.path(), 'utf8');
  await expect(page.locator('[data-act=backup]')).toContainText('Last backup');

  await page.evaluate(() => localStorage.clear());
  await you(page);
  await expect(page.locator('[data-act=backup]')).toContainText('Not backed up yet');
  await give(page, file);
  await expect(toast(page)).toContainText(/Restored \d+ entr/);
  const back = await store(page);
  expect(back.items.a1).toMatchObject(seed.items.a1);
  expect(back.items.a2).toMatchObject(seed.items.a2);
  expect(back.settings).toMatchObject(seed.settings);
  await toast(page).getByRole('button', { name: 'Undo' }).click();
  await expect.poll(async () => (await store(page)).items.a1).toBeUndefined();
});

test('restore only adds what is missing and leaves changes and settings alone', async ({ page }) => {
  await page.goto('/');
  const now = structuredClone(seed); now.items.a1.amount = 250; now.settings.budget = 9000; delete now.items.a2;
  await page.evaluate(([k, v]) => localStorage.setItem(k, JSON.stringify(v)), [KEY, now]);
  await you(page);
  await give(page, { app: 'expense-manager-backup', version: 1, ...seed });
  await expect(toast(page)).toContainText('Restored 1 entry');
  const s = await store(page);
  expect(s.items.a1.amount).toBe(250);
  expect(s.items.a2.amount).toBe(50000);
  expect(s.settings.budget).toBe(9000);
  await give(page, { app: 'expense-manager-backup', version: 1, ...seed });
  await expect(toast(page)).toContainText('already here');
});

test('wrong or broken files change nothing', async ({ page }) => {
  await you(page);
  for (const bad of ['not json', '[]', 'null', { items: seed.items }, { app: 'expense-manager-backup' }]) {
    await give(page, bad);
    await expect(toast(page)).toContainText('isn’t an Expense Manager backup');
    await page.evaluate(() => { document.getElementById('toast').textContent = ''; });
  }
  await give(page, { app: 'expense-manager-backup', items: { ok: seed.items.a1, bad: { amount: -5 }, '<b>': seed.items.a1 } });
  await expect(toast(page)).toContainText('Restored 1 entry');
  expect(Object.keys((await store(page)).items)).toEqual(['ok']);
});

test('five thousand entries restore quickly', async ({ page }) => {
  await you(page);
  const items = Object.fromEntries(Array.from({ length: 5000 }, (_, i) => ['e' + i, { ...seed.items.a1, at: i }]));
  await give(page, { app: 'expense-manager-backup', items });
  await expect(toast(page)).toContainText('Restored 5000 entries', { timeout: 5000 });
});
