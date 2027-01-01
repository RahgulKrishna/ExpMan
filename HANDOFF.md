# HANDOFF: read this first (Money Drop, before: Expense Manager)

Last updated: 27 Dec 2026. A new Claude session should read this whole file before doing anything. It holds everything from the earlier sessions: the owner's rules, what was built, the designs, the files, the status and what is left.

---

## 1. The owner's rules (most important)

1. **Language:** the owner writes in Tamil (sometimes spoken Tamil or Tanglish typed by voice). Reply in **Tamil, short and clear**, in simple points. Code, file names and commands stay in English.
2. **Separate projects. Never mix them.** The owner has four separate projects:
   - **Expense Manager**: this one. Folder `D:\Working projects\Expense Manager`, repo https://github.com/RahgulKrishna/ExpMan
   - **Enso**: a habit tracker, `D:\Working projects\Enso`, repo RahgulKrishna/Enso
   - **Wow AI**: `D:\Working projects\Kids`, repo RahgulKrishna/WowAI
   - **Portfolio**: `D:\Working projects\Portfolio React` and others

   Never use the name "Enso" here. Never change, delete or add files in any other project's folder. Work only inside this folder. The owner was upset when this app was once called "Enso"; it has been renamed everywhere.
3. **Claude does the git work:** Claude writes the code, commits, pushes to `main` and handles the builds and CI, the same way as for Enso and Wow AI. **Show the change running locally first; push, build or release only after the owner has seen it and said yes** (owner, 25 Dec 2026). Also ask before force pushes, history rewrites or deleting things.
4. **Commit identity:** already set in this repo's local git config (name `RahgulKrishna`, with the owner's own email, which the owner chose on 17 Dec 2026). Don't change it. Every commit ends with a `Co-Authored-By: Claude ...` line.
5. **Design taste:** monochrome black and white. Orange `#ff5722` only for spending and overspending. Green only for positive values (income, left over, spent less). No blue accent. White look = white bars at the top and bottom, on the phone (`bars()` in MainActivity) and in the browser (`theme-color`, set in `applyTheme`); the emulator test measures them. Categories have quiet tints (the owner's wish, 25 Dec 2026). Keep it simple. The owner dislikes too much green, big charts and complicated flows.
6. **No SMS reading**, ever. No "paste bank SMS".
7. **Never rename the storage key `expense-manager.v1`** (or `expense-manager.ui`), or saved entries are lost.

---

## 2. What the app is

**Money Drop** (named 1 Jan 2027; the liquid drop that listens and answers is **Drop AI**; icon "Two drops": the blue drop is your money, the green one is money coming in): a voice-first expense and income manager. You tap "Say it", speak in any language ("lunch 200, auto 50, no auto 80, salary 50000") and the entries are saved.

- Plain HTML, CSS and JavaScript. No framework, no build step.
- Works in the browser, can be installed on a phone (PWA: Add to Home screen), works offline after the first visit.
- Data stays in the browser (localStorage). When it runs inside Claude (as a claude.ai artifact), it syncs privately to the owner's Claude account and uses Claude's dictation and AI parsing.

### Screens
- **Home** (new in 1.0.3, the owner's design): date, a greeting, **Balance** = starting balance (carried forward from last month by itself; tap to set) + income − spent, all in black and white (the owner tried colours there and did not like them), Expense / Income buttons, today's entries as one-line rows without icons (last 5, then "See all N"); a category is a small grey name in a thin outline box (the owner chose it from six; coloured tags, dots and buttons were too much). Footer: Home, Insights, Profile (opens You, where the settings are); one pill with **Add** and **Voice** floats above it on every tab (the owner chose this place; the names the screens use; "Type it" and "Say it" in these notes). No quick add. The top card is the black patterned card from You.
- **Say it (voice)** (new in 1.0.3): full black screen with a liquid drop in sky colours (`orb`, the owner's choice from seven, colours like ChatGPT's voice; it follows the real loudness, turns while Google reads). A new entry opens a gap in the list, then fills it. No status text on top (the owner's wish): no ring round the drop. It answers in words (`orb.say`: "Thinking", "Oh, Lunch?", "How much?", "Got it"), always inside a bubble that leaves the drop and melts back, **never on the drop itself** (the owner's wish). Every action has its own water-drop sound, made in code (`snd`); the microphone ignores them while nobody talks (`snd.ours`). A thing named without an amount is a row at once and waits ("How much?", `st.waits`), what was heard is shown small under the drop with the used words bright (`#spCap`), an amount nobody said is refused (`spoke` in `gApply`), long talk is sent in parts at small gaps, a changed or deleted row lights up first and then changes, and small notes with Undo sit at the bottom. "Make a category Groceries and put the coffee there" works with and without Google (`newCat`, `sayCat`). It never shows the spoken text and never reads aloud (the owner's choice). Entries appear as you talk; a line says what changed ("Salary added as income", "Haircut removed · Undo"); the button counts ("Add 5 expenses, 1 income"). Without AI, `hear()` changes the list phrase by phrase, so a ✕ or an edit stays while talk goes on: corrections, delete by voice, "2 movies 400" → Movie × 2, "each" multiplies, talk without money is ignored. **How it understands (no AI on the phone):** the phone's own speech service writes the words (up to 5 guesses, `pickHeard` takes the first that makes sense; from Android 13 it is told which words to expect, `voiceHints`), then `asSaid` repairs common mishearings (foot → food) and `hear` changes the list. Tamil spellings of English words are matched by `tn`. `tests/voice-phrases.mjs` holds 400 phrases with the right answer: when the owner reports a phrase that went wrong, add it there first. **Google models (`voice-ask.js`, after 1.0.5):** each pause (0.6 s) sends only the new words as sound, with the story so far as text (`sp.story`) and the list; Google returns only the changes. (Sending the whole talk again each time was tried: it got slower the longer they talked, 2 to 7 s, and did old commands twice.) A repeat of the same thing and amount is not added again (`MORE`, `same`). If the first model takes over 3 s the second is asked too and the first answer counts; a short trouble is asked again by itself before the phone's voice takes over. On port 5173 `scripts/serve.mjs` notes every answer in `out/voice-log.jsonl` (never the key or the sound): read it when the owner says voice got something wrong. Models: `gemini-3.5-flash-lite` (thinks a little), then `gemini-3.1-flash-lite`; `gemini-helium` never answered in time on the free plan. The model first writes what was meant and whether it is about money; `tidy` then throws away talk about other things and names that are only joining words ("which", "இது"). `out/voice-check/` (only on the owner's computer) sends 12 recordings to the real Google with the key of that browser.
- **Voice server** (`api/voice.mjs`, for Vercel, `vercel.json`): holds the key so nobody needs one of their own. Not deployed yet. The owner imports the repo in Vercel and types `GEMINI_API_KEY` there; then put the address in `VOICE_URL` in `app.js` (empty now). People are asked once before their voice goes to Google. 60 recordings a phone a day; not offered in the EEA, UK and Switzerland (Google's free plan terms). `voice-ask.js` holds the question to Google, shared by the page and the server.
- **Google voice** with an own key (for trying out, You > Voice): with the owner's own free Gemini key, the page records (16 kHz WAV, a pause of 0.6 s sends it) and Gemini returns only the changes (the question is in `voice-ask.js`, `gApply` in `app.js` changes the list). The key is in localStorage `expense-manager.gkey`, never in settings, the backup or the repo; never ask for it. No key, no internet, a refused key or the free limit: the phone's own voice goes on. Must stay free: no paid plan. Tests play Google's answers (`tests/google-voice.spec.js`); a real key is only ever tried by the owner. On Android the page's microphone goes through `onPermissionRequest`.
- **Categories**: no icons; each has a quiet tint (`tint`, `tag`). "+ Add category" makes your own (saved in `settings.cats`, removed in You > Money). Speaking and writing both have a small day menu (Today, Yesterday, Pick a date). Currency is in You > Money.
- **Type it**: keypad with the Add button above it (in thumb reach), suggested category, recent items, today / yesterday / any date, repeat every month.
- **Insights**: Week / Month / Year. One top card (spent, % against the same days before, income, left over = income − spent), where it went (category colours), step chart against last time, by day of the week (Week shows Day by day instead), income and spending by month with a table, highest spending month (ranked), All entries, and the month or year card as a small black card (`miniCard`): tap it or Open to see it, the round button downloads it. Chart colours are two calm tones, `--sp` clay for spent and `--in` sea green for income. The owner turned down: blue accent, category limits, a monthly budget (gone from every screen; an old value stays in the settings), the likely month end, Biggest spends, Small things, the month calendar, and the word "Saved". **Remove or restyle nothing without a yes for that exact thing.** Local only until they say build.
- **Bottom bar** (the owner chose style B of six): Home, then Add and a round mic together in the middle, then Insights. The mic has a ring when pressed.
- **Edit sheet**: the chosen type is a black pill with only its word coloured, Expense orange and Income light green (same in Add), then amount, what for, category, date, repeat; Delete and Save are the same size. Categories in Add and Edit are small chips (27px) to save space. An open card has three buttons with words between the arrows (the owner's choice, 26 Dec 2026): Download, Share (straight to WhatsApp; without it, Android's share sheet) and Insta story. The balance card on Home is 132px high; the owner liked that size and wants its net lines faint, as they are. "Today" on Home is a heading above the card. A tap on a key or button always shows (`hit` in app.js).
- **You**: profile, month and year cards (two shown, then an arrow card that opens all of them, a year at a time from January; save as an image), reminder, voice language, light or night look, export to CSV, back up and restore (one JSON file; restoring only adds what is missing), sample data (six months of made-up entries, nothing saved), all entries (search, edit, swipe to delete, Undo).
- **Export** (button beside the search in All entries, and in You): CSV of any month, any year, any two dates, or everything; no file name on the sheet (the owner had it removed). After saving, a message asks "Delete these from the app?" with a Delete button and then Undo (added 17 Dec 2026, the owner's choice).

---

## 3. Designs (history of how it was designed)

Images are in `docs/designs/`; the final combined result is `docs/final-app.png`.

| File | Design |
|---|---|
| `expense-all-designs.png` | All design options side by side |
| `expense-clean-design.png` | **Clean**: became the Home screen |
| `expense-minimal-design.png` | **Minimal** |
| `expense-simple-design.png` | **Simple**: month and year cards |
| `expense-blue-design.png` | Blue (not chosen) |
| `expense-design-part1.png`, `part2.png` | **Full design** (44 screens): Insights and Compare |
| `expense-app-v3-screens.png` | Earlier version screens |

The final app combines four of them:
- **Clean**: Home layout, Say it button at the bottom with a sheet from below.
- **Full design**: Insights and Compare.
- **Simple**: month and year cards that save as images.
- **Mono**: the voice flow (several entries, corrections, Save all, Undo) and the black and white look.

Old claude.ai links (private to the owner):
- Live app inside Claude: https://claude.ai/artifact/VN1YjHfK1t5BJbhW7VTCbX
- All design pages (First, Mono, Clean, Blue, Minimal): https://claude.ai/artifact/LEA1uka7HWQbYUAKAG3CYh
- Full design (44 screens): https://claude.ai/artifact/3Kk6Y3tbXwbtaZo2SbBT2q
- Simple design (13 screens): https://claude.ai/artifact/9JGXTrdMVVFxs7PxTH9ox3

---

## 4. Files

| Path | What it is |
|---|---|
| `index.html` | Layout and all CSS; PWA tags in `<head>`; registers the service worker at the end (skipped inside Claude's frame) |
| `app.js` | All logic (one file, sections below) |
| `sw.js` | Service worker: network first, saved copy when offline. Bump `VERSION` when the file list changes |
| `manifest.webmanifest` | App name, icons, colours for "Add to Home screen" |
| `icons/` | `icon.svg` (black square, white ₹) and PNGs. Rebuild PNGs with `npm run icons` |
| `scripts/serve.mjs` | Tiny Node static server (`npm start`, port 5173) |
| `scripts/make-icons.mjs` | Renders the PNG icons from `icon.svg` with Playwright |
| `tests/app.spec.js` | 8 Playwright tests (see section 6) |
| `playwright.config.mjs` | Test setup: Pixel 7 screen, own server on port 5174 |
| `.github/workflows/ci.yml` | GitHub Actions: tests on every push, then publish to GitHub Pages |
| `.claude/launch.json` | Preview server for the Claude desktop app |
| `README.md` | Public description, how to run, install and test |
| `docs/` | Design images (section 3) |
| `native.js` | The page's half of the Android app: joins `app.js` to the phone's speech, voice, files and updates. Does nothing in a browser |
| `android/` | The Android app: plain Java around a web view, no libraries. `MainActivity` (page, files, Back), `Speech`, `Updates`, `InstallReceiver` |
| `android/version.properties`, `android/whats-new.md` | The version and what the update card says (section 5b) |
| `scripts/android/` | `make-key.ps1` (signing key, the owner runs it once), `emulator-test.mjs` |
| `.github/workflows/android.yml` | Builds the APK, tests it on an emulator, publishes the release |

### Sections inside `app.js` (search for the `/* ---------- name ---------- */` markers)
`data` → `storage` (localStorage, or Claude cloud sync when inside Claude) → `sample data` → `views` (Home, Insights, You, cards) → `understanding what people say` (the voice parser: numbers in English, Tamil, Tanglish, Hindi; corrections; categories) → `capabilities` (Claude dictation and downloads, with browser fallbacks) → `say it` → `type it` → `edit` → `export` → `backup and restore` → `toast` → `monthly repeats` → `reminder` → `navigation and wiring`.

---

## 5. How to run

```
npm install
npx playwright install chromium
npm start          # http://localhost:5173
npm test           # 28 tests, about 15 seconds
```
Without Node: `python -m http.server 5173`.

## 5b. Android app and updates (same way as the owner's other app)

- **To send an update to phones:** raise `CODE` by one in `android/version.properties`, write `android/whats-new.md` (`- ` lines, 4 at most are shown), commit, push. GitHub tests, builds and publishes release `v1.0.CODE`; the app offers it at the next start, or under You > Check for updates. A push without a new `CODE` is only tested.
- **Download link:** https://github.com/RahgulKrishna/ExpMan/releases/latest/download/ExpenseManager.apk
- **Signing (secrets added by the owner on 25 Dec 2026):** repo secrets `EXPMAN_KEYSTORE` and `EXPMAN_KEYSTORE_PASSWORD`. The owner makes the key with `scripts/android/make-key.ps1` and pastes the secrets. Never ask for, read or handle the key or its password. Without the secrets the app is tested but not released.
- **Never change** the package name `com.rahgulkrishna.expensemanager`, the page address in `MainActivity.HOST`, the APK name or the key: phones would lose updates or saved entries.
- The phone also writes every change to `files/entries.json` at once (`keep`/`kept`): a web view saves localStorage seconds later, and an entry was lost when the app was closed right after it. The newer of the two (`saved`) is loaded.
- Android 10 or newer. There is no Android SDK on the owner's computer; GitHub builds.
- The phone app uses **no AI**: the phone's speech service turns voice into text and the parser in `app.js` reads it. From Android 13 it asks for one long listening session (`Speech.java`); older phones, or speech services that cannot do it, listen phrase by phrase and restart. Neither has been heard on a real phone by Claude; the owner tests it.

---

## 6. Status (18 Dec 2026, before the Android app)

**Done and pushed** (latest commit `06f0b8c` on `main`, nothing waiting locally):
- Full app with all flows above.
- Renamed from "Enso" to "Expense Manager" everywhere (title, README, package, card image footer).
- Export, then "Delete these from the app?" with Undo.
- PWA: install on phone, works offline, monochrome ₹ icon.
- 8 Playwright tests: open the app, type an entry and reload, voice with several entries and a correction (fake mic), Tamil number word ("tea nooru" = 100), export CSV with delete and Undo, sample data in Insights, install support (manifest, icons, service worker), opening offline. **All pass locally and on GitHub.**
- CI fix: the runner is pinned to `ubuntu-24.04`, because Playwright 1.57 could not install its browser on `ubuntu-latest`.

**Not working yet:**
- **Live link** https://rahgulkrishna.github.io/ExpMan/ returns 404. GitHub Pages is not switched on, so the `publish` job fails (red ❌ on GitHub; the tests themselves are green). **The owner must do this once:** https://github.com/RahgulKrishna/ExpMan/settings/pages → Source → **GitHub Actions**. Then rerun the workflow (or push any change) and check the link.

**Never tested:**
- A real phone microphone (tests use a fake mic).
- AI parsing inside Claude.

---

## 7. What is left (next steps)

**Now (27 Dec 2026):** 1.0.7 was released on the owner's yes with everything below; not yet tried on a real phone. Before it, 1.0.6 worked well there. In 1.0.7: from the nine ideas in `out/design/` (git ignores it) they chose, and these are built: dock shrinks to the voice button on the way down (`body.slim`), the thin "Running light" round the dock (`.dock::before`; a thick stream was refused as cheap, the buttons inside must not change), sound-wave icon instead of the mic, the drop opens and closes the voice screen (`flyIn`, `flyOut`), a drop falls into the balance after adding (`splash`), Insights wakes up (`wake`), low tinted Expense / Income buttons, one call on an empty Home (`.call`), and Ask in the voice screen (`askRead`, `askAnswer`, `promptAsk`; the entries never leave the phone). Tests: `tests/motion.spec.js`. **Refused for now:** limits for each category. **Approved, not started:** the Android home screen widget (balance and a voice button); it can only be seen after a build. Known gap in voice: "undo" is not understood by Google.

**After 1.0.7: released as 1.0.8 on the owner's yes (27 Dec 2026).** The owner tried 1.0.7 on the phone, listed 12 points and chose from `out/design/fix.html` (`fix.json`):
- Pulling Home down opens nothing any more. An eye button on the balance card turns amounts into dots, no blur; the net design stays.
- Dock: while scrolled down only the voice button is left, and the first tap (`slimTap`) only brings Add and Voice back.
- Rows move in two steps (`SW1`, `SW2`): a buzz and it stays open, a second buzz and letting go does it. The app's `buzz` needs the VIBRATE permission.
- Add: amount in the middle, categories in one sliding row, `+` and delete tall at the side, no minus, no voice button, no balance line, the Add button under the keys.
- Voice is a sheet. Going down (Back, the grabber, a tap outside) loses nothing: the list waits in `#spWait` and in `ui.talk`, also after a restart. Only Cancel throws it away, and it asks first.
- Ask is a chat (`askRead`, `askAnswer`, `sp.chat`): compare, highest or lowest month, day, categories, average, count, last time, saved, afford, who owes. Google only turns the question into `{what, from, to, ...}`; numbers are worked out in the app.
- All entries: one colour bar as the filter; Export is only in Profile.
- Month card: a symbol turns it over; the picture is 1080x1920, black or white like the app, with both sides of the card; no Insta story button.
- Android: the WebView's own scroll bars are off. To be seen on a real phone after a build.
- **Open: point 10, the words in Profile.** The owner wrote "need to discuss"; do not touch them before that talk.

**The 29 (27 Dec 2026, released in 1.0.7).** From `out/design/more.html` (60 ideas) the owner chose 2, 3, 4, 9, 11-15, 17, 18, 19, 21-25, 31, 33, 38, 39, 43, 45, 46, 49, 51, 53, 54, 57. All are in `app.js`/`index.html` (CSS block "the 29") with tests in `tests/ideas.spec.js`. **The look and net of the balance card (`#sumCard`) must never change**; checked pixel by pixel against the version before. The owner went through them in `out/design/check.html` (`check.json`): 26 kept; **14 (green tick), 19 (row of days) and 49 (water ring, vibration) were refused and taken out**, do not offer again.
- One finger, one thing (`DRAG` in `app.js`): on the balance card the cards move, on a row the row, on the Insights heading the month, elsewhere the page; (pulling Home down opened voice; taken out after 1.0.7).
- New settings: `colour`, `drop`, `owe` (who owes what; kept apart from balance and entries, in the backup, merged on restore).
- Voice does not write into "Who owes what" yet: "gave Kumar 500" is still an expense.
- Refused, do not offer again: 1, 16, 20, 26, 28, 29, 30, 32, 34-37, 40-42, 44, 47, 48, 50, 52, 55, 56, 58-60. Not decided, not built: 5, 6, 7, 8, 10, 27.

1. Owner switches on GitHub Pages, then rerun the publish and check the live link on a phone.
2. Test "Say it" with a real phone microphone in Tamil and English; fix anything the parser gets wrong and add it as a test.
3. Name decided: **Money Drop** in the app and under the icon; **Money Drop: Expense Tracker** for search and a store page. Old names that must stay, or phones lose updates, entries or backups: the package name, `ExpenseManager.apk`, the storage keys, and `expense-manager-backup` inside backup files. Never "Enso".
4. Optional: the 3 old commits on GitHub show the author "Enso" (from the first cloud session). Changing that needs a history rewrite and force push. Do it only if the owner asks.
5. Owner to delete the stray empty folder `D:\Working%20projects` (made by mistake while creating icons; the safety check stopped Claude from deleting it). The real `D:\Working projects` is fine.

---

## 8. Timeline of the sessions

- **First cloud session:** designs (First, Mono, Clean, Blue, Minimal, Full 44 screens, Simple 13 screens), combined into the final app, tested with Playwright, published as a claude.ai artifact. Wrongly named "Enso".
- **17 Dec 2026 (desktop, this folder):** added "delete after export"; owner said Enso is a different project, so renamed to "Expense Manager"; connected and pushed to GitHub `ExpMan`; moved the folder from `D:\exp\Expense Manager` to `D:\Working projects\Expense Manager` (the old folder still exists, untouched); added PWA, tests, CI and Pages publishing.
- **18 Dec 2026:** wrote this handoff for the next Claude session.

---

## 9. Claude memory notes (copied here so a new session has them)

- **separate-projects:** this app is "Expense Manager", not Enso. Enso, Expense Manager, Wow AI and Portfolio are separate projects. Never use the Enso name; never touch the other projects. Reply in Tamil, short.
- **claude-owns-git:** same workflow as Enso and Wow AI: Claude writes code, commits, pushes to `main` on RahgulKrishna/ExpMan and handles builds. Ask before force pushes or history rewrites.
