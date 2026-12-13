# Changelog

All notable changes to **Five Crowns Scorekeeper** will be documented in this file.

## [Unreleased]

### Added
- Unit tests for Zod storage schemas (`src/storage/schemas.test.ts`), `CardPickerSheet` component tests (`src/components/CardPickerSheet.test.tsx`), and additional scoring engine edge-case tests (`src/engine/rules.test.ts`).
- Security & maintenance suite: `SECURITY.md`, `CONTRIBUTING.md`, `LICENSE` (MIT), `.github/CODEOWNERS`, `.github/dependabot.yml`, `.github/PULL_REQUEST_TEMPLATE.md`, `.github/ISSUE_TEMPLATE/`, `.github/workflows/security.yml` (CodeQL + `npm audit --omit=dev`), and `audit:prod` script.
- Edge-to-edge safe-area CSS utilities (`.safe-pt`, `.safe-pb`, `.safe-pb-lg`) and fluid responsive layouts across `HomeView`, `ScoreboardView`, `GameSummaryView`, and `CardPickerSheet`.
- Explicit `android:usesCleartextTraffic="false"` in `android/app/src/main/AndroidManifest.xml`.

## [1.0.0] - Initial Release

### Added
- Offline-first Five Crowns scorekeeper built with React 19, TypeScript, Tailwind CSS v4, IndexedDB + Zod validation, PWA (`vite-plugin-pwa`), and Capacitor Android wrapper.
- Tap-to-score card picker with automatic 20-point rotating wild cards, 50-point Jokers, one-tap "Went Out (0)", and manual entry mode.
- Full 11-round tracking (`3`–`13` cards) plus optional 6-card Tiebreaker round (`6`s wild), undo stack, editable scorecard matrix, and post-game summary stats.
