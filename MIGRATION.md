# Repository migration — 30 December 2026

The active repository is now **curtisjwhite1981/Card-Game-At-Nans-1**, created by AI Studio.

## What was preserved

- The AI Studio application remains at the repository root. Its existing source, assets, package configuration and playable Auction 120s implementation are retained.
- `previous-app/` contains every tracked file from the earlier repository’s latest `codex/all-six-game-scorepads` branch, unchanged, including all six game references, score pads, tests, artwork, build scripts and the original build prompt.
- `docs/AI-Studio-Build-Prompt.md` and `docs/Auction-120s-Rules-Rev03.txt` are also available directly under `docs/`.
- `docs/migration/original-repository.bundle` preserves the original repository’s complete Git history, both branches and the pending pull-request refs. The bundle is self-contained and was verified with `git bundle verify`.
- `docs/migration/original-pull-request-1.json` records the pending six-game update and its review context.

The earlier repository had no releases or separate issues; its single open item was pull request #1. GitHub PR URLs, conversation IDs and Actions run logs cannot move between repositories as native objects. The PR record and original commit history are preserved here.

## Source identifiers

- Original repository: `curtisjwhite1981/Card-Game-At-Nans`
- Original main: `535e247d7bd76000c57e055442c8be0699f93902`
- Six-game update: `4f20646c7c0d40fab92f04f0be918bb0c5c8b00d`
- Exact latest source tree: `026a377425d3ddb72153f8b7b23c42856e7acc73`
- Original PR merge ref: `cb4ac618bfb36c99def10adcd873a619dafbc96e`
- AI Studio main before migration: `71e947b49a86b8af9d47d7cf3c0de55477302499`

## Working on each version

Continue AI Studio development at the root. The six-game score-pad changes are preserved in `previous-app/`; they have not been ported into the React interface. The AI Studio version still has rule-collection screens for the other five games. This migration does not replace its newer playable Auction 120s implementation.

To run the earlier six-game companion independently:

```sh
cd previous-app
npm test
npm run build
npm start
```

The previous app opens at http://localhost:5173. Its game rules remain labelled as confirmed, draft or provisional.

To restore the original Git history separately:

```sh
git clone docs/migration/original-repository.bundle restored-original
cd restored-original
git branch -a
```

Local browser scores and saved games are device data; they are not repository files and are not transferred by a repository migration.
