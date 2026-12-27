# Five Crowns Scorekeeper — Specification (`SPEC.md`)

**Owner:** Scott (`lordneeko@gmail.com`)  
**Repository:** `lordneeko/five-crowns-scorekeeper`  
**App ID (Android):** `com.fivecrowns.scorekeeper`

---

## 1. Overview & Goals

**Five Crowns Scorekeeper** is an offline-first, zero-backend mobile and web scorekeeper for the card game Five Crowns. It runs identically as an installable **PWA** and as a self-contained **Capacitor Android app** with all assets bundled locally and all user data stored on-device.

### Core Principles
- **Zero backend / 100% local:** No server hosting, no user accounts, no telemetry, no ads, and no third-party tracking.
- **Fast game-night UX:** Tap-to-score leftover cards with automatic wild-card highlighting and one-tap **Went Out (0)**.
- **Responsive & edge-to-edge:** Fluid layouts that scale from narrow phones and split-screen windows up to tablets and landscape views, respecting `env(safe-area-inset-*)` on notched and 3-button navigation Android devices.
- **Data integrity:** Every persisted game record is validated against Zod schemas on read.

---

## 2. Game Rules & Scoring Specification

Implemented in [`src/engine/rules.ts`](src/engine/rules.ts) and typed in [`src/engine/types.ts`](src/engine/types.ts).

| Round | Cards Dealt | Wild Rank (20 pts) |
| :---: | :---: | :---: |
| 1 | 3 | `3` |
| 2 | 4 | `4` |
| 3 | 5 | `5` |
| 4 | 6 | `6` |
| 5 | 7 | `7` |
| 6 | 8 | `8` |
| 7 | 9 | `9` |
| 8 | 10 | `10` |
| 9 | 11 | `J` |
| 10 | 12 | `Q` |
| 11 | 13 | `K` |
| 12 *(Optional Tiebreaker)* | 6 | `6` |

- **Card point values:**
  - `3–10`: face value (`3`–`10` pts)
  - `J` / `Q` / `K`: `11` / `12` / `13` pts
  - **Current round wild rank**: `20` pts (overrides face value)
  - **Joker**: `50` pts (always wild)
  - **Went Out**: `0` pts
- **Winning condition:** Lowest cumulative total score after Round 11 (or Round 12 tiebreaker). Standard competition ranking (`1, 1, 3`) is used for standings, with tiebreakers ordered by `wentOutCount` descending and `seatOrder` ascending.
- **Validation:** Minimum 2 players required; standard rounds require an entry for every player; negative manual points are clamped to `0`.

---

## 3. Data Model & Persistence

Implemented in [`src/storage/db.ts`](src/storage/db.ts) and [`src/storage/schemas.ts`](src/storage/schemas.ts).

- **Database:** IndexedDB (`five-crowns-scorekeeper-db`, version `1`)
  - **`games` object store** (keyPath: `id`, indexes: `by-updated`, `by-status`): stores full `GameRecord` objects (`active` and `completed`).
  - **`meta` object store**: stores `activeGameId` (mirrored to `localStorage` as a fallback).
- **In-round drafts:** Unsaved per-player entries during the current round are held in React state (`draftEntries`) until the user commits the round via **Complete Round**.
- **Undo stack:** Up to 15 previous `GameRecord` snapshots are retained in memory per active game session.

---

## 4. UI Views & Components

- **`HomeView`**: Active games list, past games archive, **Start New Game** CTA, and **Rules** trigger.
- **`NewGameModal`**: Optional game title, dynamic player list (minimum 2), and starting round selector (`1–11`). Bottom-sheet safe-area padding (`safe-pb`, `max-h-[calc(100dvh-env(safe-area-inset-top)-1rem)]`).
- **`ScoreboardView`**: Sticky header with round/wild banner, undo button, **Score** vs **Scorecard Matrix** tab switcher, quick **Out (0)** and **Score** buttons per player, and sticky bottom **Complete Round** bar.
- **`CardPickerSheet`**: Tap-to-score card grid (`auto-fit, minmax(68px, 1fr)`), wild/Joker visual highlighting, leftover card tray with tap-to-remove, one-tap **Went Out (0 pts)** button, and **Manual** numeric entry toggle.
- **`GameSummaryView`**: Winner banner, tiebreaker trigger (when tied at the end of Round 11), final standings, post-game highlights (*Most Went Out*, *Highest Single Round*), editable round-by-round history matrix, and **Play Again** rematch flow.
- **`RulesModal`**: Quick reference for the 5 suits, 11-round structure, valid melds, and leftover card point values with safe-area padding.

---

## 5. Non-Functional Requirements

- **Security:**
  - Strict CSP, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, and `Permissions-Policy` in [`public/_headers`](public/_headers) and [`vercel.json`](vercel.json).
  - Android `android:usesCleartextTraffic="false"` in [`android/app/src/main/AndroidManifest.xml`](android/app/src/main/AndroidManifest.xml).
  - Release signing credentials loaded from untracked `android/keystore.properties` or environment variables (never committed).
  - Zero production dependency vulnerabilities (`npm run audit:prod`).
- **Privacy:** Complies with [`PRIVACY.md`](PRIVACY.md) — collects, transmits, and shares no personal or device data.
- **Testing & CI:** TypeScript (`typecheck`), `oxlint` (`lint`), Vitest unit/schema/component tests (`test`), Vite build (`build`), Playwright E2E (`test:e2e`), and GitHub Default CodeQL scanning.
