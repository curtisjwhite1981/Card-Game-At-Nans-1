# Card Game At Nans

A warm, offline-ready family card-game collection set around a 1960s–1980s Newfoundland kitchen table.

## Display Name & Emblem

- Exact app display name: **Card Game At Nans**
- App emblem: a fan of the five highest cards **when spades are trump** (`5♠`, `J♠`, `A♥`, `A♠`, `K♠`, strongest first). The third card is intentionally the red Ace of Hearts.

## Included Games

1. **Auction 120s** — playable offline against computer partners or via local pass-and-play, with a full 13-section rule reader, editable house rules, and an independent manual score pad for real-card play.
2. **Bitch** — four individual players, two decks including jokers, 13 cards, melds, discard pile, 2,000 target (family playtest).
3. **Crazy 8s** — standard matching, wild eights, last-card call, 100-point penalty match (family playtest).
4. **Crazy 8 Countdowns** — continuous personal 8-to-1 levels, stacking twos, four-card 2♠ and jack skips (family playtest).
5. **Scat** — three-card suits, three of a kind at 30.5, opening roll, knock, five marks and the first-player extra life (family playtest).
6. **45s** — four partners, reduced 40-card deck, turned trump, legal tricks, highest-trump bonus, 45 target (family playtest).

The five new games use one human and three computer players. Each match saves locally and can resume. The rules from the migrated family documents are available in the game. Unconfirmed choices are explicitly draft defaults, not official family rules. Computer opponents are basic and use only their own hand and public information.

## Commands

- `npm install --legacy-peer-deps` — install if using npm (the original AI Studio package has a Vite/esbuild peer-version mismatch); alternatively use the existing Bun lockfile.
- `npm run dev` — run the AI Studio/Vite development server on port 3000.
- `npm test` — run original Auction 120s tests, family engine simulations and feedback tests.
- `npm run lint` — TypeScript checking.
- `npm run build` — build the PWA.
- `npm start` — pilot preview server on port 3000 with the feedback API. This is not a production-hardened server.

## Family feedback

Open a game and tap **Leave game feedback**. Select a category, add an optional first name, and submit one note. Each submission receives a separate unique ID, and the form clears for the next note. Notes are saved locally first; successful server submissions are marked Received. Offline or unavailable submissions remain Pending and can be retried or exported. No feedback is posted to public GitHub.

### Shared inbox (hosting setup)

The development and pilot preview servers expose POST /api/feedback. Each note is stored in a private JSON file; repeated retries with the same ID do not duplicate it. GET requires a private owner key. Set these **server-side** environment variables (not VITE_ variables):

- `NANS_FEEDBACK_OWNER_KEY` — a long random owner-only secret, needed for server inbox export.
- `NANS_FEEDBACK_DIR` — persistent private directory outside the web root. Default is the server user's home .nans-feedback directory.

The owner enters the key under Feedback → Owner tools → Download server inbox to download all received notes. Export all device notes is always available locally. If hosting only the static dist folder, no server endpoint exists, so notes remain pending until shared/exported or an API is hosted. AI Studio/Cloud Run may use ephemeral filesystem storage; for reliable cross-device collection configure a persistent volume or replace the file store with a database before inviting family. Never commit the key or inbox data to GitHub. Configure HTTPS and production request limits before a wider public release.

## Offline / Home Screen Installation

This project is an installable Progressive Web App (PWA) with `manifest`, SVG/PNG icons (`192x192`, `512x512`, maskable `512x512`, and `180x180` Apple touch icon), and Workbox precaching. Open it once while online, then use **Share → Add to Home Screen** on iPad/iPhone Safari (or the in-app **Install app** button on supported browsers).

## Decisions Still Open for Auction 120s

- **Replacement-stock shortage**: Before starting a digital deal, players must explicitly choose between capping discards at 4, recycling eligible earlier discards when stock runs dry, or capping draws to remaining stock with no reshuffle.
- **Serious-error penalties**: Consequences for uncorrectable revoke, exposed high trump, wrong count during play, or unauthorized kitty inspection remain documented for table agreement.

## Earlier repository work

This is the active AI Studio repository. The earlier six-game rules and score-pad app is preserved unchanged in [previous-app/](previous-app/), alongside the newer React app. The rule documents have been ported into the new React family playtest screens. Original build prompts and rules are in [docs/](docs/); complete history and the pending pull-request record are backed up under [docs/migration/](docs/migration/). See [MIGRATION.md](MIGRATION.md) for locations and restore instructions.

## Table playtest preferences

All games offer automatic hand organization (rank or suit, plus trump in trick games) and manual left/right arrangement. Player names are editable in Settings; new defaults are You, Marg, Alan and Player 4. Game rules are reached from each game, and Return to game resumes the most recently opened table. Bitch displays public collections as face-up cards, clear draw/meld/discard prompts, and collected minus held points including negative hand and cumulative totals.

The playing table and hand now share a responsive layout: on landscape tablets the two are side by side; in portrait the hand is below a separately scrollable playing table. Bitch keeps the latest visible collection play beside the stock and discard, and family computer players take 1.1 seconds per action.

Bitch: after opening with three natural matching cards, any number of 2s may substitute in a matching-rank set of at least three (e.g., Ace + 2 + 2). In the five family-engine games, Undo restores the preceding accepted human action and any computer replies, including exact cards, piles, scores and the last lay. Up to 20 checkpoints are saved locally; a new hand or game clears them.
