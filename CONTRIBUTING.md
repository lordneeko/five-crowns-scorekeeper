# Contributing to Five Crowns Scorekeeper

Thank you for your interest in contributing! This repository is maintained by **Scott** (`lordneeko@gmail.com`).

## Development Setup

```bash
npm install
npm run dev
```

## Verification Checklist

Before opening a pull request, ensure all checks pass locally:

```bash
npm run typecheck
npm run lint
npm run test
npm run audit:prod
npm run build
npm run test:e2e
```

## Project Conventions

- **Scoring logic** belongs in `src/engine/` and must have accompanying unit tests in `src/engine/rules.test.ts`.
- **Storage changes** must keep Zod validation in `src/storage/schemas.ts` in sync and remain backwards-compatible with existing IndexedDB records.
- **UI components** must respect responsive scaling (`max-w-3xl`, fluid grids) and edge-to-edge safe areas (`safe-pt`, `safe-pb`, `safe-pb-lg`).
- **Offline-first & zero-backend**: Do not introduce external network calls, analytics trackers, or backend dependencies.
