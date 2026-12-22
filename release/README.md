# release

One release path for every repo. A product gets `scripts/release/` and `.github/workflows/release.yml` from the template; `copier update` writes them again. Do not edit them in a repo. Built in step P10.

## A release
1. Sessions write what a user notices under `## [Unreleased]` in `docs/CHANGELOG.md`. Once, for an older changelog: `python3 scripts/release/release.py convert` adds that head and keeps the history (dated entries, version heads and tables are all read).
2. On a clean `main`: `python3 scripts/release/release.py open --bump minor` (`--dry-run` first prints each call). It dates the section, sets the version, writes the Play notes (500 characters at most, whole facts) and opens one pull request from `release/vX.Y.Z`.
3. On the pull request: `gate`, and for Android `release-smoke` (starts the APK on an emulator; fails on a crash, an ANR, a blank page, or a page that does not say `console.log('release: page ready')` within 90 s: put that line where the first screen is drawn). The label `guard-change` is not needed.
4. **Pedro merges. That is all.** `release.yml` builds, tags `vX.Y.Z`, publishes the GitHub Release. Android: the signed bundle is the artifact `release-aab` (30 days), only with the secrets `ANDROID_KEYSTORE_B64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`; else the run summary and `release.py open` say `no signed bundle: secrets missing:` with the names that are not there. A repo that has the key under other names (`RDR_KEYSTORE_B64` and the like) saves the same values again under these four: the workflow reads no other name, and names from the profile are not used, because a name that a pull request can change would choose which secret the signing job opens.
5. A run that fails after the merge leaves the version on `main` with no tag. Actions, the run, "Re-run failed jobs". When the code is at fault: merge the fix, then `release.py open --bump patch`.

## Settings: `[release]` in `.agent/profile.toml`
`enabled` (false: no release; also `type = "data"`, or no `[release]` table and no version in `package.json` or `android/`), `versions` (files with the version: JSON, `build.gradle`, or a source file with `VERSION = "x.y.z"`; `[]` for a site without one), `android` (Gradle folder, `""` for none), `build` (command before Gradle; it sees `$VERSION` and `$CODE`), `upload`, `track`, `code_base`.
A `versionCode` that is a number is raised by 1. A computed one gets `code_base` + major*1000000 + minor*1000 + patch, as `VERSION_CODE` and `GITHUB_RUN_NUMBER`. **A computed one must read `VERSION_CODE`**: `versionCode System.getenv("VERSION_CODE") ? System.getenv("VERSION_CODE").toInteger() : 1`. `GITHUB_RUN_NUMBER` is there only for an older file. A computed `versionCode` that reads neither stays the same in each release, and Play refuses the second bundle. A Gradle file that reads `GITHUB_RUN_NUMBER` must have `code_base`, above the highest versionCode that a workflow of the repo has made. A `versionName` that is made from `GITHUB_RUN_NUMBER`, from `VERSION_CODE` or from the versionCode is refused by `open`, with the file, the line and the line to write: else the store shows "0.2.0+3000". A new version must be above the one on `origin/main`. When the pull request call fails, run the same command again.

## Store listing and the gate
`fastlane/metadata/android/<locale>/` is the one place: `title.txt` (30), `short_description.txt` (80), `full_description.txt` (4,000), `changelogs/<versionCode>.txt` (500), `images/icon.png` (512x512), `images/featureGraphic.png` (1024x500), `images/phoneScreenshots/`.
Gate part `release` checks them (`.agent/gate.toml`: `command = "python3 scripts/release/release.py part"`, `parts` with `"release"`, `[smoke.map] "fastlane/**" = ["release"]`). A web product also runs `node scripts/release/pwa.mjs dist` in `npm run page`: manifest, icons, Chromium's install errors, start with no network.

## Upload to Play (off)
`upload = true` and the secret `PLAY_SERVICE_ACCOUNT_JSON`: `fastlane supply` sends bundle and listing to `track` as a **draft**. Without the secret: "skipped: no Play key".

## Pedro, once
The service account (**unverified**: Google's page was not reachable on 2026-12-22; source to read: developers.google.com/android-publisher/getting_started):
1. Open console.cloud.google.com, make or pick a project.
2. APIs & Services, Library: enable "Google Play Android Developer API".
3. IAM & Admin, Service Accounts: Create service account; no role. Keys, Add key, JSON; download.
4. Play Console, Users and permissions, Invite new users: the account's e-mail; App permissions: the app, "Release apps to testing tracks" and store listing; Invite.
5. In the repo: Settings, Secrets and variables, Actions, New repository secret `PLAY_SERVICE_ACCOUNT_JSON`: paste the file's content. Delete the file.

Per new app:
1. Play Console: Create app; do the set-up tasks (**unverified** that the API cannot create an app).
2. Upload the first bundle by hand (Testing, Internal testing, Create new release; accept Play App Signing). **Unverified** that the API needs this first.
3. A personal account made after 13 November 2023 needs, before production: a closed test with at least 12 testers, opted in for the last 14 days without a break (support.google.com/googleplay/android-developer/answer/14151465, read 2026-12-22).

Limits read 2026-12-22: support.google.com/googleplay/android-developer/answer/9859152 (listing), /9859348 (notes), /9866151 (pictures). Folder layout: the source of fastlane 2.243.0.

## Tests
`python3 -m unittest` in `release/` (after `npm ci` at the root).
