//
//  SiteFocusApp.swift
//  SiteFocus
//
//  Created for SiteFocus (WeWeb + Xano) on iOS
//  Compatible with iOS 16.0+, iOS 17, and iOS 18+
//

import SwiftUI

@main
struct SiteFocusApp: App {
    var body: some Scene {
        WindowGroup {
            ContentView()
                .preferredColorScheme(nil) // Respect system light/dark mode
        }
    }
}
