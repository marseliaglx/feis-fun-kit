# Feis Fun Kit

**Waiting for results just got a lot more fun.**

Six funny Irish dancing games for dancers aged about 8–16 (parents and
older dancers welcome too), made for the long wait for results at a feis.
Polish and English throughout.

Play it: https://marseliaglx.github.io/feis-fun-kit/

## The games

1. **Recall Me Maybe: Robot Edition** — the card game against three robot
   dancers (Recall Royalty, Glitter Goblin, Sock Glue Guru, Treble Trouble
   take turns). Pick a dancer, play your funniest card, the judge rotates
   every round and sometimes that is you. First to 5 is Feis Champion.
2. **Bless Your Number / Pobłogosław numer** — type your competitor number
   and the Feis Fairy blesses it with courage, sparkle and a tiny ritual.
   Number only: no name, no category. Share, copy or save the card.
3. **Co by było gdyby / Would You Rather** — ten impossible feis choices
   with a playful pre-written split (not live votes) and a feis type result.
4. **Feis Bingo** — a 5x5 tap card of things to spot in the hall.
   A full line is bingo, a full card is legend status.
5. **Daily Card Prompt / Karta na dziś** — one prompt a day, chosen by the
   date, your funniest answer, a shareable result card.
6. **Which Feis Mum Are You? / Jaką mamą feisową jesteś?** — six questions,
   four results: Spreadsheet, Emergency Kit, Front Row, Car Park Coffee Mum.

## Safe by design

- Entirely client-side on GitHub Pages. No server, no database.
- No accounts, no chat, no profiles, no leaderboards, no friend requests,
  no user-generated content.
- The only input anywhere is the competitor number in Bless Your Number
  (digits only). It is never stored or sent anywhere.
- No advertising, behavioural tracking or in-app purchases.
- Nothing is collected or stored: no cookies, no local storage,
  no personal information. Close the tab and the games are gone.
- All cards, blessings and robot lines are pre-written and kid/teen safe.
  Blessings promise courage and smiles, never results.
- Sharing shares only a generic message about the games, never
  player names or personal results.

## Tech notes

Plain HTML, CSS and JavaScript. No frameworks, no external libraries,
no web fonts — the files are `index.html`, `styles.css`, `app.js`
(robot game), `games.js` (menu and the other five games) and `dancers.js`
(the kawaii dancer illustrations embedded as data URIs). Works offline
once loaded, which helps in feis halls.

The earlier online room-code version was retired on 27 December 2026 in
favour of this safer solo edition, and its database project was deleted.
