# Expense Manager

Say it. It's saved. Expense Manager is a voice-first expense and income manager: plain HTML, CSS and JavaScript, with no build step.

## Run it locally

```bash
npm start
```

Then open http://localhost:5173. Without Node, run `python3 -m http.server 5173` instead, or open `index.html` directly in a browser.

Voice uses the browser's speech recognition (Chrome, Edge or Safari) and asks for the microphone the first time. When it runs inside Claude, it uses Claude's dictation and understands any language, including mixes like Tanglish.

## What it does

- **Home**: a greeting and today's date, left to spend against your monthly budget, today's limit (the orange tick), a daily allowance, income and savings, Expense and Income buttons, one-tap quick add for things you buy often, and today's list.
- **Say it**: the black voice button sits at the bottom. Say several things at once, like "lunch 200, auto 50, no auto 80, salary 50000". Entries appear as you talk and save with one tap, with Undo. It understands English, Tamil, Tanglish and Hindi number words on the device, and any language with Claude.
- **Type it**: a keypad, a suggested category, recent items, today or yesterday or any date, and repeat every month.
- **Insights**: where the month is heading (burn-up chart), where it went, day by day, and a fair compare with the same days of last month, month by month and by category.
- **You**: profile card, month and year cards (save one as an image), reminder, voice language, light or night look, export to CSV, and sample data.

## Colour rules

Monochrome black and white. Orange marks limits and overspending. Green appears only for positive values: income, savings and spending less.

## Data

Entries stay in this browser (localStorage). Inside Claude they sync privately to your account. The app never reads SMS or bank messages.
