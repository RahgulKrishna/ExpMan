// The moving parts and the Ask side: they must look alive and never leave a wrong number or a blocked button behind.
import { test, expect } from '@playwright/test';
const speech = () => {
  class SR { start() { window.__sr = this; setTimeout(() => this.onstart && this.onstart(), 5); } stop() { setTimeout(() => this.onend && this.onend(), 5); } abort() { this.stop(); } }
  window.SpeechRecognition = window.webkitSpeechRecognition = SR;
};
const phrase = (page, t) => page.evaluate(x => { const r = [{ transcript: x, confidence: .9 }]; r.isFinal = true; window.__sr.onresult({ resultIndex: 0, results: [r] }); }, t);
let errors;
test.beforeEach(async ({ page }) => { errors = []; page.on('pageerror', e => errors.push(e.message)); await page.addInitScript(speech); await page.goto('/'); await page.locator('[data-act=demo]').click(); });
test.afterEach(() => expect(errors).toEqual([]));

test('the dock steps aside on the way down and comes back on the way up; a blue light runs round it', async ({ page }) => {
  const at = () => page.evaluate(() => getComputedStyle(document.querySelector('.dock'), '::before').getPropertyValue('--run'));
  const a = await at(); await page.waitForTimeout(300); expect(await at()).not.toBe(a);
  await page.locator('.tab[data-tab=ins]').click();
  await page.evaluate(() => scrollTo(0, 400));
  await expect(page.locator('.kbd')).toBeHidden(); await expect(page.locator('.voice')).toBeVisible();
  await expect.poll(() => page.evaluate(() => { const v = document.querySelector('.voice').getBoundingClientRect(); return innerWidth - v.right < 30; })).toBe(true);
  await page.evaluate(() => scrollTo(0, 300));
  await expect(page.locator('.kbd')).toBeVisible();
  await page.evaluate(() => scrollTo(0, 500)); await expect(page.locator('.kbd')).toBeHidden();
  // small: the first tap only brings Add and Voice back, also a long one
  await page.locator('.voice').click(); await expect(page.locator('.kbd')).toBeVisible(); await expect(page.locator('#D-speak')).toBeHidden();
  await page.evaluate(() => scrollTo(0, 650)); await expect(page.locator('.kbd')).toBeHidden();
  await page.locator('.voice').click({ delay: 500 }); await expect(page.locator('.kbd')).toBeVisible(); await expect(page.locator('#D-speak')).toBeHidden();
  await page.locator('.voice').click(); await expect(page.locator('#D-speak')).toBeVisible(); await page.locator('#spCancel').click();
  await page.locator('.tab[data-tab=home]').click(); await expect(page.locator('.kbd')).toBeVisible();
});

test('adding pours a drop into the balance, which ends on the right number and leaves nothing behind', async ({ page }) => {
  const bal = async () => +(await page.locator('#bal .d').innerText()).replace(/,/g, '');
  const was = await bal();
  await page.locator('.kbd').click();
  for (const k of '700') await page.locator(`#kp [data-kp="${k}"]`).click();
  await page.locator('#tyAdd').click();
  await expect(page.locator('.pool')).toHaveCount(1); await expect(page.locator('.tl.nu')).toHaveCount(1);
  await expect.poll(bal).toBe(was - 700);
  await expect(page.locator('body > .fly, .pool')).toHaveCount(0);
  await page.locator('#toast button').click(); await expect.poll(bal).toBe(was);
});

test('voice opens from the button and closes back into it', async ({ page }) => {
  await page.locator('.voice').click();
  await expect(page.locator('#D-speak > .fly')).toHaveCount(1); await expect(page.locator('#D-speak > .fly')).toHaveCount(0);
  await page.locator('#spGrab').click();
  await expect(page.locator('.ghost')).toHaveCount(1); await expect(page.locator('.ghost, body > .fly')).toHaveCount(0);
  await page.locator('.voice').click(); await page.keyboard.press('Escape');
  await expect(page.locator('#D-speak')).toBeHidden(); await expect(page.locator('.ghost, body > .fly')).toHaveCount(0);
});

test('Insights wakes up and ends with every bar and number whole', async ({ page }) => {
  await page.clock.setFixedTime(new Date(new Date().setDate(15))); await page.reload(); // on the 1st there is no month card and no comparison yet
  await page.locator('[data-act=demo]').click();
  await page.locator('.tab[data-tab=ins]').click();
  await expect(page.locator('#insBody .cc.wt').first()).toBeVisible();
  const n = await page.locator('#insBody .cc').count();
  for (let i = 0; i < n; i++) await page.locator('#insBody .cc').nth(i).scrollIntoViewIfNeeded();
  await expect(page.locator('#insBody .wt')).toHaveCount(0);
  const big = (await page.locator('.ibig .d').innerText()), one = await page.locator('#chA').innerText();
  expect(one).toContain(big);
});

test('Ask answers from the entries, by a tap or by voice, and leaves the list alone', async ({ page }) => {
  await page.locator('.voice').click();
  await phrase(page, 'tea 20'); await expect(page.locator('#spItems li')).toHaveCount(1);
  await page.locator('[data-mode=ask]').click();
  await page.getByRole('button', { name: 'Food this month?' }).click();
  await expect(page.locator('#askBox')).toContainText('on food this month');
  const last = page.locator('.bbl h3').last(), food = await last.innerText();
  await phrase(page, 'how much did I spend on petrol yesterday');
  await expect(page.locator('#askBox')).toContainText('yesterday');
  await phrase(page, 'saapadu evvalavu selavu intha maasam');
  await expect(page.locator('.bbl.me').last()).toContainText('saapadu'); await expect(last).toHaveText(food);
  await phrase(page, 'what is my balance'); await expect(page.locator('#askBox')).toContainText('Your balance now');
  await phrase(page, 'biggest spend last month'); await expect(page.locator('#askBox')).toContainText(/The biggest spend in/);
  await phrase(page, 'good evening friend'); await expect(last).toHaveText('I can’t work that out');
  await page.locator('[data-mode=add]').click();
  await expect(page.locator('#spItems li')).toHaveCount(1); await expect(page.locator('#spDone')).toHaveText('Add 1');
});

test('with less motion asked for, everything is simply there', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.locator('.voice').click(); await expect(page.locator('.fly:visible')).toHaveCount(0);
  await page.locator('#spGrab').click(); await expect(page.locator('.ghost')).toHaveCount(0);
  await page.locator('.tab[data-tab=ins]').click(); await expect(page.locator('.wt')).toHaveCount(0);
});
