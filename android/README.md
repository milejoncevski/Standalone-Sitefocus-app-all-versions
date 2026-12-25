# SiteFocus - Android Studio WebView Wrapper

Production-ready native Android wrapper for **[https://sitefocus.app](https://sitefocus.app)** built for Android Studio (Giraffe, Hedgehog, Iguana, Jellyfish, Koala, Ladybug+).

## 🚀 Quick Start (Opening in Android Studio)

1. **Extract ZIP**: Extract this project folder to your local drive (e.g., `~/AndroidStudioProjects/SiteFocus`).
2. **Open in Android Studio**:
   - Launch Android Studio.
   - Click **File** -> **Open...**
   - Select this project's root folder (containing `settings.gradle.kts`).
3. **Gradle Sync**:
   - Wait for Android Studio to index and download Gradle dependencies automatically.
   - If prompted to upgrade AGP or Gradle wrapper, accept or stay on the recommended version.
4. **Run on Device or Emulator**:
   - Connect an Android device (with **USB Debugging** enabled in Developer Options) or start an Android Emulator (API 30+ recommended).
   - Click the green **Run (▶)** button in the top toolbar.

---

## ⚙️ Configured Features

- **Target URL**: `https://sitefocus.app`
- **Application ID / Package**: `app.sitefocus`
- **Minimum SDK**: Android 7.0 (API 24)
- **Target SDK**: Android 15 (API 35)
- **HTML5 Storage**: `domStorageEnabled = true` (enables WeWeb localStorage/sessionStorage)
- **Third-Party Cookies**: `CookieManager.setAcceptThirdPartyCookies(true)` (vital for auth tokens & APIs)
- **Pull-To-Refresh**: Enabled via `SwipeRefreshLayout`
- **Native File Chooser**: Enabled (`<input type="file">` opens camera & file picker)
- **Offline Fallback Screen**: Enabled with retry button
- **External URL Handling**: External links open in system browser / Custom Tabs
- **JavaScript Bridge**: Available as `window.AndroidBridge`

---

## 📱 JavaScript Bridge Usage (Inside WeWeb)

You can invoke native Android behaviors directly from your WeWeb workflow scripts:

```javascript
// Check if running inside the native Android app
if (window.AndroidBridge) {
  // Show a native Android Toast popup
  window.AndroidBridge.showToast("Item saved to collection!");

  // Trigger the native Android Share sheet
  window.AndroidBridge.share("SiteFocus", "https://sitefocus.app");
}
```

---

## 📦 Generating a Release APK or AAB for Google Play

1. In Android Studio, go to:
   `Build` -> `Generate Signed Bundle / APK...`
2. Select **Android App Bundle (.aab)** for Google Play Store, or **APK** for direct testing.
3. Choose or create a new Keystore (`.jks` file).
4. Choose **release** build variant.
5. Click **Finish**. Your signed bundle will be generated in `app/release/`.
