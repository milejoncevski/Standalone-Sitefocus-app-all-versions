import { AppConfig, GeneratedFile } from '../types';

export function generateAllIosFiles(config: AppConfig): GeneratedFile[] {
  const files: GeneratedFile[] = [];

  // 1. App entry point
  files.push({
    path: `${config.appName}App.swift`,
    name: `${config.appName}App.swift`,
    language: 'swift',
    category: 'swift',
    description: 'SwiftUI @main App entry point with safe-area styling and status bar configuration',
    content: `//
//  ${config.appName}App.swift
//  ${config.appName}
//
//  Created for SiteFocus (WeWeb + Xano) on iOS
//  Compatible with iOS 16.0+, iOS 17, and iOS 18+
//

import SwiftUI

@main
struct ${config.appName.replace(/[^a-zA-Z0-9]/g, '')}App: App {
    var body: some Scene {
        WindowGroup {
            ContentView()
                .preferredColorScheme(nil) // Respect system light/dark mode
        }
    }
}
`,
  });

  // 2. ContentView.swift
  files.push({
    path: 'ContentView.swift',
    name: 'ContentView.swift',
    language: 'swift',
    category: 'swift',
    description: 'Main SwiftUI view coordinating the WKWebView, offline handling, and native progress bar',
    content: `//
//  ContentView.swift
//  ${config.appName}
//

import SwiftUI
import WebKit

struct ContentView: View {
    @StateObject private var networkMonitor = NetworkMonitor()
    @State private var webView = WKWebView()
    @State private var isLoading = true
    @State private var progress: Double = 0.0
    @State private var canGoBack = false
    @State private var canGoForward = false

    private let targetURL = URL(string: "${config.webUrl}")!

    var body: some View {
        ZStack(alignment: .top) {
            Color(hex: "${config.statusBarColor}")
                .ignoresSafeArea()

            VStack(spacing: 0) {
                // Native Top Loading Progress Bar
                if isLoading {
                    ProgressView(value: progress, total: 1.0)
                        .progressViewStyle(LinearProgressViewStyle(tint: Color(hex: "${config.themeColor}")))
                        .frame(height: 2.5)
                }

                if networkMonitor.isConnected {
                    WebViewWrapper(
                        url: targetURL,
                        webView: $webView,
                        isLoading: $isLoading,
                        progress: $progress,
                        canGoBack: $canGoBack,
                        canGoForward: $canGoForward
                    )
                    .ignoresSafeArea(.container, edges: .bottom)
                    .ignoresSafeArea(.keyboard, edges: .bottom)
                } else {
                    OfflineView(onRetry: {
                        if networkMonitor.isConnected {
                            webView.reload()
                        }
                    })
                }
            }
        }
        .onAppear {
            // Setup back navigation gestures if enabled
        }
    }
}
`,
  });

  // 3. WebViewWrapper.swift (The core engine for WeWeb & Xano)
  files.push({
    path: 'WebViewWrapper.swift',
    name: 'WebViewWrapper.swift',
    language: 'swift',
    category: 'swift',
    description: 'UIViewRepresentable wrapping WKWebView with persistent cookies, Xano auth storage, and JS bridge',
    content: `//
//  WebViewWrapper.swift
//  ${config.appName}
//
//  Handles WKWebView configuration for WeWeb SPAs and Xano JWT session persistence
//

import SwiftUI
import WebKit
import SafariServices

struct WebViewWrapper: UIViewRepresentable {
    let url: URL
    @Binding var webView: WKWebView
    @Binding var isLoading: Bool
    @Binding var progress: Double
    @Binding var canGoBack: Bool
    @Binding var canGoForward: Bool

    func makeCoordinator() -> Coordinator {
        Coordinator(self)
    }

    func makeUIView(context: Context) -> WKWebView {
        // 1. Configure Persistent Web Data Store (Crucial for Xano auth token in localStorage)
        let config = WKWebViewConfiguration()
        config.websiteDataStore = WKWebsiteDataStore.default() // Persistent across app launches
        config.allowsInlineMediaPlayback = true
        config.mediaTypesRequiringUserActionForPlayback = []

        // 2. User Content Controller with Screen Optimization & JS Bridge
        let contentController = WKUserContentController()

        ${
          config.enableAutoScreenOptimization !== false
            ? `// Universal screen optimization: auto-scales layout to fit every iPhone, iPad, and Dynamic Island
        let screenOptScript = """
        (function() {
            try {
                var vp = document.querySelector('meta[name=viewport]');
                if (!vp) {
                    vp = document.createElement('meta');
                    vp.name = 'viewport';
                    document.head.appendChild(vp);
                }
                vp.content = 'width=device-width, initial-scale=1.0, minimum-scale=1.0, maximum-scale=5.0, user-scalable=yes, viewport-fit=cover';

                var sid = 'sitefocus-ios-screen-opt';
                if (!document.getElementById(sid)) {
                    var st = document.createElement('style');
                    st.id = sid;
                    st.textContent = ':root{--safe-area-top:env(safe-area-inset-top,0px);--safe-area-bottom:env(safe-area-inset-bottom,0px);--safe-area-left:env(safe-area-inset-left,0px);--safe-area-right:env(safe-area-inset-right,0px)}html,body{max-width:100%;overflow-x:hidden;-webkit-text-size-adjust:100%;text-size-adjust:100%;margin:0;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px);padding-left:env(safe-area-inset-left,0px);padding-right:env(safe-area-inset-right,0px);-webkit-overflow-scrolling:touch;overflow-wrap:anywhere;word-wrap:break-word}*,*::before,*::after{box-sizing:border-box}img,video,canvas,svg{max-width:100%;height:auto}table,pre{max-width:100%;overflow-x:auto;display:block}';
                    (document.head || document.documentElement).appendChild(st);
                }
            } catch(e) {}
        })();
        """
        let userScript = WKUserScript(source: screenOptScript, injectionTime: .atDocumentEnd, forMainFrameOnly: true)
        contentController.addUserScript(userScript)`
            : ''
        }

        ${config.enableJsBridge ? `contentController.add(context.coordinator, name: "iOSBridge")` : ''}
        config.userContentController = contentController

        let wkWebView = WKWebView(frame: .zero, configuration: config)
        wkWebView.navigationDelegate = context.coordinator
        wkWebView.uiDelegate = context.coordinator
        wkWebView.allowsBackForwardNavigationGestures = ${config.enableSwipeGestures !== false ? 'true' : 'false'}
        wkWebView.scrollView.bounces = true
        wkWebView.scrollView.contentInsetAdjustmentBehavior = .automatic
        wkWebView.isOpaque = false
        wkWebView.backgroundColor = .clear

        // 3. Native iOS Pull-to-Refresh
        ${config.enablePullToRefresh ? `let refreshControl = UIRefreshControl()
        refreshControl.tintColor = UIColor(hex: "${config.themeColor}")
        refreshControl.addTarget(context.coordinator, action: #selector(Coordinator.handleRefresh(sender:)), for: .valueChanged)
        wkWebView.scrollView.refreshControl = refreshControl` : ''}

        // 4. Progress observer for smooth loading bar
        wkWebView.addObserver(context.coordinator, forKeyPath: #keyPath(WKWebView.estimatedProgress), options: .new, context: nil)
        wkWebView.addObserver(context.coordinator, forKeyPath: #keyPath(WKWebView.canGoBack), options: .new, context: nil)
        wkWebView.addObserver(context.coordinator, forKeyPath: #keyPath(WKWebView.canGoForward), options: .new, context: nil)

        // Load the WeWeb URL
        let request = URLRequest(url: url, cachePolicy: .useProtocolCachePolicy, timeoutInterval: 30)
        wkWebView.load(request)

        DispatchQueue.main.async {
            self.webView = wkWebView
        }

        return wkWebView
    }

    func updateUIView(_ uiView: WKWebView, context: Context) {}

    // Coordinator for delegates & observers
    class Coordinator: NSObject, WKNavigationDelegate, WKUIDelegate, WKScriptMessageHandler {
        var parent: WebViewWrapper

        init(_ parent: WebViewWrapper) {
            self.parent = parent
        }

        @objc func handleRefresh(sender: UIRefreshControl) {
            parent.webView.reload()
            DispatchQueue.main.asyncAfter(deadline: .now() + 1.0) {
                sender.endRefreshing()
            }
        }

        // Observer for progress & navigation states
        override func observeValue(forKeyPath keyPath: String?, of object: Any?, change: [NSKeyValueChangeKey : Any]?, context: UnsafeMutableRawPointer?) {
            DispatchQueue.main.async {
                if keyPath == #keyPath(WKWebView.estimatedProgress) {
                    self.parent.progress = self.parent.webView.estimatedProgress
                } else if keyPath == #keyPath(WKWebView.canGoBack) {
                    self.parent.canGoBack = self.parent.webView.canGoBack
                } else if keyPath == #keyPath(WKWebView.canGoForward) {
                    self.parent.canGoForward = self.parent.webView.canGoForward
                }
            }
        }

        // Navigation Lifecycle
        func webView(_ webView: WKWebView, didStartProvisionalNavigation navigation: WKNavigation!) {
            DispatchQueue.main.async {
                self.parent.isLoading = true
            }
        }

        func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
            DispatchQueue.main.async {
                self.parent.isLoading = false
            }
        }

        func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) {
            DispatchQueue.main.async {
                self.parent.isLoading = false
            }
        }

        func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
            DispatchQueue.main.async {
                self.parent.isLoading = false
            }
        }

        // Decide Policy: Keep sitefocus.app internal, open external links in SFSafariViewController
        func webView(_ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
            guard let url = navigationAction.request.url else {
                decisionHandler(.allow)
                return
            }

            let urlString = url.absoluteString

            // In-app URLs (stay inside WKWebView)
            if urlString.contains("sitefocus.app") || url.host?.contains("sitefocus") == true || urlString.hasPrefix("about:") || urlString.hasPrefix("data:") || urlString.hasPrefix("blob:") {
                decisionHandler(.allow)
                return
            }

            // External URLs (Open in Safari / External Handler)
            if navigationAction.navigationType == .linkActivated {
                ${config.openExternalLinksInBrowser ? `if UIApplication.shared.canOpenURL(url) {
                    UIApplication.shared.open(url)
                    decisionHandler(.cancel)
                    return
                }` : ''}
            }

            decisionHandler(.allow)
        }

        // Native iOS Bridge receiver from WeWeb JavaScript
        func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
            if message.name == "iOSBridge" {
                if let dict = message.body as? [String: Any], let action = dict["action"] as? String {
                    if action == "hapticFeedback" {
                        let generator = UIImpactFeedbackGenerator(style: .medium)
                        generator.impactOccurred()
                    } else if action == "share", let shareUrl = dict["url"] as? String {
                        if let urlToShare = URL(string: shareUrl) {
                            let activityVC = UIActivityViewController(activityItems: [urlToShare], applicationActivities: nil)
                            if let rootVC = UIApplication.shared.connectedScenes
                                .compactMap({ ($0 as? UIWindowScene)?.keyWindow?.rootViewController })
                                .first {
                                if let popover = activityVC.popoverPresentationController {
                                    popover.sourceView = rootVC.view
                                    popover.sourceRect = CGRect(x: rootVC.view.bounds.midX, y: rootVC.view.bounds.midY, width: 0, height: 0)
                                    popover.permittedArrowDirections = []
                                }
                                rootVC.present(activityVC, animated: true)
                            }
                        }
                    }
                }
            }
        }

        // Support for window.open / target="_blank"
        func webView(_ webView: WKWebView, createWebViewWith configuration: WKWebViewConfiguration, for navigationAction: WKNavigationAction, windowFeatures: WKWindowFeatures) -> WKWebView? {
            if navigationAction.targetFrame == nil {
                webView.load(navigationAction.request)
            }
            return nil
        }
    }
}
`,
  });

  // 4. OfflineView.swift
  files.push({
    path: 'OfflineView.swift',
    name: 'OfflineView.swift',
    language: 'swift',
    category: 'swift',
    description: 'Native iOS offline recovery screen compliant with Apple App Store Review Guideline 4.2',
    content: `//
//  OfflineView.swift
//  ${config.appName}
//

import SwiftUI
import UIKit

struct OfflineView: View {
    var onRetry: () -> Void

    var body: some View {
        GeometryReader { geo in
            ScrollView {
                VStack(spacing: 20) {
                    Spacer(minLength: 20)

                    Image(systemName: "wifi.slash")
                        .resizable()
                        .scaledToFit()
                        .frame(width: 64, height: 64)
                        .foregroundColor(Color(hex: "${config.themeColor}"))
                        .padding()
                        .background(Color(hex: "${config.themeColor}").opacity(0.1))
                        .clipShape(Circle())

                    Text("No Internet Connection")
                        .font(.title2)
                        .fontWeight(.bold)
                        .foregroundColor(.primary)
                        .multilineTextAlignment(.center)

                    Text("Unable to reach SiteFocus. Please check your Wi-Fi or cellular network and tap retry.")
                        .font(.subheadline)
                        .multilineTextAlignment(.center)
                        .foregroundColor(.secondary)
                        .padding(.horizontal, 24)

                    Button(action: {
                        let haptic = UIImpactFeedbackGenerator(style: .light)
                        haptic.impactOccurred()
                        onRetry()
                    }) {
                        HStack(spacing: 8) {
                            Image(systemName: "arrow.clockwise")
                            Text("Retry Connection")
                                .fontWeight(.semibold)
                        }
                        .frame(minWidth: 180)
                        .padding(.vertical, 14)
                        .padding(.horizontal, 24)
                        .background(Color(hex: "${config.themeColor}"))
                        .foregroundColor(.white)
                        .clipShape(RoundedRectangle(cornerRadius: 12))
                        .shadow(color: Color(hex: "${config.themeColor}").opacity(0.3), radius: 8, x: 0, y: 4)
                    }
                    .padding(.top, 8)

                    Spacer(minLength: 20)
                }
                .frame(maxWidth: 460)
                .frame(maxWidth: .infinity, minHeight: geo.size.height)
                .padding(.horizontal, 16)
            }
        }
        .background(Color(UIColor.systemBackground).ignoresSafeArea())
    }
}
`,
  });

  // 5. NetworkMonitor.swift
  files.push({
    path: 'NetworkMonitor.swift',
    name: 'NetworkMonitor.swift',
    language: 'swift',
    category: 'swift',
    description: 'Real-time NWPathMonitor checking active WiFi / Cellular connection status',
    content: `//
//  NetworkMonitor.swift
//  ${config.appName}
//

import Foundation
import Network

class NetworkMonitor: ObservableObject {
    private let monitor = NWPathMonitor()
    private let queue = DispatchQueue(label: "NetworkMonitorQueue")

    @Published var isConnected: Bool = true
    @Published var isExpensive: Bool = false

    init() {
        monitor.pathUpdateHandler = { [weak self] path in
            DispatchQueue.main.async {
                self?.isConnected = path.status == .satisfied
                self?.isExpensive = path.isExpensive
            }
        }
        monitor.start(queue: queue)
    }

    deinit {
        monitor.cancel()
    }
}
`,
  });

  // 6. Info.plist
  files.push({
    path: 'Info.plist',
    name: 'Info.plist',
    language: 'xml',
    category: 'plist',
    description: 'iOS application permissions, photo library access descriptions, and App Transport Security configuration',
    content: `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
    <key>CFBundleDevelopmentRegion</key>
    <string>en</string>
    <key>CFBundleDisplayName</key>
    <string>${config.appName}</string>
    <key>CFBundleExecutable</key>
    <string>$(EXECUTABLE_NAME)</string>
    <key>CFBundleIdentifier</key>
    <string>${config.packageName}</string>
    <key>CFBundleInfoDictionaryVersion</key>
    <string>6.0</string>
    <key>CFBundleName</key>
    <string>${config.appName}</string>
    <key>CFBundlePackageType</key>
    <string>APPL</string>
    <key>CFBundleShortVersionString</key>
    <string>$(MARKETING_VERSION)</string>
    <key>CFBundleVersion</key>
    <string>$(CURRENT_PROJECT_VERSION)</string>
    <key>LSRequiresIPhoneOS</key>
    <true/>
    <key>UIRequiresFullScreen</key>
    <false/>
    <key>UIApplicationSceneManifest</key>
    <dict>
        <key>UIApplicationSupportsMultipleScenes</key>
        <false/>
    </dict>
    <key>CFBundleIconName</key>
    <string>AppIcon</string>
    <key>UILaunchStoryboardName</key>
    <string>LaunchScreen</string>
    <key>UIRequiredDeviceCapabilities</key>
    <array>
        <string>arm64</string>
    </array>
    <key>UISupportedInterfaceOrientations</key>
    <array>
        <string>UIInterfaceOrientationPortrait</string>
        <string>UIInterfaceOrientationLandscapeLeft</string>
        <string>UIInterfaceOrientationLandscapeRight</string>
    </array>
    <key>UISupportedInterfaceOrientations~ipad</key>
    <array>
        <string>UIInterfaceOrientationPortrait</string>
        <string>UIInterfaceOrientationPortraitUpsideDown</string>
        <string>UIInterfaceOrientationLandscapeLeft</string>
        <string>UIInterfaceOrientationLandscapeRight</string>
    </array>
    <!-- Privacy Descriptions for WeWeb Photo & File Uploads -->
    <key>NSCameraUsageDescription</key>
    <string>${config.appName} requires camera access so you can take and upload photos directly inside the app.</string>
    <key>NSPhotoLibraryUsageDescription</key>
    <string>${config.appName} requires photo library access to upload documents and photos.</string>
    <!-- Export Compliance (Standard HTTPS/TLS Only) -->
    <key>ITSAppUsesNonExemptEncryption</key>
    <false/>
    <!-- App Transport Security for HTTPS -->
    <key>NSAppTransportSecurity</key>
    <dict>
        <key>NSAllowsArbitraryLoads</key>
        <false/>
    </dict>
</dict>
</plist>
`,
  });

  // 7. App Store Review Checklist & Guide (Guideline 4.2 compliance)
  files.push({
    path: 'APP_STORE_SUBMISSION_GUIDE.md',
    name: 'APP_STORE_SUBMISSION_GUIDE.md',
    language: 'markdown',
    category: 'doc',
    description: 'Comprehensive guide to passing Apple App Store Review and deploying from Windows without a Mac or iOS device',
    content: `# Apple App Store & TestFlight Deployment Guide for Windows Users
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
| **No Mac / No Xcode** | **GitHub Actions Cloud macOS Runners**: GitHub provides cloud virtual machines (\`macos-latest\`) with Xcode and macOS pre-installed. You trigger builds with a click or \`git push\`. |
| **No iPhone / iPad to Test** | **Appetize.io (Web Simulator)**: Drag-and-drop the generated \`.app\` simulator build into your Windows browser (Chrome/Edge) to stream an interactive iPhone. Alternatively, generate a **TestFlight Public Link** for clients/colleagues. |
| **No Mac Keychain for Code Signing** | **App Store Connect API Keys (\`.p8\`)**: Apple allows modern automated CI/CD services to authenticate and sign builds in the cloud using an API key generated in your browser. |

---

## 3. Step-by-Step Setup from Your Windows Device

### Step 3.1: Log in to App Store Connect & Register Your Bundle ID
1. On your Windows PC, open Chrome/Edge and go to [developer.apple.com/account](https://developer.apple.com/account).
2. Click **Certificates, Identifiers & Profiles** ➔ **Identifiers** ➔ Click the **+** button.
3. Select **App IDs** ➔ Click **Continue** ➔ Select **App** ➔ Click **Continue**.
4. Set:
   - **Description**: \`${config.appName}\`
   - **Bundle ID**: Select **Explicit** and enter \`${config.packageName}\` (e.g. \`app.sitefocus\`).
5. Click **Register**.

### Step 3.2: Create the App in App Store Connect
1. Go to [appstoreconnect.apple.com](https://appstoreconnect.apple.com) and log in with your Apple ID.
2. Click **My Apps** ➔ Click the **+** button ➔ **New App**.
3. Fill in the modal:
   - **Platforms**: Check **iOS**.
   - **Name**: \`${config.appName}\`.
   - **Primary Language**: English (US).
   - **Bundle ID**: Select the identifier created in Step 3.1 (\`${config.packageName}\`).
   - **SKU**: \`${config.appName.toLowerCase().replace(/[^a-z0-9]/g, '')}_ios_01\` (internal reference code).
   - **User Access**: Full Access.
4. Click **Create**.

### Step 3.3: Generate an App Store Connect API Key (for Cloud Builds)
This key allows GitHub Actions to compile and upload builds on your behalf:
1. In App Store Connect, click **Users and Access** in the top navigation.
2. Click the **Integrations** tab (or **Keys** ➔ **App Store Connect API**).
3. Click the **+** button to generate a new key:
   - **Name**: \`GitHub Actions CI\`
   - **Access**: Select **App Manager** or **Admin**.
4. Click **Generate**.
5. Note your **Issuer ID** (displayed at the top of the page).
6. Note the **Key ID** (e.g. \`D3AB456789\`).
7. Click **Download API Key** to download the \`AuthKey_XXXXXXXXXX.p8\` file. *(Keep this safe; Apple allows downloading it only once!)*.

### Step 3.4: Configure Secrets in Your GitHub Repository
1. On GitHub, open your \`sitefocus-ios\` repository.
2. Go to **Settings** ➔ **Secrets and variables** ➔ **Actions**.
3. Click **New repository secret** and add:
   - \`APP_STORE_CONNECT_KEY_ID\`: Your Key ID from Step 3.3.
   - \`APP_STORE_CONNECT_ISSUER_ID\`: Your Issuer ID from Step 3.3.
   - \`APP_STORE_CONNECT_PRIVATE_KEY\`: Open the downloaded \`.p8\` file in Notepad and paste the entire text (including \`-----BEGIN PRIVATE KEY-----\`).

---

## 4. How to Test the App Without Owning an iPhone

### Method A: Appetize.io (Instant Web-Based iPhone Simulator)
1. In GitHub Actions, download the built \`sitefocus-ios-build\` zip artifact created by \`.github/workflows/ios-build.yml\`.
2. Go to [appetize.io](https://appetize.io) (free tier allows unlimited testing sessions).
3. Upload the \`SiteFocus.app\` folder / zip.
4. An interactive iPhone will load directly inside your Windows browser window! You can tap buttons, test form inputs, and verify WeWeb rendering.

### Method B: TestFlight Public Link (For Colleagues / Clients)
1. Once GitHub Actions uploads your build to App Store Connect, go to **App Store Connect ➔ My Apps ➔ SiteFocus ➔ TestFlight**.
2. Click **External Groups** ➔ **Create Group** (e.g. "Beta Testers").
3. Click **Enable Public Link**.
4. Copy the public link (e.g. \`https://testflight.apple.com/join/...\`) and send it to any client or colleague with an iPhone. When they tap it, the app installs via Apple's official TestFlight app!

---

## 5. Passing Apple App Store Review (Guideline 4.2)
Apple strictly evaluates WebView apps under Guideline 4.2 ("Minimum Functionality"). This generated code is designed specifically to pass:
1. **Native Offline Screen**: Displays a native SwiftUI recovery screen with network monitoring if offline.
2. **Persistent Xano Auth**: \`WKWebsiteDataStore.default()\` ensures credentials persist across app restarts.
3. **Native iOS UI Elements**: Includes native pull-to-refresh (\`UIRefreshControl\`), animated progress bar, and haptics.
4. **App Privacy Usage**: \`Info.plist\` includes camera and photo library descriptions required by Apple.

When ready to submit for public release:
1. In App Store Connect, fill in:
   - App description & keywords.
   - Support URL: \`https://sitefocus.app\`.
   - Privacy Policy URL: \`https://sitefocus.app/privacy\`.
   - Screenshots: Capture 1290 x 2796px screenshots from Appetize.io or using responsive browser dev tools.
2. Select your processed build under **Build**.
3. Click **Submit for Review**. Apple's review team will test and approve the app within 24 to 48 hours!
`,
  });

  // 8. ColorExtensions.swift
  files.push({
    path: 'ColorExtensions.swift',
    name: 'ColorExtensions.swift',
    language: 'swift',
    category: 'swift',
    description: 'Shared Color & UIColor hex initializers for SwiftUI and UIKit',
    content: `//
//  ColorExtensions.swift
//  ${config.appName}
//

import SwiftUI
import UIKit

extension Color {
    init(hex: String) {
        let hex = hex.trimmingCharacters(in: CharacterSet.alphanumerics.inverted)
        var int: UInt64 = 0
        Scanner(string: hex).scanHexInt64(&int)
        let a, r, g, b: UInt64
        switch hex.count {
        case 3:
            (a, r, g, b) = (255, (int >> 8) * 17, (int >> 4 & 0xF) * 17, (int & 0xF) * 17)
        case 6:
            (a, r, g, b) = (255, int >> 16, int >> 8 & 0xFF, int & 0xFF)
        case 8:
            (a, r, g, b) = (int >> 24, int >> 16 & 0xFF, int >> 8 & 0xFF, int & 0xFF)
        default:
            (a, r, g, b) = (255, 79, 70, 229)
        }
        self.init(
            .sRGB,
            red: Double(r) / 255,
            green: Double(g) / 255,
            blue:  Double(b) / 255,
            opacity: Double(a) / 255
        )
    }
}

extension UIColor {
    convenience init(hex: String) {
        let hex = hex.trimmingCharacters(in: CharacterSet.alphanumerics.inverted)
        var int: UInt64 = 0
        Scanner(string: hex).scanHexInt64(&int)
        let r, g, b, a: UInt64
        switch hex.count {
        case 3:
            (r, g, b, a) = ((int >> 8) * 17, (int >> 4 & 0xF) * 17, (int & 0xF) * 17, 255)
        case 6:
            (r, g, b, a) = (int >> 16 & 0xFF, int >> 8 & 0xFF, int & 0xFF, 255)
        case 8:
            (r, g, b, a) = (int >> 24 & 0xFF, int >> 16 & 0xFF, int >> 8 & 0xFF, int & 0xFF)
        default:
            (r, g, b, a) = (79, 70, 229, 255)
        }
        self.init(red: CGFloat(r) / 255, green: CGFloat(g) / 255, blue: CGFloat(b) / 255, alpha: CGFloat(a) / 255)
    }
}
`,
  });

  // 9. project.yml (XcodeGen spec for instant Xcode project generation)
  files.push({
    path: 'project.yml',
    name: 'project.yml',
    language: 'yaml',
    category: 'config',
    description: 'XcodeGen project specification allowing automatic .xcodeproj creation in CI and locally',
    content: `name: ${config.appName.replace(/[^a-zA-Z0-9]/g, '')}
options:
  bundleIdPrefix: ${config.packageName}
  deploymentTarget:
    iOS: 16.0
  xcodeVersion: '15.0'
settings:
  base:
    SWIFT_VERSION: '5.9'
    TARGETED_DEVICE_FAMILY: '1,2'
    CODE_SIGNING_ALLOWED: NO
    CODE_SIGNING_REQUIRED: NO
    CODE_SIGN_IDENTITY: ""
targets:
  ${config.appName.replace(/[^a-zA-Z0-9]/g, '')}:
    type: application
    platform: iOS
    deploymentTarget: '16.0'
    sources:
      - path: .
        excludes:
          - 'project.yml'
          - 'APP_STORE_SUBMISSION_GUIDE.md'
          - 'README.md'
          - 'Info.plist'
          - 'ci_scripts'
          - 'fastlane'
    settings:
      PRODUCT_BUNDLE_IDENTIFIER: ${config.packageName}
      DEVELOPMENT_TEAM: 2W8PDVJT69
      INFOPLIST_FILE: Info.plist
      GENERATE_INFOPLIST_FILE: false
      CURRENT_PROJECT_VERSION: 1
      MARKETING_VERSION: '1.0'
      ASSETCATALOG_COMPILER_APPICON_NAME: AppIcon
      INFOPLIST_KEY_UILaunchStoryboardName: LaunchScreen
      INFOPLIST_KEY_CFBundleIconName: AppIcon
      INFOPLIST_KEY_UISupportedInterfaceOrientations_iPhone: "UIInterfaceOrientationPortrait UIInterfaceOrientationLandscapeLeft UIInterfaceOrientationLandscapeRight"
      INFOPLIST_KEY_UISupportedInterfaceOrientations_iPad: "UIInterfaceOrientationPortrait UIInterfaceOrientationPortraitUpsideDown UIInterfaceOrientationLandscapeLeft UIInterfaceOrientationLandscapeRight"
      CODE_SIGNING_ALLOWED: NO
      CODE_SIGNING_REQUIRED: NO
      CODE_SIGN_IDENTITY: ""
`,
  });

  // 10. ci_scripts/ci_post_clone.sh (Official Apple Xcode Cloud Custom Hook)
  files.push({
    path: 'ci_scripts/ci_post_clone.sh',
    name: 'ci_post_clone.sh',
    language: 'bash',
    category: 'config',
    description: 'Xcode Cloud post-clone script that automatically installs XcodeGen and generates the .xcodeproj file in Apple cloud infrastructure',
    content: `#!/bin/sh
#
# ci_post_clone.sh
# Apple Xcode Cloud Custom Build Script
# Runs automatically in Apple's cloud environment immediately after cloning your Git repository.
#

set -e

echo "=========================================="
echo "Xcode Cloud: Initializing Build Environment"
echo "=========================================="

# 1. Install XcodeGen if not preinstalled on Apple runner
if ! command -v xcodegen &> /dev/null; then
    echo "Installing XcodeGen via Homebrew..."
    brew install xcodegen
fi

# 2. Generate the .xcodeproj file from project.yml
echo "Generating Xcode project from project.yml..."
if [ -f "project.yml" ]; then
    xcodegen generate
elif [ -f "ios/project.yml" ]; then
    cd ios
    xcodegen generate
fi

echo "=========================================="
echo "Xcode Cloud: Project Generation Succeeded!"
echo "=========================================="
`,
  });

  // 11. fastlane/Appfile
  files.push({
    path: 'fastlane/Appfile',
    name: 'Appfile',
    language: 'ruby',
    category: 'config',
    description: 'Fastlane configuration for App identifier and Apple Developer Portal setup',
    content: `app_identifier("${config.packageName}")
team_id("2W8PDVJT69")
`,
  });

  // 12. fastlane/Fastfile
  files.push({
    path: 'fastlane/Fastfile',
    name: 'Fastfile',
    language: 'ruby',
    category: 'config',
    description: 'Fastlane deployment automation for App Store Connect API Key and automated TestFlight release',
    content: `opt_out_usage

require "base64"
require "digest/sha1"
require "fileutils"
require "openssl"
require "shellwords"

default_platform(:ios)

platform :ios do
  desc "Push a new beta build to TestFlight using App Store Connect API Key"
  lane :beta do
    api_key = app_store_connect_api_key(
      key_id: ENV["APP_STORE_CONNECT_KEY_ID"],
      issuer_id: ENV["APP_STORE_CONNECT_ISSUER_ID"],
      key_content: ENV["APP_STORE_CONNECT_PRIVATE_KEY"],
      is_key_content_base64: false
    )

    keychain_name = "ci_keychain"
    keychain_password = "temporary_keychain_password_sitefocus"
    kc_db_path = File.expand_path("~/Library/Keychains/#{keychain_name}-db")
    
    if File.exist?(kc_db_path)
      begin
        delete_keychain(keychain_path: kc_db_path)
      rescue => ex
      end
    end

    create_keychain(
      name: keychain_name,
      password: keychain_password,
      default_keychain: true,
      unlock: true,
      timeout: 3600,
      add_to_search_list: true
    )

    actual_keychain_path = File.exist?(kc_db_path) ? kc_db_path : File.expand_path("~/Library/Keychains/#{keychain_name}")

    # Guarantee CI keychain is unlocked, default, and FIRST in the user search list (so sigh/codesign always find it)
    login_keychain = File.expand_path("~/Library/Keychains/login.keychain-db")
    search_keychains = [actual_keychain_path]
    search_keychains << login_keychain if File.exist?(login_keychain)
    system("security", "list-keychains", "-d", "user", "-s", *search_keychains)
    system("security", "default-keychain", "-d", "user", "-s", actual_keychain_path)
    system("security", "unlock-keychain", "-p", keychain_password, actual_keychain_path)

    # Ensure Apple WWDR G3 intermediate CA is present so macOS validates imported Distribution certs
    wwdr_path = File.expand_path("AppleWWDRCAG3.cer")
    if system("curl", "-fsSL", "https://www.apple.com/certificateauthority/AppleWWDRCAG3.cer", "-o", wwdr_path)
      system("security", "import", wwdr_path, "-k", actual_keychain_path, "-T", "/usr/bin/codesign", "-T", "/usr/bin/security")
      FileUtils.rm_f(wwdr_path)
    end

    # 3. REUSE EXISTING CERTIFICATE:
    p12_base64 = [ENV["IOS_DIST_SIGNING_KEY_P12_BASE64"], ENV["CERT_P12_BASE64"]].find { |v| v && !v.strip.empty? }
    p12_password = [ENV["IOS_DIST_SIGNING_KEY_PASSWORD"], ENV["CERT_P12_PASSWORD"]].find { |v| v && !v.strip.empty? } || "sitefocus123"

    matched_cert_id = nil
    should_fetch_cert = p12_base64.nil?

    if p12_base64
      UI.message("Reusing existing Distribution Certificate from secret (skipping certificate creation)...")
      p12_file = File.expand_path("existing_signing_cert.p12")
      begin
        File.binwrite(p12_file, Base64.decode64(p12_base64.strip))
        import_certificate(
          certificate_path: p12_file,
          certificate_password: p12_password,
          keychain_path: actual_keychain_path,
          keychain_password: keychain_password
        )
      ensure
        FileUtils.rm_f(p12_file)
      end

      identities_check = \`security find-identity -v -p codesigning "\#{actual_keychain_path}" 2>&1\`
      UI.message("Valid codesigning identities in CI keychain:\\n\#{identities_check.strip}")

      # Collect SHA-1 fingerprints of valid Distribution identities (must have a matching private key)
      valid_sha1s = identities_check.scan(/([0-9A-F]{40})\\s+"(?:Apple|iPhone) Distribution:/i).flatten.map(&:upcase)

      active_dist_certs = begin
        require "spaceship"
        Spaceship::ConnectAPI.token = Spaceship::ConnectAPI::Token.from(hash: api_key)
        Spaceship::ConnectAPI::Certificate.all.select { |c| c.certificate_type.to_s.include?("DISTRIBUTION") }
      rescue => ex
        UI.important("Could not query active certificates via App Store Connect API (\#{ex.message})")
        nil
      end

      if active_dist_certs
        active_by_sha1 = {}
        active_dist_certs.each do |c|
          next unless c.certificate_content && !c.certificate_content.empty?
          begin
            x509 = OpenSSL::X509::Certificate.new(Base64.decode64(c.certificate_content))
            sha1 = Digest::SHA1.hexdigest(x509.to_der).upcase
            active_by_sha1[sha1] = c.id
          rescue => _ex
          end
        end

        found_sha1 = valid_sha1s.find { |s| active_by_sha1.key?(s) }
        if found_sha1
          matched_cert_id = active_by_sha1[found_sha1]
          UI.success("Verified secret .p12 matches active Apple Distribution certificate \#{matched_cert_id}.")
        else
          active_ids = active_dist_certs.map(&:id).join(", ")
          UI.important("Secret .p12 did NOT match any active Apple Distribution certificate (found \#{valid_sha1s.length} valid local Distribution identity/identities; active portal cert IDs: \#{active_ids}).")
          if active_dist_certs.length < 3
            UI.message("Fewer than 3 Distribution certificates exist on Apple Developer Portal; falling back to creating a fresh certificate...")
            should_fetch_cert = true
          else
            UI.user_error!("IOS_DIST_SIGNING_KEY_P12_BASE64 does not match any of the 3 active Apple Distribution certificates (\#{active_ids}), and Apple's 3-cert limit is reached. Either update the secret with a .p12 matching one of those active certs, OR revoke one unused cert at https://developer.apple.com/account/resources/certificates/list and re-run.")
          end
        end
      elsif valid_sha1s.empty?
        UI.user_error!("Imported .p12 produced 0 valid Distribution code signing identities in the CI keychain. Confirm IOS_DIST_SIGNING_KEY_P12_BASE64 contains both certificate and private key and IOS_DIST_SIGNING_KEY_PASSWORD is correct.")
      end
    end

    if should_fetch_cert
      UI.message("Retrieving signing certificate from Apple Developer Portal...")
      get_certificates(
        api_key: api_key,
        keychain_path: actual_keychain_path,
        keychain_password: keychain_password
      )
      matched_cert_id = lane_context[SharedValues::CERT_CERTIFICATE_ID]

      begin
        FileUtils.mkdir_p("dist")
        out_p12 = File.expand_path("dist/SiteFocus_Distribution.p12")
        exported = system("security", "export", "-k", actual_keychain_path, "-t", "identities", "-f", "pkcs12", "-P", p12_password, "-o", out_p12)

        if !exported || !File.exist?(out_p12) || File.size(out_p12) == 0
          cert_id = lane_context[SharedValues::CERT_CERTIFICATE_ID]
          raw_p12 = (cert_id && File.exist?("\#{cert_id}.p12")) ? "\#{cert_id}.p12" : Dir.glob("*.p12").first
          if raw_p12 && File.exist?(raw_p12)
            FileUtils.cp(raw_p12, out_p12)
            UI.important("Copied raw fastlane .p12 to \#{out_p12} (empty passphrase unless re-encrypted).")
          end
        else
          UI.success("Exported Distribution .p12 to \#{out_p12} for IOS_DIST_SIGNING_KEY_P12_BASE64 reuse.")
        end
      rescue => ex
        UI.important("Note: Could not export .p12 certificate (\#{ex.message})")
      end
    end

    sigh_params = {
      api_key: api_key,
      app_identifier: "${config.packageName}"
    }
    sigh_params[:cert_id] = matched_cert_id if matched_cert_id && !matched_cert_id.to_s.empty?

    get_provisioning_profile(sigh_params)

    profile_path = lane_context[SharedValues::SIGH_PROFILE_PATH]
    team_id = nil

    if profile_path && File.exist?(profile_path)
      profile_xml = \`security cms -D -i "\#{profile_path}" 2>/dev/null\`
      match = profile_xml.match(/<key>TeamIdentifier<\\/key>\\s*<array>\\s*<string>([^<]+)<\\/string>/m)
      team_id = match[1] if match
    end

    if team_id.nil? || team_id.empty?
      team_id = ENV["APPLE_TEAM_ID"] || "2W8PDVJT69"
    end

    build_number = ENV["GITHUB_RUN_NUMBER"]
    build_number = "1" if build_number.nil? || build_number.strip.empty?

    profile_name = lane_context[SharedValues::SIGH_NAME]
    profile_uuid = lane_context[SharedValues::SIGH_UUID]

    # Resolve the exact Distribution signing identity from the CI keychain (supports Apple Distribution & iPhone Distribution)
    identities_out = \`security find-identity -v -p codesigning "\#{actual_keychain_path}" 2>/dev/null\`
    dist_match = identities_out.match(/"((?:Apple|iPhone) Distribution:[^"]+)"/)
    signing_identity = dist_match ? dist_match[1] : "Apple Distribution"

    UI.message("Targeting Apple Developer Team ID: \#{team_id} (Version 1.0, Build \#{build_number})")
    UI.message("Using signing identity: \#{signing_identity}")
    UI.message("Using provisioning profile: \#{profile_name} (\#{profile_uuid})")

    # Switch target from Automatic/unsigned to Manual Distribution signing BEFORE archiving
    update_code_signing_settings(
      use_automatic_signing: false,
      path: "${config.appName.replace(/[^a-zA-Z0-9]/g, '')}.xcodeproj",
      targets: ["${config.appName.replace(/[^a-zA-Z0-9]/g, '')}"],
      team_id: team_id,
      bundle_identifier: "${config.packageName}",
      code_sign_identity: signing_identity,
      profile_name: profile_name,
      profile_uuid: profile_uuid
    )

    export_opts = {
      method: "app-store-connect",
      signingStyle: "manual",
      provisioningProfiles: {
        "${config.packageName}" => profile_name
      }
    }
    export_opts[:teamID] = team_id if team_id && !team_id.empty?

    xc_args_list = [
      "CODE_SIGNING_ALLOWED=YES",
      "CODE_SIGNING_REQUIRED=YES",
      "CODE_SIGN_STYLE=Manual",
      "CODE_SIGN_IDENTITY=\#{Shellwords.escape(signing_identity)}",
      "PROVISIONING_PROFILE_SPECIFIER=\#{Shellwords.escape(profile_name.to_s)}",
      "MARKETING_VERSION=1.0",
      "CURRENT_PROJECT_VERSION=\#{Shellwords.escape(build_number)}"
    ]
    xc_args_list << "DEVELOPMENT_TEAM=\#{Shellwords.escape(team_id)}" if team_id && !team_id.empty?
    xc_args = xc_args_list.join(" ")

    build_app(
      project: "${config.appName.replace(/[^a-zA-Z0-9]/g, '')}.xcodeproj",
      scheme: "${config.appName.replace(/[^a-zA-Z0-9]/g, '')}",
      export_method: "app-store-connect",
      export_options: export_opts,
      output_directory: "dist",
      output_name: "${config.appName.replace(/[^a-zA-Z0-9]/g, '')}.ipa",
      clean: true,
      xcargs: xc_args
    )

    upload_to_testflight(
      api_key: api_key,
      skip_waiting_for_build_processing: true,
      distribute_external: false
    )
  end
end
`,
  });

  // 13. LaunchScreen.storyboard
  files.push({
    path: 'LaunchScreen.storyboard',
    name: 'LaunchScreen.storyboard',
    language: 'xml',
    category: 'config',
    description: 'InterfaceBuilder Launch Screen storyboard with SiteFocus logo, title, tagline, and #111111 backdrop',
    content: `<?xml version="1.0" encoding="UTF-8"?>
<document type="com.apple.InterfaceBuilder3.CocoaTouch.Storyboard.XIB" version="3.0" toolsVersion="22155" targetRuntime="iOS.CocoaTouch" propertyAccessControl="none" useAutolayout="YES" launchScreen="YES" useTraitCollections="YES" useSafeAreas="YES" colorMatched="YES" initialViewController="01J-lp-oVM">
    <device id="retina6_12" orientation="portrait" appearance="light"/>
    <dependencies>
        <deployment identifier="iOS"/>
        <plugIn identifier="com.apple.InterfaceBuilder.IBCocoaTouchPlugin" version="22131"/>
        <capability name="Safe area layout guides" minToolsVersion="9.0"/>
        <capability name="documents saved in the Xcode 8 format" minToolsVersion="8.0"/>
    </dependencies>
    <scenes>
        <!--View Controller-->
        <scene sceneID="EHf-IW-A2E">
            <objects>
                <viewController id="01J-lp-oVM" sceneMemberID="viewController">
                    <view key="view" contentMode="scaleToFill" id="Ze5-6b-2t3">
                        <rect key="frame" x="0.0" y="0.0" width="393" height="852"/>
                        <autoresizingMask key="autoresizingMask" widthSizable="YES" heightSizable="YES"/>
                        <subviews>
                            <imageView clipsSubviews="YES" userInteractionEnabled="NO" contentMode="scaleAspectFit" horizontalHuggingPriority="251" verticalHuggingPriority="251" image="LaunchLogo" translatesAutoresizingMaskIntoConstraints="NO" id="L9x-Sf-101">
                                <rect key="frame" x="148.66666666666666" y="300" width="96" height="96"/>
                                <constraints>
                                    <constraint firstAttribute="width" constant="96" id="W1k-Sf-96a"/>
                                    <constraint firstAttribute="height" constant="96" id="H1k-Sf-96b"/>
                                </constraints>
                            </imageView>
                            <label opaque="NO" clipsSubviews="YES" userInteractionEnabled="NO" contentMode="left" horizontalHuggingPriority="251" verticalHuggingPriority="251" text="${config.appName}" textAlignment="center" lineBreakMode="middleTruncation" baselineAdjustment="alignBaselines" minimumFontSize="18" translatesAutoresizingMaskIntoConstraints="NO" id="GJd-Yh-RWb">
                                <rect key="frame" x="24" y="412" width="345" height="40"/>
                                <fontDescription key="fontDescription" type="boldSystem" pointSize="32"/>
                                <color key="textColor" red="1" green="1" blue="1" alpha="1" colorSpace="custom" customColorSpace="sRGB"/>
                                <nil key="highlightedColor"/>
                            </label>
                            <label opaque="NO" clipsSubviews="YES" userInteractionEnabled="NO" contentMode="left" horizontalHuggingPriority="251" verticalHuggingPriority="251" text="Streamline your construction projects with powerful reporting tools" textAlignment="center" numberOfLines="2" lineBreakMode="tailTruncation" baselineAdjustment="alignBaselines" minimumFontSize="11" translatesAutoresizingMaskIntoConstraints="NO" id="Sub-Sf-202">
                                <rect key="frame" x="32" y="460" width="329" height="36"/>
                                <fontDescription key="fontDescription" type="system" pointSize="13"/>
                                <color key="textColor" red="0.80000000000000004" green="0.82352941176470584" blue="0.8784313725490196" alpha="1" colorSpace="custom" customColorSpace="sRGB"/>
                                <nil key="highlightedColor"/>
                            </label>
                        </subviews>
                        <viewLayoutGuide key="safeArea" id="Bcu-3y-fUS"/>
                        <color key="backgroundColor" red="0.066666666666666666" green="0.066666666666666666" blue="0.066666666666666666" alpha="1" colorSpace="custom" customColorSpace="sRGB"/>
                        <constraints>
                            <constraint firstItem="L9x-Sf-101" firstAttribute="centerX" secondItem="Ze5-6b-2t3" secondAttribute="centerX" id="C1x-Sf-101"/>
                            <constraint firstItem="GJd-Yh-RWb" firstAttribute="top" secondItem="L9x-Sf-101" secondAttribute="bottom" constant="16" id="T1p-Sf-102"/>
                            <constraint firstItem="GJd-Yh-RWb" firstAttribute="centerY" secondItem="Ze5-6b-2t3" secondAttribute="centerY" constant="6" id="M5e-6M-Z2d"/>
                            <constraint firstItem="GJd-Yh-RWb" firstAttribute="leading" secondItem="Bcu-3y-fUS" secondAttribute="leading" constant="24" id="Q4U-N1-JmP"/>
                            <constraint firstItem="Bcu-3y-fUS" firstAttribute="trailing" secondItem="GJd-Yh-RWb" secondAttribute="trailing" constant="24" id="hX9-Nq-W8H"/>
                            <constraint firstItem="Sub-Sf-202" firstAttribute="top" secondItem="GJd-Yh-RWb" secondAttribute="bottom" constant="8" id="S2b-Sf-103"/>
                            <constraint firstItem="Sub-Sf-202" firstAttribute="leading" secondItem="Bcu-3y-fUS" secondAttribute="leading" constant="32" id="S2b-Sf-104"/>
                            <constraint firstItem="Bcu-3y-fUS" firstAttribute="trailing" secondItem="Sub-Sf-202" secondAttribute="trailing" constant="32" id="S2b-Sf-105"/>
                        </constraints>
                    </view>
                </viewController>
                <placeholder placeholderIdentifier="IBFirstResponder" id="iYj-Kq-Ea1" userLabel="First Responder" sceneMemberID="firstResponder"/>
            </objects>
            <point key="canvasLocation" x="53" y="375"/>
        </scene>
    </scenes>
    <resources>
        <image name="LaunchLogo" width="120" height="120"/>
    </resources>
</document>
`,
  });

  // 14. Assets.xcassets/Contents.json
  files.push({
    path: 'Assets.xcassets/Contents.json',
    name: 'Contents.json',
    language: 'json',
    category: 'config',
    description: 'Root metadata for Xcode asset catalog',
    content: `{
  "info": {
    "author": "xcode",
    "version": 1
  }
}
`,
  });

  // 15. Assets.xcassets/AppIcon.appiconset/Contents.json
  files.push({
    path: 'Assets.xcassets/AppIcon.appiconset/Contents.json',
    name: 'Contents.json',
    language: 'json',
    category: 'config',
    description: 'Complete specification of all App Icon sizes for iPhone, iPad, and App Store Connect',
    content: `{
  "images": [
    { "idiom": "iphone", "size": "20x20", "scale": "2x", "filename": "AppIcon-20@2x.png" },
    { "idiom": "iphone", "size": "20x20", "scale": "3x", "filename": "AppIcon-20@3x.png" },
    { "idiom": "iphone", "size": "29x29", "scale": "2x", "filename": "AppIcon-29@2x.png" },
    { "idiom": "iphone", "size": "29x29", "scale": "3x", "filename": "AppIcon-29@3x.png" },
    { "idiom": "iphone", "size": "40x40", "scale": "2x", "filename": "AppIcon-40@2x.png" },
    { "idiom": "iphone", "size": "40x40", "scale": "3x", "filename": "AppIcon-40@3x.png" },
    { "idiom": "iphone", "size": "60x60", "scale": "2x", "filename": "AppIcon-60@2x.png" },
    { "idiom": "iphone", "size": "60x60", "scale": "3x", "filename": "AppIcon-60@3x.png" },
    { "idiom": "ipad", "size": "20x20", "scale": "1x", "filename": "AppIcon-20.png" },
    { "idiom": "ipad", "size": "20x20", "scale": "2x", "filename": "AppIcon-20@2x-ipad.png" },
    { "idiom": "ipad", "size": "29x29", "scale": "1x", "filename": "AppIcon-29.png" },
    { "idiom": "ipad", "size": "29x29", "scale": "2x", "filename": "AppIcon-29@2x-ipad.png" },
    { "idiom": "ipad", "size": "40x40", "scale": "1x", "filename": "AppIcon-40.png" },
    { "idiom": "ipad", "size": "40x40", "scale": "2x", "filename": "AppIcon-40@2x-ipad.png" },
    { "idiom": "ipad", "size": "76x76", "scale": "1x", "filename": "AppIcon-76.png" },
    { "idiom": "ipad", "size": "76x76", "scale": "2x", "filename": "AppIcon-76@2x.png" },
    { "idiom": "ipad", "size": "83.5x83.5", "scale": "2x", "filename": "AppIcon-83.5@2x.png" },
    { "idiom": "ios-marketing", "size": "1024x1024", "scale": "1x", "filename": "AppIcon-1024.png" }
  ],
  "info": {
    "author": "xcode",
    "version": 1
  }
}
`,
  });

  // 16. Assets.xcassets/LaunchLogo.imageset/Contents.json
  files.push({
    path: 'Assets.xcassets/LaunchLogo.imageset/Contents.json',
    name: 'Contents.json',
    language: 'json',
    category: 'config',
    description: 'Asset catalog specification for Launch Screen logo image',
    content: `{
  "images": [
    { "filename": "LaunchLogo.png", "idiom": "universal", "scale": "1x" },
    { "filename": "LaunchLogo@2x.png", "idiom": "universal", "scale": "2x" },
    { "filename": "LaunchLogo@3x.png", "idiom": "universal", "scale": "3x" }
  ],
  "info": {
    "author": "xcode",
    "version": 1
  }
}
`,
  });

  return files;
}
