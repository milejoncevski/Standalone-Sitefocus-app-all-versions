# Apple App Store & TestFlight Deployment Guide for Windows Users
# (Publishing SiteFocus without a Mac or physical iOS Device)

---

## 1. Important: Your "Apple Developer" Account IS Your "App Store" Account

If you have an **Apple Developer Account** ($99/year enrollment at [developer.apple.com](https://developer.apple.com)):
- **You do NOT need a separate "App Store" account.**
- You automatically have full access to **App Store Connect** at [appstoreconnect.apple.com](https://appstoreconnect.apple.com).
- Simply log in with your **exact same Apple ID and password**.
- **App Store Connect** is the official web portal where you create your app listing, manage TestFlight beta testing, and submit your app for review.

---

## 2. The 3 Challenges on Windows & How Cloud Services Solve Them

| Challenge on Windows | The Cloud Solution (Zero Hardware Purchase) |
| :--- | :--- |
| **No Mac / No Xcode** | **GitHub Actions Cloud macOS Runners**: GitHub provides cloud virtual machines (`macos-latest`) with Xcode and macOS pre-installed. You trigger builds with a click or `git push`. |
| **No iPhone / iPad to Test** | **Appetize.io (Web Simulator)**: Drag-and-drop the generated `.app` simulator build into your Windows browser (Chrome/Edge) to stream an interactive iPhone. Alternatively, generate a **TestFlight Public Link** for clients/colleagues. |
| **No Mac Keychain for Code Signing** | **App Store Connect API Keys (`.p8`)**: Apple allows modern automated CI/CD services to authenticate and sign builds in the cloud using an API key generated in your browser. |

---

## 3. Step-by-Step Setup from Your Windows Device

### Step 3.1: Log in to App Store Connect & Register Your Bundle ID
1. On your Windows PC, open Chrome/Edge and go to [developer.apple.com/account](https://developer.apple.com/account).
2. Click **Certificates, Identifiers & Profiles** ➔ **Identifiers** ➔ Click the **+** button.
3. Select **App IDs** ➔ Click **Continue** ➔ Select **App** ➔ Click **Continue**.
4. Set:
   - **Description**: `SiteFocus`
   - **Bundle ID**: Select **Explicit** and enter `app.sitefocus` (e.g. `app.sitefocus`).
5. Click **Register**.

### Step 3.2: Create the App in App Store Connect
1. Go to [appstoreconnect.apple.com](https://appstoreconnect.apple.com) and log in with your Apple ID.
2. Click **My Apps** ➔ Click the **+** button ➔ **New App**.
3. Fill in the modal:
   - **Platforms**: Check **iOS**.
   - **Name**: `SiteFocus`.
   - **Primary Language**: English (US).
   - **Bundle ID**: Select the identifier created in Step 3.1 (`app.sitefocus`).
   - **SKU**: `sitefocus_ios_01` (internal reference code).
   - **User Access**: Full Access.
4. Click **Create**.

### Step 3.3: Generate an App Store Connect API Key (for Cloud Builds)
This key allows GitHub Actions to compile and upload builds on your behalf:
1. In App Store Connect, click **Users and Access** in the top navigation.
2. Click the **Integrations** tab (or **Keys** ➔ **App Store Connect API**).
3. Click the **+** button to generate a new key:
   - **Name**: `GitHub Actions CI`
   - **Access**: Select **App Manager** or **Admin**.
4. Click **Generate**.
5. Note your **Issuer ID** (displayed at the top of the page).
6. Note the **Key ID** (e.g. `D3AB456789`).
7. Click **Download API Key** to download the `AuthKey_XXXXXXXXXX.p8` file. *(Keep this safe; Apple allows downloading it only once!)*.

### Step 3.4: Configure Secrets in Your GitHub Repository
1. On GitHub, open your `sitefocus-ios` repository.
2. Go to **Settings** ➔ **Secrets and variables** ➔ **Actions**.
3. Click **New repository secret** and add:
   - `APP_STORE_CONNECT_KEY_ID`: Your Key ID from Step 3.3.
   - `APP_STORE_CONNECT_ISSUER_ID`: Your Issuer ID from Step 3.3.
   - `APP_STORE_CONNECT_PRIVATE_KEY`: Open the downloaded `.p8` file in Notepad and paste the entire text (including `-----BEGIN PRIVATE KEY-----`).

---

## 4. How to Test the App Without Owning an iPhone

### Method A: Appetize.io (Instant Web-Based iPhone Simulator)
1. In GitHub Actions, download the built `sitefocus-ios-build` zip artifact created by `.github/workflows/ios-build.yml`.
2. Go to [appetize.io](https://appetize.io) (free tier allows unlimited testing sessions).
3. Upload the `SiteFocus.app` folder / zip.
4. An interactive iPhone will load directly inside your Windows browser window! You can tap buttons, test form inputs, and verify WeWeb rendering.

### Method B: TestFlight Public Link (For Colleagues / Clients)
1. Once GitHub Actions uploads your build to App Store Connect, go to **App Store Connect ➔ My Apps ➔ SiteFocus ➔ TestFlight**.
2. Click **External Groups** ➔ **Create Group** (e.g. "Beta Testers").
3. Click **Enable Public Link**.
4. Copy the public link (e.g. `https://testflight.apple.com/join/...`) and send it to any client or colleague with an iPhone. When they tap it, the app installs via Apple's official TestFlight app!

---

## 5. Passing Apple App Store Review (Guideline 4.2)
Apple strictly evaluates WebView apps under Guideline 4.2 ("Minimum Functionality"). This generated code is designed specifically to pass:
1. **Native Offline Screen**: Displays a native SwiftUI recovery screen with network monitoring if offline.
2. **Persistent Xano Auth**: `WKWebsiteDataStore.default()` ensures credentials persist across app restarts.
3. **Native iOS UI Elements**: Includes native pull-to-refresh (`UIRefreshControl`), animated progress bar, and haptics.
4. **App Privacy Usage**: `Info.plist` includes camera and photo library descriptions required by Apple.

When ready to submit for public release:
1. In App Store Connect, fill in:
   - App description & keywords.
   - Support URL: `https://sitefocus.app`.
   - Privacy Policy URL: `https://sitefocus.app/privacy`.
   - Screenshots: Capture 1290 x 2796px screenshots from Appetize.io or using responsive browser dev tools.
2. Select your processed build under **Build**.
3. Click **Submit for Review**. Apple's review team will test and approve the app within 24 to 48 hours!
