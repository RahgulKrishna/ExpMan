// Uses the real APK on an Android emulator, like a person would. Run by .github/workflows/android.yml:
//   node scripts/android/emulator-test.mjs update old.apk new.apk   first use, restart, then an update from inside the app
//   node scripts/android/emulator-test.mjs final ExpenseManager.apk opens the APK that phones get
// The "update" pair is built with -PtestServer, so it looks for updates here and lets Playwright drive its page.
import { _android } from '@playwright/test';
import { execFileSync, spawnSync } from 'node:child_process';
import { createReadStream, mkdirSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';

const PKG = 'com.rahgulkrishna.expensemanager';
const [mode, first, second] = process.argv.slice(2);
const adb = (...a) => execFileSync('adb', a, { encoding: 'utf8', timeout: 120000, maxBuffer: 1e8 });
const sleep = ms => new Promise(r => setTimeout(r, ms));

/* Google's own parts of a fresh emulator (WebView, Play services) sometimes stop, and Android then closes every app that uses
   them. That says nothing about this app, so the whole test starts over, at most twice. Any other failure ends it at once,
   and a real fault fails again in the new round. */
const AGAIN = 75, OUTSIDE = /Killing \d+:com\.rahgulkrishna[^:]*: (stop com\.google\.\S+ due to|depends on provider com\.google\.)/;
if (!process.env.ROUND) {
  let code = AGAIN;
  for (let n = 1; n <= 3 && code === AGAIN; n++) {
    if (n > 1) {
      console.log(`Android closed the app because of a Google part; round ${n}`);
      for (const c of [['uninstall', PKG], ['shell', 'svc', 'wifi', 'enable'], ['shell', 'svc', 'data', 'enable'], ['shell', 'cmd', 'uimode', 'night', 'no'], ['shell', 'rm', '-rf', '/sdcard/Download/*', '/sdcard/Pictures/Expense\\ Manager'], ['shell', 'input', 'keyevent', 'HOME']]) try { adb(...c); } catch { }
      await sleep(15000);
    }
    code = spawnSync(process.execPath, process.argv.slice(1), { stdio: 'inherit', env: { ...process.env, ROUND: String(n) } }).status ?? 1;
  }
  process.exit(code);
}
let done = 'the start'; // the last step that worked
const ok = what => { done = what; console.log('ok  ' + what); };
const check = (good, what) => { if (!good) throw new Error(what); ok(what); };
const inTime = (what, promise, seconds) => Promise.race([promise, sleep(seconds * 1000).then(() => { throw new Error(`${what}: no answer in ${seconds} s`); })]);
const until = async (what, f, seconds = 40) => {
  const end = Date.now() + seconds * 1000;
  let last = '';
  while (Date.now() < end) {
    try { const v = await f(); if (v) { ok(what); return v; } } catch (e) { last = e.message; }
    await sleep(700);
  }
  throw new Error(`${what}: not within ${seconds} s ${last}`);
};
const screen = () => { adb('shell', 'uiautomator', 'dump', '/sdcard/ui.xml'); return adb('shell', 'cat', '/sdcard/ui.xml'); };
const shot = name => { mkdirSync('shots', { recursive: true }); writeFileSync(`shots/${name}.png`, execFileSync('adb', ['exec-out', 'screencap', '-p'], { maxBuffer: 1e8, timeout: 30000 })); };
/* right after "pm clear" Android can still be removing the old task and takes the new one with it; "am start -W" then waits
   for ever. So it gets 40 seconds, and one more try. An app that doesn't start fails the second time too */
const start = () => execFileSync('adb', ['shell', 'am', 'start', '-W', '-n', `${PKG}/.MainActivity`], { encoding: 'utf8', timeout: 40000 });
const launch = () => {
  try { return start(); } catch (e) {
    if (e.code !== 'ETIMEDOUT') throw e;
    console.log('Android did not finish opening the app; once more');
    adb('shell', 'am', 'force-stop', PKG);
    return start();
  }
};
const installed = () => +/versionCode=(\d+)/.exec(adb('shell', 'dumpsys', 'package', PKG))[1];
const tapOnce = pattern => {
  for (const [node] of screen().matchAll(/<node [^>]*>/g)) {
    if (!pattern.test(/ text="([^"]*)"/.exec(node)?.[1] || '')) continue;
    const [x1, y1, x2, y2] = /bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/.exec(node).slice(1).map(Number);
    adb('shell', 'input', 'tap', String((x1 + x2) >> 1), String((y1 + y2) >> 1));
    return true;
  }
  return false;
};
const tapButton = (what, pattern) => until(what, () => tapOnce(pattern));
/** The colours of the phone's bars, at the very top and at the bottom: black, page white or something else. */
const barsAre = async (what, top, bottom) => {
  let seen;
  await until(what, () => {
    const raw = execFileSync('adb', ['exec-out', 'screencap'], { maxBuffer: 1e8, timeout: 30000 });
    const w = raw.readUInt32LE(0), h = raw.readUInt32LE(4), at = (x, y) => [...raw.subarray(raw.length - w * h * 4 + (y * w + x) * 4).subarray(0, 3)];
    seen = [at(w >> 1, 4), at(12, h - 4)];
    return [top, bottom].every((hex, i) => seen[i].every((v, c) => Math.abs(v - parseInt(hex.slice(c * 2, c * 2 + 2), 16)) <= 8));
  }).catch(e => { throw new Error(`${e.message}; the bars are ${JSON.stringify(seen)}`); });
};
const WHITE = ['f4f4f2', 'ffffff'], BLACK = ['000000', '141414'];
/** Nothing crashed and the page logged no error. A crash of "UiAutomation" is adb's own screen reader (uiautomator dump), not the app. */
const clean = () => {
  const log = adb('logcat', '-d', '-v', 'brief');
  const bad = log.split('\n').filter(l => /FATAL EXCEPTION(?!: UiAutomation)|ANR in com\.rahgul|E\/ExpenseManager/.test(l));
  if (bad.length) console.log(log.split('\n').filter(l => /AndroidRuntime|ExpenseManager/.test(l)).slice(-60).join('\n'));
  check(!bad.length, 'no crash and no page error' + (bad.length ? ': ' + bad.slice(0, 5).join(' / ') : ''));
};

async function update() {
  let latest = '{}';
  createServer((req, res) => {
    if (req.url === '/latest') return res.end(latest);
    res.writeHead(200, { 'Content-Length': statSync(second).size });
    createReadStream(second).pipe(res);
  }).listen(8000);

  adb('install', first);
  adb('shell', 'pm', 'grant', PKG, 'android.permission.RECORD_AUDIO');
  adb('shell', 'appops', 'set', PKG, 'REQUEST_INSTALL_PACKAGES', 'allow'); // "Install unknown apps", which a person allows once
  const [device] = await _android.devices();
  device.setDefaultTimeout(30000);
  const open = async (again = true) => {
    launch();
    // the page of the app that runs now, not of the one that was just closed
    const view = await until('the app opens', () => { const pid = +adb('shell', 'pidof', PKG); return device.webViews().find(w => w.pid() === pid); });
    let p;
    try { p = await inTime('connecting to the page', view.page(), 30); } catch (e) {
      if (!again) throw e;
      console.log(`${e.message}; opening the app once more`);
      adb('shell', 'am', 'force-stop', PKG);
      return open(false);
    }
    p.setDefaultTimeout(20000);
    await p.locator('.voice').waitFor();
    return p;
  };
  const hasAll = async () => {
    const t = await page.locator('#todayList').innerText(), missing = ['250', 'Tea', 'Auto', '900'].filter(x => !t.includes(x));
    if (missing.length) throw new Error(`missing ${missing}; on screen: ${t.replace(/\s+/g, ' ')}`);
    return true;
  };
  const before = installed();

  let page = await open();
  await page.locator('.addb[data-type=expense]').click();
  for (const k of '250') await page.locator('#kp button').filter({ hasText: new RegExp(`^${k}$`) }).click();
  await page.locator('#tyAdd').click();
  await until('typed entry shows', async () => (await page.locator('#todayList').innerText()).includes('250'));

  await page.locator('.voice').click(); // the emulator can't hear, but listening must not break anything
  await sleep(2500);
  shot('say-it');
  await page.locator('#spCancel').click();
  await until('Say it closes', () => page.locator('#D-speak').isHidden());
  for (const [note, amount] of [['tea', '20'], ['auto', '55']]) {
    await page.locator('.kbd').click();
    for (const k of amount) await page.locator('#kp button').filter({ hasText: new RegExp(`^${k}$`) }).click();
    await page.locator('#tyNote').fill(note);
    await page.locator('#tyAdd').click();
    await until(`${note} is added`, async () => (await page.locator('#todayList').innerText()).toLowerCase().includes(note));
  }
  await until('both entries show', async () => { const t = await page.locator('#todayList').innerText(); return t.includes('Tea') && t.includes('Auto'); });
  shot('home');

  await page.locator('.tab[data-tab=you]').click();
  await page.locator('#youBody [data-open=export]').click();
  await page.locator('#exGo').click();
  await until('export is in Downloads', () => /expenses-.*\.csv/.test(adb('shell', 'ls', '/sdcard/Download')));
  check(/Tea/.test(adb('shell', 'cat', '/sdcard/Download/expenses-*.csv')), 'export has the entries');

  await page.locator('.tab[data-tab=home]').click();
  await page.locator('.addb[data-type=income]').click();
  for (const k of '900') await page.locator('#kp button').filter({ hasText: new RegExp(`^${k}$`) }).click();
  await page.locator('#tyAdd').click();
  await until('income shows', async () => (await page.locator('#todayList').innerText()).includes('900'));
  adb('shell', 'input', 'keyevent', 'HOME'); // leave at once and get closed by the phone: the last entry must be there
  await sleep(700);
  adb('shell', 'am', 'force-stop', PKG);
  page = await open();
  await until('entries survive the app being closed', hasAll);

  await page.locator('.tab[data-tab=you]').click();
  adb('shell', 'input', 'keyevent', 'BACK');
  await until('Back goes to Home', () => page.locator('#v-home').isVisible());

  const code = +process.env.NEW_CODE, version = `${process.env.VERSION_NAME}.${code}`;
  latest = JSON.stringify({ tag_name: 'v' + version, body: '- Test note', assets: [{ name: 'ExpenseManager.apk' }] });
  await page.locator('.tab[data-tab=you]').click();
  await page.locator('[data-act=upcheck]').click();
  await page.locator('#upd', { hasText: version }).waitFor();
  shot('update-offered');
  await page.locator('#upd .go').click();
  await page.locator('#upd', { hasText: 'Update ready' }).waitFor({ timeout: 60000 });
  await page.locator('#upd .go').click();
  await tapButton('Android asks, and Update is tapped', /^(update|install)$/i);
  // Android ignores a tap that comes while its question is still opening, so tap again if it is still there
  await until('the new version is installed', async () => {
    if (installed() === code && code > before) return true;
    await sleep(3000);
    if (installed() !== code) tapOnce(/^(update|install)$/i);
  }, 90);
  await sleep(1500);
  page = await open();
  await until('entries survive the update', hasAll);
  await page.locator('.tab[data-tab=you]').click();
  await until('You shows the new version', async () => (await page.locator('#upRow').innerText()).includes(version));
  shot('updated');

  // a month card: without WhatsApp Android asks which app
  const choosing = () => /ResumedActivity.*(Chooser|Resolver)Activity/.test(adb('shell', 'dumpsys', 'activity', 'activities'));
  await page.locator('.ctile[data-card^="m:"]').first().click();
  await page.locator('#cdSave').click();
  await until('the card says it is downloaded', async () => /downloaded/.test(await page.locator('#toast').innerText()));
  check(/-card\.png/.test(adb('shell', 'ls', '/sdcard/Pictures/Expense\\ Manager')), 'the card is in Pictures');
  shot('card');
  await page.locator('#cdShare').click();
  await until('sharing a card opens', choosing);
  shot('share-card');
  adb('shell', 'input', 'keyevent', '4');
  await until('Back closes sharing', () => !choosing());
  await page.locator('#D-card [data-close]').click();
  await until('the card closes', () => page.locator('#D-card').isHidden());

  // a new phone: back up, lose everything, restore through Android's file picker
  await page.locator('[data-act=backup]').click();
  await until('the backup is in Downloads', () => /expense-manager-backup-.*\.json/.test(adb('shell', 'ls', '/sdcard/Download')));
  await page.locator('#toast button').click();
  await until('sharing opens', choosing);
  shot('share');
  adb('shell', 'pm', 'clear', PKG);
  page = await open();
  check(!(await page.locator('#todayList').innerText()).includes('Tea'), 'the cleared app is empty');
  await page.locator('.tab[data-tab=you]').click();
  await page.locator('[data-act=restore]').click();
  await sleep(2000);
  shot('picker');
  await tapButton('the backup is picked', /^expense-manager-backup/);
  await until('Restore says so', async () => /Restored 4 entries/.test(await page.locator('#toast').innerText()));
  await page.locator('.tab[data-tab=home]').click();
  await until('entries are back', hasAll);
  shot('restored');

  await page.locator('.tab[data-tab=you]').click();
  await page.locator('[data-th=dark]').click();
  await barsAre('dark look: both bars are dark', ...BLACK);
  await page.locator('[data-th=light]').click();
  await barsAre('white look: both bars are white', ...WHITE);
  // last, because the page opens anew: the phone goes dark, the app stays white
  adb('shell', 'cmd', 'uimode', 'night', 'yes');
  await sleep(4000);
  await barsAre('white look on a dark phone: both bars stay white', ...WHITE);
  shot('white-on-dark-phone');
  clean();
}

async function final() {
  adb('install', first);
  check(installed() === +process.env.CODE, 'build number is ' + process.env.CODE);
  launch();
  await until('Home opens', () => screen().includes('Voice'));
  await barsAre('bars are white', ...WHITE);
  shot('final-light');
  adb('shell', 'cmd', 'uimode', 'night', 'yes');
  await sleep(2500);
  await until('Home opens in dark', () => screen().includes('Voice'));
  await barsAre('bars are dark', ...BLACK);
  shot('final-dark');
  adb('shell', 'svc', 'wifi', 'disable');
  adb('shell', 'svc', 'data', 'disable');
  adb('shell', 'am', 'force-stop', PKG);
  launch();
  await until('opens without internet', () => screen().includes('Voice'));
  await sleep(4000);
  clean();
}

const fail = e => {
  let outside = false;
  try { shot('failed'); } catch { }
  let log = '';
  try {
    const all = adb('logcat', '-d', '-v', 'brief').split('\n').map(l => l.slice(0, 220));
    outside = all.some(l => OUTSIDE.test(l));
    const pick = (r, n) => all.filter(l => r.test(l)).slice(-n);
    // first whether Android closed the app or its page, then the app's own lines
    log = [...pick(/(Killing|died|Force stopping|lowmemorykiller|Renderer|WebViewRender).*(rahgul|webview|sandboxed|render)|lowmemorykiller: Kill/i, 10), ...pick(/AndroidRuntime|ExpenseManager|PackageInstaller/, 10)].join('\n');
  } catch { }
  const text = `${e.stack || e}\nlast step that worked: ${done}\n${log}`;
  console.log(text);
  // readable on the run page without opening the log
  console.log(`::${outside && process.env.ROUND !== '3' ? 'warning' : 'error'} title=Emulator test::` + text.slice(0, 3500).replace(/%/g, '%25').replace(/\r/g, '').replace(/\n/g, '%0A'));
  process.exit(outside ? AGAIN : 1);
};

// the whole test takes about 3 minutes; if it hangs, say where instead of waiting for GitHub to stop it
setTimeout(() => fail(new Error('the test hangs')), 7 * 60000);
try {
  adb('logcat', '-c');
  await (mode === 'update' ? update() : final());
  console.log('All good');
  process.exit(0);
} catch (e) {
  fail(e);
}
