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
  await expect(page.locator('#todayList')).toContainText('What did you spend today?');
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

test('export any month, a year, two dates or everything; cards: two, then all of them', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-act=demo]').click();
  await page.locator('[data-tab=ins]').click();
  await page.locator('[data-goh=all]').click();
  await page.locator('#hisExport').click();
  const m = today().slice(0, 7), sum = page.locator('#exSum');
  const file = async () => { const [d] = await Promise.all([page.waitForEvent('download'), page.locator('#exGo').click()]); return d.suggestedFilename(); };
  const now = await sum.textContent(), first = await page.locator('#exM option').last().getAttribute('value');
  await page.locator('#exM').selectOption(first);
  expect(await sum.textContent()).not.toBe(now);
  expect(await file()).toBe(`expenses-${first}.csv`);
  await page.locator('#hisExport').click();
  await page.locator('[data-ex=dates]').click();
  await page.locator('#exA').fill(`${first}-01`);
  await page.locator('#exB').fill(`${first}-02`);
  expect(await file()).toBe(`expenses-${first}-01-to-${first}-02.csv`);
  await page.locator('#hisExport').click();
  await page.locator('[data-ex=all]').click();
  expect(await file()).toBe('expenses-all.csv');
  await page.locator('#D-his [data-close]').click();
  /* a year opened from Insights exports that year */
  await page.locator('[data-per=year]').click();
  await page.locator('[data-goh=all]').click();
  await page.locator('#hisExport').click();
  expect(await file()).toBe(`expenses-${m.slice(0, 4)}.csv`);
  await page.locator('#D-his [data-close]').click();
  await page.locator('[data-tab=home]').click();
  await page.locator('.tab[data-tab=you]').click();
  await expect(page.locator('#youBody [data-card]')).toHaveCount(2);
  await page.locator('[data-act=cards]').click();
  expect(await page.locator('#csList [data-card]').count()).toBeGreaterThan(5);
  await page.locator(`#csList [data-card="m:${first}"]`).click();
  await expect(page.locator('#D-card')).toBeVisible();
});

test('edit: amount, then what for; Delete and Save are the same size; a tap shows', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-act=demo]').click();
  await page.locator('#todayList .tl').first().click();
  const box = s => page.locator(s).boundingBox(), [am, no, da, del, sv] = await Promise.all(['#edAmt', '#edNote', '#edDate', '#edDel', '#edF [type=submit]'].map(box));
  expect(no.x).toBeGreaterThan(am.x);
  expect(da.y).toBeGreaterThan(no.y);
  expect(Math.abs(del.width - sv.width)).toBeLessThan(1);
  await page.locator('#D-edit [data-close]').click();
  await page.locator('.kbd').click();
  await page.locator('[data-kp="5"]').dispatchEvent('pointerdown');
  await expect(page.locator('[data-kp="5"]')).toHaveClass(/hit/);
  await expect(page.locator('[data-kp="5"]')).not.toHaveClass(/hit/);
});

test('export a CSV, then delete and undo', async ({ page }) => {
  const d = today();
  await page.addInitScript(([k, d]) => {
    if (!localStorage.getItem(k)) localStorage.setItem(k, JSON.stringify({ items: {
      a1: { kind: 'expense', amount: 200, note: 'Lunch', cat: 'Food', date: d, repeat: false, at: 1 },
      a2: { kind: 'income', amount: 5000, note: 'Salary', cat: 'Salary', date: d, repeat: false, at: 2 } } }));
  }, [KEY, d]);
  await page.goto('/');
  await page.locator('.tab[data-tab=you]').click();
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

test('understands how people really say it', async ({ page }) => {
  await page.goto('/');
  const read = t => page.evaluate(t => window.__readLocal(t).map(e => `${e.kind === 'income' ? '+' : ''}${e.note} ${e.amount}`).join(', '), t);
  for (const [said, want] of [
    ['2 movies 400', 'Movie × 2 400'], ['2 movie each 400', 'Movie × 2 800'], ['ரெண்டு மூவி 400', 'Movie × 2 400'],
    ['இன்னைக்கு காலைல பெட்ரோல் போட்டேன் அது ஒரு 100 ரூபா', 'Petrol 100'], ['today morning I put petrol 100 rupees', 'Petrol 100'],
    ['after that I went for a haircut it was 150 rupees', 'Haircut 150'], ['came back home by auto 80', 'Auto 80'],
    ['breakfast 200 haircut 100 evening snacks 200', 'Breakfast 200, Haircut 100, Evening snacks 200'],
    ['I have 3 friends and we met at 5', ''], ['hello how are you doing today', ''], ['I walked 10 kilometers today', ''],
    ['salary 50000 credited', '+Salary 50000'], ['சம்பளம் 50000 வந்துச்சு', '+Salary 50000'], ['i got 5000 from my brother', '+Brother 5000'],
    ['petrol 100 pottuten apram appa 2000 kuduthar', 'Petrol 100, +Appa 2000'], ['electricity bill 1200 vanthuchu', 'Electricity bill 1200'],
    ['lunch 200 haircut 100 haircut venam', 'Lunch 200'], ['லஞ்ச் 200 ஹேர்கட் 100 ஹேர்கட் டெலிட் பண்ணு', 'Lunch 200'], ['lunch 200 auto 50 delete all', ''],
  ]) expect(await read(said), said).toBe(want);
});

test('a long day shows the last 5, and the rest one tap away', async ({ page }) => {
  await page.addInitScript(([k, d]) => localStorage.setItem(k, JSON.stringify({ items: Object.fromEntries(Array.from({ length: 11 }, (_, i) => ['e' + i, { kind: 'expense', amount: 10 + i, note: 'Item ' + i, cat: 'Other', date: d, repeat: false, at: i }])) })), [KEY, today()]);
  await page.goto('/');
  await expect(page.locator('#todayList .tl')).toHaveCount(5);
  await expect(page.locator('#todayTot')).toContainText('165');
  await page.locator('#allBtn', { hasText: 'See all 11' }).click();
  await expect(page.locator('#D-his')).toContainText('Item 0');
});

test('voice: the way people talk, in English, Tanglish, Tamil and Hindi, with what phones mishear', async ({ page }) => {
  const { PHRASES } = await import('./voice-phrases.mjs');
  await page.goto('/');
  const wrong = await page.evaluate(list => {
    const ago = n => { const d = new Date(); d.setDate(d.getDate() - n); return d.toLocaleDateString('en-CA'); };
    return list.map(([said, ...want]) => {
      const got = window.__readLocal(...[].concat(said)).map(e => `${e.note} ${e.amount} ~${e.cat}${e.kind === 'income' ? ' +' : ''}${e.date === ago(1) ? ' @1' : ''}`);
      return JSON.stringify(got) === JSON.stringify(want.filter(Boolean)) ? '' : `${said} -> ${got.join(' | ') || 'nothing'}, not ${want.join(' | ') || 'nothing'}`;
    }).filter(Boolean);
  }, PHRASES);
  expect(PHRASES.length).toBeGreaterThan(300);
  expect(wrong).toEqual([]);
});

test('a category of your own: add it, use it, voice knows it, remove it', async ({ page }) => {
  await page.goto('/');
  await page.locator('.kbd').click();
  for (const k of '80') await page.locator(`#kp [data-kp="${k}"]`).click();
  await page.locator('#tyCats [data-cnew]').click();
  await page.locator('#tyCats input').fill('pets');
  await page.locator('#tyCats input').press('Enter');
  await expect(page.locator('#tyCats [aria-pressed=true]')).toHaveText('Pets');
  await page.locator('#tyNote').fill('dog food');
  await expect(page.locator('#tyCats [aria-pressed=true]')).toHaveText('Pets');
  await page.locator('#tyAdd').click();
  await page.reload();
  await expect(page.locator('#todayList')).toContainText('Pets');
  expect(await page.evaluate(() => window.__readLocal('pets 300').map(e => e.cat))).toEqual(['Pets']);
  await page.locator('.tab[data-tab=you]').click();
  await page.getByRole('button', { name: 'Remove Pets' }).click();
  await expect(page.locator('[data-cdel]')).toHaveCount(0);
  expect((await saved(page))[0].cat).toBe('Pets');
});

test('speaking for yesterday, and a spoken day still wins', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => { window.__say = 'lunch 200 and today auto 50'; });
  await page.locator('#dock [data-speak]').click();
  await expect(page.locator('#spItems li')).toHaveCount(2, { timeout: 5000 }); // the day can be picked after talking too
  await page.locator('#spDate').selectOption({ label: 'Yesterday' });
  await expect(page.locator('#spItems li')).toHaveCount(2, { timeout: 5000 });
  await page.locator('#spDone').click();
  const y = await page.evaluate(() => { const d = new Date(); d.setDate(d.getDate() - 1); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; });
  await expect.poll(async () => Object.fromEntries((await saved(page)).map(e => [e.note, e.date]))).toEqual({ Lunch: y, Auto: today() });
});

test('the currency can be changed in You', async ({ page }) => {
  await page.goto('/');
  await page.locator('.tab[data-tab=you]').click();
  await page.locator('#stCur').selectOption('INR');
  await page.locator('.tab[data-tab=home]').click();
  await expect(page.locator('#sumCard')).toContainText('₹');
  await page.reload();
  await expect(page.locator('#sumCard')).toContainText('₹');
});

test('balance: starting balance + income − spent, and what is left carries over', async ({ page }) => {
  await page.addInitScript(([k, d]) => {
    if (localStorage.getItem(k)) return;
    const p = new Date(+d.slice(0, 4), +d.slice(5, 7) - 1, 0), last = `${p.getFullYear()}-${String(p.getMonth() + 1).padStart(2, '0')}-10`;
    const e = (kind, amount, date) => ({ kind, amount, note: 'x', cat: kind === 'income' ? 'Salary' : 'Food', date, repeat: false, at: 1 });
    localStorage.setItem(k, JSON.stringify({ items: { a: e('income', 1000, last), b: e('expense', 400, last), c: e('income', 5000, d), f: e('expense', 200, d) }, settings: { currency: 'INR' } }));
  }, [KEY, today()]);
  await page.goto('/');
  await expect(page.locator('#sumCard .hero')).toContainText('5,400');
  await expect(page.locator('#sumCard')).toContainText('₹600'); // 1000 − 400 from last month
  await page.locator('[data-act=start]').click();
  await page.locator('#stAmt').fill('2000');
  await page.locator('#stF').getByRole('button', { name: 'Save' }).click();
  await expect(page.locator('#sumCard .hero')).toContainText('6,800');
  await page.reload();
  await expect(page.locator('#sumCard')).toContainText('₹2,000');
});

test('insights: week, month and year; the month card opens and downloads', async ({ page }) => {
  await page.addInitScript(([k, d]) => {
    if (localStorage.getItem(k)) return;
    const e = (amount, cat, note, date) => ({ kind: 'expense', amount, note, cat, date, repeat: false, at: 1 });
    localStorage.setItem(k, JSON.stringify({ items: { a: e(300, 'Food', 'Lunch', d), b: e(900, 'Shopping', 'Shoes', d) }, settings: { currency: 'INR' } }));
  }, [KEY, today()]);
  await page.goto('/');
  await page.locator('[data-tab=ins]').click();
  const body = page.locator('#insBody');
  await expect(body.locator('.ibig')).toContainText('1,200');
  await body.locator('[data-exp=Food]').click(); // the bar opens where it is, and from there History
  await expect(body.locator('.cbx.on')).toContainText('Lunch');
  await body.locator('[data-goh=Food]').click();
  await expect(page.locator('#hisList .row')).toHaveCount(1);
  await page.locator('#D-his [data-close]').click();
  const [dl] = await Promise.all([page.waitForEvent('download'), body.getByRole('button', { name: 'Download' }).click()]);
  expect(dl.suggestedFilename()).toMatch(/card\.png$/);
  await body.getByRole('button', { name: 'Open' }).click();
  await expect(page.locator('#D-card')).toBeVisible();
  await page.locator('#D-card [data-close]').click();
  for (const p of ['week', 'year']) {
    await page.locator(`[data-per=${p}]`).click();
    await expect(body.locator('.ibig')).toContainText('1,200');
    await body.locator('[data-goh=Food]').click();
    await expect(page.locator('#hisList .row')).toHaveCount(1);
    await page.locator('#D-his [data-close]').click();
  }
  await page.locator('#v-ins .mnav [data-m="-1"]').click();
  await expect(body).toContainText('Nothing added in');
});

test('white look: the bar at the top is white too, even on a phone in dark mode', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/');
  // the colour a browser uses: the first tag whose media matches
  const bar = () => page.evaluate(() => [...document.querySelectorAll('meta[name=theme-color]')].find(m => matchMedia(m.media).matches).content);
  expect(await bar()).toBe('#000000');
  await page.locator('.tab[data-tab=you]').click();
  await page.locator('[data-th=light]').click();
  await expect.poll(bar).toBe('#f4f4f2');
  await page.locator('[data-act=demotg]').click();
  await expect(page.locator('#demo')).toHaveCSS('background-color', 'rgb(255, 255, 255)');
  await page.locator('#demoExit').click();
  await page.locator('[data-th=auto]').click();
  await expect.poll(bar).toBe('#000000');
});

test('a new month: what is left carries forward and monthly income comes in by itself', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-25T10:00:00'));
  await page.addInitScript(k => {
    if (localStorage.getItem(k)) return;
    const e = (kind, amount, note, cat, repeat) => ({ kind, amount, note, cat, date: '2026-12-01', repeat, at: 1 });
    localStorage.setItem(k, JSON.stringify({ items: { a: e('income', 53000, 'Salary', 'Salary', true), b: e('expense', 20000, 'Shoes', 'Shopping', false) }, settings: { currency: 'INR' } }));
  }, KEY);
  await page.goto('/');
  const card = page.locator('#sumCard');
  await expect(card.locator('.hero')).toContainText('33,000');
  await page.clock.setFixedTime(new Date('2027-01-01T10:00:00'));
  await page.reload();
  await expect(card.locator('.hero')).toContainText('86,000'); // 33,000 left + 53,000 new salary
  await expect(card).toContainText('₹33,000');
});
