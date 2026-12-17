# Handoff: read this first

This project was built in a cloud Claude Code session. Continue it from this folder.

## What it is
A voice-first expense and income manager. Plain HTML, CSS and JavaScript, no build step.
- `index.html`: layout and all CSS
- `app.js`: all logic
- Run: `npm start`, then open http://localhost:5173. Tests: `npm test` (Playwright, 8 flows).
- Installable PWA: `manifest.webmanifest`, `sw.js` (network first, offline fallback; bump VERSION when the file list changes), icons in `icons/` (rebuild with `npm run icons`).
- GitHub: https://github.com/RahgulKrishna/ExpMan. `.github/workflows/ci.yml` runs the tests on every push, then publishes to GitHub Pages: https://rahgulkrishna.github.io/ExpMan/

## What the owner asked for (final version)
- Combine four designs: Mono, Clean, Full design and Minimal (images in `docs/designs/`; the result is `docs/final-app.png`).
- Clean home: greeting and date at the top, Expense/Income buttons, quick add, today's list. The black "Say it" voice button sits at the bottom, and tapping it opens a sheet from below. No "paste bank SMS".
- Full design: Insights (burn-up chart, where it went, day by day), Compare (same days of last month, month by month, by category).
- Simple design: month and year cards, which can be saved as images.
- Mono: the voice flow. Several entries in one sentence, corrections like "no, auto 80", Save all, Undo.
- 3 tabs: Home, Insights, You (profile, cards, reminder, voice language, theme, export, sample data).
- Colours: monochrome black and white. Orange (#ff5722) marks limits and overspending. Green only for positive values: income, saved, spent less. Keep it simple; the owner dislikes too much green, big charts and complicated flows.
- Voice in any language. On the device, the parser handles English, Tamil, Tanglish and Hindi number words. Inside Claude, AI parsing handles any language.
- No SMS reading.
- The owner writes in Tamil and English. Reply in Tamil, short and clear.

## Status
- Done, and every flow tested with Playwright with no errors: voice (simulated mic), type, income, quick add, insights, compare, history (search, swipe-delete, undo, edit), cards and image save, CSV export, night mode.
- Not tested: a real phone microphone, and AI parsing inside Claude.
- Data is stored in localStorage under the key `expense-manager.v1`. Don't rename it, or saved entries are lost.

## Open items
1. Done: pushed to https://github.com/RahgulKrishna/ExpMan. The owner must set Settings > Pages > Source: GitHub Actions once for the live link.
2. App name: "Expense Manager" (working name; the owner may pick another later). This is NOT Enso: Enso, Expense Manager, Wow AI and Portfolio are separate projects. Never use the Enso name or touch the Enso project from here.
3. Done: after an export, a toast asks "Delete these from the app?" with an Undo.

## Old links (claude.ai, private to the owner)
- Live app: https://claude.ai/artifact/VN1YjHfK1t5BJbhW7VTCbX
- All design pages (First, Mono, Clean, Blue, Minimal): https://claude.ai/artifact/LEA1uka7HWQbYUAKAG3CYh
- Full design (44 screens): https://claude.ai/artifact/3Kk6Y3tbXwbtaZo2SbBT2q
- Simple design (13 screens): https://claude.ai/artifact/9JGXTrdMVVFxs7PxTH9ox3
