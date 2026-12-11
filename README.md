# Tallyjar

Split it. Settle it. Stay friends.

Tallyjar is a small web app for flatmates who share costs. You add an expense in two taps, Tallyjar splits it by the shares you set, and the settle-up screen shows the fewest payments that clear every balance.

## What it does

- **Add an expense in two taps.** Pick who paid, type the amount, done.
- **Custom shares.** Split evenly by default, or give each person a weight (for example the big room pays 2 shares of the rent).
- **Settle up with the fewest payments.** One screen shows who pays whom, and how much.

## Facts

- Web app only. There is no mobile app.
- Works offline. Data stays in the browser (localStorage). There is no account and no server.
- Free for up to 4 people in a jar.
- Currency is euros.

## Run it

```
npm start
```

Then open http://localhost:4173 for the landing page and http://localhost:4173/app.html for the app. The app opens with demo data for three flatmates.

## Files

- `index.html` is the landing page.
- `app.html`, `app.js` and `split.js` are the app.
- `styles.css` holds the brand colours and type.
- `test/split.test.js` checks the split and settle-up maths (`npm test`).
