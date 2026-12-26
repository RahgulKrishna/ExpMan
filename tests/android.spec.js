// The Android app's side of the page (native.js, update card), with a stand-in for the phone.
// The real APK is tested on an emulator by scripts/android/emulator-test.mjs.
import { test, expect } from '@playwright/test';

const phone = () => {
  const calls = window.__calls = [];
  const log = name => (...a) => { calls.push([name, ...a]); return ''; };
  window.ExpenseNative = Object.fromEntries(['theme', 'hints', 'listen', 'stopListening', 'cancelListening', 'save', 'share', 'shareTo', 'checkUpdate', 'downloadUpdate', 'installUpdate'].map(n => [n, log(n)]));
  window.ExpenseNative.keep = t => sessionStorage.setItem('phone-file', t);
  window.ExpenseNative.kept = () => sessionStorage.getItem('phone-file') || '';
  window.ExpenseNative.version = () => '1.0.3';
  window.ExpenseNative.code = () => 3;
};
const say = (page, type, text = '') => page.evaluate(([t, v]) => window.__native(t, v), [type, text]);
const calls = (page, name) => page.evaluate(n => window.__calls.filter(c => c[0] === n), name);
const release = (code, extra = {}) => JSON.stringify({ tag_name: `v1.0.${code}`, body: '- Faster\n- New look\nother text', assets: [{ name: 'ExpenseManager.apk' }], ...extra });

let errors;
test.beforeEach(async ({ page }) => {
  errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.addInitScript(phone);
  await page.goto('/');
});
test.afterEach(() => expect(errors, 'no errors in the page').toEqual([]));

test('a card is shared to WhatsApp or to an Instagram story, and saved only once', async ({ page }) => {
  await page.locator('[data-act=demo]').click();
  await page.locator('.tab[data-tab=you]').click();
  await page.locator('.ctile[data-card^="m:"]').first().click();
  await page.getByRole('button', { name: 'Download', exact: true }).click();
  await expect.poll(() => calls(page, 'save')).toHaveLength(1);
  await page.getByRole('button', { name: 'Share', exact: true }).click();
  await expect.poll(() => calls(page, 'shareTo')).toEqual([['shareTo', 'whatsapp']]);
  await page.getByRole('button', { name: 'Insta story' }).click();
  await expect.poll(() => calls(page, 'shareTo')).toHaveLength(2);
  const saves = await calls(page, 'save');
  expect(saves).toHaveLength(1);
  expect(saves[0][1]).toMatch(/-card\.png$/);
  expect(saves[0][2]).toBe('image/png');
  await page.evaluate(() => { window.ExpenseNative.shareTo = () => 'no app'; });
  await page.getByRole('button', { name: 'Insta story' }).click();
  await expect(page.locator('#toast')).toContainText('Instagram isn’t on this phone');
});

test('an update is offered, downloaded and handed to the installer', async ({ page }) => {
  await expect.poll(() => calls(page, 'checkUpdate')).toHaveLength(1);
  await say(page, 'up-latest', release(4));
  const card = page.locator('#upd');
  await expect(card).toContainText('Version 1.0.4');
  await card.getByRole('button', { name: 'What’s new' }).click();
  await expect(card.locator('li')).toHaveText(['Faster', 'New look']);
  await card.getByRole('button', { name: 'Update' }).click();
  expect(await calls(page, 'downloadUpdate')).toEqual([['downloadUpdate', '1.0.4', 4]]);
  await say(page, 'up-progress', '40');
  await expect(card).toContainText('40%');
  await say(page, 'up-failed', 'reset');
  await expect(card).toContainText('Check your connection');
  await card.getByRole('button', { name: 'Try again' }).click();
  await say(page, 'up-ready');
  await card.getByRole('button', { name: 'Install' }).click();
  expect(await calls(page, 'installUpdate')).toEqual([['installUpdate', 4]]);
});

test('no card for the same version, an old one, or one without an APK; You says so', async ({ page }) => {
  await page.locator('.tab[data-tab=you]').click();
  const row = page.locator('[data-act=upcheck]');
  await expect(row).toContainText('Version 1.0.3');
  await expect.poll(() => calls(page, 'checkUpdate')).toHaveLength(1); // the app's own check at the start is out of the way
  for (const json of [release(3), release(2), release(9, { assets: [] }), '{}', 'not json']) {
    await expect.poll(async () => { await row.click(); return row.textContent(); }).toContain('Checking');
    await say(page, 'up-latest', json);
    await expect(row).toContainText('You have the latest');
    await expect(page.locator('#upd')).toBeHidden();
  }
  await row.click();
  await say(page, 'up-offline');
  await expect(row).toContainText('Couldn’t check');
});

test('Later hides the card until tomorrow, even after a restart', async ({ page }) => {
  await expect.poll(() => calls(page, 'checkUpdate')).toHaveLength(1);
  await say(page, 'up-latest', release(4));
  await page.locator('#upd').getByRole('button', { name: 'Later' }).click();
  await expect(page.locator('#upd')).toBeHidden();
  await page.reload();
  await expect.poll(() => calls(page, 'checkUpdate')).toHaveLength(1);
  await say(page, 'up-latest', release(4));
  await expect(page.locator('#upd')).toBeHidden();
  await say(page, 'up-latest', release(5));
  await expect(page.locator('#upd')).toBeVisible();
});

test('voice: phrases join across pauses, and nothing heard is lost on Save', async ({ page }) => {
  await page.locator('.voice').click();
  expect((await calls(page, 'listen')).length).toBe(1);
  await say(page, 'sr-ready');
  await expect(page.locator('#spState')).toContainText('Listening');
  await say(page, 'sr-partial', 'lunch');
  await say(page, 'sr-final', 'lunch 200');
  expect((await calls(page, 'listen')).length).toBe(2); // listens on by itself
  await say(page, 'sr-error', '7'); // a pause
  expect((await calls(page, 'listen')).length).toBe(3);
  await say(page, 'sr-partial', 'auto 50'); // Save while the phone is still working on the words
  await page.locator('#spDone').click();
  await say(page, 'sr-error', '7');
  await expect(page.locator('#D-speak')).toBeHidden();
  await expect(page.locator('#todayList')).toContainText('Lunch');
  await expect(page.locator('#todayList')).toContainText('Auto');
});

test('voice: the phone’s other guesses help, and it says so when nothing was understood', async ({ page }) => {
  await page.locator('.voice').click();
  expect((await calls(page, 'hints'))[0][1].split('\n')).toEqual(expect.arrayContaining(['Food', 'Transport', 'delete']));
  await say(page, 'sr-ready');
  const list = page.locator('#spItems');
  await say(page, 'sr-segment', 'full 200\nfood 200\nfool 200');
  await expect(list).toContainText('Food');
  await say(page, 'sr-segment', 'Kumar 500\nKumar 5000'); // the first guess stays when the others know no better
  await expect(list).toContainText(/Kumar\D*500(?!\d)/); // ₹ or $, by where the computer is
  await say(page, 'sr-segment', 'food the lead\nfood delete');
  await expect(list).not.toContainText('Food');
  await expect(page.locator('#spMsg')).toHaveText('Food removed');
  await say(page, 'sr-segment', 'what is the time now');
  await expect(page.locator('#spH')).toBeHidden(); // no big text; the words heard are there, small
  await expect(page.locator('#spCap')).toContainText('what is the time now');
  await say(page, 'sr-segment', 'change Kumar to petrol');
  await expect(page.locator('#spMsg')).toHaveText('Changed to Petrol');
  await expect(page.locator('#spDone')).toHaveText('Add 1 expense');
});

test('voice: microphone refused or missing leads to typing', async ({ page }) => {
  await page.locator('.voice').click();
  await say(page, 'sr-error', '9');
  await expect(page.locator('#spAi')).toContainText('You can type instead');
  await expect(page.locator('#spEdit')).toBeVisible();
});

test('export goes to the phone’s Downloads, and Back closes sheets before the app', async ({ page }) => {
  await page.locator('.voice').click();
  await say(page, 'sr-ready');
  await say(page, 'sr-final', 'tea 20');
  await page.locator('#spDone').click();
  await say(page, 'sr-error', '7');
  await expect(page.locator('#todayList')).toContainText('Tea');
  await page.locator('.tab[data-tab=you]').click();
  await page.locator('#youBody [data-open=export]').click();
  expect(await page.evaluate(() => window.__back())).toBe(true);
  await expect(page.locator('#D-export')).toBeHidden();
  await page.locator('#youBody [data-open=export]').click();
  await page.locator('#exGo').click();
  await expect(page.locator('#toast')).toContainText('Saved expenses-');
  const [[, name, type, data]] = await calls(page, 'save');
  expect(name).toMatch(/^expenses-\d{4}-\d\d\.csv$/);
  expect(type).toBe('text/csv');
  expect(Buffer.from(data, 'base64').toString()).toContain('Tea');
  expect(await page.evaluate(() => window.__back())).toBe(true); // You → Home
  expect(await page.evaluate(() => window.__back())).toBe(false); // Home → leave
});

test('the phone’s bars follow the look', async ({ page }) => {
  await page.locator('.tab[data-tab=you]').click();
  await page.locator('[data-th=dark]').click();
  await expect.poll(async () => (await calls(page, 'theme')).pop()).toEqual(['theme', true]);
  await page.locator('[data-th=light]').click();
  await expect.poll(async () => (await calls(page, 'theme')).pop()).toEqual(['theme', false]);
});

test('voice: keeps listening through long quiet, a dropped line and phrases of one long session', async ({ page }) => {
  await page.locator('.voice').click();
  await say(page, 'sr-ready');
  await say(page, 'sr-level', '0.8');
  await say(page, 'sr-segment', 'petrol 100'); // the phone is still listening: nothing to restart
  expect((await calls(page, 'listen')).length).toBe(1);
  for (let i = 0; i < 8; i++) await say(page, 'sr-error', '7');
  expect((await calls(page, 'listen')).length).toBe(9);
  await say(page, 'sr-partial', 'haircut 150');
  await say(page, 'sr-error', '2');
  await expect.poll(async () => (await calls(page, 'listen')).length).toBe(10);
  await expect(page.locator('#spState')).toContainText('Listening');
  await expect(page.locator('#spItems li')).toHaveCount(2);
  for (let i = 0; i < 12; i++) await say(page, 'sr-error', '7');
  await expect(page.locator('#spState')).toHaveText('Paused');
  await expect(page.locator('#spDone')).toHaveText('Add 2 expenses'); // stopping loses nothing
});

test('voice: income, delete, undo and the ✕ stay right while talk goes on', async ({ page }) => {
  await page.locator('.voice').click();
  await say(page, 'sr-ready');
  await expect(page.locator('#spDone')).toBeDisabled();
  await say(page, 'sr-segment', 'lunch 200 haircut 100');
  await say(page, 'sr-segment', 'salary 50000 credited');
  await expect(page.locator('#spAi')).toContainText('Salary added as income');
  await expect(page.locator('#spDone')).toHaveText('Add 2 expenses, 1 income');
  await say(page, 'sr-segment', 'haircut delete பண்ணு');
  await expect(page.locator('#spItems')).not.toContainText('Haircut');
  await expect(page.locator('#spAi')).toContainText('Haircut removed');
  await page.locator('#spUndo').click();
  await expect(page.locator('#spItems')).toContainText('Haircut');
  await page.getByRole('button', { name: 'Remove Lunch' }).click();
  await say(page, 'sr-partial', 'auto'); // still being said
  await say(page, 'sr-segment', 'auto 50');
  await expect(page.locator('#spItems li')).toHaveCount(3);
  await expect(page.locator('#spItems')).not.toContainText('Lunch');
  await say(page, 'sr-segment', 'hello how are you, we met at 5');
  await expect(page.locator('#spItems li')).toHaveCount(3);
  await page.locator('#spDone').click();
  await say(page, 'sr-final', '');
  await expect(page.locator('#D-speak')).toBeHidden();
  await expect(page.locator('#todayList .tl')).toHaveCount(3);
  await expect(page.locator('#todayTot')).toContainText('150');
});

test('Say it: the next phrase can hold the amount or the name', async ({ page }) => {
  await page.locator('.voice').click();
  await say(page, 'sr-ready');
  await say(page, 'sr-segment', 'petrol');
  await expect(page.locator('#spItems li:not(.gone)').filter({ hasText: 'Petrol' })).toContainText('How much?');
  await say(page, 'sr-segment', '100 rupees');
  await expect(page.locator('#spItems')).toContainText('Petrol');
  await say(page, 'sr-segment', 'no 150');
  await expect(page.locator('#spItems')).toContainText('150');
  await expect(page.locator('#spItems li')).toHaveCount(1);
});

test('an entry survives the phone closing the app before localStorage reaches the disk', async ({ page }) => {
  const add = async (n, note) => { await page.locator('.kbd').click(); await page.locator(`#kp [data-kp="${n}"]`).click(); await page.locator('#tyNote').fill(note); await page.locator('#tyAdd').click(); };
  await add(5, 'tea');
  await expect(page.locator('#todayList')).toContainText('Tea');
  const old = await page.evaluate(() => localStorage.getItem('expense-manager.v1'));
  await add(9, 'bus');
  await expect(page.locator('#todayList')).toContainText('Bus');
  await page.evaluate(v => localStorage.setItem('expense-manager.v1', v), old); // the disk never got the last write
  await page.reload();
  await expect(page.locator('#todayList .tl')).toHaveCount(2);
  await page.evaluate(() => sessionStorage.setItem('phone-file', '{broken'));
  await page.reload();
  await expect(page.locator('#todayList')).toContainText('Tea');
});

test('voice without Google: a new category is made and the entry goes into it', async ({ page }) => {
  await page.locator('.voice').click();
  await say(page, 'sr-ready');
  await say(page, 'sr-segment', 'coffee 200');
  await say(page, 'sr-segment', 'create a new category groceries and put coffee in it');
  await expect(page.locator('#spItems li')).toContainText('Groceries');
  await say(page, 'sr-segment', 'make a category pets and put dog food 300 in it');
  await expect(page.locator('#spItems li:not(.gone)').first()).toContainText(/Pets.*300/);
  await expect(page.locator('#spItems li:not(.gone)')).toHaveCount(2);
});

test('voice: a name is a row while it is still being said, waits for its amount, and can become another name', async ({ page }) => {
  await page.locator('.voice').click();
  await say(page, 'sr-ready');
  const list = page.locator('#spItems li:not(.gone)');
  await say(page, 'sr-partial', 'today I went and bought coffee');
  await expect(list).toContainText(/Coffee.*How much\?/);
  await expect(page.locator('#spCap b')).toHaveText('coffee');
  await say(page, 'sr-segment', 'today I went and bought coffee');
  await expect(list).toHaveCount(1);
  await say(page, 'sr-segment', 'no not coffee tea');
  await expect(list).toContainText(/Tea.*How much\?/); await expect(list).toHaveCount(1);
  await say(page, 'sr-segment', 'no not tea sambar'); await expect(list).toContainText(/Sambar.*How much\?/);
  await say(page, 'sr-segment', 'sorry not sambar tea');
  await say(page, 'sr-segment', 'half kg 20 rupees');
  await expect(list).toContainText(/Tea.*20/); await expect(list).toHaveCount(1);
  await say(page, 'sr-segment', 'petrol'); await expect(list).toHaveCount(2);
  await page.getByRole('button', { name: 'Remove Petrol' }).click(); await expect(list).toHaveCount(1);
  await say(page, 'sr-segment', 'lunch'); await expect(list).toHaveCount(2);
  await say(page, 'sr-segment', 'delete lunch'); await expect(list).toHaveCount(1);
  await expect(page.locator('#spDone')).toHaveText('Add 1 expense');
});

test('voice: every action has its own sound and its own words in the drop', async ({ page }) => {
  const last = () => page.evaluate(() => window.__snd.last), drop = page.locator('#wave');
  await page.locator('.voice').click(); expect(await last()).toBeUndefined();
  await say(page, 'sr-ready'); expect(await last()).toBe('on');
  for (const [words, sound, says] of [['lunch', 'ask', 'Oh, Lunch?'], ['150', 'add', /^Got it, .*150$/], ['no lunch 200', 'fix', 'Changed'], ['delete lunch', 'del', 'Removed'], ['delete dinner', 'no', 'Which one?'], ['create a new category pets', 'cat', 'New category'], ['tea 20', 'add', /^Got it, .*20$/]]) {
    await say(page, 'sr-segment', words);
    expect(await last(), words).toBe(sound); await expect(drop).toHaveAttribute('data-says', says);
  }
  await page.locator('#spDone').click(); await say(page, 'sr-end', 'stopped');
  await expect(page.locator('#D-speak')).toBeHidden(); expect(await last()).toBe('save');
});
