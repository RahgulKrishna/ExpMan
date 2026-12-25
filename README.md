# Expense Manager

Say it. It's saved. Expense Manager is a voice-first expense and income manager: plain HTML, CSS and JavaScript, with no build step.

## Run it locally

```bash
npm start
```

Then open http://localhost:5173. Without Node, run `python3 -m http.server 5173` instead.

## Install it on a phone

Open the live link (GitHub Pages: https://rahgulkrishna.github.io/ExpMan/) in Chrome on Android or Safari on iPhone, then choose **Add to Home screen**. It opens like an app and works without internet after the first visit.

## Android app

Download [ExpenseManager.apk](https://github.com/RahgulKrishna/ExpMan/releases/latest/download/ExpenseManager.apk) on the phone (Android 10 or newer) and open it. New versions are offered inside the app. GitHub builds it from `android/`, uses it on an emulator, then publishes the release.

## Tests

```bash
npm install
npx playwright install chromium
npm test
```

The tests open the app on a phone-sized screen and check typing an entry, voice with several entries and a correction, Tamil number words, export with delete and Undo, sample data, install support and opening offline. GitHub runs them on every push, then publishes the live link.

Voice uses the browser's speech recognition (Chrome, Edge or Safari) and asks for the microphone the first time. When it runs inside Claude, it uses Claude's dictation and understands any language, including mixes like Tanglish.

## What it does

- **Home**: a greeting and today's date, left to spend against your monthly budget, today's limit (the orange tick), a daily allowance, income and savings, Expense and Income buttons, one-tap quick add for things you buy often, and today's list.
- **Say it**: the black voice button sits at the bottom. Say several things at once, like "lunch 200, auto 50, no auto 80, salary 50000". Entries appear as you talk and save with one tap, with Undo. It understands English, Tamil, Tanglish and Hindi number words on the device, and any language with Claude.
- **Type it**: a keypad, a suggested category, recent items, today or yesterday or any date, and repeat every month.
- **Insights**: where the month is heading (burn-up chart), where it went, day by day, and a fair compare with the same days of last month, month by month and by category.
- **You**: profile card, month and year cards (save one as an image), reminder, voice language, light or night look, export to CSV, back up and restore, and sample data.

## Colour rules

Monochrome black and white. Orange marks limits and overspending. Green appears only for positive values: income, savings and spending less.

## Data

Entries stay in this browser, or on the phone in the Android app (localStorage). Inside Claude they sync privately to your account. The app never reads SMS or bank messages.
