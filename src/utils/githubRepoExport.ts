import JSZip from 'jszip';
import { AppConfig } from '../types';
import { generateAllFiles } from './codeGenerators';
import { generateAllIosFiles } from './iosCodeGenerators';
import { generateAllProcoreFiles } from './procoreCodeGenerators';
import { generateAllApsFiles } from './apsCodeGenerators';
import { generateRebuiltIosFiles } from './rebuiltIosGenerators';
import { generateRebuiltAndroidFiles } from './rebuiltAndroidGenerators';
import { generateRebuiltEmbeddedFiles } from './rebuiltWebGenerators';
import { generatePlatformIcons } from './iconGenerator';

async function fetchPublicBannerBytes(): Promise<Uint8Array | null> {
  try {
    const res = await fetch('/sitefocus-banner.png');
    if (!res.ok) return null;
    const buf = await res.arrayBuffer();
    return new Uint8Array(buf);
  } catch {
    return null;
  }
}

function addGradleWrapperFiles(zip: JSZip, prefix: string, themeColor: string, logoBg?: string) {
  zip.file(
    `${prefix}/gradle/libs.versions.toml`,
    `[versions]
agp = "8.7.2"
kotlin = "2.0.21"
coreKtx = "1.15.0"
junit = "4.13.2"
junitVersion = "1.2.1"
espressoCore = "3.6.1"
appcompat = "1.7.0"
material = "1.12.0"
activityKtx = "1.9.3"
swiperefreshlayout = "1.1.0"
browser = "1.8.0"

[libraries]
androidx-core-ktx = { group = "androidx.core", name = "core-ktx", version.ref = "coreKtx" }
junit = { group = "junit", name = "junit", version.ref = "junit" }
androidx-junit = { group = "androidx.test.ext", name = "junit", version.ref = "junitVersion" }
androidx-espresso-core = { group = "androidx.test.espresso", name = "espresso-core", version.ref = "espressoCore" }
androidx-appcompat = { group = "androidx.appcompat", name = "appcompat", version.ref = "appcompat" }
material = { group = "com.google.android.material", name = "material", version.ref = "material" }
androidx-activity-ktx = { group = "androidx.activity", name = "activity-ktx", version.ref = "activityKtx" }
androidx-swiperefreshlayout = { group = "androidx.swiperefreshlayout", name = "swiperefreshlayout", version.ref = "swiperefreshlayout" }
androidx-browser = { group = "androidx.browser", name = "browser", version.ref = "browser" }

[plugins]
android-application = { id = "com.android.application", version.ref = "agp" }
kotlin-android = { id = "org.jetbrains.kotlin.android", version.ref = "kotlin" }
`
  );

  zip.file(
    `${prefix}/gradle/wrapper/gradle-wrapper.properties`,
    `distributionBase=GRADLE_USER_HOME
distributionPath=wrapper/dists
distributionUrl=https\\://services.gradle.org/distributions/gradle-8.9-bin.zip
networkTimeout=10000
validateDistributionUrl=true
zipStoreBase=GRADLE_USER_HOME
zipStorePath=wrapper/dists
`
  );

  zip.file(
    `${prefix}/gradlew`,
    `#!/bin/sh
DIR="$(cd "$(dirname "$0")" && pwd)"
if [ -f "$DIR/gradle/wrapper/gradle-wrapper.jar" ]; then
  exec java -jar "$DIR/gradle/wrapper/gradle-wrapper.jar" "$@"
fi
if command -v gradle >/dev/null 2>&1; then
  exec gradle "$@"
fi
echo "Error: gradle/wrapper/gradle-wrapper.jar not found and 'gradle' is not installed on PATH." >&2
exit 1
`
  );

  zip.file(
    `${prefix}/gradlew.bat`,
    `@rem Gradle execution script for Windows
@echo off
`
  );

  const bgColor = logoBg || themeColor;
  zip.file(
    `${prefix}/app/src/main/res/drawable/ic_launcher_background.xml`,
    `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <path
        android:fillColor="${bgColor}"
        android:pathData="M0,0h108v108h-108z"/>
</vector>
`
  );

  zip.file(
    `${prefix}/app/src/main/res/drawable/progress_bar_custom.xml`,
    `<?xml version="1.0" encoding="utf-8"?>
<layer-list xmlns:android="http://schemas.android.com/apk/res/android">
    <item android:id="@android:id/background">
        <shape>
            <solid android:color="#E2E8F0" />
        </shape>
    </item>
    <item android:id="@android:id/progress">
        <clip>
            <shape>
                <solid android:color="${themeColor}" />
            </shape>
        </clip>
    </item>
</layer-list>
`
  );

  zip.file(
    `${prefix}/app/src/main/res/xml/backup_rules.xml`,
    `<?xml version="1.0" encoding="utf-8"?>
<full-backup-content>
    <include domain="sharedpref" path="."/>
</full-backup-content>
`
  );

  zip.file(
    `${prefix}/app/src/main/res/xml/data_extraction_rules.xml`,
    `<?xml version="1.0" encoding="utf-8"?>
<data-extraction-rules>
    <cloud-backup>
        <include domain="sharedpref" path="."/>
    </cloud-backup>
    <device-transfer>
        <include domain="sharedpref" path="."/>
    </device-transfer>
</data-extraction-rules>
`
  );
}

function buildStandaloneWebEntries(prefix: string, config: AppConfig, platform: 'procore' | 'aps'): RepoTextEntry[] {
  const entries: RepoTextEntry[] = [];
  const embeddedFiles = generateRebuiltEmbeddedFiles({
    ...config,
    appArchitecture: 'rebuilt_standalone',
    platform,
  });

  for (const file of embeddedFiles) {
    entries.push({ path: `${prefix}/${file.path}`, content: file.content });
  }

  entries.push({
    path: `${prefix}/index.html`,
    content: `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
    <title>${config.appName} — ${platform === 'aps' ? 'Autodesk APS' : 'Procore'} Standalone</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
`,
  });

  entries.push({
    path: `${prefix}/src/index.css`,
    content: `@import "tailwindcss";
`,
  });

  entries.push({
    path: `${prefix}/src/vite-env.d.ts`,
    content: `/// <reference types="vite/client" />
`,
  });

  entries.push({
    path: `${prefix}/src/main.tsx`,
    content: `import React from 'react';
import ReactDOM from 'react-dom/client';
import { SiteFocusStandaloneShell } from './SiteFocusStandaloneShell';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <SiteFocusStandaloneShell />
  </React.StrictMode>
);
`,
  });

  entries.push({
    path: `${prefix}/vite.config.ts`,
    content: `import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
});
`,
  });

  entries.push({
    path: `${prefix}/tsconfig.json`,
    content: JSON.stringify(
      {
        compilerOptions: {
          target: 'ES2022',
          lib: ['ES2022', 'DOM', 'DOM.Iterable'],
          module: 'ESNext',
          moduleResolution: 'bundler',
          jsx: 'react-jsx',
          strict: true,
          noEmit: true,
        },
        include: ['src'],
      },
      null,
      2
    ),
  });

  return entries;
}

export const STANDALONE_REPO_NAME = 'Sitefocus Standalone Rebuilt';
export const STANDALONE_REPO_SLUG = 'sitefocus-standalone-rebuilt';

export interface RepoTextEntry {
  path: string;
  content: string;
}

/**
 * Generates all text files for the "Sitefocus Standalone Rebuilt" repository.
 */
export function buildStandaloneRepoTextEntries(config: AppConfig): RepoTextEntry[] {
  const safeAppName = config.appName.replace(/[^a-zA-Z0-9]/g, '') || 'SiteFocus';
  const entries: RepoTextEntry[] = [];

  entries.push({
    path: 'README.md',
    content: `# Sitefocus Standalone Rebuilt

This repository contains the **100% standalone native & React applications** for **${config.appName}**, connected directly to the live Xano backend (\`https://x750-avvm-nhku.n7c.xano.io\`). It is completely separated from the WebWrapper (WeWeb) repository.

## Repository Structure
- \`ios/\` — Native SwiftUI iOS & iPadOS app (XcodeGen \`project.yml\`, \`SiteFocusApiClient.swift\`)
- \`android/\` — Native Kotlin Jetpack Compose Android app (\`app/build.gradle.kts\`, \`SiteFocusScreens.kt\`)
- \`web-procore/\` — Standalone React + Vite embedded app for Procore Marketplace
- \`web-aps/\` — Standalone React + Vite embedded app for Autodesk Platform Services (APS / ACC)
- \`.github/workflows/\` — Automated CI builds for iOS, Android APK, and Standalone Web apps

## Upload & Sync to GitHub (\`Sitefocus-Standalone-Rebuilt\`)
1. Create a new empty repository on GitHub named **\`Sitefocus-Standalone-Rebuilt\`** (or \`sitefocus-standalone-rebuilt\`) with **no** README or \`.gitignore\` initialized.
2. Either drag-and-drop all extracted folders onto GitHub Web (**Add file -> Upload files**), or push and sync from Git:

\`\`\`bash
git init -b main
git add .
git commit -m "Initial commit: Sitefocus Standalone Rebuilt"
git remote add origin https://github.com/<your-username>/Sitefocus-Standalone-Rebuilt.git
git push -u origin main
\`\`\`

Once pushed, GitHub Actions (\`.github/workflows/android-build.yml\` & \`ios-build.yml\`) will automatically build the installable Standalone Android debug APK and Apple iOS Simulator / TestFlight / App Store Connect builds.

## Apple TestFlight & Official App Store Publishing (Same Secrets as WebWrapper)
Add the exact same GitHub Repository Secrets used in your WebWrapper repo under **Settings → Secrets and variables → Actions**:
- \`APP_STORE_CONNECT_KEY_ID\` (required)
- \`APP_STORE_CONNECT_ISSUER_ID\` (required)
- \`APP_STORE_CONNECT_PRIVATE_KEY\` (required — full contents of \`AuthKey_XXXXXX.p8\`)
- \`IOS_DIST_SIGNING_KEY_P12_BASE64\` (optional — reuses your existing Distribution \`.p12\` certificate)
- \`IOS_DIST_SIGNING_KEY_PASSWORD\` (optional — passphrase for the \`.p12\` certificate)

When those secrets are present, pushing changes to \`ios/**\` (or triggering **Build Standalone iOS App** manually in GitHub Actions) signs the IPA, uploads it to **TestFlight**, and submits the processed build to **App Store Connect** for official Apple App Store review. You can override the target marketing version (default \`1.0\`) or pick \`testflight_only\` / \`testflight_and_appstore\` via **Actions → Build Standalone iOS App → Run workflow**.
`,
  });

  entries.push({
    path: '.gitignore',
    content: `# Node / Web
node_modules/
dist/
.env
*.local

# Xcode / iOS
ios/build/
ios/*.xcodeproj/
ios/dist/
*.xcuserdata
DerivedData/
.DS_Store

# Android / Gradle
android/.gradle/
android/build/
android/app/build/
android/local.properties
*.iml
`,
  });

  entries.push({
    path: '.github/workflows/ios-build.yml',
    content: `name: Build Standalone iOS App

on:
  push:
    paths:
      - 'ios/**'
      - '.github/workflows/ios-build.yml'
  workflow_dispatch:
    inputs:
      publish_target:
        description: 'Apple Distribution Target'
        required: true
        default: 'testflight_and_appstore'
        type: choice
        options:
          - testflight_and_appstore
          - testflight_only
      app_version:
        description: 'App Store Marketing Version (e.g. 1.0 or 1.1)'
        required: false
        default: '1.0'
        type: string
      automatic_release:
        description: 'Automatically release App Store version immediately after Apple approval'
        required: false
        default: false
        type: boolean
      runner_label:
        description: 'macOS / Xcode Runner Pool (default macos-26-intel bypasses arm64 queue)'
        required: false
        default: 'macos-26-intel'
        type: choice
        options:
          - macos-26-intel
          - macos-15-intel
          - macos-26
          - xcode-27
          - macos-latest

concurrency:
  group: standalone-ios-\${{ github.ref }}
  cancel-in-progress: false

jobs:
  build:
    name: Build & Publish Standalone iOS (TestFlight + App Store)
    runs-on: \${{ inputs.runner_label || 'macos-26-intel' }}
    timeout-minutes: 45
    steps:
      - name: Checkout Repository
        uses: actions/checkout@v5

      - name: Setup & Inspect Xcode
        run: |
          echo "Available Xcode installations:"
          ls -d /Applications/Xcode*.app 2>/dev/null || true

          # Always prefer the newest stable Xcode (27+ -> 26+), never downgrade to Xcode 16
          BEST_XCODE=$(python3 -c '
          import glob, re
          apps = [p for p in glob.glob("/Applications/Xcode_2*.app") if not re.search(r"beta|rc", p, re.I)]
          def ver(p):
              m = re.search(r"Xcode_([0-9]+(?:\\.[0-9]+)*)", p)
              return tuple(int(x) for x in m.group(1).split(".")) if m else (0,)
          apps.sort(key=ver)
          print(apps[-1] if apps else "")
          ')
          if [ -n "$BEST_XCODE" ]; then
            echo "Selecting newest stable Xcode: $BEST_XCODE"
            sudo xcode-select -s "$BEST_XCODE"
          fi

          xcode-select -p
          xcodebuild -version

      - name: Install XcodeGen
        run: |
          if ! command -v xcodegen &> /dev/null; then
            brew install xcodegen
          fi
          xcodegen --version

      - name: Generate Xcode Project & Fix ObjectVersion Compatibility
        working-directory: ios
        run: |
          xcodegen generate
          sed -i '' 's/objectVersion = 77;/objectVersion = 56;/g' ${safeAppName}.xcodeproj/project.pbxproj 2>/dev/null || sed -i 's/objectVersion = 77;/objectVersion = 56;/g' ${safeAppName}.xcodeproj/project.pbxproj
          plutil -p Info.plist | grep -E "UILaunchStoryboardName|UISupportedInterfaceOrientations|UIRequiresFullScreen|CFBundleIconName"

      - name: Build Simulator Target
        working-directory: ios
        run: |
          xcodebuild clean build \\
            -project ${safeAppName}.xcodeproj \\
            -scheme ${safeAppName} \\
            -sdk iphonesimulator \\
            -destination "generic/platform=iOS Simulator" \\
            -derivedDataPath build \\
            CODE_SIGN_IDENTITY="" \\
            CODE_SIGNING_REQUIRED=NO \\
            CODE_SIGNING_ALLOWED=NO

      - name: Prepare Simulator App Bundle for Testing
        id: sim_bundle
        working-directory: ios
        run: |
          mkdir -p dist
          APP_PATH=$(find build -name "${safeAppName}.app" -type d | head -n 1)
          if [ -n "$APP_PATH" ]; then
            echo "Found compiled app at: $APP_PATH"
            cp -R "$APP_PATH" dist/
            cd dist && zip -r ${safeAppName}-Simulator.zip ${safeAppName}.app
            echo "sim_status=built" >> "\$GITHUB_OUTPUT"
          else
            echo "sim_status=missing" >> "\$GITHUB_OUTPUT"
          fi

      - name: Build & Publish to TestFlight & Apple App Store
        id: publish
        env:
          APP_STORE_CONNECT_KEY_ID: \${{ secrets.APP_STORE_CONNECT_KEY_ID }}
          APP_STORE_CONNECT_ISSUER_ID: \${{ secrets.APP_STORE_CONNECT_ISSUER_ID }}
          APP_STORE_CONNECT_PRIVATE_KEY: \${{ secrets.APP_STORE_CONNECT_PRIVATE_KEY }}
          IOS_DIST_SIGNING_KEY_P12_BASE64: \${{ secrets.IOS_DIST_SIGNING_KEY_P12_BASE64 }}
          IOS_DIST_SIGNING_KEY_PASSWORD: \${{ secrets.IOS_DIST_SIGNING_KEY_PASSWORD }}
          CERT_P12_BASE64: \${{ secrets.CERT_P12_BASE64 }}
          CERT_P12_PASSWORD: \${{ secrets.CERT_P12_PASSWORD }}
          APPLE_TEAM_ID: "2W8PDVJT69"
          APP_VERSION: \${{ inputs.app_version || '1.0' }}
          PUBLISH_TARGET: \${{ inputs.publish_target || 'testflight_and_appstore' }}
          AUTOMATIC_RELEASE: \${{ inputs.automatic_release || false }}
        working-directory: ios
        run: |
          if [ -z "$APP_STORE_CONNECT_KEY_ID" ] || [ -z "$APP_STORE_CONNECT_ISSUER_ID" ] || [ -z "$APP_STORE_CONNECT_PRIVATE_KEY" ]; then
            echo "App Store Connect secrets not configured; skipping TestFlight / App Store upload."
            echo "publish_status=skipped_missing_secrets" >> "\$GITHUB_OUTPUT"
            exit 0
          fi

          if ! command -v fastlane &> /dev/null; then
            brew install fastlane || gem install fastlane --no-document
          fi

          if [ "$PUBLISH_TARGET" = "testflight_only" ]; then
            echo "Running Fastlane TestFlight deployment (lane :beta)..."
            fastlane beta
            echo "publish_status=uploaded_testflight_only" >> "\$GITHUB_OUTPUT"
          else
            echo "Running Fastlane TestFlight + Official App Store deployment (lane :release)..."
            fastlane release
            echo "publish_status=uploaded_testflight_and_appstore" >> "\$GITHUB_OUTPUT"
          fi

      - name: Upload Build Artifacts & Distribution Keys
        if: always()
        uses: actions/upload-artifact@v4
        with:
          name: sitefocus-standalone-ios-build
          path: |
            ios/dist/
            ios/fastlane/dist/
            ios/build/
            ios/*.p12
            ios/fastlane/*.p12
          if-no-files-found: ignore

      - name: Write Build Summary
        if: always()
        run: |
          {
            echo '### Standalone iOS Build Summary'
            echo '| Check | Status |'
            echo '| --- | --- |'
            echo '| Simulator Bundle (\`${safeAppName}-Simulator.zip\`) | \${{ steps.sim_bundle.outputs.sim_status || steps.sim_bundle.outcome }} |'
            echo '| TestFlight / App Store Step | \${{ steps.publish.outputs.publish_status || steps.publish.outcome }} |'
            echo '| Artifact Name | \`sitefocus-standalone-ios-build\` |'
          } >> "\$GITHUB_STEP_SUMMARY"
`,
  });

  entries.push({
    path: '.github/workflows/android-build.yml',
    content: `name: Build Standalone Android APK

on:
  push:
    paths:
      - 'android/**'
      - '.github/workflows/android-build.yml'
  workflow_dispatch:

jobs:
  build:
    name: Build Standalone Android APK
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v5
      - uses: actions/setup-java@v5
        with:
          distribution: 'temurin'
          java-version: '17'
      - name: Setup Android SDK
        run: |
          SDK_ROOT="\${ANDROID_SDK_ROOT:-\${ANDROID_HOME:-/usr/local/lib/android/sdk}}"
          SDKMANAGER="\$SDK_ROOT/cmdline-tools/latest/bin/sdkmanager"
          yes | "\$SDKMANAGER" --licenses > /dev/null || true
          "\$SDKMANAGER" "platform-tools" "platforms;android-35" "build-tools;35.0.0"
          echo "ANDROID_HOME=\$SDK_ROOT" >> "\$GITHUB_ENV"
          echo "ANDROID_SDK_ROOT=\$SDK_ROOT" >> "\$GITHUB_ENV"
      - uses: gradle/actions/setup-gradle@v4
        with:
          gradle-version: '8.9'
      - name: Build Debug APK
        id: apk_build
        working-directory: android
        run: gradle assembleDebug --stacktrace
      - uses: actions/upload-artifact@v4
        with:
          name: sitefocus-standalone-android-apk
          path: android/app/build/outputs/apk/debug/*.apk
      - name: Write Build Summary
        if: always()
        run: |
          APK_COUNT=$(find android/app/build/outputs/apk/debug -name "*.apk" 2>/dev/null | wc -l | tr -d ' ')
          {
            echo '### Standalone Android APK Build Summary'
            echo '| Check | Status |'
            echo '| --- | --- |'
            echo '| Gradle Debug Build | \${{ steps.apk_build.outcome }} |'
            echo "| APK Files Produced | \$APK_COUNT |"
            echo '| Artifact Name | \`sitefocus-standalone-android-apk\` |'
          } >> "\$GITHUB_STEP_SUMMARY"
`,
  });

  entries.push({
    path: '.github/workflows/web-build.yml',
    content: `name: Build Standalone Web Apps (Procore & APS)

on:
  push:
    paths:
      - 'web-procore/**'
      - 'web-aps/**'
      - '.github/workflows/web-build.yml'
  workflow_dispatch:

jobs:
  build:
    name: Build Standalone Web (\${{ matrix.app }})
    runs-on: ubuntu-latest
    strategy:
      matrix:
        app: [web-procore, web-aps]
    steps:
      - uses: actions/checkout@v5
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
      - name: Install, Type-Check & Build
        id: web_build
        working-directory: \${{ matrix.app }}
        run: |
          npm install
          npx tsc --noEmit
          npm run build
      - name: Upload Built Web Bundle
        uses: actions/upload-artifact@v4
        with:
          name: sitefocus-standalone-\${{ matrix.app }}
          path: \${{ matrix.app }}/dist/
      - name: Write Build Summary
        if: always()
        run: |
          {
            echo '### Standalone Web Build Summary (\${{ matrix.app }})'
            echo '| Check | Status |'
            echo '| --- | --- |'
            echo '| Type-Check & Vite Build | \${{ steps.web_build.outcome }} |'
            echo '| Artifact Name | \`sitefocus-standalone-\${{ matrix.app }}\` |'
          } >> "\$GITHUB_STEP_SUMMARY"
`,
  });

  for (const file of generateRebuiltIosFiles({ ...config, appArchitecture: 'rebuilt_standalone', platform: 'ios' })) {
    entries.push({ path: `ios/${file.path}`, content: file.content });
  }

  for (const file of generateRebuiltAndroidFiles({ ...config, appArchitecture: 'rebuilt_standalone', platform: 'android' })) {
    entries.push({ path: `android/${file.path}`, content: file.content });
  }

  entries.push(...buildStandaloneWebEntries('web-procore', config, 'procore'));
  entries.push(...buildStandaloneWebEntries('web-aps', config, 'aps'));

  return entries;
}

/**
 * Exports GitHub Repository #1: Sitefocus Standalone Rebuilt (Zero WeWeb / Zero WebWrapper)
 */
export async function generateStandaloneGitHubRepoZip(config: AppConfig): Promise<Blob> {
  const zip = new JSZip();
  const logoBg = config.logoBgColor || '#FFFFFF';

  for (const entry of buildStandaloneRepoTextEntries(config)) {
    zip.file(entry.path, entry.content);
  }

  if (config.logoDataUrl) {
    const iosIcons = await generatePlatformIcons('ios', config.logoDataUrl, logoBg);
    for (const icon of iosIcons) {
      zip.file(`ios/${icon.path}`, icon.bytes);
    }
  }

  addGradleWrapperFiles(zip, 'android', config.themeColor, config.logoDataUrl ? logoBg : '#0B1218');
  if (config.logoDataUrl) {
    const androidIcons = await generatePlatformIcons('android', config.logoDataUrl, logoBg);
    for (const icon of androidIcons) {
      zip.file(`android/${icon.path}`, icon.bytes);
    }
    zip.file(
      'android/app/src/main/res/mipmap-anydpi-v26/ic_launcher.xml',
      `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@drawable/ic_launcher_background"/>
    <foreground android:drawable="@drawable/ic_launcher_foreground_img"/>
</adaptive-icon>
`
    );
    zip.file(
      'android/app/src/main/res/mipmap-anydpi-v26/ic_launcher_round.xml',
      `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@drawable/ic_launcher_background"/>
    <foreground android:drawable="@drawable/ic_launcher_foreground_img"/>
</adaptive-icon>
`
    );
    for (const icon of await generatePlatformIcons('procore', config.logoDataUrl, logoBg)) {
      zip.file(`web-procore/${icon.path}`, icon.bytes);
    }
    for (const icon of await generatePlatformIcons('aps', config.logoDataUrl, logoBg)) {
      zip.file(`web-aps/${icon.path}`, icon.bytes);
    }
  }

  return await zip.generateAsync({ type: 'blob' });
}

/**
 * Exports GitHub Repository #2: Pure WebWrapper Apps (WeWeb Containers Only)
 * Structure:
 *  - ios/ (SwiftUI + WKWebView pointing to config.webUrl)
 *  - android/ (Kotlin + WebView pointing to config.webUrl)
 *  - procore/ (Procore Embedded WeWeb package)
 *  - aps/ (Autodesk APS Embedded WeWeb package)
 *  - .github/workflows/
 */
export async function generateWebWrapperGitHubRepoZip(config: AppConfig): Promise<Blob> {
  const zip = new JSZip();
  const logoBg = config.logoBgColor || '#FFFFFF';
  const wrapperConfig: AppConfig = { ...config, appArchitecture: 'webwrapper' };

  zip.file(
    'README.md',
    `# ${config.appName} — WebWrapper Apps (WeWeb Container Edition)

This repository contains the **WebWrapper** apps wrapping \`${config.webUrl}\` across Apple iOS, Android, Procore Marketplace, and Autodesk Platform Services (APS). It is completely separated from the Standalone Native apps repository.

## Repository Structure
- \`ios/\` — SwiftUI + \`WKWebView\` iOS & iPadOS wrapper
- \`android/\` — Kotlin + Android \`WebView\` Android Studio project
- \`procore/\` — Procore App Marketplace WeWeb iframe integration package
- \`aps/\` — Autodesk Platform Services (APS / ACC) WeWeb integration package
- \`.github/workflows/\` — Automated CI builds for iOS & Android WebWrapper apps

## Quick Push to GitHub
\`\`\`bash
git init
git add .
git commit -m "Initial commit: SiteFocus WebWrapper"
git branch -M main
git remote add origin https://github.com/<your-org>/sitefocus-webwrapper.git
git push -u origin main
\`\`\`
`
  );

  zip.file(
    '.gitignore',
    `node_modules/
dist/
ios/build/
ios/*.xcodeproj/
ios/dist/
*.xcuserdata
DerivedData/
.DS_Store
android/.gradle/
android/build/
android/app/build/
android/local.properties
*.iml
`
  );

  zip.file(
    '.github/workflows/ios-build.yml',
    `name: Build WebWrapper iOS App

on:
  push:
    paths:
      - 'ios/**'
      - '.github/workflows/ios-build.yml'
  workflow_dispatch:

jobs:
  build:
    runs-on: macos-latest
    steps:
      - uses: actions/checkout@v5
      - name: Install XcodeGen
        run: brew install xcodegen || true
      - name: Generate & Build iOS
        working-directory: ios
        run: |
          xcodegen generate
          xcodebuild clean build -scheme SiteFocus -sdk iphonesimulator -destination "generic/platform=iOS Simulator" CODE_SIGN_IDENTITY="" CODE_SIGNING_REQUIRED=NO CODE_SIGNING_ALLOWED=NO
`
  );

  zip.file(
    '.github/workflows/android-build.yml',
    `name: Build WebWrapper Android APK

on:
  push:
    paths:
      - 'android/**'
      - '.github/workflows/android-build.yml'
  workflow_dispatch:

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v5
      - uses: actions/setup-java@v5
        with:
          distribution: 'temurin'
          java-version: '17'
      - name: Setup Android SDK
        run: |
          SDK_ROOT="\${ANDROID_SDK_ROOT:-\${ANDROID_HOME:-/usr/local/lib/android/sdk}}"
          SDKMANAGER="\$SDK_ROOT/cmdline-tools/latest/bin/sdkmanager"
          yes | "\$SDKMANAGER" --licenses > /dev/null || true
          "\$SDKMANAGER" "platform-tools" "platforms;android-35" "build-tools;35.0.0"
          echo "ANDROID_HOME=\$SDK_ROOT" >> "\$GITHUB_ENV"
          echo "ANDROID_SDK_ROOT=\$SDK_ROOT" >> "\$GITHUB_ENV"
      - uses: gradle/actions/setup-gradle@v4
        with:
          gradle-version: '8.9'
      - name: Build Debug APK
        working-directory: android
        run: gradle assembleDebug --stacktrace
      - uses: actions/upload-artifact@v4
        with:
          name: sitefocus-android-debug-apk
          path: android/app/build/outputs/apk/debug/*.apk
`
  );

  // 1. iOS WebWrapper
  for (const file of generateAllIosFiles(wrapperConfig)) {
    zip.file(`ios/${file.path}`, file.content);
  }
  if (config.logoDataUrl) {
    for (const icon of await generatePlatformIcons('ios', config.logoDataUrl, logoBg)) {
      zip.file(`ios/${icon.path}`, icon.bytes);
    }
  }

  // 2. Android WebWrapper
  for (const file of generateAllFiles(wrapperConfig)) {
    zip.file(`android/${file.path}`, file.content);
  }
  addGradleWrapperFiles(zip, 'android', config.themeColor, config.logoDataUrl ? logoBg : undefined);
  if (config.logoDataUrl) {
    for (const icon of await generatePlatformIcons('android', config.logoDataUrl, logoBg)) {
      zip.file(`android/${icon.path}`, icon.bytes);
    }
  }

  // 3. Procore WebWrapper
  for (const file of generateAllProcoreFiles(wrapperConfig)) {
    zip.file(`procore/${file.path}`, file.content);
  }
  if (config.logoDataUrl) {
    for (const icon of await generatePlatformIcons('procore', config.logoDataUrl, logoBg)) {
      zip.file(`procore/${icon.path}`, icon.bytes);
    }
  }

  // 4. APS WebWrapper
  for (const file of generateAllApsFiles(wrapperConfig)) {
    zip.file(`aps/${file.path}`, file.content);
  }
  if (config.logoDataUrl) {
    for (const icon of await generatePlatformIcons('aps', config.logoDataUrl, logoBg)) {
      zip.file(`aps/${icon.path}`, icon.bytes);
    }
  }

  const bannerBytes = await fetchPublicBannerBytes();
  if (bannerBytes) {
    zip.file('procore/assets/sitefocus-banner.png', bannerBytes);
    zip.file('aps/assets/sitefocus-banner.png', bannerBytes);
  }

  return await zip.generateAsync({ type: 'blob' });
}
