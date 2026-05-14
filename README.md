# Tiny Habit Receipt

Tiny Habit Receipt is a no-build vanilla web app that turns a habit check-in into a receipt-style card. It stores streak state in browser `localStorage` under the key `tinyHabitReceiptStore`, with separate streak records per habit name.

## What It Is

- Plain `HTML`, `CSS`, and `JavaScript` only.
- No backend, database, auth, frameworks, or external API calls.
- Generates a receipt showing the habit name, today's date, the current streak, and a short positive confirmation message.
- Streak rules:
  - first use starts at `1`
  - same calendar day keeps the streak unchanged
  - next calendar day increments the streak
  - a gap of more than one day resets the streak to `1`

## How To Run

Open [`index.html`](./index.html) directly in a browser.

If you prefer a one-line static server:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## How To Test

Run the streak verification script with Node's built-in test runner:

```bash
node --test test/streak.test.js
```

The test file imports the same `streak.js` module used by the browser app, so the streak rules are verified without a browser or extra dependencies.
