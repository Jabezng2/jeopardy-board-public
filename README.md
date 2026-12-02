# Nachos Christmas Jeopardy

A 2-round, Christmas-themed Jeopardy board for a party. Built with
**Next.js, Tailwind CSS, shadcn/ui, and Zustand**. State lives in the
browser's `localStorage` on whatever device is running the board.

## Run it locally

Requires **Node 22** (the repo's default `node` may be older — if so,
install `node@22` via Homebrew and put it on your `PATH` first).

```bash
npm install
cp .env.example .env.local   # optional: point it at your own Google Sheet
npm run dev
```

Then open http://localhost:3000.

```bash
npm run build   # production build
npm run lint    # ESLint
```

## How the game works

- **Round 1**: 5 categories × $100–$500.
- **Round 2**: 5 categories × $200–$1000 (2× the stakes) — only
  appears once every Round 1 clue has been answered.
- Tap a `$` tile → the question shows full-screen → tap again (or
  press space) → the answer reveals → **"Mark answered & close"**
  locks that tile (with a little cheese-pull celebration first).
  **"Close (don't mark answered)"** or `Esc` backs out without
  locking it, for when a tile gets tapped by accident.
- Already-answered tiles show a small **↺** in the corner to unmark
  them, in case something was marked by mistake.
- **Reset game** (top right, always visible) asks for confirmation,
  then wipes scores + progress and returns to the title screen.
- Progress is saved automatically (Zustand + localStorage), so a
  refresh or an accidentally closed tab doesn't lose where you were.
- **Teams** are configured on the title screen right before a fresh
  game: a +/- stepper (0–8 teams) with an editable name box for each.
  0 teams hides the scoreboard entirely. Scores are per-team +/-
  buttons shown on the board and inside the clue overlay (the overlay
  buttons add/subtract that clue's own dollar value; the board ones
  are flat ±$100, for manual corrections).
- Every team gets a random pixel-art **avatar** (not emoji) from 24
  Christmas/food characters. Tap an avatar (on the title screen or a
  score pill) to open the picker: choose one by name, or hit
  **Surprise me** for a slot-machine shuffle. Avatars another team
  already has are faded out, so no two teams match.
- Team names can be renamed **mid-game**: click a team's name on the
  scoreboard to edit it in place.
- **🏆 Leaderboard** (top right, whenever teams are on) opens a ranked
  standings view at any point — medals for the top 3, strict 1/2/3
  placement so a tie never gives two teams the gold.
- A score change flashes that team's pill; a lead change gets a
  confetti fanfare; certain milestone scores pop a sparkle; going
  negative gets a little chill; the final screen's winner(s) get a
  glowing border.
- A few hidden eggs: name a team **"Grinch"** for a 10s palette flip,
  name one **"Rudolph"** for a permanent glowing nose, click the 🎄 in
  the top-left 5× fast for a falling-emoji shower, tap the leaderboard's
  own 🏆 three times for hidden credits, and the board gets gentle
  falling snow if left idle for a minute.

## Filling in the real questions

The board's content comes from a **Google Sheet**, configured via the
`NEXT_PUBLIC_SHEET_CSV_URL` environment variable (see `.env.example`).
With it unset, the board shows built-in sample questions.

Columns: `Round | Category | Value | Question | Answer | Image | ImageAlt`.

- Round is 1 or 2; Value must be 100–500 (Round 1) or 200–1000
  (Round 2).
- Every clue is just a question + an answer — **Image** is the only
  optional part, and when it's filled in it always shows above the
  question (never with the answer). Pasting an image directly into a
  cell won't work (CSV can't carry images) — upload the photo to
  Google Drive, copy its share link, and paste that link into the
  Image column instead; the app auto-converts a normal Drive share
  link into a usable image.
- ImageAlt is optional alt text; safe to leave blank.
- Category order in the sheet = category (column) order on the board.

To set up your sheet: import `public/sheet-template.csv`
into a new Google Sheet (File → Import → Upload) for the right columns
plus an example row, share it ("Anyone with the link"), then build the
CSV URL from its ID and tab name:

```
https://docs.google.com/spreadsheets/d/SHEET_ID/gviz/tq?tqx=out:csv&sheet=TAB_NAME
```

and set `NEXT_PUBLIC_SHEET_CSV_URL` to it in `.env.local` (and in your
hosting provider's environment variables when deploying). It's baked in
at build time, so restart the dev server / redeploy after changing it.

Note: the sheet must be readable by "anyone with the link" for the app
to fetch it, so give it **view-only** link access and add editors by
name — don't leave it as "anyone with the link can edit".

Once set, the title screen's 🔄 icon (top-right corner of the Teams
card) pulls the latest edits — no redeploy needed; its tooltip shows
when it last synced. If the sheet is unreachable (no wifi, wrong URL),
the app falls back to the last successful sync, then to the sample
data in `src/lib/game-data.ts` — it never fails to load.

## Project structure

```
src/
  app/            Next.js App Router entry (layout, globals.css, page)
  components/
    ui/           shadcn/ui primitives (Button, Card, Dialog, ...)
    game/         the actual game — TopBar, TitleScreen, Board,
                  ClueOverlay, Leaderboard, FinalScreen, PixelAvatar
  lib/
    store.ts      Zustand store — all game state + actions, persisted
    game-data.ts  sample content + sheet URL config
    sheet.ts      Google Sheet fetch/parse/fallback logic
    avatars.ts    the 24 pixel-art characters (append-only: saves store indexes)
    effects.ts    confetti/snow/toast — imperative DOM, not React state
```

## Deploying

Any Next.js host works. On Vercel: import the repo, add
`NEXT_PUBLIC_SHEET_CSV_URL` under Project → Settings → Environment
Variables, and deploy.

Question/answer edits in the Google Sheet never need a deploy (🔄 on
the title screen pulls them). Only code changes and new clue images in
`public/clues/` do.
