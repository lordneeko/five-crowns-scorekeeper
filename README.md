# Five Crowns Scorekeeper

Offline-first mobile and web scorekeeper for **Five Crowns**, built with React 19, TypeScript, Tailwind CSS v4, IndexedDB (validated with Zod), PWA, and Capacitor (Android ready, iOS compatible).

## Features
- **Tap-to-Score Card Picker**: Tap leftover cards (`3–K`, `Joker`) with automatic **20-point Wild Card** highlighting per round and **50-point Jokers**, plus a one-tap **Went Out (0)** button and a manual numeric entry toggle.
- **Strict 11-Round Rules**: Automatically tracks cards dealt (`3–13`) and rotating wilds (`3s` through `Kings`), plus an optional **6-card Tiebreaker Round (`6`s wild)**.
- **Zero-Backend On-Device Persistence**: Every completed round is saved locally in **IndexedDB** (`five-crowns-scorekeeper-db`) and validated with Zod schemas so switching apps or reloading never loses progress.
- **Saved & Past Games**: Pause/resume in-progress games, undo rounds, edit past round cells in the scorecard matrix, and review completed games with post-game stats.
- **Responsive & Edge-to-Edge Ready**: Fluid layouts and `env(safe-area-inset-*)` support for narrow phones, landscape mode, tablets, and Android edge-to-edge displays.
- **Self-Contained Packaging**: Runs as an installable PWA or a standalone Capacitor Android app with all assets bundled locally (`https://localhost`)—no backend hosting required.

## Development
```bash
npm install
npm run dev
```

## Verification & Security Checks
```bash
npm run typecheck
npm run lint
npm run test
npm run audit:prod
npm run build
npm run test:e2e
```

## Project Structure
```text
├── src/
│   ├── engine/       # Pure Five Crowns scoring rules, standings, stats & unit tests
│   ├── storage/      # IndexedDB persistence & Zod validation schemas + tests
│   ├── components/   # Responsive UI views, modals, card picker & component tests
│   └── utils/        # Tap haptic feedback helper
├── e2e/              # Playwright end-to-end tests
├── android/          # Capacitor Android native wrapper
└── .github/          # CI, CodeQL/audit security workflow, Dependabot, CODEOWNERS & templates
```

## Security & Privacy
- **100% Local**: No telemetry, analytics, or external network requests.
- **Web Headers**: Strict CSP, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, and `Permissions-Policy` in [`public/_headers`](public/_headers) and [`vercel.json`](vercel.json).
- **Android Hardening**: Cleartext HTTP disabled (`android:usesCleartextTraffic="false"`).
- See [`SECURITY.md`](SECURITY.md) for vulnerability reporting.

## Android Build (Capacitor)
```bash
npm run build
npx cap sync android
cd android && ./gradlew assembleDebug
```
The debug APK is output to `android/app/build/outputs/apk/debug/app-debug.apk`. For Play Store releases, open `android/` in Android Studio (`npx cap open android`) to generate a signed `.aab`.

## Ownership & License
Maintained by **Scott** (`lordneeko@gmail.com`). Licensed under the [MIT License](LICENSE).
