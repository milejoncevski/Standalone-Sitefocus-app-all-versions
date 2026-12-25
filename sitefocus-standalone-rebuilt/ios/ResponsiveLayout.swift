import SwiftUI

struct RootRouterView: View {
    @EnvironmentObject private var store: SiteFocusStore

    var body: some View {
        Group {
            if !store.isAuthenticated {
                LoginView()
            } else if let project = store.selectedProject {
                ProjectWorkspaceShell(project: project)
            } else {
                ProjectsHomeView()
            }
        }
        .background(Color(hex: "#FAFBFD").ignoresSafeArea())
    }
}

struct ProjectWorkspaceShell: View {
    let project: SiteProject
    @EnvironmentObject private var store: SiteFocusStore
    @Environment(\.horizontalSizeClass) private var sizeClass
    @State private var columnVisibility: NavigationSplitViewVisibility = .all

    var body: some View {
        GeometryReader { geo in
            if sizeClass == .regular && geo.size.width >= 700 {
                // iPad / Landscape Wide Split View matching SiteFocus Desktop Sidebar
                NavigationSplitView(columnVisibility: $columnVisibility) {
                    List {
                        Button {
                            store.selectedProject = nil
                        } label: {
                            Label("Change Project", systemImage: "square.grid.2x2")
                        }

                        Section {
                            navButton(.overview, icon: "building.2")
                        }

                        Section("WORKFORCE") {
                            navButton(.trends, icon: "chart.line.uptrend.xyaxis")
                            navButton(.workers, icon: "person.2")
                            navButton(.locator, icon: "location.viewfinder")
                            navButton(.organizations, icon: "building")
                            navButton(.groupMessage, icon: "message")
                        }

                        Section("INFRASTRUCTURE") {
                            navButton(.monitors, icon: "antenna.radiowaves.left.and.right")
                        }

                        Section {
                            Label(store.currentUsername, systemImage: "person.circle")
                                .lineLimit(1)
                                .truncationMode(.tail)
                            Button("Collapse") {
                                columnVisibility = columnVisibility == .all ? .detailOnly : .all
                            }
                            Button("Logout", role: .destructive) {
                                store.signOut()
                            }
                        }
                    }
                    .navigationTitle(project.name)
                } detail: {
                    activeDestinationView
                        .frame(maxWidth: .infinity, maxHeight: .infinity)
                }
            } else {
                // Compact / Standard iPhone & iPad Slide Over with Safe Area & Dynamic Island compatibility
                TabView(selection: $store.activeRoute) {
                    NavigationStack { ProjectOverviewView(project: project) }
                        .tabItem { Label("Overview", systemImage: "building.2") }
                        .tag(ProjectRoute.overview)

                    NavigationStack { WorkersView(project: project) }
                        .tabItem { Label("Workers", systemImage: "person.2") }
                        .tag(ProjectRoute.workers)

                    NavigationStack { LocatorView(project: project) }
                        .tabItem { Label("Locator", systemImage: "location.viewfinder") }
                        .tag(ProjectRoute.locator)

                    NavigationStack { OrganizationsView(project: project) }
                        .tabItem { Label("Orgs", systemImage: "building") }
                        .tag(ProjectRoute.organizations)

                    NavigationStack { MoreProjectToolsView(project: project) }
                        .tabItem { Label("More", systemImage: "ellipsis.circle") }
                        .tag(ProjectRoute.trends)
                }
            }
        }
    }

    @ViewBuilder
    private func navButton(_ route: ProjectRoute, icon: String) -> some View {
        Button {
            store.activeRoute = route
        } label: {
            Label(route.rawValue, systemImage: icon)
                .foregroundColor(store.activeRoute == route ? Color(hex: "#14B8A6") : .primary)
        }
    }

    @ViewBuilder
    private var activeDestinationView: some View {
        switch store.activeRoute {
        case .overview: ProjectOverviewView(project: project)
        case .trends: WorkforceTrendsView(project: project)
        case .workers: WorkersView(project: project)
        case .locator: LocatorView(project: project)
        case .organizations: OrganizationsView(project: project)
        case .groupMessage: GroupMessageView(project: project)
        case .monitors: MonitorsView(project: project)
        }
    }
}

extension Color {
    init(hex: String) {
        let hex = hex.trimmingCharacters(in: CharacterSet.alphanumerics.inverted)
        var int: UInt64 = 0
        Scanner(string: hex).scanHexInt64(&int)
        let r, g, b: UInt64
        r = (int >> 16) & 0xFF
        g = (int >> 8) & 0xFF
        b = int & 0xFF
        self.init(.sRGB, red: Double(r) / 255, green: Double(g) / 255, blue: Double(b) / 255, opacity: 1)
    }
}
