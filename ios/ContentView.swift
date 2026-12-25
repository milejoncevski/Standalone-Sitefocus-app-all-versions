//
//  ContentView.swift
//  SiteFocus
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

    private let targetURL = URL(string: "https://sitefocus.app")!

    var body: some View {
        ZStack(alignment: .top) {
            Color(hex: "#F8FAFC")
                .ignoresSafeArea()

            VStack(spacing: 0) {
                // Native Top Loading Progress Bar
                if isLoading {
                    ProgressView(value: progress, total: 1.0)
                        .progressViewStyle(LinearProgressViewStyle(tint: Color(hex: "#4F46E5")))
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
                    .edgesIgnoringSafeArea(.bottom)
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
