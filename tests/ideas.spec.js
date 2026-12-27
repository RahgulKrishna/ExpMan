// The ideas chosen on 27 December 2026: swipes, the Add sheet, voice, Insights, cards, colours, who owes what.
import { test, expect } from '@playwright/test';

const KEY = 'expense-manager.v1';
const iso = (n = 0) => { const d = new Date(); d.setDate(d.getDate() - n); return d.toLocaleDateString('en-CA'); };
const e = (amount, note, cat, date = iso(), kind = 'expense') => ({ kind, amount, note, cat, date, repeat: false, at: amount });
const seed = (page, items, settings = {}) => page.addInitScript(([k, v]) => { if (!localStorage.getItem(k)) localStorage.setItem(k, v); }, [KEY, JSON.stringify({ items, settings: { currency: 'INR', ...settings } })]);
const store = page => page.evaluate(k => JSON.parse(localStorage.getItem(k) || '{"items":{}}'), KEY);
const saved = async page => Object.values((await store(page)).items);
const drag = async (page, sel, dx, dy = 0, steps = 8) => {
  const b = await page.locator(sel).first().boundingBox(), x = b.x + b.width / 2, y = b.y + Math.min(b.height / 2, 200);
  await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x + dx, y + dy, { steps }); await page.mouse.up();
};
const mic = () => {
  class SR { start() { setTimeout(() => { this.onstart && this.onstart(); setTimeout(() => { if (!window.__say) return; const r = [{ transcript: window.__say }]; r.isFinal = true; this.onresult({ resultIndex: 0, results: [r] }); }, 40); }, 10); } stop() { setTimeout(() => this.onend && this.onend(), 10); } abort() { this.stop(); } }
  window.SpeechRecognition = window.webkitSpeechRecognition = SR;
};
let errors;
test.beforeEach(async ({ page }) => { errors = []; page.on('pageerror', x => errors.push(x.message)); await page.addInitScript(mic); });
test.afterEach(() => expect(errors).toEqual([]));
const three = { a: e(200, 'Lunch', 'Food'), b: e(50, 'Auto', 'Transport'), c: e(900, 'Shoes', 'Shopping', iso(1)) };

test('balance card: a tap hides the amounts, a swipe shows today and this week; its look is the same net on all three', async ({ page }) => {
  await seed(page, three); await page.goto('/');
  const card = page.locator('#sumCard');
  await card.click({ position: { x: 150, y: 60 } });
  await expect(page.locator('#sums')).toHaveClass(/hid/);
  await page.reload(); await expect(page.locator('#sums')).toHaveClass(/hid/);
  await page.locator('#sumCard [data-hide]').click({ position: { x: 150, y: 60 } });
  await expect(page.locator('#sums')).not.toHaveClass(/hid/);
  await drag(page, '#sums', -200);
  await expect(page.locator('#sumDay')).toBeInViewport({ ratio: .9 });
  await expect(page.locator('#sumDay .hero')).toContainText('250');
  await expect(page.locator('#sums')).not.toHaveClass(/hid/); // the swipe was not a tap
  await drag(page, '#sums', -200); await expect(page.locator('#sumWeek')).toBeInViewport({ ratio: .9 });
  await page.locator('[data-sum="0"]').click(); await expect(card).toBeInViewport({ ratio: .9 });
  expect(await page.evaluate(() => new Set([...document.querySelectorAll('#strk > .sum > svg')].map(x => x.outerHTML)).size)).toBe(1);
  await page.locator('#sumCard [data-act=start]').click(); await expect(page.locator('#D-start')).toBeVisible();
});

test('a row: left takes it out with Undo, right adds it again, a short pull does nothing, a tap edits', async ({ page }) => {
  await seed(page, three); await page.goto('/');
  await drag(page, '[data-id=a]', -40); await page.waitForTimeout(300); expect(await saved(page)).toHaveLength(3);
  await drag(page, '[data-id=a]', -160);
  await expect.poll(async () => (await store(page)).items.a).toBeUndefined();
  await page.locator('#toast button', { hasText: 'Undo' }).click(); await expect.poll(async () => (await store(page)).items.a).toBeTruthy();
  await drag(page, '[data-id=b]', 160);
  await expect.poll(async () => (await saved(page)).filter(x => x.note === 'Auto').length).toBe(2);
  await expect(page.locator('#D-edit')).toBeHidden();
  await page.locator('[data-id=a] .tl').click(); await expect(page.locator('#D-edit')).toBeVisible(); await page.locator('#D-edit [data-close]').click();
  await page.locator('[data-tab=ins]').click(); await page.locator('[data-goh=all]').click();
  await drag(page, '#hisList .sw', -160); await expect.poll(async () => (await saved(page)).length).toBe(3);
});

test('pulling Home down opens voice; a small pull does not', async ({ page }) => {
  await seed(page, three); await page.goto('/');
  await drag(page, '#hi', 0, 50); await page.waitForTimeout(350);
  await expect(page.locator('#D-speak')).toBeHidden(); await expect(page.locator('.fly')).toHaveCount(0);
  await drag(page, '#hi', 0, 240); await expect(page.locator('#D-speak')).toBeVisible();
  await expect(page.locator('.app')).toHaveCSS('transform', 'none');
});

test.describe('on a touch screen', () => {
  test.use({ hasTouch: true, isMobile: true });
  test('a finger pulls Home down and swipes a row', async ({ page }) => {
    await seed(page, three); await page.goto('/');
    const c = await page.context().newCDPSession(page), t = (type, x, y) => c.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
    const go = async (x, y, dx, dy) => { await t('touchStart', x, y); for (let i = 1; i <= 10; i++) await t('touchMove', x + dx * i / 10, y + dy * i / 10); await t('touchEnd'); };
    const b = await page.locator('[data-id=a]').boundingBox();
    await go(b.x + 250, b.y + 20, -180, 4); await expect.poll(async () => (await store(page)).items.a).toBeUndefined();
    await go(180, 60, 5, 240); await expect(page.locator('#D-speak')).toBeVisible();
  });
});

test('Add: a sum on the keypad, hold delete, the category in front, another day', async ({ page }) => {
  await page.goto('/'); await page.locator('.kbd').click();
  const k = async t => { for (const x of t) await page.locator(`#kp [data-kp="${x}"]`).click(); };
  await k('120+80'); await expect(page.locator('#tyAmt')).toContainText('200'); await expect(page.locator('#tyExp')).toHaveText('120 + 80');
  await k('-50'); await expect(page.locator('#tyAmt')).toContainText('150');
  await page.locator('#kp [data-kp=b]').click({ delay: 800 }); await expect(page.locator('#tyAdd')).toBeDisabled(); await expect(page.locator('#tyExp')).toHaveText('');
  await k('1.25'); await expect(page.locator('#tyAmt')).toContainText('1.25');
  await k('+300.5'); await expect(page.locator('#tyAmt')).toContainText('301.75');
  await page.locator('#tyNote').fill('petrol');
  await expect(page.locator('#tyCats [data-c]').first()).toHaveText('Transport');
  await expect(page.locator('#tyCats [aria-pressed=true]')).toHaveText('Transport');
  await page.locator('#tyDate').selectOption(iso(1));
  await page.locator('#tyAdd').click(); await expect(page.locator('#D-type')).toBeHidden();
  expect((await saved(page))[0]).toMatchObject({ amount: 301.75, note: 'Petrol', cat: 'Transport', date: iso(1) });
  await page.locator('.kbd').click(); await expect(page.locator('#tyAdd')).toHaveText('Enter an amount');
  await page.locator('#tyDate').selectOption('pick'); await page.locator('#tyDate').fill(iso(60)); await expect(page.locator('#tyDate')).toHaveValue(iso(60)); await expect(page.locator('select#tyDate')).toHaveCount(1);
});

test('hold the voice button: talk, let go, added; a tap still opens the big screen', async ({ page }) => {
  await page.goto('/'); await page.evaluate(() => { window.__say = 'tea 20'; });
  const b = await page.locator('.voice').boundingBox();
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await page.mouse.down();
  await expect(page.locator('#D-speak')).toHaveClass(/quick/); await expect(page.locator('#spItems')).toContainText('Tea');
  await expect(page.locator('#wave')).toHaveAttribute('data-tone', 'expense');
  await page.mouse.up();
  await expect.poll(async () => (await saved(page)).map(x => x.note + x.amount)).toEqual(['Tea20']);
  await expect(page.locator('#D-speak')).toBeHidden();
  await page.evaluate(() => { window.__say = ''; });
  await page.mouse.down(); await expect(page.locator('#spPill')).toHaveClass(/on/); await page.mouse.up();
  await expect(page.locator('#toast')).toContainText('Heard nothing'); await expect(page.locator('#D-speak')).toBeHidden();
  await page.locator('.voice').click(); await expect(page.locator('#D-speak')).toBeVisible(); await expect(page.locator('#D-speak')).not.toHaveClass(/quick/);
  await expect(page.locator('#spPill')).toHaveClass(/on/); await page.locator('#spMic').click(); await expect(page.locator('#wave')).toHaveClass(/sleep/);
});

test('Insights: a bar opens where it is; the heading swipes months; elsewhere the page changes', async ({ page }) => {
  await seed(page, three); await page.goto('/');
  await drag(page, '#hi', -220); await expect(page.locator('#v-ins')).toBeVisible(); await expect(page.locator('#v-home')).toBeHidden();
  await expect(page.locator('.tab[data-tab=ins]')).toHaveAttribute('aria-current', 'page');
  // the screen keeps its size while pages slide, both ways (a phone would zoom out to fit the page beside it)
  const w = () => page.evaluate(() => [Math.round(visualViewport.width), document.documentElement.scrollWidth].join()), w0 = await w(), q = await page.locator('#v-ins .per').boundingBox();
  await page.mouse.move(q.x + 200, q.y + 20); await page.mouse.down();
  for (const x of [380, 20, 200]) { await page.mouse.move(q.x + x, q.y + 20, { steps: 4 }); await page.waitForTimeout(80); expect(await w()).toBe(w0); }
  await page.mouse.up(); await page.waitForTimeout(300); await expect(page.locator('#v-ins')).toBeVisible();
  // a tab tapped while the page still slides wins
  await drag(page, '#v-ins .per', 240); { const b = await page.locator('.tab[data-tab=you]').boundingBox(); await page.mouse.click(b.x + 20, b.y + 20); } await page.waitForTimeout(400); await expect(page.locator('#v-you')).toBeVisible(); await expect(page.locator('#v-home')).toBeHidden();
  await page.locator('.tab[data-tab=ins]').click(); await page.waitForTimeout(300);
  const bar = page.locator('[data-exp=Food]'); await bar.click();
  await expect(bar).toHaveAttribute('aria-expanded', 'true'); await expect(page.locator('.cbx.on')).toContainText('Lunch');
  await bar.click(); await expect(page.locator('.cbx.on')).toHaveCount(0);
  const now = await page.locator('#insT').textContent(); await page.waitForTimeout(300);
  await drag(page, '#insT', 130); await expect(page.locator('#insT')).not.toHaveText(now);
  await drag(page, '#insT', -130); await expect(page.locator('#insT')).toHaveText(now);
  await drag(page, '#v-ins .per', -240); await expect(page.locator('#v-you')).toBeVisible();
  await drag(page, '#v-you .hd', -240); await page.waitForTimeout(300); await expect(page.locator('#v-you')).toBeVisible(); // the last page stays
  expect(await page.evaluate(() => document.querySelectorAll('.side').length + document.body.classList.contains('sliding'))).toBe(0);
});

test('History: the day stays at the top while its rows go by', async ({ page }) => {
  await seed(page, Object.fromEntries(Array.from({ length: 30 }, (_, i) => ['x' + i, e(10 + i, 'Item ' + i, 'Food')]))); await page.goto('/');
  await page.locator('#allBtn').click(); const top = await page.locator('#D-his .fs').evaluate(x => { x.scrollTop = 600; return x.getBoundingClientRect().top; });
  const h = await page.locator('.dh').boundingBox(); expect(Math.abs(h.y - top)).toBeLessThan(2);
});

test('the month card turns over; the year plays as a story', async ({ page }) => {
  await seed(page, Object.fromEntries(Array.from({ length: 12 }, (_, i) => ['x' + i, e(100 + i, i % 2 ? 'Tea' : 'Petrol', i % 2 ? 'Food' : 'Transport')]))); await page.goto('/');
  await page.locator('[data-tab=ins]').click(); await page.locator('#insBody [data-card]').click();
  await page.locator('[data-flip]').click(); await expect(page.locator('#cdStory')).toContainText('Where it went'); await expect(page.locator('.bk')).toHaveCount(2);
  await page.locator('[data-flip]').click(); await expect(page.locator('.bk')).toHaveCount(0);
  await page.locator('#D-card [data-close]').click();
  await page.locator('[data-per=year]').click(); await page.locator('#insBody [data-card]').click(); await page.locator('.playy').click();
  await expect(page.locator('#D-year')).toBeVisible(); await expect(page.locator('#yStory')).toContainText(`Your ${iso().slice(0, 4)}`);
  await page.locator('#yStory').click({ position: { x: 330, y: 300 } }); await expect(page.locator('#yStory')).not.toContainText(`Your ${iso().slice(0, 4)}`);
  await expect(page.locator('#yBars .was')).toHaveCount(2, { timeout: 6000 }); // the next one came by itself
  await page.locator('#D-year [data-close]').click(); await expect(page.locator('#D-year')).toBeHidden();
});

test('a colour and a drop of your own stay; light and night change', async ({ page }) => {
  await page.goto('/'); await page.locator('.tab[data-tab=you]').click();
  const v = n => page.evaluate(n => document.documentElement.style.getPropertyValue(n), n);
  await page.locator('[data-colour=green]').click(); await expect.poll(() => v('--l2')).toBe('#0a9a5a');
  await page.locator('[data-drop=silver]').click(); await page.reload(); await expect.poll(() => v('--l2')).toBe('#0a9a5a'); expect(await v('--df')).toContain('saturate(0)');
  await page.locator('.tab[data-tab=you]').click(); await page.locator('[data-drop=silver]').click(); await expect.poll(() => v('--df')).toBe('hue-rotate(-65deg)');
  await page.locator('[data-th=dark]').click(); await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test('who owes what: a bubble for each person, the balance stays, paid back with Undo', async ({ page }) => {
  await seed(page, { s: e(1000, 'Salary', 'Salary', iso(), 'income') }); await page.goto('/');
  const bal = await page.locator('#bal').textContent();
  await page.locator('.tab[data-tab=you]').click(); await page.locator('[data-act=owe]').click();
  await page.locator('#owWho').fill('ravi'); await page.locator('#owAmt').fill('500'); await page.locator('[data-ow="1"]').click();
  await page.locator('.tab[data-tab=home]').click();
  const b = page.locator('#oweHome [data-ob]'); await expect(b).toHaveCount(1); await expect(b).toContainText('Ravi'); await expect(b).toContainText('₹500');
  expect(await page.locator('#bal').textContent()).toBe(bal);
  await b.click({ force: true }); await page.locator('#owAmt').fill('200'); await page.locator('[data-ow="-1"]').click(); await expect(b).toContainText('₹300');
  await b.click({ force: true }); await page.locator('[data-paid]').click(); await expect(page.locator('#oweBox')).toBeHidden();
  await page.locator('#toast button', { hasText: 'Undo' }).click(); await expect(b).toContainText('₹300');
  await page.reload(); await expect(b).toContainText('₹300');
});
