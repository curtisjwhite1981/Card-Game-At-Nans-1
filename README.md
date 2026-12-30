# 04 Card Game At Nans

A warm, offline-ready family card-game collection set around a 1960s–1980s Newfoundland kitchen table.

## Display Name & Emblem

- Exact app display name: **04 Card Game At Nans**
- App emblem: a fan of the five highest cards **when spades are trump** (`5♠`, `J♠`, `A♥`, `A♠`, `K♠`, strongest first). The third card is intentionally the red Ace of Hearts.

## Included Games

1. **Auction 120s** — playable offline against computer partners or via local pass-and-play, with a full 13-section rule reader, editable house rules, and an independent manual score pad for real-card play.
2. **Bitch** — rule-collection page (awaiting family rules).
3. **Crazy 8s** — rule-collection page (awaiting family rules).
4. **Crazy 8 Countdowns** — rule-collection page (awaiting family rules).
5. **Scat** — rule-collection page (awaiting family rules).
6. **45s** — rule-collection page (awaiting family rules).

## Commands

- `npm run dev` — start the development server on port 3000
- `npm test` — run the automated Auction 120s rules, bidding, draw-shortage, scoring, and full-bot-game acceptance tests
- `npm run lint` — run TypeScript type checking (`tsc --noEmit`)
- `npm run build` — build the production bundle and offline PWA service worker into `dist/`

## Offline / Home Screen Installation

This project is an installable Progressive Web App (PWA) with `manifest`, SVG/PNG icons (`192x192`, `512x512`, maskable `512x512`, and `180x180` Apple touch icon), and Workbox precaching. Open it once while online, then use **Share → Add to Home Screen** on iPad/iPhone Safari (or the in-app **Install app** button on supported browsers).

## Decisions Still Open for Auction 120s

- **Replacement-stock shortage**: Before starting a digital deal, players must explicitly choose between capping discards at 4, recycling eligible earlier discards when stock runs dry, or capping draws to remaining stock with no reshuffle.
- **Serious-error penalties**: Consequences for uncorrectable revoke, exposed high trump, wrong count during play, or unauthorized kitty inspection remain documented for table agreement.

## Earlier repository work

This is the active AI Studio repository. The earlier six-game rules and score-pad app is preserved unchanged in [previous-app/](previous-app/), alongside the newer React app. It has not yet been ported into the React screens. Original build prompts and rules are in [docs/](docs/); complete history and the pending pull-request record are backed up under [docs/migration/](docs/migration/). See [MIGRATION.md](MIGRATION.md) for locations and restore instructions.
