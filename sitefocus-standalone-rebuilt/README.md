# Sitefocus Standalone Rebuilt

This repository contains the **100% standalone native & React applications** for **SiteFocus**, connected directly to the live Xano backend (`https://x750-avvm-nhku.n7c.xano.io`). It is completely separated from the WebWrapper (WeWeb) repository.

## Repository Structure
- `ios/` — Native SwiftUI iOS & iPadOS app (XcodeGen `project.yml`, `SiteFocusApiClient.swift`)
- `android/` — Native Kotlin Jetpack Compose Android app (`app/build.gradle.kts`, `SiteFocusScreens.kt`)
- `web-procore/` — Standalone React + Vite embedded app for Procore Marketplace
- `web-aps/` — Standalone React + Vite embedded app for Autodesk Platform Services (APS / ACC)
- `.github/workflows/` — Automated CI builds for iOS, Android APK, and Standalone Web apps

## Upload & Sync to GitHub (`Sitefocus-Standalone-Rebuilt`)
1. Create a new empty repository on GitHub named **`Sitefocus-Standalone-Rebuilt`** (or `sitefocus-standalone-rebuilt`) with **no** README or `.gitignore` initialized.
2. Either drag-and-drop all extracted folders onto GitHub Web (**Add file -> Upload files**), or push and sync from Git:

```bash
git init -b main
git add .
git commit -m "Initial commit: Sitefocus Standalone Rebuilt"
git remote add origin https://github.com/<your-username>/Sitefocus-Standalone-Rebuilt.git
git push -u origin main
```

Once pushed, GitHub Actions (`.github/workflows/android-build.yml` & `ios-build.yml`) will automatically build the installable Standalone Android debug APK and Apple iOS Simulator / TestFlight / App Store Connect builds.

## Apple TestFlight & Official App Store Publishing (Same Secrets as WebWrapper)
Add the exact same GitHub Repository Secrets used in your WebWrapper repo under **Settings → Secrets and variables → Actions**:
- `APP_STORE_CONNECT_KEY_ID` (required)
- `APP_STORE_CONNECT_ISSUER_ID` (required)
- `APP_STORE_CONNECT_PRIVATE_KEY` (required — full contents of `AuthKey_XXXXXX.p8`)
- `IOS_DIST_SIGNING_KEY_P12_BASE64` (optional — reuses your existing Distribution `.p12` certificate)
- `IOS_DIST_SIGNING_KEY_PASSWORD` (optional — passphrase for the `.p12` certificate)

When those secrets are present, pushing changes to `ios/**` (or triggering **Build Standalone iOS App** manually in GitHub Actions) signs the IPA, uploads it to **TestFlight**, and submits the processed build to **App Store Connect** for official Apple App Store review. You can override the target marketing version (default `1.0`) or pick `testflight_only` / `testflight_and_appstore` via **Actions → Build Standalone iOS App → Run workflow**.
