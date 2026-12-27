# AGENTS.md

## Pre-Development Git Sync (Mandatory)
Before editing, creating, or deleting any files for a new feature, fix, or refactor:
1. Run `git fetch origin` and `git status -sb`.
2. If behind `origin` and the working tree is clean, run `git pull --rebase`.
3. If there are uncommitted local changes or branch divergence/conflicts, **stop and ask** before proceeding.

## Mobile Releases (Android & iOS)
Never create a release tag or push a release without bumping both the semantic version and native build numbers across web, Android, and iOS. Whenever asked to create, cut, or prepare a release, follow `.agents/workflows/release.md` (or `/release`).
