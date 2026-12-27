# Feis Fun Kit Rooms

The room-code multiplayer card game: Boreen Play-live style. One person
creates a room and shares a short code (like `FEIS72`) or a link/QR.
Friends join on their own phones with just a nickname — no accounts, no
app download, nobody passing a phone around. Prompt on every phone,
private answer cards, rotating judge, first to 5 points is champion.
Polish and English, kid and teenager safe, kawaii pastels.

**Right now it runs in demo mode** (robot dancers on one phone) because
there are no Supabase keys in it yet. Real rooms switch on the moment
`config.js` contains your Supabase URL and anon key. Nothing else changes.

## What Marcela needs to do (about 10 minutes, once)

1. Go to [supabase.com](https://supabase.com) and sign in (you already
   have an account somewhere — try "Continue with GitHub" or Google first,
   whichever you used before).
2. Click **New project**. Name it `feis-fun-kit`. Pick a database
   password and save it in your password manager (you will rarely need
   it). Choose the region closest to Ireland (London / eu-west-2 if
   offered). Click **Create new project** and wait a minute or two.
3. In the left sidebar click **SQL Editor**, then **New query**.
   Open `schema.sql` from this folder, copy the whole file, paste it in,
   click **Run**. You should see "Success". This creates the one table
   the game needs, its security rules, and realtime updates.
4. In the left sidebar click **Settings** (gear) → **API**. You need two
   values from this page:
   - **Project URL** (looks like `https://abcdefgh.supabase.co`)
   - **anon public** key (a long string under "Project API keys")
5. Give those two values to Muse **through the secure entry**, never in
   chat. Muse puts them in `config.js` and the rooms go live.
   - The anon key is designed to be public in browsers — it is safe in
     the website code. The **service_role** key on the same page is NOT:
     never share it, never put it in GitHub or the website.
6. Test: open the game on two phones, create a room on one, join with
   the code on the other, play a round.

Optional, later: Database → Extensions → enable `pg_cron`, then run the
commented `cron.schedule` line at the bottom of `schema.sql` so expired
rooms delete themselves hourly. Without it, expired rooms simply stop
working (the app and the security rules both ignore them) and can be
deleted by re-running the cleanup line in the SQL editor now and then.

## Putting it online (free)

The game is plain static files (`index.html`, `app.js`, `styles.css`,
`config.js`, `assets/`), so any free static host works:

- **GitHub Pages:** put this folder in a repo, Settings → Pages →
  deploy from branch. Free, but the address is `username.github.io/...`
  unless you attach a custom domain.
- **Vercel:** import the repo (or drag the folder into a new project).
  Free tier, easy custom domain — e.g. `feis.marcelagleixner.com` or a
  Rince Hub subdomain, pointed with one DNS record at LetsHost.

Either way there is no server bill: the page is static, Supabase free
tier does the room syncing.

## Free-tier limits, honestly

- Supabase free projects **pause after about a week of no activity**.
  A paused project needs one click in the dashboard ("Restore project")
  and a minute to wake up. If the game gets used most weekends, it stays
  awake. Before a big feis, open the dashboard and check it is awake.
- Free tier caps (database size, realtime connections, bandwidth) are
  far above what a feis hall of players needs. You would only pay
  (about the price of a coffee subscription per month) if thousands of
  people played at once — a good problem.
- Rooms expire 4 hours after creation. Nicknames, scores and room state
  are the only things stored. No emails, no names, no locations.

## Safety notes

- Nicknames are capped at 16 characters, links/emails are rejected, and
  a basic profanity filter (English + Polish) blocks rude nicknames.
  It is a filter, not a guarantee — a determined teenager can out-spell
  any word list. The judge-and-friends setting is the real moderation.
- Anyone with a room code can join that room, like Boreen. Codes are
  short and rooms expire in 4 hours, which keeps the risk small. Don't
  post a live code publicly if you don't want strangers in the game.
- The security rules in `schema.sql` let anonymous players create, read
  and update rooms, but not delete them or touch anything else in your
  Supabase project. A player who knows a code could technically fiddle
  with scores — acceptable for a party game, not a pattern to reuse for
  personal data or money. This trade-off is documented in `schema.sql`.

## Files

- `index.html` — page shell, loads Supabase + QR libraries from CDN
- `app.js` — game logic, cards (41 prompts, 80 answers, EN + PL),
  demo-mode robot players, realtime sync + 3-second polling fallback
- `styles.css` — kawaii pastel design, mobile-first
- `config.example.js` — template; copy to `config.js` with real keys
  (`config.js` is intentionally absent until keys exist → demo mode)
- `schema.sql` — run once in Supabase SQL Editor
- `assets/` — Marcela's three kawaii dancers, resized for web
