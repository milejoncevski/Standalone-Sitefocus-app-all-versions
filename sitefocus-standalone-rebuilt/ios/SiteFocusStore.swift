import Foundation
import SwiftUI

final class SiteFocusStore: ObservableObject {

    @Published var projects: [SiteProject] = []
    @Published var isAuthenticated: Bool = false
    @Published var authToken: String? = nil
    @Published var authError: String? = nil
    @Published var isSigningIn: Bool = false
    @Published var isAdmin: Bool = false
    @Published var currentUsername: String = ""
    @Published var selectedProject: SiteProject? = nil
    @Published var activeRoute: ProjectRoute = .overview

    @Published var workers: [WorkerRecord] = []
    @Published var locatorWorkers: [WorkerRecord] = []
    @Published var organizations: [OrganizationRecord] = []
    @Published var monitors: [MonitorRecord] = []
    @Published var badges: [BadgeRecord] = []
    @Published var tradeOptions: [String] = ["General", "Electrical", "Concrete", "Plumbing", "HVAC"]
    @Published var divisionOptions: [String] = ["General", "Electrical", "Mechanical", "Management"]

    @Published var overviewOrgsOnsite: Int = 0
    @Published var overviewWorkersOnsite: Int = 0
    @Published var ownerOrganizationId: Int = 1
    @Published var isSyncingProject: Bool = false
    @Published var syncError: String? = nil

    private func unwrapMe(_ me: [String: Any]) -> [String: Any] {
        (me["me_response"] as? [String: Any]) ?? me
    }

    private func firstNonEmpty(_ values: Any?...) -> String? {
        for v in values {
            if let s = v as? String {
                let trimmed = s.trimmingCharacters(in: .whitespacesAndNewlines)
                if !trimmed.isEmpty && trimmed.lowercased() != "null" {
                    return trimmed
                }
            }
        }
        return nil
    }

    private func intVal(_ any: Any?) -> Int? {
        if let i = any as? Int { return i }
        if let n = any as? NSNumber { return n.intValue }
        if let s = any as? String, let i = Int(s) { return i }
        return nil
    }

    private func mapProjects(_ raw: [[String: Any]]) -> [SiteProject] {
        raw.enumerated().map { idx, item in
            let d = (item["project"] as? [String: Any]) ?? item
            let weather = d["weather"] as? [String: Any]
            let coverObj = d["project_cover_image"] as? [String: Any]
            let photoObj = d["photo"] as? [String: Any]
            let photoUrl = firstNonEmpty(
                coverObj?["url"],
                d["photo_url"],
                d["site_photo"],
                photoObj?["url"]
            )
            let id = [d["id"], d["project_id"], item["project_id"], item["id"]]
                .compactMap { intVal($0) }
                .first(where: { $0 > 0 }) ?? (idx + 1)
            let name = firstNonEmpty(d["name"], d["project_name"], item["project_name"], item["name"]) ?? "Project #\(id)"
            let address = firstNonEmpty(d["full_address"], d["address"], d["project_address"], d["location"]) ?? ""
            let status = firstNonEmpty(d["project_status"], d["status"], item["project_status"], item["status"]) ?? "Active"
            let started = firstNonEmpty(d["project_start_date"], d["start_date"])
            return SiteProject(
                id: id,
                name: name,
                address: address,
                status: status,
                startedAt: started,
                maxOrgs: intVal(d["max_orgs"]) ?? intVal(d["max_organizations"]) ?? 10,
                maxWorkers: intVal(d["max_workers"]) ?? 50,
                forecast: firstNonEmpty(weather?["forecast"], d["forecast"]) ?? "—",
                highTemp: firstNonEmpty(weather?["high"]) ?? "—",
                lowTemp: firstNonEmpty(weather?["low"]) ?? "—",
                humidity: firstNonEmpty(weather?["humidity"]) ?? "—",
                windGusts: firstNonEmpty(weather?["wind"]) ?? "—",
                sitePhotoUrl: photoUrl
            )
        }
    }

    private func extractUsername(from me: [String: Any], fallback: String) -> String {
        let root = unwrapMe(me)
        let user = (root["user"] as? [String: Any]) ?? (me["user"] as? [String: Any])
        if let direct = firstNonEmpty(
            user?["display_name"], user?["full_name"], user?["name"],
            root["display_name"], root["full_name"], root["name"],
            me["display_name"], me["full_name"], me["name"]
        ) {
            return direct
        }
        let first = firstNonEmpty(user?["first_name"], root["first_name"], me["first_name"]) ?? ""
        let last = firstNonEmpty(user?["last_name"], root["last_name"], me["last_name"]) ?? ""
        let combined = "\(first) \(last)".trimmingCharacters(in: .whitespaces)
        return combined.isEmpty ? fallback : combined
    }

    private func extractIsAdmin(from me: [String: Any]) -> Bool {
        let root = unwrapMe(me)
        let user = (root["user"] as? [String: Any]) ?? (me["user"] as? [String: Any])
        if (root["is_admin"] as? Bool) == true || (user?["is_admin"] as? Bool) == true || (me["is_admin"] as? Bool) == true {
            return true
        }
        let legacyRole = (firstNonEmpty(root["role"], user?["role"], me["role"]) ?? "").lowercased()
        if legacyRole.contains("admin") || legacyRole.contains("super") {
            return true
        }
        if let roles = (root["roles"] as? [[String: Any]]) ?? (me["roles"] as? [[String: Any]]) {
            let adminKeys = ["project_admin", "platform_admin", "superadmin", "admin"]
            if roles.contains(where: { r in
                let key = (firstNonEmpty(r["role_key"], r["role"], r["name"]) ?? "").lowercased()
                return adminKeys.contains(key) || key.contains("admin") || key.contains("super")
            }) {
                return true
            }
        }
        if let strRoles = (root["roles"] as? [String]) ?? (me["roles"] as? [String]) {
            if strRoles.contains(where: { $0.lowercased().contains("admin") || $0.lowercased().contains("super") }) {
                return true
            }
        }
        return false
    }

    private func extractOwnerOrgId(from me: [String: Any]) -> Int? {
        let root = unwrapMe(me)
        let user = (root["user"] as? [String: Any]) ?? (me["user"] as? [String: Any])
        if let oid = intVal(user?["organization_id"]), oid > 0 { return oid }
        if let oid = intVal(root["organization_id"]) ?? intVal(me["organization_id"]), oid > 0 { return oid }
        if let roles = (root["roles"] as? [[String: Any]]) ?? (me["roles"] as? [[String: Any]]) {
            for r in roles {
                if let oid = intVal(r["organization_id"]), oid > 0 { return oid }
            }
        }
        if let rawProjs = (root["projects"] as? [[String: Any]]) ?? (me["projects"] as? [[String: Any]]) {
            for p in rawProjs {
                if let oid = intVal(p["owner_organization"]) ?? intVal(p["owner_organization_id"]) ?? intVal(p["organization_id"]), oid > 0 {
                    return oid
                }
            }
        }
        return nil
    }

    func mapWorkers(_ raw: [[String: Any]]) -> [WorkerRecord] {
        raw.enumerated().map { idx, d in
            let badge = d["badge"] as? [String: Any]
            let org = d["organization"] as? [String: Any]
            let sid = intVal(d["id"]) ?? intVal(d["worker_id"]) ?? (idx + 1)
            let orgName = firstNonEmpty(org?["name"], d["organization_name"], d["organization"], d["employer"]) ?? "Unassigned"
            let mac = (firstNonEmpty(d["badge_mac"], d["mac_address"], d["mac"], badge?["mac_address"], badge?["mac"]) ?? "—").uppercased()
            let rawFull = firstNonEmpty(d["name"], d["full_name"]) ?? ""
            let parts = rawFull.split(separator: " ").map(String.init)
            let fn = firstNonEmpty(d["first_name"], d["firstName"], parts.first) ?? "Worker"
            let ln = firstNonEmpty(d["last_name"], d["lastName"], parts.count > 1 ? parts.dropFirst().joined(separator: " ") : nil) ?? ""
            return WorkerRecord(
                id: UUID(),
                serverId: sid,
                firstName: fn,
                lastName: ln,
                email: firstNonEmpty(d["email"]) ?? "",
                phone: firstNonEmpty(d["phone"], d["phone_number"]) ?? "",
                organization: orgName,
                title: firstNonEmpty(d["title"], d["job_title"]) ?? "—",
                trade: firstNonEmpty(d["trade"], d["trade_name"]) ?? "General",
                experienceLevel: firstNonEmpty(d["experience_level"]) ?? "Journeyman",
                badgeMac: mac,
                status: "Active",
                lastSeenLocation: firstNonEmpty(d["zone_name"], d["last_seen_location"], d["room_name"], d["location"]) ?? "—",
                lastSeenAt: firstNonEmpty(d["last_seen_at"], d["last_seen"], d["updated_at"]) ?? "—"
            )
        }
    }

    static func parseCsvWorkersToRows(_ csvContent: String) -> [[String: Any]] {
        let lines = csvContent.components(separatedBy: .newlines).map { $0.trimmingCharacters(in: .whitespaces) }.filter { !$0.isEmpty }
        guard !lines.isEmpty else { return [] }
        let firstLower = lines[0].lowercased()
        let hasHeader = firstLower.contains("first") || firstLower.contains("name") || firstLower.contains("mac")
        let dataLines = hasHeader ? Array(lines.dropFirst()) : lines
        var rows: [[String: Any]] = []
        for row in dataLines {
            let cols = row.split(separator: ",", omittingEmptySubsequences: false).map { String($0).trimmingCharacters(in: .whitespacesAndNewlines) }
            let fn = cols.count > 0 ? cols[0] : ""
            let ln = cols.count > 1 ? cols[1] : ""
            if fn.isEmpty && ln.isEmpty { continue }
            var dict: [String: Any] = [
                "first_name": fn,
                "last_name": ln,
                "email": cols.count > 2 ? cols[2] : "",
                "phone": cols.count > 3 ? cols[3] : "",
                "organization": (cols.count > 4 && !cols[4].isEmpty) ? cols[4] : "VADD",
                "title": cols.count > 5 ? cols[5] : ""
            ]
            if cols.count > 6 && !cols[6].isEmpty {
                dict["badge_mac"] = cols[6].uppercased()
            }
            rows.append(dict)
        }
        return rows
    }

    @MainActor
    func refreshProjects() async {
        guard let token = authToken else { return }
        do {
            let me = try await SiteFocusApiClient.shared.fetchMe(token: token)
            self.currentUsername = extractUsername(from: me, fallback: currentUsername.isEmpty ? "User" : currentUsername)
            self.isAdmin = extractIsAdmin(from: me)
            if let oid = extractOwnerOrgId(from: me) {
                self.ownerOrganizationId = oid
            }
            let rawProjs = await SiteFocusApiClient.shared.extractProjects(from: me)
            self.projects = mapProjects(rawProjs)
            self.syncError = nil
        } catch {
            self.syncError = error.localizedDescription
        }
    }

    @MainActor
    private func hydrateSession(token: String, fallbackName: String) async {
        self.authToken = token
        self.projects = []
        self.workers = []
        self.locatorWorkers = []
        self.organizations = []
        self.monitors = []
        self.badges = []
        self.syncError = nil

        do {
            let me = try await SiteFocusApiClient.shared.fetchMe(token: token)
            self.currentUsername = extractUsername(from: me, fallback: fallbackName)
            self.isAdmin = extractIsAdmin(from: me)
            let rawProjs = await SiteFocusApiClient.shared.extractProjects(from: me)
            self.projects = mapProjects(rawProjs)
            if let oid = extractOwnerOrgId(from: me) {
                self.ownerOrganizationId = oid
            } else if let platOrgs = try? await SiteFocusApiClient.shared.fetchPlatformOrgs(token: token),
                      let firstId = intVal(platOrgs.first?["id"]), firstId > 0 {
                self.ownerOrganizationId = firstId
            }
        } catch {
            self.currentUsername = fallbackName
            self.isAdmin = false
            self.syncError = error.localizedDescription
        }

        let liveTrades = await SiteFocusApiClient.shared.fetchTrades(token: token)
        if !liveTrades.isEmpty { self.tradeOptions = liveTrades }
        let liveDivs = await SiteFocusApiClient.shared.fetchDivisions(token: token)
        if !liveDivs.isEmpty { self.divisionOptions = liveDivs }

        await SiteFocusApiClient.shared.ping(token: token)
        self.isAuthenticated = true
    }

    @MainActor
    func signIn(email: String, password: String) async {
        let cleanEmail = email.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !cleanEmail.isEmpty, !password.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty else {
            self.authError = "Email and password are required."
            return
        }
        self.authError = nil
        self.isSigningIn = true
        defer { self.isSigningIn = false }

        let raw = cleanEmail.split(separator: "@").first.map(String.init) ?? "User"
        let fallbackName = raw.replacingOccurrences(of: ".", with: " ").capitalized

        do {
            let token = try await SiteFocusApiClient.shared.login(email: cleanEmail, password: password)
            await hydrateSession(token: token, fallbackName: fallbackName)
        } catch {
            self.authToken = nil
            self.isAuthenticated = false
            self.authError = error.localizedDescription
        }
    }

    @MainActor
    func signUp(name: String, email: String, password: String, organizationId: Int? = nil) async {
        let cleanEmail = email.trimmingCharacters(in: .whitespacesAndNewlines)
        let cleanName = name.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !cleanEmail.isEmpty, !password.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty else {
            self.authError = "Email and password are required."
            return
        }
        self.authError = nil
        self.isSigningIn = true
        defer { self.isSigningIn = false }

        let raw = cleanEmail.split(separator: "@").first.map(String.init) ?? "User"
        let fallbackName = cleanName.isEmpty ? raw.replacingOccurrences(of: ".", with: " ").capitalized : cleanName

        do {
            let token = try await SiteFocusApiClient.shared.signup(name: fallbackName, email: cleanEmail, password: password, organizationId: organizationId)
            await hydrateSession(token: token, fallbackName: fallbackName)
        } catch {
            self.authToken = nil
            self.isAuthenticated = false
            self.authError = error.localizedDescription
        }
    }

    @MainActor
    func locateWorkers(for projectId: Int, search: String) async {
        guard let token = authToken else { return }
        do {
            let rows = try await SiteFocusApiClient.shared.locateWorkers(projectId: projectId, search: search, token: token)
            self.locatorWorkers = mapWorkers(rows)
            self.syncError = nil
        } catch {
            self.syncError = error.localizedDescription
        }
    }

    @MainActor
    func loadLiveProjectData(for project: SiteProject) async {
        guard let token = authToken else { return }
        isSyncingProject = true
        syncError = nil
        defer { isSyncingProject = false }

        async let overviewTask = try? SiteFocusApiClient.shared.fetchOverviewCurrent(projectId: project.id, token: token)
        async let workersTask = try? SiteFocusApiClient.shared.fetchProjectWorkers(projectId: project.id, token: token)
        async let locatorTask = try? SiteFocusApiClient.shared.locateWorkers(projectId: project.id, search: "", token: token)
        async let orgsTask = try? SiteFocusApiClient.shared.fetchProjectOrgs(projectId: project.id, token: token)
        async let countsTask = try? SiteFocusApiClient.shared.fetchOrgWorkerCounts(projectId: project.id, token: token)
        async let monitorsTask = try? SiteFocusApiClient.shared.fetchMonitors(projectId: project.id, token: token)
        async let badgesTask = try? SiteFocusApiClient.shared.fetchBadges(projectId: project.id, token: token)

        let (ov, wk, loc, og, cnt, mn, bg) = await (overviewTask, workersTask, locatorTask, orgsTask, countsTask, monitorsTask, badgesTask)
        if ov == nil && wk == nil && loc == nil && og == nil && mn == nil {
            self.syncError = "Could not load live project data from Xano."
            return
        }
        if let ov {
            self.overviewOrgsOnsite = intVal(ov["organizations_onsite"]) ?? intVal(ov["orgs_onsite"]) ?? 0
            self.overviewWorkersOnsite = intVal(ov["workers_onsite"]) ?? intVal(ov["onsite_workers"]) ?? 0
        }
        if let wk {
            self.workers = mapWorkers(wk)
        }
        if let loc {
            self.locatorWorkers = mapWorkers(loc)
        }
        var countMap: [Int: Int] = [:]
        if let cnt {
            for c in cnt {
                if let cid = intVal(c["organization_id"]) ?? intVal(c["id"]), cid > 0 {
                    countMap[cid] = intVal(c["workers_count"]) ?? intVal(c["worker_count"]) ?? intVal(c["count"]) ?? 0
                }
            }
        }
        if let og {
            self.organizations = og.enumerated().map { idx, d in
                let nested = d["organization"] as? [String: Any]
                let oid = intVal(d["id"]) ?? intVal(d["organization_id"]) ?? intVal(nested?["id"]) ?? (idx + 1)
                return OrganizationRecord(
                    id: UUID(),
                    serverId: oid,
                    name: firstNonEmpty(d["name"], d["organization_name"], nested?["name"]) ?? "Organization",
                    division: firstNonEmpty(d["division"], nested?["division"]) ?? "General",
                    role: firstNonEmpty(d["role"], d["project_role"]) ?? "Contractor",
                    projectNumber: firstNonEmpty(d["project_number"], d["org_project_number"]) ?? "0",
                    pocName: firstNonEmpty(d["poc_name"], d["primary_contact_name"]) ?? "",
                    pocPhone: firstNonEmpty(d["poc_phone"], d["primary_contact_phone"]) ?? "",
                    pocEmail: firstNonEmpty(d["poc_email"], d["primary_contact_email"]) ?? "",
                    isPrimary: (d["is_primary"] as? Bool) ?? (d["primary"] as? Bool) ?? false,
                    showOnOverview: (d["show_on_overview"] as? Bool) ?? true,
                    workersCount: countMap[oid] ?? intVal(d["workers_count"]) ?? intVal(d["worker_count"]) ?? 0,
                    isRemoved: (d["removed"] as? Bool) ?? (d["is_removed"] as? Bool) ?? false
                )
            }
        }
        if let mn {
            self.monitors = mn.enumerated().map { idx, d in
                let zoneObj = d["zone"] as? [String: Any]
                return MonitorRecord(
                    id: UUID(),
                    serverId: intVal(d["id"]) ?? (idx + 1),
                    status: firstNonEmpty(d["status"]) ?? "Available",
                    mac: (firstNonEmpty(d["mac"], d["mac_address"]) ?? "—").uppercased(),
                    uuid: firstNonEmpty(d["uuid"], d["auth_uuid"]) ?? "—",
                    zone: firstNonEmpty(zoneObj?["name"], d["zone_name"], d["room_name"]) ?? "—",
                    zoneId: firstNonEmpty(zoneObj?["id"], d["zone_id"]) ?? ""
                )
            }
        }
        if let bg {
            self.badges = bg.enumerated().map { idx, b in
                let wObj = b["worker"] as? [String: Any]
                let wid = intVal(b["worker_id"]) ?? intVal(wObj?["id"])
                let wName = wObj != nil ? "\(firstNonEmpty(wObj?["first_name"]) ?? "") \(firstNonEmpty(wObj?["last_name"]) ?? "")".trimmingCharacters(in: .whitespaces) : firstNonEmpty(b["worker_name"])
                return BadgeRecord(
                    id: UUID(),
                    serverId: intVal(b["id"]) ?? (idx + 1),
                    mac: (firstNonEmpty(b["mac"], b["mac_address"], b["badge_mac"]) ?? "—").uppercased(),
                    status: firstNonEmpty(b["status"]) ?? ((wid != nil || !(wName ?? "").isEmpty) ? "Assigned" : "Available"),
                    workerId: wid,
                    workerName: (wName?.isEmpty == false) ? wName : nil
                )
            }
        }
    }

    @MainActor
    func signOut() {
        let token = authToken
        authToken = nil
        selectedProject = nil
        isAuthenticated = false
        isAdmin = false
        projects = []
        workers = []
        locatorWorkers = []
        organizations = []
        monitors = []
        badges = []
        overviewOrgsOnsite = 0
        overviewWorkersOnsite = 0
        syncError = nil
        if let token {
            Task { await SiteFocusApiClient.shared.logout(token: token) }
        }
    }
}
