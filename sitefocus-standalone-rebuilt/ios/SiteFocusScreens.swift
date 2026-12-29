import SwiftUI
import UIKit
import UniformTypeIdentifiers

struct LoginView: View {
    @EnvironmentObject private var store: SiteFocusStore
    @Environment(\.horizontalSizeClass) private var sizeClass
    @State private var authMode: String = "login" // login | signup | forgot | reset
    @State private var name = ""
    @State private var email = "mile.joncevski@vaddcs.com"
    @State private var password = ""
    @State private var resetToken = ""
    @State private var localMessage: String? = nil
    @State private var localError: String? = nil
    @State private var isWorking = false
    @State private var publicOrgs: [(id: Int, name: String)] = []
    @State private var selectedOrgId: Int = 0

    var body: some View {
        GeometryReader { geo in
            let isWide = sizeClass == .regular && geo.size.width >= 700
            Group {
                if isWide {
                    HStack(spacing: 0) {
                        loginHeroBanner(isWide: true)
                            .frame(maxWidth: .infinity, maxHeight: .infinity)
                        ScrollView {
                            VStack {
                                Spacer(minLength: 32)
                                loginCardPanel
                                Spacer(minLength: 32)
                            }
                            .frame(maxWidth: .infinity, minHeight: max(500, geo.size.height))
                        }
                        .background(Color(hex: "#F8FAFC"))
                    }
                } else {
                    ScrollView {
                        VStack(spacing: 0) {
                            loginHeroBanner(isWide: false)
                                .frame(minHeight: geo.size.height < 460 ? 168 : 248)
                            loginCardPanel
                                .padding(.top, 16)
                                .padding(.bottom, 28)
                        }
                    }
                    .background(Color(hex: "#F8FAFC"))
                }
            }
        }
        .ignoresSafeArea(edges: .top)
    }

    @ViewBuilder
    private func loginLogoBadge(size: CGFloat) -> some View {
        ZStack {
            RoundedRectangle(cornerRadius: 16, style: .continuous)
                .fill(Color(hex: "#131E29"))
                .frame(width: size, height: size)
                .overlay(
                    RoundedRectangle(cornerRadius: 16, style: .continuous)
                        .stroke(Color.white.opacity(0.18), lineWidth: 1)
                )
            if let uiImage = UIImage(named: "LaunchLogo") {
                Image(uiImage: uiImage)
                    .resizable()
                    .scaledToFit()
                    .frame(width: size * 0.64, height: size * 0.64)
            } else {
                Image(systemName: "building.2.fill")
                    .font(.system(size: size * 0.44, weight: .semibold))
                    .foregroundColor(.white)
            }
        }
    }

    private func loginHeroBanner(isWide: Bool) -> some View {
        ZStack {
            Color(hex: "#0B1218")
            VStack(spacing: 12) {
                loginLogoBadge(size: isWide ? 80 : 72)
                Text("Site Focus")
                    .font(isWide ? .largeTitle.bold() : .title2.bold())
                    .foregroundColor(.white)
                Text("Streamline your construction projects with powerful reporting tools")
                    .font(.caption)
                    .foregroundColor(.white.opacity(0.82))
                    .multilineTextAlignment(.center)
                    .padding(.horizontal, 12)
            }
            .padding(.top, isWide ? 32 : 58)
            .padding(.bottom, isWide ? 32 : 28)
            .padding(.horizontal, 24)
        }
    }

    private var loginCardPanel: some View {
        VStack(spacing: 14) {
            VStack(spacing: 4) {
                Text("VADD").font(.title.weight(.black)).tracking(-1)
                Text("CONSTRUCTION SERVICES").font(.caption2.bold()).tracking(2)
                Text(authMode == "signup" ? "Create your account" : authMode == "forgot" ? "Reset your password" : authMode == "reset" ? "Enter token & new password" : "Login to your account")
                    .font(.caption)
                    .foregroundColor(.secondary)
            }
            if authMode == "signup" {
                TextField("Full Name", text: $name)
                    .textFieldStyle(.roundedBorder)
            }
            if authMode != "reset" {
                TextField("Email", text: $email)
                    .textFieldStyle(.roundedBorder)
                    .keyboardType(.emailAddress)
                    .textInputAutocapitalization(.never)
                    .autocorrectionDisabled()
            }
            if authMode == "reset" {
                TextField("Reset Token", text: $resetToken)
                    .textFieldStyle(.roundedBorder)
                    .textInputAutocapitalization(.never)
                    .autocorrectionDisabled()
            }
            if authMode == "login" || authMode == "signup" || authMode == "reset" {
                SecureField(authMode == "reset" ? "New Password" : "Password", text: $password)
                    .textFieldStyle(.roundedBorder)
            }
            if authMode == "signup" && !publicOrgs.isEmpty {
                Picker("Organization (optional)", selection: $selectedOrgId) {
                    Text("None").tag(0)
                    ForEach(publicOrgs, id: \.id) { org in
                        Text(org.name).tag(org.id)
                    }
                }
                .pickerStyle(.menu)
                .frame(maxWidth: .infinity, alignment: .leading)
            }
            if authMode == "login" {
                HStack {
                    Spacer()
                    Button("Forgot password?") {
                        localError = nil
                        localMessage = nil
                        authMode = "forgot"
                    }
                    .font(.caption)
                    .foregroundColor(.secondary)
                }
            }
            if let localMessage {
                Text(localMessage)
                    .font(.caption2)
                    .foregroundColor(Color(hex: "#0F766E"))
                    .frame(maxWidth: .infinity, alignment: .leading)
            }
            if let err = localError ?? store.authError {
                Text(err)
                    .font(.caption)
                    .foregroundColor(.red)
                    .frame(maxWidth: .infinity, alignment: .leading)
            }
            Button((store.isSigningIn || isWorking) ? "Please wait..." : (authMode == "signup" ? "Create account" : authMode == "forgot" ? "Send reset link" : authMode == "reset" ? "Update password" : "Sign in")) {
                localError = nil
                localMessage = nil
                Task { @MainActor in
                    switch authMode {
                    case "signup":
                        await store.signUp(name: name, email: email, password: password, organizationId: selectedOrgId > 0 ? selectedOrgId : nil)
                    case "forgot":
                        let cleanEmail = email.trimmingCharacters(in: .whitespacesAndNewlines)
                        guard !cleanEmail.isEmpty else {
                            localError = "Enter your email address."
                            return
                        }
                        isWorking = true
                        defer { isWorking = false }
                        do {
                            try await SiteFocusApiClient.shared.resetPassword(email: cleanEmail)
                            localMessage = "Reset instructions sent to \(cleanEmail)."
                        } catch {
                            localError = error.localizedDescription
                        }
                    case "reset":
                        let cleanTok = resetToken.trimmingCharacters(in: .whitespacesAndNewlines)
                        guard !cleanTok.isEmpty, !password.isEmpty else {
                            localError = "Reset token and new password are required."
                            return
                        }
                        isWorking = true
                        defer { isWorking = false }
                        do {
                            try await SiteFocusApiClient.shared.confirmResetPassword(token: cleanTok, newPassword: password)
                            resetToken = ""
                            password = ""
                            localMessage = "Password updated. Sign in with your new password."
                            authMode = "login"
                        } catch {
                            localError = error.localizedDescription
                        }
                    default:
                        await store.signIn(email: email, password: password)
                    }
                }
            }
            .disabled(store.isSigningIn || isWorking)
            .frame(maxWidth: .infinity)
            .buttonStyle(.borderedProminent)
            .tint(Color(hex: "#1D6FE8"))

            HStack {
                if authMode == "login" {
                    Button("Create a new account") {
                        localError = nil
                        localMessage = nil
                        authMode = "signup"
                        Task { @MainActor in
                            if publicOrgs.isEmpty {
                                publicOrgs = await SiteFocusApiClient.shared.fetchPublicOrganizations()
                            }
                        }
                    }
                } else if authMode == "forgot" {
                    Button("Have token?") {
                        localError = nil
                        localMessage = nil
                        authMode = "reset"
                    }
                    Spacer()
                    Button("Back to sign in") {
                        localError = nil
                        localMessage = nil
                        authMode = "login"
                    }
                } else {
                    Button("Already have an account? Sign in") {
                        localError = nil
                        localMessage = nil
                        authMode = "login"
                    }
                }
            }
            .font(.caption2)
        }
        .padding(24)
        .frame(maxWidth: 420)
        .background(Color.white)
        .cornerRadius(14)
        .overlay(RoundedRectangle(cornerRadius: 14).stroke(Color.gray.opacity(0.2)))
        .padding(.horizontal, 16)
    }
}

struct ProjectsHomeView: View {
    @EnvironmentObject private var store: SiteFocusStore
    @State private var showCreateProject = false
    @State private var newProjectName = ""
    @State private var newProjectAddress = ""
    @State private var newMaxOrgs = "10"
    @State private var newMaxWorkers = "50"
    @State private var createError: String? = nil
    @State private var isCreating = false

    var body: some View {
        NavigationStack {
            GeometryReader { geo in
                let gridColumns = [GridItem(.adaptive(minimum: geo.size.width < 390 ? 260 : 220), spacing: 16)]
                ScrollView {
                    VStack(alignment: .leading, spacing: 16) {
                        ViewThatFits(in: .horizontal) {
                            HStack(alignment: .center) {
                                projectsHeaderText
                                Spacer(minLength: 12)
                                createProjectButton
                            }
                            VStack(alignment: .leading, spacing: 10) {
                                projectsHeaderText
                                createProjectButton
                            }
                        }

                        if let err = store.syncError {
                            HStack {
                                Text(err).font(.caption).foregroundColor(.red)
                                Spacer()
                                Button("Retry") { Task { await store.refreshProjects() } }
                                    .font(.caption.bold())
                            }
                            .padding()
                            .background(Color.red.opacity(0.08))
                            .cornerRadius(10)
                        }

                        if store.projects.isEmpty {
                            VStack(spacing: 8) {
                                Text("No projects returned from Xano for this account yet.")
                                    .font(.subheadline)
                                    .foregroundColor(.secondary)
                                    .multilineTextAlignment(.center)
                                Button("Refresh Projects") { Task { await store.refreshProjects() } }
                                    .buttonStyle(.bordered)
                            }
                            .frame(maxWidth: .infinity)
                            .padding(24)
                            .background(Color.white)
                            .cornerRadius(14)
                        } else {
                            LazyVGrid(columns: gridColumns, spacing: 16) {
                                ForEach(store.projects) { project in
                                    VStack(alignment: .leading, spacing: 8) {
                                        Button {
                                            store.selectedProject = project
                                            store.activeRoute = .overview
                                            Task { await store.loadLiveProjectData(for: project) }
                                        } label: {
                                            VStack(alignment: .leading, spacing: 8) {
                                                RoundedRectangle(cornerRadius: 10)
                                                    .fill(Color(hex: "#1B3150").gradient)
                                                    .frame(height: 110)
                                                    .overlay {
                                                        if let urlStr = project.sitePhotoUrl, let url = URL(string: urlStr) {
                                                            AsyncImage(url: url) { img in
                                                                img.resizable().scaledToFill()
                                                            } placeholder: {
                                                                Image(systemName: "building.columns.fill")
                                                                    .font(.largeTitle)
                                                                    .foregroundColor(.white.opacity(0.6))
                                                            }
                                                        } else {
                                                            Image(systemName: "building.columns.fill")
                                                                .font(.largeTitle)
                                                                .foregroundColor(.white.opacity(0.6))
                                                        }
                                                    }
                                                    .clipShape(RoundedRectangle(cornerRadius: 10))
                                                Text(project.name)
                                                    .font(.headline)
                                                    .foregroundColor(.primary)
                                                    .lineLimit(2)
                                                    .multilineTextAlignment(.leading)
                                            }
                                        }
                                        HStack {
                                            Text(project.status)
                                                .font(.caption.bold())
                                                .padding(.horizontal, 10)
                                                .padding(.vertical, 3)
                                                .background(Color(hex: "#14B8A6"))
                                                .foregroundColor(.white)
                                                .clipShape(Capsule())
                                            Spacer()
                                        }
                                    }
                                    .padding(12)
                                    .background(Color.white)
                                    .cornerRadius(14)
                                    .overlay(RoundedRectangle(cornerRadius: 14).stroke(Color.gray.opacity(0.2)))
                                }
                            }
                        }
                    }
                    .frame(maxWidth: 1120, alignment: .leading)
                    .padding()
                    .frame(maxWidth: .infinity)
                }
            }
            .toolbar {
                ToolbarItem(placement: .topBarLeading) {
                    Label(store.currentUsername, systemImage: "person.circle")
                        .font(.caption)
                        .lineLimit(1)
                        .truncationMode(.tail)
                        .frame(maxWidth: 160, alignment: .leading)
                }
                ToolbarItem(placement: .topBarTrailing) {
                    HStack(spacing: 12) {
                        Button { Task { await store.refreshProjects() } } label: { Image(systemName: "arrow.clockwise") }
                        Button("Logout") { store.signOut() }
                            .font(.caption)
                    }
                }
            }
            .sheet(isPresented: $showCreateProject) {
                NavigationStack {
                    Form {
                        Section("Project Details") {
                            TextField("Project Name", text: $newProjectName)
                            TextField("Site Address", text: $newProjectAddress)
                            TextField("Max Organizations", text: $newMaxOrgs).keyboardType(.numberPad)
                            TextField("Max Workers", text: $newMaxWorkers).keyboardType(.numberPad)
                        }
                        if let createError {
                            Text(createError).font(.caption).foregroundColor(.red)
                        }
                    }
                    .navigationTitle("Create project")
                    .toolbar {
                        ToolbarItem(placement: .cancellationAction) {
                            Button("Cancel") { showCreateProject = false }
                        }
                        ToolbarItem(placement: .confirmationAction) {
                            Button(isCreating ? "Creating..." : "Create") {
                                let cleanName = newProjectName.trimmingCharacters(in: .whitespaces)
                                guard !cleanName.isEmpty else {
                                    createError = "Project Name is required."
                                    return
                                }
                                createError = nil
                                isCreating = true
                                let createdAddress = newProjectAddress.trimmingCharacters(in: .whitespaces)
                                let maxOrgsVal = Int(newMaxOrgs) ?? 10
                                let maxWorkersVal = Int(newMaxWorkers) ?? 50
                                Task { @MainActor in
                                    defer { isCreating = false }
                                    do {
                                        guard let token = store.authToken else { return }
                                        _ = try await SiteFocusApiClient.shared.createProject(
                                            payload: [
                                                "owner_organization": store.ownerOrganizationId,
                                                "name": cleanName,
                                                "address": createdAddress,
                                                "max_orgs": maxOrgsVal,
                                                "max_workers": maxWorkersVal
                                            ],
                                            token: token
                                        )
                                        await store.refreshProjects()
                                        newProjectName = ""
                                        newProjectAddress = ""
                                        showCreateProject = false
                                    } catch {
                                        createError = error.localizedDescription
                                    }
                                }
                            }
                            .disabled(isCreating)
                        }
                    }
                }
            }
        }
    }

    private var projectsHeaderText: some View {
        VStack(alignment: .leading, spacing: 4) {
            Text("Welcome, \(store.currentUsername)")
                .font(.title2.bold())
                .lineLimit(2)
            Text("Select a project to view reports and manage construction activities")
                .font(.subheadline)
                .foregroundColor(.secondary)
        }
    }

    @ViewBuilder
    private var createProjectButton: some View {
        if store.isAdmin {
            Button {
                createError = nil
                showCreateProject = true
            } label: {
                Label("Create project", systemImage: "plus")
                    .font(.caption.bold())
            }
            .buttonStyle(.borderedProminent)
            .tint(Color(hex: "#14B8A6"))
        }
    }
}

struct ProjectOverviewView: View {
    let project: SiteProject
    @EnvironmentObject private var store: SiteFocusStore
    @State private var mode = 0

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 16) {
                VStack(alignment: .leading, spacing: 8) {
                    Text(project.name.uppercased()).font(.title3.bold())
                    Label(project.address.isEmpty ? "No site address" : project.address, systemImage: "mappin.and.ellipse")
                        .font(.subheadline)
                        .foregroundColor(.secondary)
                    Divider()
                    Text("Weather: \(project.forecast) · High \(project.highTemp) · Low \(project.lowTemp) · Humidity \(project.humidity)")
                        .font(.caption)
                        .foregroundColor(.secondary)
                }
                .padding()
                .background(Color.white)
                .cornerRadius(12)

                ViewThatFits(in: .horizontal) {
                    HStack {
                        windowPicker
                        Spacer(minLength: 12)
                        locateWorkerButton
                    }
                    VStack(alignment: .leading, spacing: 10) {
                        windowPicker
                        locateWorkerButton
                    }
                }

                LazyVGrid(columns: [GridItem(.adaptive(minimum: 155), spacing: 12)], spacing: 12) {
                    kpiCard(title: "Organizations", onsite: store.overviewOrgsOnsite, maxVal: project.maxOrgs)
                    kpiCard(title: "Workers", onsite: store.overviewWorkersOnsite, maxVal: project.maxWorkers)
                }
            }
            .frame(maxWidth: 960, alignment: .leading)
            .padding()
            .frame(maxWidth: .infinity)
        }
        .navigationTitle("Project Overview")
    }

    private var windowPicker: some View {
        Picker("Window", selection: $mode) {
            Text("Current").tag(0)
            Text("Today").tag(1)
        }
        .pickerStyle(.segmented)
        .frame(maxWidth: 260)
        .onChange(of: mode) { next in
            Task {
                guard let token = store.authToken else { return }
                let ov = next == 0
                    ? try? await SiteFocusApiClient.shared.fetchOverviewCurrent(projectId: project.id, token: token)
                    : try? await SiteFocusApiClient.shared.fetchOverviewToday(projectId: project.id, token: token)
                if let ov {
                    store.overviewOrgsOnsite = (ov["organizations_onsite"] as? Int) ?? (ov["orgs_onsite"] as? Int) ?? store.overviewOrgsOnsite
                    store.overviewWorkersOnsite = (ov["workers_onsite"] as? Int) ?? (ov["onsite_workers"] as? Int) ?? store.overviewWorkersOnsite
                }
            }
        }
    }

    private var locateWorkerButton: some View {
        Button("Locate Worker") {
            store.activeRoute = .locator
        }
        .buttonStyle(.bordered)
    }

    private func kpiCard(title: String, onsite: Int, maxVal: Int) -> some View {
        VStack(alignment: .leading, spacing: 6) {
            Text(title).font(.subheadline.bold())
            Text("ONSITE: \(onsite) / MAX: \(maxVal)").font(.caption.monospacedDigit())
            ProgressView(value: Double(min(onsite, max(1, maxVal))), total: Double(max(1, maxVal)))
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding()
        .background(Color.white)
        .cornerRadius(12)
    }
}

struct WorkforceTrendsView: View {
    let project: SiteProject
    @EnvironmentObject private var store: SiteFocusStore
    @State private var rangeSelection = "Last 7 Days"
    @State private var summaryStatus = "Ready"

    var body: some View {
        List {
            Section("Workforce Trends · \(project.name)") {
                Picker("Date Range", selection: $rangeSelection) {
                    Text("Last 7 Days").tag("Last 7 Days")
                    Text("Last 14 Days").tag("Last 14 Days")
                    Text("Last 30 Days").tag("Last 30 Days")
                }
                Button("Sync Live Analytics") {
                    Task {
                        guard let token = store.authToken else { return }
                        do {
                            let s = try await SiteFocusApiClient.shared.fetchWorkforceSummary(projectId: project.id, token: token)
                            _ = try await SiteFocusApiClient.shared.fetchWorkforceAnalytics(projectId: project.id, token: token)
                            let count = (s["workers_count"] as? Int) ?? store.workers.count
                            summaryStatus = "Synced (\(count) workers)"
                        } catch {
                            summaryStatus = "Sync failed: \(error.localizedDescription)"
                        }
                    }
                }
                Text(summaryStatus).font(.caption).foregroundColor(.secondary)
            }
        }
        .frame(maxWidth: 960)
        .frame(maxWidth: .infinity)
        .navigationTitle("Workforce Trends")
    }
}

struct WorkersView: View {
    let project: SiteProject
    @EnvironmentObject private var store: SiteFocusStore

    @State private var search = ""
    @State private var actionStatus: String? = nil
    @State private var actionError: String? = nil

    // Add / Edit Worker
    @State private var showWorkerForm = false
    @State private var editingWorker: WorkerRecord? = nil
    @State private var first = ""
    @State private var last = ""
    @State private var email = ""
    @State private var phone = ""
    @State private var org = "VADD"
    @State private var jobTitle = "Field Worker"
    @State private var trade = "General"
    @State private var experience = "Journeyman"
    @State private var badgeMac = ""
    @State private var workerFormError: String? = nil
    @State private var isSavingWorker = false

    // Bulk Upload CSV
    @State private var showBulkCsvSheet = false
    @State private var showCsvFilePicker = false
    @State private var csvText = "first_name,last_name,email,phone,organization,title,badge_mac\n"
    @State private var bulkError: String? = nil
    @State private var bulkValidationText: String? = nil
    @State private var isValidatingCsv = false
    @State private var isUploadingCsv = false

    // Trail & Badges
    @State private var showTrailSheet = false
    @State private var trailWorkerName = ""
    @State private var trailEvents: [TrailRecord] = []
    @State private var showBadgesSheet = false
    @State private var newBadgeMac = ""
    @State private var badgeError: String? = nil

    private let experienceOptions = ["Apprentice", "Journeyman", "Foreman", "Superintendent", "Project Manager"]

    private var orgChoices: [String] {
        let names = store.organizations.filter { !$0.isRemoved }.map { $0.name }.filter { !$0.isEmpty }
        return names.isEmpty ? ["VADD"] : Array(NSOrderedSet(array: names)) as? [String] ?? names
    }

    private var filteredWorkers: [WorkerRecord] {
        if search.trimmingCharacters(in: .whitespaces).isEmpty { return store.workers }
        return store.workers.filter {
            $0.fullName.localizedCaseInsensitiveContains(search)
            || $0.organization.localizedCaseInsensitiveContains(search)
            || $0.badgeMac.localizedCaseInsensitiveContains(search)
        }
    }

    var body: some View {
        VStack(spacing: 0) {
            // Visible top action bar so Bulk Upload, + Add Worker, and Badges never overflow off iPhone screen
            ScrollView(.horizontal, showsIndicators: false) {
                HStack(spacing: 8) {
                    Button {
                        openAddWorker()
                    } label: {
                        Label("Add Worker", systemImage: "plus")
                            .font(.caption.bold())
                    }
                    .buttonStyle(.borderedProminent)
                    .tint(Color(hex: "#14B8A6"))

                    Button {
                        bulkError = nil
                        showBulkCsvSheet = true
                    } label: {
                        Label("Bulk Upload", systemImage: "doc.badge.plus")
                            .font(.caption.bold())
                    }
                    .buttonStyle(.bordered)

                    Button {
                        badgeError = nil
                        showBadgesSheet = true
                    } label: {
                        Label("Badges (\(store.badges.count))", systemImage: "creditcard")
                            .font(.caption.bold())
                    }
                    .buttonStyle(.bordered)
                }
                .padding(.horizontal, 16)
                .padding(.vertical, 10)
            }
            .background(Color(hex: "#FAFBFD"))

            if let err = actionError {
                Text(err)
                    .font(.caption)
                    .foregroundColor(.red)
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .padding(.horizontal, 16)
                    .padding(.vertical, 6)
                    .background(Color.red.opacity(0.08))
            } else if let ok = actionStatus {
                Text(ok)
                    .font(.caption)
                    .foregroundColor(Color(hex: "#0F766E"))
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .padding(.horizontal, 16)
                    .padding(.vertical, 6)
                    .background(Color.teal.opacity(0.1))
            }

            List {
                if filteredWorkers.isEmpty {
                    Text(store.workers.isEmpty ? "No workers in this project yet. Tap + Add Worker or Bulk Upload." : "No workers match \"\(search)\".")
                        .font(.subheadline)
                        .foregroundColor(.secondary)
                        .padding(.vertical, 12)
                } else {
                    ForEach(filteredWorkers) { worker in
                        VStack(alignment: .leading, spacing: 6) {
                            HStack(alignment: .top, spacing: 8) {
                                VStack(alignment: .leading, spacing: 2) {
                                    Text(worker.fullName).font(.headline)
                                    Text("\(worker.organization) · \(worker.trade)")
                                        .font(.caption)
                                        .foregroundColor(.secondary)
                                }
                                Spacer(minLength: 8)
                                VStack(alignment: .trailing, spacing: 2) {
                                    Text(worker.badgeMac)
                                        .font(.caption.monospaced())
                                        .lineLimit(1)
                                        .minimumScaleFactor(0.8)
                                        .padding(.horizontal, 8)
                                        .padding(.vertical, 3)
                                        .background(Color(hex: "#EEF2FF"))
                                        .cornerRadius(6)
                                    Text(worker.title)
                                        .font(.caption2)
                                        .foregroundColor(.secondary)
                                        .lineLimit(1)
                                }
                            }
                            ScrollView(.horizontal, showsIndicators: false) {
                                HStack(spacing: 8) {
                                    Button("Edit") { openEditWorker(worker) }
                                        .font(.caption.bold())
                                        .buttonStyle(.bordered)
                                    Button("Trail") { loadTrail(for: worker) }
                                        .font(.caption.bold())
                                        .buttonStyle(.bordered)
                                    Button("Unassign", role: .destructive) {
                                        unassignWorker(worker)
                                    }
                                    .font(.caption.bold())
                                    .buttonStyle(.bordered)
                                }
                            }
                        }
                        .padding(.vertical, 4)
                    }
                }
            }
            .listStyle(.plain)
        }
        .frame(maxWidth: 960)
        .frame(maxWidth: .infinity)
        .searchable(text: $search, prompt: "Search worker")
        .navigationTitle("Workers")
        .refreshable {
            await store.loadLiveProjectData(for: project)
        }
        .sheet(isPresented: $showWorkerForm) {
            workerFormSheet
        }
        .sheet(isPresented: $showBulkCsvSheet) {
            bulkCsvSheet
        }
        .sheet(isPresented: $showTrailSheet) {
            trailSheet
        }
        .sheet(isPresented: $showBadgesSheet) {
            badgesSheet
        }
    }

    private var assignableWorkers: [WorkerRecord] {
        store.workers.filter { $0.serverId > 0 }
    }

    private var workerFormSheet: some View {
        NavigationStack {
            Form {
                Section("Contact Info") {
                    TextField("First Name *", text: $first)
                    TextField("Last Name *", text: $last)
                    TextField("Email", text: $email)
                        .keyboardType(.emailAddress)
                        .textInputAutocapitalization(.never)
                    TextField("Phone", text: $phone)
                        .keyboardType(.phonePad)
                }
                Section("Job & Organization") {
                    Picker("Organization", selection: $org) {
                        ForEach(orgChoices, id: \.self) { name in
                            Text(name).tag(name)
                        }
                    }
                    TextField("Job Title", text: $jobTitle)
                    Picker("Trade", selection: $trade) {
                        ForEach(store.tradeOptions, id: \.self) { item in
                            Text(item).tag(item)
                        }
                    }
                    Picker("Experience", selection: $experience) {
                        ForEach(experienceOptions, id: \.self) { lvl in
                            Text(lvl).tag(lvl)
                        }
                    }
                }
                Section("Badge Info") {
                    TextField("Badge MAC (optional, e.g. A1A1A1A1A1A1)", text: $badgeMac)
                        .textInputAutocapitalization(.characters)
                        .autocorrectionDisabled()
                }
                if let workerFormError {
                    Section {
                        Text(workerFormError).font(.caption).foregroundColor(.red)
                    }
                }
            }
            .navigationTitle(editingWorker == nil ? "Add Worker" : "Edit Worker")
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("Cancel") { showWorkerForm = false }
                }
                ToolbarItem(placement: .confirmationAction) {
                    Button(isSavingWorker ? "Saving..." : "Save") {
                        saveWorkerForm()
                    }
                    .disabled(isSavingWorker)
                }
            }
        }
    }

    private var bulkCsvSheet: some View {
        let parsedRows = SiteFocusStore.parseCsvWorkersToRows(csvText)
        return NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: 12) {
                    Text("Upload a .CSV file or paste CSV rows (first_name, last_name, email, phone, organization, title, badge_mac).")
                        .font(.caption)
                        .foregroundColor(.secondary)

                    ScrollView(.horizontal, showsIndicators: false) {
                        HStack(spacing: 8) {
                            Button {
                                showCsvFilePicker = true
                            } label: {
                                Label("Choose .CSV", systemImage: "folder")
                            }
                            .buttonStyle(.borderedProminent)
                            .tint(Color(hex: "#14B8A6"))

                            Button("Template") {
                                loadBulkCsvTemplate()
                            }
                            .buttonStyle(.bordered)

                            Button("Sample") {
                                let defaultOrg: String = orgChoices.first ?? "VADD"
                                csvText = "first_name,last_name,email,phone,organization,title,badge_mac\nJohn,Doe,john.doe@example.com,555-0101,\(defaultOrg),Electrician,A1A1A1A1A1A1"
                                bulkError = nil
                            }
                            .buttonStyle(.bordered)
                        }
                    }

                    TextEditor(text: $csvText)
                        .font(.system(.caption, design: .monospaced))
                        .frame(minHeight: 160, maxHeight: 240)
                        .padding(8)
                        .overlay(RoundedRectangle(cornerRadius: 10).stroke(Color.gray.opacity(0.3)))

                    Button(isValidatingCsv ? "Validating..." : "Validate CSV") {
                        validateBulkCsvUpload()
                    }
                    .buttonStyle(.bordered)
                    .disabled(isValidatingCsv || isUploadingCsv || parsedRows.isEmpty)

                    Text("\(parsedRows.count) worker row(s) ready to upload")
                        .font(.caption.bold())
                        .foregroundColor(parsedRows.isEmpty ? .secondary : Color(hex: "#0F766E"))

                    if let bulkValidationText {
                        ScrollView {
                            Text(bulkValidationText)
                                .font(.system(.caption2, design: .monospaced))
                                .foregroundColor(Color(hex: "#0F766E"))
                                .frame(maxWidth: .infinity, alignment: .leading)
                        }
                        .frame(maxHeight: 110)
                        .padding(8)
                        .background(Color(hex: "#F0FDFA"))
                        .cornerRadius(8)
                    }

                    if let bulkError {
                        Text(bulkError)
                            .font(.caption)
                            .foregroundColor(.red)
                    }
                }
                .padding()
            }
            .navigationTitle("Bulk Upload Workers")
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("Cancel") { showBulkCsvSheet = false }
                }
                ToolbarItem(placement: .confirmationAction) {
                    Button(isUploadingCsv ? "Uploading..." : "Upload") {
                        submitBulkCsvUpload()
                    }
                    .disabled(isUploadingCsv)
                }
            }
        }
        .fileImporter(isPresented: $showCsvFilePicker, allowedContentTypes: [.commaSeparatedText, .plainText, .data]) { result in
            handleCsvImportResult(result)
        }
    }

    private var trailSheet: some View {
        NavigationStack {
            List {
                if trailEvents.isEmpty {
                    Text("No trail events recorded for \(trailWorkerName).")
                        .font(.subheadline)
                        .foregroundColor(.secondary)
                } else {
                    ForEach(trailEvents) { ev in
                        VStack(alignment: .leading, spacing: 4) {
                            Text(ev.zone).font(.headline)
                            Text("\(ev.event) · \(ev.timestamp)")
                                .font(.caption)
                                .foregroundColor(.secondary)
                        }
                    }
                }
            }
            .navigationTitle("Trail · \(trailWorkerName)")
            .toolbar {
                ToolbarItem(placement: .confirmationAction) {
                    Button("Done") { showTrailSheet = false }
                }
            }
        }
    }

    private var badgesSheet: some View {
        NavigationStack {
            VStack(spacing: 12) {
                HStack(spacing: 8) {
                    TextField("New Badge MAC", text: $newBadgeMac)
                        .textFieldStyle(.roundedBorder)
                        .textInputAutocapitalization(.characters)
                        .autocorrectionDisabled()
                    Button("Create") {
                        createNewBadge()
                    }
                    .buttonStyle(.borderedProminent)
                    .tint(Color(hex: "#14B8A6"))
                }
                .padding(.horizontal)

                if let badgeError {
                    Text(badgeError).font(.caption).foregroundColor(.red).padding(.horizontal)
                }

                List {
                    ForEach(store.badges) { badge in
                        badgeRow(badge)
                    }
                }
            }
            .padding(.top, 12)
            .navigationTitle("Badges (\(store.badges.count))")
            .toolbar {
                ToolbarItem(placement: .confirmationAction) {
                    Button("Done") { showBadgesSheet = false }
                }
            }
        }
    }

    private func badgeRow(_ badge: BadgeRecord) -> some View {
        let subtitle: String = {
            if let name = badge.workerName, !name.isEmpty {
                return name
            }
            return badge.status
        }()
        let workersForAssign: [WorkerRecord] = assignableWorkers
        return HStack {
            VStack(alignment: .leading, spacing: 2) {
                Text(badge.mac).font(.subheadline.monospaced().bold())
                Text(subtitle)
                    .font(.caption)
                    .foregroundColor(.secondary)
            }
            Spacer()
            if badge.workerId != nil {
                Button("Unassign", role: .destructive) {
                    unassignBadge(badge)
                }
                .font(.caption.bold())
                .buttonStyle(.bordered)
            } else if !workersForAssign.isEmpty {
                Menu("Assign") {
                    ForEach(workersForAssign) { worker in
                        Button(worker.fullName) {
                            assignBadge(badge, to: worker)
                        }
                    }
                }
                .font(.caption.bold())
            }
        }
    }

    private func loadBulkCsvTemplate() {
        Task { @MainActor in
            guard let token = store.authToken else { return }
            do {
                csvText = try await SiteFocusApiClient.shared.fetchBulkUploadTemplateCSV(projectId: project.id, token: token)
                bulkError = nil
            } catch {
                bulkError = error.localizedDescription
            }
        }
    }

    private func validateBulkCsvUpload() {
        let rows = SiteFocusStore.parseCsvWorkersToRows(csvText)
        guard !rows.isEmpty else {
            bulkError = "Add at least one worker row before validating."
            return
        }
        bulkError = nil
        bulkValidationText = nil
        isValidatingCsv = true
        Task { @MainActor in
            defer { isValidatingCsv = false }
            guard let token = store.authToken else {
                bulkError = "Session expired. Please sign in again."
                return
            }
            do {
                bulkValidationText = try await SiteFocusApiClient.shared.validateBulkUploadWorkersRows(projectId: project.id, rows: rows, token: token)
            } catch {
                bulkError = error.localizedDescription
            }
        }
    }

    private func submitBulkCsvUpload() {
        let rows = SiteFocusStore.parseCsvWorkersToRows(csvText)
        guard !rows.isEmpty else {
            bulkError = "Add at least one worker row before uploading."
            return
        }
        bulkError = nil
        isUploadingCsv = true
        Task { @MainActor in
            defer { isUploadingCsv = false }
            guard let token = store.authToken else {
                bulkError = "Session expired. Please sign in again to upload workers."
                return
            }
            do {
                try await SiteFocusApiClient.shared.bulkUploadWorkersRows(projectId: project.id, rows: rows, token: token)
                await store.loadLiveProjectData(for: project)
                actionStatus = "Uploaded \(rows.count) worker(s)."
                actionError = nil
                bulkValidationText = nil
                showBulkCsvSheet = false
            } catch {
                bulkError = error.localizedDescription
            }
        }
    }

    private func handleCsvImportResult(_ result: Result<URL, Error>) {
        switch result {
        case .success(let url):
            let needsStop = url.startAccessingSecurityScopedResource()
            defer {
                if needsStop { url.stopAccessingSecurityScopedResource() }
            }
            if let content = try? String(contentsOf: url, encoding: .utf8) {
                csvText = content
                bulkError = nil
            } else {
                bulkError = "Could not read selected file as UTF-8 text."
            }
        case .failure(let err):
            bulkError = err.localizedDescription
        }
    }

    private func createNewBadge() {
        let cleanMac = newBadgeMac.trimmingCharacters(in: .whitespaces).uppercased()
        guard !cleanMac.isEmpty else {
            badgeError = "Enter a badge MAC address."
            return
        }
        Task { @MainActor in
            guard let token = store.authToken else { return }
            do {
                try await SiteFocusApiClient.shared.createBadge(projectId: project.id, mac: cleanMac, token: token)
                newBadgeMac = ""
                badgeError = nil
                await store.loadLiveProjectData(for: project)
            } catch {
                badgeError = error.localizedDescription
            }
        }
    }

    private func assignBadge(_ badge: BadgeRecord, to worker: WorkerRecord) {
        Task { @MainActor in
            guard let token = store.authToken else { return }
            do {
                try await SiteFocusApiClient.shared.assignBadge(projectId: project.id, badgeId: badge.serverId, workerId: worker.serverId, token: token)
                await store.loadLiveProjectData(for: project)
            } catch {
                badgeError = error.localizedDescription
            }
        }
    }

    private func unassignBadge(_ badge: BadgeRecord) {
        Task { @MainActor in
            guard let token = store.authToken else { return }
            do {
                try await SiteFocusApiClient.shared.unassignBadge(projectId: project.id, badgeId: badge.serverId, token: token)
                await store.loadLiveProjectData(for: project)
            } catch {
                badgeError = error.localizedDescription
            }
        }
    }

    private func openAddWorker() {
        editingWorker = nil
        first = ""
        last = ""
        email = ""
        phone = ""
        org = orgChoices.first ?? "VADD"
        jobTitle = "Field Worker"
        trade = store.tradeOptions.first ?? "General"
        experience = "Journeyman"
        badgeMac = ""
        workerFormError = nil
        showWorkerForm = true
    }

    private func openEditWorker(_ worker: WorkerRecord) {
        editingWorker = worker
        first = worker.firstName
        last = worker.lastName
        email = worker.email
        phone = worker.phone
        org = worker.organization
        jobTitle = worker.title == "—" ? "Field Worker" : worker.title
        trade = worker.trade
        experience = worker.experienceLevel
        badgeMac = worker.badgeMac == "—" ? "" : worker.badgeMac
        workerFormError = nil
        showWorkerForm = true
    }

    private func saveWorkerForm() {
        let cleanFirst = first.trimmingCharacters(in: .whitespacesAndNewlines)
        let cleanLast = last.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !cleanFirst.isEmpty, !cleanLast.isEmpty else {
            workerFormError = "First Name and Last Name are required."
            return
        }
        workerFormError = nil
        isSavingWorker = true
        let cleanMac = badgeMac.trimmingCharacters(in: .whitespacesAndNewlines).uppercased()
        let cleanOrg = org.trimmingCharacters(in: .whitespacesAndNewlines)
        let cleanTitle = jobTitle.trimmingCharacters(in: .whitespacesAndNewlines)

        Task { @MainActor in
            defer { isSavingWorker = false }
            guard let token = store.authToken else {
                workerFormError = "Session expired. Please sign in again to save workers."
                return
            }
            do {
                if let editing = editingWorker, editing.serverId > 0 {
                    let globalPayload: [String: Any] = [
                        "first_name": cleanFirst,
                        "last_name": cleanLast,
                        "email": email.trimmingCharacters(in: .whitespaces),
                        "phone": phone.trimmingCharacters(in: .whitespaces),
                        "organization": cleanOrg,
                        "title": cleanTitle,
                        "trade": trade,
                        "experience_level": experience
                    ]
                    var projectPayload: [String: Any] = [
                        "organization": cleanOrg,
                        "title": cleanTitle,
                        "trade": trade,
                        "experience_level": experience
                    ]
                    if !cleanMac.isEmpty { projectPayload["badge_mac"] = cleanMac }
                    try await SiteFocusApiClient.shared.editWorker(
                        projectId: project.id,
                        workerId: editing.serverId,
                        globalPayload: globalPayload,
                        projectPayload: projectPayload,
                        token: token
                    )
                    actionStatus = "Updated \(cleanFirst) \(cleanLast)."
                } else {
                    var payload: [String: Any] = [
                        "first_name": cleanFirst,
                        "last_name": cleanLast,
                        "pii": [
                            "phone_num": phone.trimmingCharacters(in: .whitespaces),
                            "email": email.trimmingCharacters(in: .whitespaces)
                        ],
                        "company_general": cleanOrg,
                        "organization": cleanOrg,
                        "title": cleanTitle,
                        "trade": trade,
                        "experience_level": experience,
                        "assign_to_project": true
                    ]
                    if !cleanMac.isEmpty {
                        payload["badge_mac"] = cleanMac
                    }
                    try await SiteFocusApiClient.shared.createWorker(
                        projectId: project.id,
                        payload: payload,
                        token: token
                    )
                    actionStatus = "Added \(cleanFirst) \(cleanLast)."
                }
                actionError = nil
                await store.loadLiveProjectData(for: project)
                showWorkerForm = false
            } catch {
                workerFormError = error.localizedDescription
            }
        }
    }

    private func loadTrail(for worker: WorkerRecord) {
        trailWorkerName = worker.fullName
        trailEvents = []
        showTrailSheet = true
        Task { @MainActor in
            guard let token = store.authToken, worker.serverId > 0 else { return }
            do {
                let raw = try await SiteFocusApiClient.shared.fetchWorkerTrail(projectId: project.id, workerId: worker.serverId, token: token)
                trailEvents = raw.map { ev in
                    TrailRecord(
                        id: UUID(),
                        zone: (ev["zone_name"] as? String) ?? (ev["room_name"] as? String) ?? (ev["location"] as? String) ?? "Zone",
                        timestamp: (ev["timestamp"] as? String) ?? (ev["created_at"] as? String) ?? (ev["seen_at"] as? String) ?? "—",
                        event: (ev["event"] as? String) ?? (ev["status"] as? String) ?? "Seen"
                    )
                }
            } catch {
                actionError = error.localizedDescription
            }
        }
    }

    private func unassignWorker(_ worker: WorkerRecord) {
        Task { @MainActor in
            guard let token = store.authToken, worker.serverId > 0 else { return }
            do {
                try await SiteFocusApiClient.shared.unassignWorker(projectId: project.id, workerId: worker.serverId, token: token)
                actionStatus = "Unassigned \(worker.fullName)."
                actionError = nil
                await store.loadLiveProjectData(for: project)
            } catch {
                actionError = error.localizedDescription
            }
        }
    }
}

struct LocatorView: View {
    let project: SiteProject
    @EnvironmentObject private var store: SiteFocusStore
    @State private var search = ""

    var body: some View {
        List {
            if store.locatorWorkers.isEmpty {
                Text("No located workers returned for this search.")
                    .font(.caption)
                    .foregroundColor(.secondary)
            } else {
                ForEach(store.locatorWorkers) { worker in
                    VStack(alignment: .leading, spacing: 4) {
                        Text(worker.fullName).font(.headline)
                        HStack(spacing: 8) {
                            Text(worker.lastSeenLocation).font(.subheadline)
                            Spacer(minLength: 8)
                            Text(worker.lastSeenAt)
                                .font(.caption)
                                .foregroundColor(.secondary)
                                .lineLimit(1)
                        }
                    }
                }
            }
        }
        .frame(maxWidth: 960)
        .frame(maxWidth: .infinity)
        .searchable(text: $search, prompt: "Locate worker by name")
        .task(id: project.id) {
            await store.locateWorkers(for: project.id, search: search)
        }
        .onChange(of: search) { q in
            Task {
                await store.locateWorkers(for: project.id, search: q)
            }
        }
        .navigationTitle("Locate Workers")
    }
}

struct OrganizationsView: View {
    let project: SiteProject
    @EnvironmentObject private var store: SiteFocusStore
    @State private var showRemoved = false
    @State private var orgError: String? = nil

    @State private var showOrgForm = false
    @State private var editingOrg: OrganizationRecord? = nil
    @State private var orgName = ""
    @State private var orgDivision = "General"
    @State private var orgRole = "Contractor"
    @State private var projectNumber = ""
    @State private var pocName = ""
    @State private var pocPhone = ""
    @State private var pocEmail = ""
    @State private var isPrimary = false
    @State private var showOnOverview = true
    @State private var editOrgGlobal = false
    @State private var formError: String? = nil
    @State private var isSaving = false

    private let roles = ["Owner", "GC", "Contractor", "Subcontractor", "Vendor"]

    var body: some View {
        VStack(spacing: 0) {
            ViewThatFits(in: .horizontal) {
                HStack {
                    Toggle("Show Removed", isOn: $showRemoved)
                        .font(.caption)
                    Spacer(minLength: 12)
                    addOrgButton
                }
                VStack(alignment: .leading, spacing: 8) {
                    Toggle("Show Removed", isOn: $showRemoved)
                        .font(.caption)
                    addOrgButton
                }
            }
            .padding(.horizontal, 16)
            .padding(.vertical, 10)
            .background(Color(hex: "#FAFBFD"))

            if let orgError {
                Text(orgError)
                    .font(.caption)
                    .foregroundColor(.red)
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .padding(.horizontal, 16)
                    .padding(.vertical, 6)
            }

            List(store.organizations.filter { showRemoved || !$0.isRemoved }) { org in
                VStack(alignment: .leading, spacing: 6) {
                    HStack(alignment: .top, spacing: 8) {
                        VStack(alignment: .leading, spacing: 2) {
                            Text(org.name).font(.headline)
                            Text("\(org.role) · \(org.division) · Project# \(org.projectNumber)")
                                .font(.caption)
                                .foregroundColor(.secondary)
                        }
                        Spacer(minLength: 8)
                        Text("\(org.workersCount) Workers")
                            .font(.caption.bold())
                            .lineLimit(1)
                    }
                    HStack(spacing: 8) {
                        Button("Edit") { openEditOrg(org) }
                            .font(.caption.bold())
                            .buttonStyle(.bordered)
                        if !org.isRemoved {
                            Button("Remove", role: .destructive) {
                                Task { @MainActor in
                                    guard let token = store.authToken, org.serverId > 0 else { return }
                                    do {
                                        try await SiteFocusApiClient.shared.removeOrganization(projectId: project.id, orgId: org.serverId, token: token)
                                        orgError = nil
                                        await store.loadLiveProjectData(for: project)
                                    } catch {
                                        orgError = error.localizedDescription
                                    }
                                }
                            }
                            .font(.caption.bold())
                            .buttonStyle(.bordered)
                        }
                        if store.isAdmin && org.serverId > 0 {
                            Button("Delete Global", role: .destructive) {
                                Task { @MainActor in
                                    guard let token = store.authToken else { return }
                                    do {
                                        try await SiteFocusApiClient.shared.deleteGlobalOrganization(orgId: org.serverId, token: token)
                                        orgError = nil
                                        await store.loadLiveProjectData(for: project)
                                    } catch {
                                        orgError = error.localizedDescription
                                    }
                                }
                            }
                            .font(.caption.bold())
                            .buttonStyle(.bordered)
                        }
                    }
                }
                .padding(.vertical, 4)
            }
            .listStyle(.plain)
        }
        .frame(maxWidth: 960)
        .frame(maxWidth: .infinity)
        .navigationTitle("Organizations")
        .sheet(isPresented: $showOrgForm) {
            NavigationStack {
                Form {
                    Section("Organization Info") {
                        TextField("Organization Name *", text: $orgName)
                        Picker("Division", selection: $orgDivision) {
                            ForEach(store.divisionOptions, id: \.self) { div in
                                Text(div).tag(div)
                            }
                        }
                        Picker("Role", selection: $orgRole) {
                            ForEach(roles, id: \.self) { r in
                                Text(r).tag(r)
                            }
                        }
                        TextField("Project Number", text: $projectNumber)
                    }
                    Section("Point of Contact") {
                        TextField("POC Name", text: $pocName)
                        TextField("POC Phone", text: $pocPhone).keyboardType(.phonePad)
                        TextField("POC Email", text: $pocEmail).keyboardType(.emailAddress).textInputAutocapitalization(.never)
                        Toggle("Primary Organization", isOn: $isPrimary)
                        Toggle("Show on Overview", isOn: $showOnOverview)
                        if editingOrg != nil && store.isAdmin {
                            Toggle("Update global organization record", isOn: $editOrgGlobal)
                        }
                    }
                    if let formError {
                        Section {
                            Text(formError).font(.caption).foregroundColor(.red)
                        }
                    }
                }
                .navigationTitle(editingOrg == nil ? "Add Organization" : "Edit Organization")
                .toolbar {
                    ToolbarItem(placement: .cancellationAction) {
                        Button("Cancel") { showOrgForm = false }
                    }
                    ToolbarItem(placement: .confirmationAction) {
                        Button(isSaving ? "Saving..." : "Save") {
                            saveOrgForm()
                        }
                        .disabled(isSaving)
                    }
                }
            }
        }
    }

    private var addOrgButton: some View {
        Button {
            openAddOrg()
        } label: {
            Label("Add Org", systemImage: "plus")
                .font(.caption.bold())
        }
        .buttonStyle(.borderedProminent)
        .tint(Color(hex: "#14B8A6"))
    }

    private func openAddOrg() {
        editingOrg = nil
        orgName = ""
        orgDivision = store.divisionOptions.first ?? "General"
        orgRole = "Contractor"
        projectNumber = ""
        pocName = ""
        pocPhone = ""
        pocEmail = ""
        isPrimary = false
        showOnOverview = true
        editOrgGlobal = false
        formError = nil
        showOrgForm = true
    }

    private func openEditOrg(_ org: OrganizationRecord) {
        editingOrg = org
        orgName = org.name
        orgDivision = org.division
        orgRole = org.role
        projectNumber = org.projectNumber == "0" ? "" : org.projectNumber
        pocName = org.pocName
        pocPhone = org.pocPhone
        pocEmail = org.pocEmail
        isPrimary = org.isPrimary
        showOnOverview = org.showOnOverview
        editOrgGlobal = false
        formError = nil
        showOrgForm = true
    }

    private func saveOrgForm() {
        let cleanName = orgName.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !cleanName.isEmpty else {
            formError = "Organization Name is required."
            return
        }
        formError = nil
        isSaving = true
        let payload: [String: Any] = [
            "name": cleanName,
            "comapny_division": orgDivision,
            "division": orgDivision,
            "organization_role": orgRole,
            "role": orgRole,
            "project_number": projectNumber.trimmingCharacters(in: .whitespaces),
            "poc_name": pocName.trimmingCharacters(in: .whitespaces),
            "poc_phone": pocPhone.trimmingCharacters(in: .whitespaces),
            "poc_email": pocEmail.trimmingCharacters(in: .whitespaces),
            "is_primary": isPrimary,
            "show_on_overview": showOnOverview
        ]
        Task { @MainActor in
            defer { isSaving = false }
            do {
                guard let token = store.authToken else { return }
                if let editing = editingOrg, editing.serverId > 0 {
                    if editOrgGlobal && store.isAdmin {
                        let globalPayload: [String: Any] = [
                            "name": cleanName,
                            "comapny_division": orgDivision,
                            "organization_role": orgRole
                        ]
                        try await SiteFocusApiClient.shared.updateGlobalOrganization(orgId: editing.serverId, payload: globalPayload, token: token)
                    } else {
                        try await SiteFocusApiClient.shared.updateOrganization(projectId: project.id, orgId: editing.serverId, payload: payload, token: token)
                    }
                } else {
                    try await SiteFocusApiClient.shared.addOrganization(projectId: project.id, payload: payload, token: token)
                }
                await store.loadLiveProjectData(for: project)
                editOrgGlobal = false
                showOrgForm = false
            } catch {
                formError = error.localizedDescription
            }
        }
    }
}

struct GroupMessageView: View {
    let project: SiteProject
    @EnvironmentObject private var store: SiteFocusStore
    @State private var message = ""
    @State private var audience = "Workers onsite in the last 24 hours"
    @State private var statusText: String? = nil
    @State private var errorText: String? = nil
    @State private var isSending = false
    @State private var smsJobStatusText: String? = nil
    @State private var pollTask: Task<Void, Never>? = nil

    var body: some View {
        Form {
            Section("SMS / MMS Broadcast") {
                TextEditor(text: $message).frame(height: 110)
                Text("\(message.count)/160").font(.caption).foregroundColor(.secondary)
                Picker("Audience", selection: $audience) {
                    Text("Workers onsite in the last 24 hours").tag("Workers onsite in the last 24 hours")
                    Text("Workers onsite in the last 7 days").tag("Workers onsite in the last 7 days")
                }
                Button(isSending ? "Sending..." : "Submit") {
                    let cleanMsg = message.trimmingCharacters(in: .whitespacesAndNewlines)
                    guard !cleanMsg.isEmpty else {
                        errorText = "Enter a message before sending."
                        statusText = nil
                        return
                    }
                    errorText = nil
                    statusText = nil
                    smsJobStatusText = nil
                    pollTask?.cancel()
                    isSending = true
                    Task { @MainActor in
                        defer { isSending = false }
                        do {
                            guard let token = store.authToken else { return }
                            let audKey = audience.contains("7 days") ? "7d" : "24h"
                            let res = try await SiteFocusApiClient.shared.sendGroupSms(projectId: project.id, message: cleanMsg, audience: audKey, token: token)
                            message = ""
                            statusText = "SMS/MMS broadcast queued for: \(audience)"
                            if let jobId = res["job_id"] ?? res["id"] {
                                let jobIdStr = "\(jobId)"
                                smsJobStatusText = "Job \(jobIdStr): queued"
                                startPollingSmsJob(jobId: jobIdStr, token: token)
                            }
                        } catch {
                            errorText = error.localizedDescription
                        }
                    }
                }
                .disabled(isSending)
                .buttonStyle(.borderedProminent)
                .tint(Color(hex: "#14B8A6"))

                if let errorText {
                    Text(errorText).font(.caption).foregroundColor(.red)
                }
                if let statusText {
                    Text(statusText).font(.caption).foregroundColor(Color(hex: "#0F766E"))
                }
                if let smsJobStatusText {
                    Text(smsJobStatusText)
                        .font(.system(.caption, design: .monospaced))
                        .foregroundColor(.secondary)
                }
            }
        }
        .frame(maxWidth: 960)
        .frame(maxWidth: .infinity)
        .navigationTitle("Group Message")
        .onDisappear {
            pollTask?.cancel()
            pollTask = nil
        }
    }

    private func startPollingSmsJob(jobId: String, token: String) {
        pollTask?.cancel()
        pollTask = Task { @MainActor in
            for _ in 0..<20 {
                if Task.isCancelled { return }
                do {
                    let st = try await SiteFocusApiClient.shared.fetchSmsJobStatus(jobId: jobId, token: token)
                    let state = String(describing: st["status"] ?? "pending").lowercased()
                    var parts: [String] = ["Job \(jobId): \(state)"]
                    if let sent = st["sent_count"] { parts.append("sent \(sent)") }
                    if let failed = st["failed_count"] { parts.append("failed \(failed)") }
                    if let total = st["total_count"] { parts.append("total \(total)") }
                    smsJobStatusText = parts.joined(separator: " · ")
                    if ["completed", "complete", "done", "sent", "failed", "error", "cancelled"].contains(state) {
                        return
                    }
                } catch {
                    smsJobStatusText = "Job \(jobId): status check failed"
                    return
                }
                try? await Task.sleep(nanoseconds: 3_000_000_000)
            }
        }
    }
}

struct MonitorsView: View {
    let project: SiteProject
    @EnvironmentObject private var store: SiteFocusStore
    @State private var showAttach = false
    @State private var mac = ""
    @State private var uuid = ""
    @State private var zoneName = ""
    @State private var zoneId = ""
    @State private var attachError: String? = nil
    @State private var isAttaching = false

    var body: some View {
        List(store.monitors) { monitor in
            HStack(spacing: 8) {
                VStack(alignment: .leading) {
                    Text(monitor.mac)
                        .font(.headline.monospaced())
                        .lineLimit(1)
                        .minimumScaleFactor(0.8)
                    Text(monitor.zone).font(.caption).foregroundColor(.secondary)
                }
                Spacer(minLength: 8)
                Text(monitor.status)
                    .font(.caption)
                    .lineLimit(1)
                    .padding(6)
                    .background(Color.gray.opacity(0.12))
                    .cornerRadius(6)
            }
        }
        .frame(maxWidth: 960)
        .frame(maxWidth: .infinity)
        .navigationTitle("Monitors")
        .toolbar {
            Button("+ Attach") {
                attachError = nil
                showAttach = true
            }
        }
        .sheet(isPresented: $showAttach) {
            NavigationStack {
                Form {
                    Section("Monitor Hardware") {
                        TextField("Monitor MAC (e.g. A1B2C3D4E5F6) *", text: $mac)
                            .textInputAutocapitalization(.characters)
                            .autocorrectionDisabled()
                        TextField("UUID (optional)", text: $uuid)
                            .textInputAutocapitalization(.characters)
                            .autocorrectionDisabled()
                    }
                    Section("Location Assignment") {
                        TextField("Zone Name", text: $zoneName)
                        TextField("Zone ID", text: $zoneId)
                    }
                    if let attachError {
                        Section {
                            Text(attachError).font(.caption).foregroundColor(.red)
                        }
                    }
                }
                .navigationTitle("Attach Monitor")
                .toolbar {
                    ToolbarItem(placement: .cancellationAction) {
                        Button("Cancel") { showAttach = false }
                    }
                    ToolbarItem(placement: .confirmationAction) {
                        Button(isAttaching ? "Attaching..." : "Attach") {
                            let hexOnly = mac.replacingOccurrences(of: ":", with: "")
                                .replacingOccurrences(of: "-", with: "")
                                .trimmingCharacters(in: .whitespacesAndNewlines)
                                .uppercased()
                            guard hexOnly.count == 12 else {
                                attachError = "Enter a valid 12-character hex MAC address."
                                return
                            }
                            attachError = nil
                            isAttaching = true
                            Task { @MainActor in
                                defer { isAttaching = false }
                                do {
                                    guard let token = store.authToken else { return }
                                    var payload: [String: Any] = [
                                        "serial_number": hexOnly,
                                        "mac": hexOnly,
                                        "protocol_version": 2
                                    ]
                                    if !uuid.trimmingCharacters(in: .whitespaces).isEmpty {
                                        payload["uuid"] = uuid.trimmingCharacters(in: .whitespaces)
                                    }
                                    if !zoneName.trimmingCharacters(in: .whitespaces).isEmpty {
                                        payload["zone_name"] = zoneName.trimmingCharacters(in: .whitespaces)
                                    }
                                    if !zoneId.trimmingCharacters(in: .whitespaces).isEmpty {
                                        payload["zone_id"] = zoneId.trimmingCharacters(in: .whitespaces)
                                    }
                                    try await SiteFocusApiClient.shared.attachMonitor(projectId: project.id, payload: payload, token: token)
                                    mac = ""
                                    uuid = ""
                                    zoneName = ""
                                    zoneId = ""
                                    await store.loadLiveProjectData(for: project)
                                    showAttach = false
                                } catch {
                                    attachError = error.localizedDescription
                                }
                            }
                        }
                        .disabled(isAttaching)
                    }
                }
            }
        }
    }
}

struct MoreProjectToolsView: View {
    let project: SiteProject
    @EnvironmentObject private var store: SiteFocusStore

    var body: some View {
        List {
            NavigationLink("Workforce Trends") { WorkforceTrendsView(project: project) }
            NavigationLink("Group Message (SMS/MMS)") { GroupMessageView(project: project) }
            NavigationLink("Monitors") { MonitorsView(project: project) }
            Button("Change Project") { store.selectedProject = nil }
        }
        .navigationTitle("Project Tools")
    }
}
