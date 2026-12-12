# Five Crowns Scorekeeper

Offline-first mobile scorekeeper for **Five Crowns** modeled after fast tap-to-score game-night apps, built with React, TypeScript, Tailwind CSS, IndexedDB, PWA, and Capacitor (Android first, iOS ready).

## Features
- **Tap-to-Score Card Picker**: Tap leftover cards (`3–K`, `Joker`) with automatic **20-point Wild Card** highlighting per round and **50-point Jokers**, plus a one-tap **Went Out (0)** button and a manual numeric entry toggle.
- **Strict 11-Round Rules**: Automatically tracks cards dealt (`3–13`) and rotating wilds (`3s` through `Kings`), plus optional **6-card Tiebreaker Round (6s wild)**.
- **Zero-Backend Persistence**: Every score is saved locally in **IndexedDB** (validated with Zod) so switching apps or reloading never loses progress.
- **Saved & Past Games**: Pause/resume in-progress games and review completed games with full round-by-round matrices and post-game stats.
- **Offline-First & Installable**: Full PWA support + Capacitor wrapper for native Android (`.apk`/`.aab`) and future iOS builds.

## Development
```bash
npm install
npm run dev
```

## Verification
```bash
npm run typecheck
npm run lint
npm run test
npm run build
npm run test:e2e
```

## Production Hosting (Private Repo)
Connect this private GitHub repository to **Cloudflare Pages** or **Vercel**:
- **Build command**: `npm run build`
- **Output directory**: `dist`
- Security headers (strict CSP, `X-Frame-Options: DENY`, `nosniff`) are preconfigured in `public/_headers` (Cloudflare Pages) and `vercel.json` (Vercel).

## Android Build (Capacitor)
```bash
npm run build
npx cap sync android
npx cap open android
```
From Android Studio, generate a signed `.apk` or `.aab` for Google Play or direct device installation.
