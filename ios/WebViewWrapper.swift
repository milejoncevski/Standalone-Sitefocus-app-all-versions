//
//  WebViewWrapper.swift
//  SiteFocus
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

        // Universal screen optimization: auto-scales layout to fit every iPhone, iPad, and Dynamic Island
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
                    st.textContent = ':root{--safe-area-top:env(safe-area-inset-top,0px);--safe-area-bottom:env(safe-area-inset-bottom,0px);--safe-area-left:env(safe-area-inset-left,0px);--safe-area-right:env(safe-area-inset-right,0px)}html,body{-webkit-text-size-adjust:100%;text-size-adjust:100%;margin:0;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px);padding-left:env(safe-area-inset-left,0px);padding-right:env(safe-area-inset-right,0px);-webkit-overflow-scrolling:touch}*,*::before,*::after{box-sizing:border-box}img,video,canvas,svg{max-width:100%;height:auto}';
                    (document.head || document.documentElement).appendChild(st);
                }
            } catch(e) {}
        })();
        """
        let userScript = WKUserScript(source: screenOptScript, injectionTime: .atDocumentEnd, forMainFrameOnly: true)
        contentController.addUserScript(userScript)

        contentController.add(context.coordinator, name: "iOSBridge")
        config.userContentController = contentController

        let wkWebView = WKWebView(frame: .zero, configuration: config)
        wkWebView.navigationDelegate = context.coordinator
        wkWebView.uiDelegate = context.coordinator
        wkWebView.allowsBackForwardNavigationGestures = true
        wkWebView.scrollView.bounces = true
        wkWebView.scrollView.contentInsetAdjustmentBehavior = .automatic
        wkWebView.isOpaque = false
        wkWebView.backgroundColor = .clear

        // 3. Native iOS Pull-to-Refresh
        let refreshControl = UIRefreshControl()
        refreshControl.tintColor = UIColor(hex: "#4F46E5")
        refreshControl.addTarget(context.coordinator, action: #selector(Coordinator.handleRefresh(sender:)), for: .valueChanged)
        wkWebView.scrollView.refreshControl = refreshControl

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
                if UIApplication.shared.canOpenURL(url) {
                    UIApplication.shared.open(url)
                    decisionHandler(.cancel)
                    return
                }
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
