---
description: Sync git, bump web + Android + iOS versions and build numbers, sync native projects, commit, and tag a release
---

# Mobile Release Workflow

Execute these steps in exact order. Do not skip native build number increments.

1. **Verify clean sync.**
   - Run `git fetch origin && git status -sb`.
   - Abort and ask the user if behind `origin` or if unrelated dirty files exist.

2. **Determine version bump.**
   - Check the latest tag (`git describe --tags --abbrev=0`) and commits since then (`git log <last_tag>..HEAD --oneline`).
   - Select `major`, `minor`, or `patch` (or use the exact version requested by the user).

3. **Roll versions across all platforms (Web, Android, iOS).**
   - **Web / Root manifest:** Run `npm version <bump> --no-git-tag-version` (updates `package.json` and `package-lock.json`).
   - **Android (`android/app/build.gradle` or `build.gradle.kts`):**
     - Update `versionName` to match the new `package.json` version (e.g., `"1.2.3"`).
     - Increment integer `versionCode` by `+1` (must strictly increase for every Google Play upload).
   - **iOS (`ios/App/App.xcodeproj/project.pbxproj` or `Info.plist`):**
     - Update `MARKETING_VERSION` (and `CFBundleShortVersionString` if hardcoded) to match the new version.
     - Increment integer `CURRENT_PROJECT_VERSION` (and `CFBundleVersion` if hardcoded) by `+1` (must strictly increase for App Store Connect / TestFlight).
   - *(Optional shortcut if installed)*: Run `npx capacitor-set-version -v <new_version> --inc-build` (or `agvtool` / `fastlane`) to update Android and iOS manifests in one command.

4. **Sync native bridges & build check.**
   - Run `npm run build && npx cap sync` (or your framework's equivalent build/sync command) so native assets and plugins match the bumped version.

5. **Update `CHANGELOG.md` and verify.**
   - Add a `## [v<new_version>] - YYYY-MM-DD` section summarizing changes since the last tag.
   - Run `git diff` to verify `package.json`, `build.gradle`, `project.pbxproj`/`Info.plist`, and `CHANGELOG.md` all reflect the exact same version.

6. **Commit, tag, and push.**
   - Stage all modified version/changelog files (`git add package.json package-lock.json android/ ios/ CHANGELOG.md`).
   - Commit: `git commit -m "chore(release): v<new_version>"`.
   - Tag: `git tag -a v<new_version> -m "Release v<new_version>"`.
   - Ask for user confirmation before pushing, then run `git push && git push --tags` (which triggers your GitHub Actions store release pipeline).
