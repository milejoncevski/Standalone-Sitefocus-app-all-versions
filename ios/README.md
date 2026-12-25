# SiteFocus - Apple iOS Native App (SwiftUI & WKWebView)

Native iOS wrapper for **SiteFocus** (WeWeb frontend + Xano backend).

---

## 📁 Included Files

- **`SiteFocusApp.swift`**: `@main` SwiftUI application entry point.
- **`ContentView.swift`**: Main view coordinating the native progress bar, offline screen, and web container.
- **`WebViewWrapper.swift`**: Native `WKWebView` wrapper supporting persistent cookies (`WKWebsiteDataStore.default()`), Xano JWT authentication in `localStorage`, native pull-to-refresh, Dynamic Island / safe-area insets, and JavaScript bridge.
- **`OfflineView.swift`**: Beautiful native offline fallback view with animated retry logic.
- **`NetworkMonitor.swift`**: Real-time network reachability monitor using Apple's `Network.framework` (`NWPathMonitor`).
- **`Info.plist`**: iOS permission strings, transport security (ATS) configuration, and orientation settings.
- **`project.yml`**: XcodeGen project spec for instant `.xcodeproj` generation.
- **`APP_STORE_SUBMISSION_GUIDE.md`**: Guide to Apple App Store Guideline 4.2 compliance and TestFlight distribution.

---

## 🚀 How to Run in Xcode

### Option A: Open with XcodeGen (Recommended)
1. Install XcodeGen if you haven't:
   ```bash
   brew install xcodegen
   ```
2. Generate the Xcode project:
   ```bash
   cd ios
   xcodegen generate
   ```
3. Open `SiteFocus.xcodeproj` in Xcode and press **⌘ + R** to run on Simulator or iPhone!

### Option B: Drag and Drop into Existing Project
1. In Xcode, select **File ➔ New ➔ Project ➔ iOS App** (Interface: SwiftUI, Language: Swift).
2. Name the project `SiteFocus` with Bundle ID `app.sitefocus`.
3. Drag all `.swift` files and `Info.plist` into your Xcode navigator.
4. Press **⌘ + R** to run!

---

## ☁️ Automated Cloud Builds with GitHub Actions

A pre-configured GitHub Actions workflow is located at `.github/workflows/ios-build.yml`. Every time you push to GitHub, a hosted macOS runner with Xcode can automatically build and verify your project.
