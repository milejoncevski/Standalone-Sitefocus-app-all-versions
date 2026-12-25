import SwiftUI

@main
struct SiteFocusApp: App {
    @StateObject private var store = SiteFocusStore()

    var body: some Scene {
        WindowGroup {
            RootRouterView()
                .environmentObject(store)
                .tint(Color(hex: "#14B8A6"))
        }
    }
}
