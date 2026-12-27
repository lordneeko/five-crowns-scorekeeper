# Five Crowns Scorekeeper — Project Plan (`PLAN.md`)

**Owner:** Scott (`lordneeko@gmail.com`)  
**Current Stage:** Pre-launch (Google Play Console verification pending)

---

## Completed Milestones

### Phase 1: Core App & Offline-First Architecture
- [x] React 19 + TypeScript + Vite 8 + Tailwind CSS v4 app scaffold.
- [x] Pure Five Crowns scoring engine (`src/engine/rules.ts`) covering Rounds 1–11 + Round 12 Tiebreaker.
- [x] IndexedDB persistence (`src/storage/db.ts`) with Zod runtime validation (`src/storage/schemas.ts`).
- [x] PWA support via `vite-plugin-pwa` (service worker & web manifest).
- [x] Capacitor Android wrapper (`com.fivecrowns.scorekeeper`) bundling `dist/` locally.

### Phase 2: Responsiveness, Testing, Security & Ownership
- [x] Edge-to-edge safe-area support (`safe-pt`, `safe-pb`, `safe-pb-lg`) verified on Android emulator and Pixel 9a (Android 17, 3-button nav).
- [x] Modal bottom-sheet safe-area fixes in `RulesModal` and `NewGameModal` (PR #23).
- [x] Unit, Zod schema, component (`CardPickerSheet`), and Playwright E2E tests.
- [x] `LICENSE` (MIT), `SECURITY.md`, `CONTRIBUTING.md`, `CHANGELOG.md`, `PRIVACY.md` (published via GitHub Pages).
- [x] GitHub CI, Security audit workflow, Dependabot, `CODEOWNERS`, and PR/Issue templates.
- [x] Release signing configured in `android/app/build.gradle` (untracked `android/keystore.properties`, ignored in `android/.gitignore`).

---

## Active / Next Steps (Google Play v1.0 Launch)

- [ ] Merge PR #25 (CI `package.json`/lockfile sync, Node 24, remove duplicate CodeQL job).
- [ ] Commit `android/.gitignore` and `android/app/build.gradle` release signing changes (never commit `.jks` or `keystore.properties`).
- [ ] Build final signed `app-release.aab` (`npm run build && npx cap sync android && cd android && ./gradlew bundleRelease --no-daemon`).
- [ ] Prepare Play Store listing assets:
  - [ ] 512×512 PNG app icon
  - [ ] 1024×500 PNG feature graphic
  - [ ] 2–8 Pixel 9a screenshots (including updated Rules & New Game modals)
  - [ ] Store title (*"Scorekeeper for Five Crowns"*), short description, and full description
- [ ] Complete Google Play Console setup (once identity verification clears):
  - [ ] Enroll in Play App Signing & upload `app-release.aab`
  - [ ] Attach public Privacy Policy URL (`https://lordneeko.github.io/five-crowns-scorekeeper/PRIVACY`)
  - [ ] Complete Data Safety (*No data collected / shared*) & Content Rating forms
- [ ] Run **Closed Testing** with **12 opted-in testers for 14 continuous days**.
- [ ] Promote to **Production** and publish v1.0.

---

## Post-Launch Backlog (Tracked in GitHub Issues)

### Free / Quality-of-Life Features
- [ ] `#11` Dealer Rotation Indicator
- [ ] `#12` Saved Player Groups (Crews)
- [ ] `#13` Score Momentum Chart in Game Summary
- [ ] `#14` Local Backup & Restore (`.json`)
- [ ] `#15` Tablet & Landscape Split-View
- [ ] `#16` Optional Sound Effects & High-Contrast Mode

### Pro Unlock Features (One-Time IAP — \$1.99–\$3.99, No Ads / No Tracking)
- [ ] `#6` Unlimited Game Archive & Search *(Free keeps active + last 3 completed)*
- [ ] `#7` Lifetime Player Profiles & Group Stats
- [ ] `#8` Custom Table Themes & Player Customization
- [ ] `#9` Shareable Game Recap & CSV/JSON Export
- [ ] `#10` House Rules & Custom Variants

---

## Future Platform Expansion
- [ ] Integrate **Google Play Billing** for the one-time Pro unlock (no third-party ad SDKs).
- [ ] Optional **iOS build** via Capacitor (`@capacitor/ios` already in `devDependencies`).
