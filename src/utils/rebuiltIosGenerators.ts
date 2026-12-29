import { AppConfig, GeneratedFile } from '../types';

export function generateRebuiltIosFiles(config: AppConfig): GeneratedFile[] {
  const safeAppName = config.appName.replace(/[^a-zA-Z0-9]/g, '') || 'SiteFocus';

  return [
    {
      path: `${safeAppName}App.swift`,
      name: `${safeAppName}App.swift`,
      language: 'swift',
      category: 'swift',
      description: 'Standalone SwiftUI @main entry point with adaptive iPhone/Dynamic Island and 13-inch iPad support (Zero WeWeb dependency)',
      content: `import SwiftUI

@main
struct ${safeAppName}App: App {
    @StateObject private var store = SiteFocusStore()

    var body: some Scene {
        WindowGroup {
            RootRouterView()
                .environmentObject(store)
                .tint(Color(hex: "#14B8A6"))
        }
    }
}
`,
    },
    {
      path: 'SiteFocusModels.swift',
      name: 'SiteFocusModels.swift',
      language: 'swift',
      category: 'swift',
      description: 'Domain models for Projects, Workers (including Badge MAC), Organizations, Monitors, Badges, Trail, and Group Messages',
      content: `import Foundation

enum ProjectRoute: String, CaseIterable, Identifiable {
    case overview = "Project Overview"
    case trends = "Workforce Trends"
    case workers = "Workers"
    case locator = "Locator"
    case organizations = "Organizations"
    case groupMessage = "Group Message"
    case monitors = "Monitors"

    var id: String { rawValue }
}

struct SiteProject: Identifiable, Hashable {
    let id: Int
    var name: String
    var address: String
    var status: String
    var startedAt: String?
    var maxOrgs: Int
    var maxWorkers: Int
    var forecast: String
    var highTemp: String
    var lowTemp: String
    var humidity: String
    var windGusts: String
    var sitePhotoUrl: String? = nil
}

struct WorkerRecord: Identifiable, Hashable {
    let id: UUID
    var serverId: Int = 0
    var firstName: String
    var lastName: String
    var displayName: String?
    var email: String
    var phone: String
    var organization: String
    var title: String
    var trade: String
    var experienceLevel: String
    var badgeMac: String
    var status: String
    var lastSeenLocation: String
    var lastSeenAt: String

    var fullName: String {
        if let display = displayName, !display.isEmpty { return display }
        return "\\(firstName) \\(lastName)".trimmingCharacters(in: .whitespaces)
    }
}

struct OrganizationRecord: Identifiable, Hashable {
    let id: UUID
    var serverId: Int = 0
    var name: String
    var division: String
    var role: String
    var projectNumber: String
    var pocName: String
    var pocPhone: String
    var pocEmail: String
    var isPrimary: Bool
    var showOnOverview: Bool
    var workersCount: Int
    var isRemoved: Bool = false
}

struct MonitorRecord: Identifiable, Hashable {
    let id: UUID
    var serverId: Int = 0
    var status: String // Assigned | Available | Maintenance
    var mac: String
    var uuid: String
    var zone: String
    var zoneId: String
}

struct BadgeRecord: Identifiable, Hashable {
    let id: UUID
    var serverId: Int = 0
    var mac: String
    var status: String
    var workerId: Int? = nil
    var workerName: String? = nil
}

struct TrailRecord: Identifiable, Hashable {
    let id: UUID
    var zone: String
    var timestamp: String
    var event: String
}
`,
    },
    {
      path: 'SiteFocusApiClient.swift',
      name: 'SiteFocusApiClient.swift',
      language: 'swift',
      category: 'swift',
      description: 'Native URLSession Xano REST client using extracted SiteFocus backend endpoints (Zero WeWeb)',
      content: `import Foundation

enum SiteFocusApiError: LocalizedError {
    case message(String)
    var errorDescription: String? {
        switch self {
        case .message(let msg): return msg
        }
    }
}

enum SiteFocusEndpoints {
    static let base = "https://x750-avvm-nhku.n7c.xano.io"
    static let authGroup = "\\(base)/api:EaybRsuc"
    static let projectsGroup = "\\(base)/api:4W3R5mET"
    static let workforceGroup = "\\(base)/api:mO-ilkMd"
    static let platformOrgsGroup = "\\(base)/api:PxVp1KHb"
    static let optionsGroup = "\\(base)/api:Y6ojz5c6"
    static let smsGroup = "\\(base)/api:xcZgO_th"

    static let login = "\\(authGroup)/auth/login_v2"
    static let signup = "\\(authGroup)/auth/signup_v2"
    static let me = "\\(authGroup)/auth/me_v2"
    static let logout = "\\(authGroup)/auth/logout_v2"
    static let ping = "\\(authGroup)/auth/ping"
    static let forgotPassword = "\\(authGroup)/auth/forgot-password"
    static let resetPassword = "\\(authGroup)/auth/reset-password"

    static let createProject = "\\(projectsGroup)/projects_v2"
    static func projectOverview(_ projectId: Int) -> String { "\\(projectsGroup)/projects/\\(projectId)/overview" }
    static func overviewCurrent(_ projectId: Int) -> String { "\\(projectsGroup)/projects/\\(projectId)/overview/current" }
    static func overviewToday(_ projectId: Int) -> String { "\\(projectsGroup)/projects/\\(projectId)/overview/today_stats" }
    static func workforceAnalytics(_ projectId: Int) -> String { "\\(workforceGroup)/projects/\\(projectId)/workforce-analytics" }
    static func workforceSummary(_ projectId: Int) -> String { "\\(workforceGroup)/projects/\\(projectId)/workforce-analytics/summary" }
    static func reportDetail(_ projectId: Int, reportId: Int) -> String { "\\(workforceGroup)/projects/\\(projectId)/workforce-analytics/reports/\\(reportId)" }
    static func roomWorkers(_ projectId: Int, reportId: Int) -> String { "\\(workforceGroup)/projects/\\(projectId)/workforce-analytics/reports/\\(reportId)/workers" }
    static func projectWorkers(_ projectId: Int) -> String { "\\(workforceGroup)/projects/\\(projectId)/workforce-analytics/workers" }
    static func createWorker(_ projectId: Int) -> String { "\\(workforceGroup)/projects/\\(projectId)/workforce-analytics/workers/create" }
    static func editProjectWorker(_ projectId: Int, workerId: Int) -> String { "\\(workforceGroup)/projects/\\(projectId)/workforce-analytics/workers/\\(workerId)" }
    static func editGlobalWorker(_ workerId: Int) -> String { "\\(workforceGroup)/workers/\\(workerId)" }
    static func unassignWorker(_ projectId: Int, workerId: Int) -> String { "\\(workforceGroup)/projects/\\(projectId)/workforce-analytics/workers/\\(workerId)/unassign" }
    static func workerTrail(_ projectId: Int, workerId: Int) -> String { "\\(workforceGroup)/projects/\\(projectId)/workforce-analytics/workers/\\(workerId)/trail" }
    static func bulkUploadWorkers(_ projectId: Int) -> String { "\\(workforceGroup)/projects/\\(projectId)/workforce-analytics/workers/bulk_upload" }
    static func bulkUploadTemplate(_ projectId: Int) -> String { "\\(workforceGroup)/projects/\\(projectId)/workforce-analytics/workers/bulk_upload_template" }
    static func locateWorkers(_ projectId: Int) -> String { "\\(workforceGroup)/projects/\\(projectId)/workforce-analytics/workers/locator" }
    static func projectBadges(_ projectId: Int) -> String { "\\(workforceGroup)/projects/\\(projectId)/workforce-analytics/badges" }
    static func createBadge(_ projectId: Int) -> String { "\\(workforceGroup)/projects/\\(projectId)/workforce-analytics/badges/create" }
    static func assignBadge(_ projectId: Int, badgeId: Int) -> String { "\\(workforceGroup)/projects/\\(projectId)/workforce-analytics/badges/\\(badgeId)/assign" }
    static func unassignBadge(_ projectId: Int, badgeId: Int) -> String { "\\(workforceGroup)/projects/\\(projectId)/workforce-analytics/badges/\\(badgeId)/unassign" }
    static let trades = "\\(optionsGroup)/trades"
    static let divisions = "\\(optionsGroup)/divisions"
    static func projectOrgs(_ projectId: Int) -> String { "\\(projectsGroup)/projects/\\(projectId)/organizations" }
    static func projectOrgById(_ projectId: Int, orgId: Int) -> String { "\\(projectsGroup)/projects/\\(projectId)/organizations/\\(orgId)" }
    static func orgWorkerCounts(_ projectId: Int) -> String { "\\(projectsGroup)/projects/\\(projectId)/organizations/worker_counts" }
    static let platformOrgs = "\\(platformOrgsGroup)/organizations"
    static func globalOrgById(_ orgId: Int) -> String { "\\(platformOrgsGroup)/organizations/\\(orgId)" }
    static let publicOrgs = "\\(base)/api:yRIKOQR9/public/organizations"
    static func monitors(_ projectId: Int) -> String { "\\(workforceGroup)/projects/\\(projectId)/workforce-analytics/monitors" }
    static func attachMonitor(_ projectId: Int) -> String { "\\(workforceGroup)/projects/\\(projectId)/workforce-analytics/monitors/attach" }
    static let startSmsJob = "\\(smsGroup)/start_sms_job"
    static let smsJobStatus = "\\(smsGroup)/get_sms_job_status"
}

actor SiteFocusApiClient {
    static let shared = SiteFocusApiClient()

    private func unwrapArray(_ any: Any) -> [[String: Any]] {
        if let arr = any as? [[String: Any]] { return arr }
        if let dict = any as? [String: Any] {
            for k in ["items", "data", "results", "workers", "organizations", "monitors", "projects", "badges", "trail", "trades", "divisions", "events"] {
                if let arr = dict[k] as? [[String: Any]] { return arr }
            }
        }
        return []
    }

    func requestJSON(
        urlString: String,
        method: String = "GET",
        token: String? = nil,
        body: [String: Any]? = nil
    ) async throws -> Any {
        guard let url = URL(string: urlString) else {
            throw SiteFocusApiError.message("Invalid endpoint URL.")
        }
        var request = URLRequest(url: url)
        request.httpMethod = method
        request.setValue("application/json", forHTTPHeaderField: "Accept")
        if body != nil {
            request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        }
        if let token, !token.isEmpty {
            request.setValue("Bearer \\(token)", forHTTPHeaderField: "Authorization")
        }
        if let body {
            request.httpBody = try JSONSerialization.data(withJSONObject: body)
        }
        let (data, response) = try await URLSession.shared.data(for: request)
        if let http = response as? HTTPURLResponse, !(200...299).contains(http.statusCode) {
            if let obj = try? JSONSerialization.jsonObject(with: data) as? [String: Any],
               let msg = obj["message"] as? String, !msg.isEmpty {
                throw SiteFocusApiError.message("HTTP \\(http.statusCode): \\(msg)")
            }
            let rawErr = String(data: data, encoding: .utf8) ?? ""
            throw SiteFocusApiError.message("HTTP \\(http.statusCode)\\(rawErr.isEmpty ? "" : ": \\(rawErr)")")
        }
        guard !data.isEmpty else { return [:] }
        if let parsed = try? JSONSerialization.jsonObject(with: data) {
            return parsed
        }
        return ["csv": String(data: data, encoding: .utf8) ?? ""]
    }

    func login(email: String, password: String) async throws -> String {
        let json = try await requestJSON(urlString: SiteFocusEndpoints.login, method: "POST", body: ["email": email, "password": password]) as? [String: Any]
        guard let token = (json?["authToken"] as? String) ?? (json?["accessToken"] as? String) ?? (json?["token"] as? String), !token.isEmpty else {
            throw SiteFocusApiError.message("Login response missing authToken.")
        }
        return token
    }

    func signup(name: String, email: String, password: String, organizationId: Int? = nil) async throws -> String {
        var body: [String: Any] = ["name": name, "email": email, "password": password]
        if let organizationId, organizationId > 0 {
            body["organization_id"] = organizationId
        }
        let json = try await requestJSON(urlString: SiteFocusEndpoints.signup, method: "POST", body: body) as? [String: Any]
        guard let token = (json?["authToken"] as? String) ?? (json?["accessToken"] as? String) ?? (json?["token"] as? String), !token.isEmpty else {
            throw SiteFocusApiError.message("Signup response missing authToken.")
        }
        return token
    }

    func fetchPublicOrganizations() async -> [(id: Int, name: String)] {
        guard let raw = try? await requestJSON(urlString: SiteFocusEndpoints.publicOrgs) else { return [] }
        return unwrapArray(raw).compactMap { item in
            let id = (item["id"] as? Int) ?? Int((item["id"] as? String) ?? "") ?? 0
            let name = (item["name"] as? String) ?? (item["organization_name"] as? String) ?? ""
            guard id > 0, !name.trimmingCharacters(in: .whitespaces).isEmpty else { return nil }
            return (id: id, name: name)
        }
    }

    func resetPassword(email: String) async throws {
        _ = try await requestJSON(urlString: SiteFocusEndpoints.forgotPassword, method: "POST", body: ["email": email])
    }

    func confirmResetPassword(token: String, newPassword: String) async throws {
        _ = try await requestJSON(
            urlString: SiteFocusEndpoints.resetPassword,
            method: "POST",
            body: ["token": token.trimmingCharacters(in: .whitespacesAndNewlines), "password": newPassword]
        )
    }

    func ping(token: String) async {
        _ = try? await requestJSON(urlString: SiteFocusEndpoints.ping, method: "POST", token: token)
    }

    func fetchMe(token: String) async throws -> [String: Any] {
        (try await requestJSON(urlString: SiteFocusEndpoints.me, token: token) as? [String: Any]) ?? [:]
    }

    func logout(token: String) async {
        _ = try? await requestJSON(urlString: SiteFocusEndpoints.logout, method: "POST", token: token)
    }

    func unwrapMe(_ me: [String: Any]) -> [String: Any] {
        (me["me_response"] as? [String: Any]) ?? me
    }

    func extractProjects(from me: [String: Any]) -> [[String: Any]] {
        let root = unwrapMe(me)
        if let arr = root["projects"] as? [[String: Any]] { return arr }
        if let arr = me["projects"] as? [[String: Any]] { return arr }
        if let dict = (root["projects_by_id"] as? [String: Any]) ?? (me["projects_by_id"] as? [String: Any]) {
            return dict.values.compactMap { val in
                guard let obj = val as? [String: Any] else { return nil }
                if obj["project_name"] != nil || obj["name"] != nil || obj["project_id"] != nil || obj["id"] != nil {
                    return obj
                }
                return nil
            }
        }
        return []
    }

    func fetchProjects(token: String) async throws -> [[String: Any]] {
        let me = try await fetchMe(token: token)
        return extractProjects(from: me)
    }

    func createProject(payload: [String: Any], token: String) async throws -> [String: Any] {
        (try await requestJSON(urlString: SiteFocusEndpoints.createProject, method: "POST", token: token, body: payload) as? [String: Any]) ?? [:]
    }

    func fetchPlatformOrgs(token: String) async throws -> [[String: Any]] {
        unwrapArray(try await requestJSON(urlString: SiteFocusEndpoints.platformOrgs, token: token))
    }

    func fetchTrades(token: String) async -> [String] {
        guard let res = try? await requestJSON(urlString: SiteFocusEndpoints.trades, token: token) else { return [] }
        return unwrapArray(res).compactMap { ($0["name"] as? String) ?? ($0["label"] as? String) ?? ($0["title"] as? String) }
            .filter { !$0.trimmingCharacters(in: .whitespaces).isEmpty }
    }

    func fetchDivisions(token: String) async -> [String] {
        guard let res = try? await requestJSON(urlString: SiteFocusEndpoints.divisions, token: token) else { return [] }
        return unwrapArray(res).compactMap { ($0["name"] as? String) ?? ($0["label"] as? String) ?? ($0["title"] as? String) }
            .filter { !$0.trimmingCharacters(in: .whitespaces).isEmpty }
    }

    func fetchProjectOverview(projectId: Int, token: String) async throws -> [String: Any] {
        (try await requestJSON(urlString: SiteFocusEndpoints.projectOverview(projectId), token: token) as? [String: Any]) ?? [:]
    }

    func fetchOverviewCurrent(projectId: Int, token: String) async throws -> [String: Any] {
        (try await requestJSON(urlString: SiteFocusEndpoints.overviewCurrent(projectId), token: token) as? [String: Any]) ?? [:]
    }

    func fetchOverviewToday(projectId: Int, token: String) async throws -> [String: Any] {
        (try await requestJSON(urlString: SiteFocusEndpoints.overviewToday(projectId), token: token) as? [String: Any]) ?? [:]
    }

    func fetchWorkforceAnalytics(projectId: Int, token: String) async throws -> [String: Any] {
        (try await requestJSON(urlString: SiteFocusEndpoints.workforceAnalytics(projectId), token: token) as? [String: Any]) ?? [:]
    }

    func fetchWorkforceSummary(projectId: Int, token: String) async throws -> [String: Any] {
        (try await requestJSON(urlString: SiteFocusEndpoints.workforceSummary(projectId), token: token) as? [String: Any]) ?? [:]
    }

    func fetchReportDetail(projectId: Int, reportId: Int, token: String) async throws -> [String: Any] {
        (try await requestJSON(urlString: SiteFocusEndpoints.reportDetail(projectId, reportId: reportId), token: token) as? [String: Any]) ?? [:]
    }

    func fetchRoomWorkers(projectId: Int, reportId: Int, token: String) async throws -> [[String: Any]] {
        unwrapArray(try await requestJSON(urlString: SiteFocusEndpoints.roomWorkers(projectId, reportId: reportId), token: token))
    }

    func fetchProjectWorkers(projectId: Int, token: String) async throws -> [[String: Any]] {
        unwrapArray(try await requestJSON(urlString: SiteFocusEndpoints.projectWorkers(projectId), token: token))
    }

    func createWorker(projectId: Int, payload: [String: Any], token: String) async throws {
        _ = try await requestJSON(urlString: SiteFocusEndpoints.createWorker(projectId), method: "POST", token: token, body: payload)
    }

    func editWorker(projectId: Int, workerId: Int, globalPayload: [String: Any], projectPayload: [String: Any], token: String) async throws {
        _ = try await requestJSON(urlString: SiteFocusEndpoints.editGlobalWorker(workerId), method: "PATCH", token: token, body: globalPayload)
        _ = try await requestJSON(urlString: SiteFocusEndpoints.editProjectWorker(projectId, workerId: workerId), method: "PATCH", token: token, body: projectPayload)
    }

    func unassignWorker(projectId: Int, workerId: Int, token: String) async throws {
        _ = try await requestJSON(urlString: SiteFocusEndpoints.unassignWorker(projectId, workerId: workerId), method: "POST", token: token)
    }

    func fetchWorkerTrail(projectId: Int, workerId: Int, token: String) async throws -> [[String: Any]] {
        unwrapArray(try await requestJSON(urlString: SiteFocusEndpoints.workerTrail(projectId, workerId: workerId), token: token))
    }

    func validateBulkUploadWorkersRows(projectId: Int, rows: [[String: Any]], token: String) async throws -> String {
        let res = try await requestJSON(
            urlString: SiteFocusEndpoints.bulkUploadWorkers(projectId),
            method: "POST",
            token: token,
            body: ["rows": rows, "dry_run": true]
        )
        if JSONSerialization.isValidJSONObject(res),
           let data = try? JSONSerialization.data(withJSONObject: res, options: [.prettyPrinted]),
           let str = String(data: data, encoding: .utf8), !str.isEmpty {
            return str
        }
        return "Validation passed."
    }

    func bulkUploadWorkersRows(projectId: Int, rows: [[String: Any]], token: String) async throws {
        _ = try await requestJSON(
            urlString: SiteFocusEndpoints.bulkUploadWorkers(projectId),
            method: "POST",
            token: token,
            body: ["rows": rows, "dry_run": false]
        )
    }

    func fetchBulkUploadTemplateCSV(projectId: Int, token: String) async throws -> String {
        let res = try await requestJSON(urlString: SiteFocusEndpoints.bulkUploadTemplate(projectId), token: token)
        if let dict = res as? [String: Any] {
            for k in ["csv", "template", "raw"] {
                if let val = dict[k] as? String, !val.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty {
                    return val
                }
            }
        }
        return "first_name,last_name,email,phone,organization,title,badge_mac\\n"
    }

    func locateWorkers(projectId: Int, search: String = "", token: String) async throws -> [[String: Any]] {
        let q = search.trimmingCharacters(in: .whitespaces).addingPercentEncoding(withAllowedCharacters: .urlQueryAllowed) ?? ""
        let url = q.isEmpty ? SiteFocusEndpoints.locateWorkers(projectId) : "\\(SiteFocusEndpoints.locateWorkers(projectId))?q=\\(q)"
        return unwrapArray(try await requestJSON(urlString: url, token: token))
    }

    func fetchBadges(projectId: Int, token: String) async throws -> [[String: Any]] {
        unwrapArray(try await requestJSON(urlString: SiteFocusEndpoints.projectBadges(projectId), token: token))
    }

    func createBadge(projectId: Int, mac: String, token: String) async throws {
        let upper = mac.trimmingCharacters(in: .whitespaces).uppercased()
        _ = try await requestJSON(urlString: SiteFocusEndpoints.createBadge(projectId), method: "POST", token: token, body: ["mac": upper, "badge_mac": upper, "mac_address": upper])
    }

    func assignBadge(projectId: Int, badgeId: Int, workerId: Int, token: String) async throws {
        _ = try await requestJSON(urlString: SiteFocusEndpoints.assignBadge(projectId, badgeId: badgeId), method: "POST", token: token, body: ["worker_id": workerId])
    }

    func unassignBadge(projectId: Int, badgeId: Int, token: String) async throws {
        _ = try await requestJSON(urlString: SiteFocusEndpoints.unassignBadge(projectId, badgeId: badgeId), method: "POST", token: token)
    }

    func fetchProjectOrgs(projectId: Int, token: String) async throws -> [[String: Any]] {
        unwrapArray(try await requestJSON(urlString: "\\(SiteFocusEndpoints.projectOrgs(projectId))?include_removed=true", token: token))
    }

    func fetchOrgWorkerCounts(projectId: Int, token: String) async throws -> [[String: Any]] {
        unwrapArray(try await requestJSON(urlString: SiteFocusEndpoints.orgWorkerCounts(projectId), token: token))
    }

    func addOrganization(projectId: Int, payload: [String: Any], token: String) async throws {
        _ = try await requestJSON(urlString: SiteFocusEndpoints.projectOrgs(projectId), method: "POST", token: token, body: payload)
    }

    func updateOrganization(projectId: Int, orgId: Int, payload: [String: Any], token: String) async throws {
        _ = try await requestJSON(urlString: SiteFocusEndpoints.projectOrgById(projectId, orgId: orgId), method: "PATCH", token: token, body: payload)
    }

    func removeOrganization(projectId: Int, orgId: Int, token: String) async throws {
        _ = try await requestJSON(urlString: SiteFocusEndpoints.projectOrgById(projectId, orgId: orgId), method: "DELETE", token: token)
    }

    func updateGlobalOrganization(orgId: Int, payload: [String: Any], token: String) async throws {
        _ = try await requestJSON(urlString: SiteFocusEndpoints.globalOrgById(orgId), method: "PATCH", token: token, body: payload)
    }

    func deleteGlobalOrganization(orgId: Int, token: String) async throws {
        _ = try await requestJSON(urlString: SiteFocusEndpoints.globalOrgById(orgId), method: "DELETE", token: token)
    }

    func fetchMonitors(projectId: Int, token: String) async throws -> [[String: Any]] {
        unwrapArray(try await requestJSON(urlString: SiteFocusEndpoints.monitors(projectId), token: token))
    }

    func attachMonitor(projectId: Int, payload: [String: Any], token: String) async throws {
        var normalized = payload
        if normalized["serial_number"] == nil {
            normalized["serial_number"] = payload["mac_address"] ?? payload["mac"]
        }
        if normalized["protocol_version"] == nil {
            normalized["protocol_version"] = 2
        }
        _ = try await requestJSON(urlString: SiteFocusEndpoints.attachMonitor(projectId), method: "POST", token: token, body: normalized)
    }

    func sendGroupSms(projectId: Int, message: String, audience: String, token: String) async throws -> [String: Any] {
        (try await requestJSON(
            urlString: SiteFocusEndpoints.startSmsJob,
            method: "POST",
            token: token,
            body: ["project_id": projectId, "message": message.trimmingCharacters(in: .whitespacesAndNewlines), "timeframe_key": audience, "audience": audience]
        ) as? [String: Any]) ?? [:]
    }

    func fetchSmsJobStatus(jobId: String, token: String) async throws -> [String: Any] {
        (try await requestJSON(urlString: "\\(SiteFocusEndpoints.smsJobStatus)?job_id=\\(jobId)", token: token) as? [String: Any]) ?? [:]
    }
}
`,
    },
    {
      path: 'SiteFocusStore.swift',
      name: 'SiteFocusStore.swift',
      language: 'swift',
      category: 'swift',
      description: 'Central ObservableObject store with realistic construction workforce state and CSV parser helper',
      content: `import Foundation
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
            let name = firstNonEmpty(d["name"], d["project_name"], item["project_name"], item["name"]) ?? "Project #\\(id)"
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
        let combined = "\\(first) \\(last)".trimmingCharacters(in: .whitespaces)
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
                let wName = wObj != nil ? "\\(firstNonEmpty(wObj?["first_name"]) ?? "") \\(firstNonEmpty(wObj?["last_name"]) ?? "")".trimmingCharacters(in: .whitespaces) : firstNonEmpty(b["worker_name"])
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
`,
    },
    {
      path: 'ResponsiveLayout.swift',
      name: 'ResponsiveLayout.swift',
      language: 'swift',
      category: 'swift',
      description: 'Universal screen adaptation for iPhone SE, Dynamic Island iPhones, and 13-inch iPad displays + Hex color utility',
      content: `import SwiftUI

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
    @Environment(\\.horizontalSizeClass) private var sizeClass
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
`,
    },
    {
      path: 'SiteFocusScreens.swift',
      name: 'SiteFocusScreens.swift',
      language: 'swift',
      category: 'swift',
      description: 'Complete native SwiftUI screens for Projects, Overview, Trends, Workers (+Badge MAC, Bulk CSV Upload, Edit, Trail, Unassign), Locator, Orgs (+Add/Edit/Remove), Group Message, and Monitors',
      content: `import SwiftUI
import UIKit
import UniformTypeIdentifiers

struct LoginView: View {
    @EnvironmentObject private var store: SiteFocusStore
    @Environment(\\.horizontalSizeClass) private var sizeClass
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
                    ForEach(publicOrgs, id: \\.id) { org in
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
                            localMessage = "Reset instructions sent to \\(cleanEmail)."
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
            Text("Welcome, \\(store.currentUsername)")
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
                    Text("Weather: \\(project.forecast) · High \\(project.highTemp) · Low \\(project.lowTemp) · Humidity \\(project.humidity)")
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
            Text("ONSITE: \\(onsite) / MAX: \\(maxVal)").font(.caption.monospacedDigit())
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
            Section("Workforce Trends · \\(project.name)") {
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
                            summaryStatus = "Synced (\\(count) workers)"
                        } catch {
                            summaryStatus = "Sync failed: \\(error.localizedDescription)"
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
    @State private var csvText = "first_name,last_name,email,phone,organization,title,badge_mac\\n"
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
                        Label("Badges (\\(store.badges.count))", systemImage: "creditcard")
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
                    Text(store.workers.isEmpty ? "No workers in this project yet. Tap + Add Worker or Bulk Upload." : "No workers match \\"\\(search)\\".")
                        .font(.subheadline)
                        .foregroundColor(.secondary)
                        .padding(.vertical, 12)
                } else {
                    ForEach(filteredWorkers) { worker in
                        VStack(alignment: .leading, spacing: 6) {
                            HStack(alignment: .top, spacing: 8) {
                                VStack(alignment: .leading, spacing: 2) {
                                    Text(worker.fullName).font(.headline)
                                    Text("\\(worker.organization) · \\(worker.trade)")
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
                        ForEach(orgChoices, id: \\.self) { name in
                            Text(name).tag(name)
                        }
                    }
                    TextField("Job Title", text: $jobTitle)
                    Picker("Trade", selection: $trade) {
                        ForEach(store.tradeOptions, id: \\.self) { item in
                            Text(item).tag(item)
                        }
                    }
                    Picker("Experience", selection: $experience) {
                        ForEach(experienceOptions, id: \\.self) { lvl in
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
                                csvText = "first_name,last_name,email,phone,organization,title,badge_mac\\nJohn,Doe,john.doe@example.com,555-0101,\\(defaultOrg),Electrician,A1A1A1A1A1A1"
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

                    Text("\\(parsedRows.count) worker row(s) ready to upload")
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
                    Text("No trail events recorded for \\(trailWorkerName).")
                        .font(.subheadline)
                        .foregroundColor(.secondary)
                } else {
                    ForEach(trailEvents) { ev in
                        VStack(alignment: .leading, spacing: 4) {
                            Text(ev.zone).font(.headline)
                            Text("\\(ev.event) · \\(ev.timestamp)")
                                .font(.caption)
                                .foregroundColor(.secondary)
                        }
                    }
                }
            }
            .navigationTitle("Trail · \\(trailWorkerName)")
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
            .navigationTitle("Badges (\\(store.badges.count))")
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
                actionStatus = "Uploaded \\(rows.count) worker(s)."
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
                    actionStatus = "Updated \\(cleanFirst) \\(cleanLast)."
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
                    actionStatus = "Added \\(cleanFirst) \\(cleanLast)."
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
                actionStatus = "Unassigned \\(worker.fullName)."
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
                            Text("\\(org.role) · \\(org.division) · Project# \\(org.projectNumber)")
                                .font(.caption)
                                .foregroundColor(.secondary)
                        }
                        Spacer(minLength: 8)
                        Text("\\(org.workersCount) Workers")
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
                            ForEach(store.divisionOptions, id: \\.self) { div in
                                Text(div).tag(div)
                            }
                        }
                        Picker("Role", selection: $orgRole) {
                            ForEach(roles, id: \\.self) { r in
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
                Text("\\(message.count)/160").font(.caption).foregroundColor(.secondary)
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
                            statusText = "SMS/MMS broadcast queued for: \\(audience)"
                            if let jobId = res["job_id"] ?? res["id"] {
                                let jobIdStr = "\\(jobId)"
                                smsJobStatusText = "Job \\(jobIdStr): queued"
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
                    var parts: [String] = ["Job \\(jobId): \\(state)"]
                    if let sent = st["sent_count"] { parts.append("sent \\(sent)") }
                    if let failed = st["failed_count"] { parts.append("failed \\(failed)") }
                    if let total = st["total_count"] { parts.append("total \\(total)") }
                    smsJobStatusText = parts.joined(separator: " · ")
                    if ["completed", "complete", "done", "sent", "failed", "error", "cancelled"].contains(state) {
                        return
                    }
                } catch {
                    smsJobStatusText = "Job \\(jobId): status check failed"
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
`,
    },
    {
      path: 'Info.plist',
      name: 'Info.plist',
      language: 'xml',
      category: 'plist',
      description: 'Apple App Store Connect Info.plist supporting iPhone & 13-inch iPad orientations without WeWeb dependency',
      content: `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
	<key>CFBundleDevelopmentRegion</key>
	<string>$(DEVELOPMENT_LANGUAGE)</string>
	<key>CFBundleDisplayName</key>
	<string>${config.appName}</string>
	<key>CFBundleExecutable</key>
	<string>$(EXECUTABLE_NAME)</string>
	<key>CFBundleIdentifier</key>
	<string>$(PRODUCT_BUNDLE_IDENTIFIER)</string>
	<key>CFBundleInfoDictionaryVersion</key>
	<string>6.0</string>
	<key>CFBundleIconName</key>
	<string>AppIcon</string>
	<key>CFBundleName</key>
	<string>$(PRODUCT_NAME)</string>
	<key>CFBundlePackageType</key>
	<string>APPL</string>
	<key>CFBundleShortVersionString</key>
	<string>$(MARKETING_VERSION)</string>
	<key>CFBundleVersion</key>
	<string>$(CURRENT_PROJECT_VERSION)</string>
	<key>LSRequiresIPhoneOS</key>
	<true/>
	<key>UIRequiresFullScreen</key>
	<true/>
	<key>UIApplicationSceneManifest</key>
	<dict>
		<key>UIApplicationSupportsMultipleScenes</key>
		<false/>
	</dict>
	<key>UIRequiredDeviceCapabilities</key>
	<array>
		<string>arm64</string>
	</array>
	<key>ITSAppUsesNonExemptEncryption</key>
	<false/>
	<key>NSAppTransportSecurity</key>
	<dict>
		<key>NSAllowsArbitraryLoads</key>
		<false/>
	</dict>
	<key>NSCameraUsageDescription</key>
	<string>${config.appName} requires camera access for field photos.</string>
	<key>NSPhotoLibraryUsageDescription</key>
	<string>${config.appName} requires photo library access to upload site images.</string>
	<key>UILaunchStoryboardName</key>
	<string>LaunchScreen</string>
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
</dict>
</plist>
`,
    },
    {
      path: 'project.yml',
      name: 'project.yml',
      language: 'yaml',
      category: 'config',
      description: 'XcodeGen specification supporting universal iPhone & iPad standalone SwiftUI builds, TestFlight, and App Store Connect',
      content: `name: ${safeAppName}
options:
  bundleIdPrefix: ${config.packageName}
  deploymentTarget:
    iOS: "16.0"
  xcodeVersion: '15.0'
settings:
  base:
    SWIFT_VERSION: '5.9'
    TARGETED_DEVICE_FAMILY: '1,2'
    CODE_SIGNING_ALLOWED: NO
    CODE_SIGNING_REQUIRED: NO
    CODE_SIGN_IDENTITY: ""
targets:
  ${safeAppName}:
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
          - 'dist'
          - 'build'
    settings:
      PRODUCT_BUNDLE_IDENTIFIER: ${config.packageName}
      DEVELOPMENT_TEAM: 2W8PDVJT69
      INFOPLIST_FILE: Info.plist
      GENERATE_INFOPLIST_FILE: false
      CURRENT_PROJECT_VERSION: 1
      MARKETING_VERSION: '1.0'
      ASSETCATALOG_COMPILER_APPICON_NAME: AppIcon
      ASSETCATALOG_COMPILER_GLOBAL_ACCENT_COLOR_NAME: AccentColor
      INFOPLIST_KEY_UILaunchStoryboardName: LaunchScreen
      INFOPLIST_KEY_CFBundleIconName: AppIcon
      INFOPLIST_KEY_UISupportedInterfaceOrientations_iPhone: "UIInterfaceOrientationPortrait UIInterfaceOrientationLandscapeLeft UIInterfaceOrientationLandscapeRight"
      INFOPLIST_KEY_UISupportedInterfaceOrientations_iPad: "UIInterfaceOrientationPortrait UIInterfaceOrientationPortraitUpsideDown UIInterfaceOrientationLandscapeLeft UIInterfaceOrientationLandscapeRight"
      CODE_SIGNING_ALLOWED: NO
      CODE_SIGNING_REQUIRED: NO
      CODE_SIGNING_IDENTITY: ""
`,
    },
    {
      path: 'ci_scripts/ci_post_clone.sh',
      name: 'ci_post_clone.sh',
      language: 'bash',
      category: 'config',
      description: 'Xcode Cloud post-clone script that installs XcodeGen and generates the .xcodeproj file automatically',
      content: `#!/bin/sh
#
# ci_post_clone.sh
# Apple Xcode Cloud Custom Build Script
#

set -e

if ! command -v xcodegen >/dev/null 2>&1; then
    brew install xcodegen
fi

if [ -f "project.yml" ]; then
    xcodegen generate
elif [ -f "ios/project.yml" ]; then
    cd ios
    xcodegen generate
fi
`,
    },
    {
      path: 'fastlane/Appfile',
      name: 'Appfile',
      language: 'ruby',
      category: 'config',
      description: 'Fastlane App Store Connect bundle identifier and Apple Developer Team ID',
      content: `app_identifier("${config.packageName}")
team_id("2W8PDVJT69")
`,
    },
    {
      path: 'fastlane/Fastfile',
      name: 'Fastfile',
      language: 'ruby',
      category: 'config',
      description: 'Fastlane automation for TestFlight (:beta) and Official Apple App Store (:release) using WebWrapper GitHub Secrets',
      content: `opt_out_usage

require "base64"
require "digest/sha1"
require "fileutils"
require "openssl"
require "shellwords"
require "time"

default_platform(:ios)

platform :ios do
  private_lane :build_signed_ipa do |options|
    api_key = options[:api_key]

    keychain_name = "ci_keychain"
    keychain_password = "temporary_keychain_password_sitefocus"
    kc_db_path = File.expand_path("~/Library/Keychains/#{keychain_name}-db")

    if File.exist?(kc_db_path)
      begin
        delete_keychain(keychain_path: kc_db_path)
      rescue => _ex
        # Ignore cleanup errors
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

    # Ensure Apple WWDR intermediates (G2, G3, G4, G6) are present so macOS validates any Distribution cert chain
    %w[AppleWWDRCAG2.cer AppleWWDRCAG3.cer AppleWWDRCAG4.cer AppleWWDRCAG6.cer].each do |wwdr_name|
      wwdr_path = File.expand_path(wwdr_name)
      if system("curl", "-fsSL", "https://www.apple.com/certificateauthority/#{wwdr_name}", "-o", wwdr_path)
        system("security", "import", wwdr_path, "-k", actual_keychain_path, "-T", "/usr/bin/codesign", "-T", "/usr/bin/security")
        FileUtils.rm_f(wwdr_path)
      end
    end

    # Reuse existing Distribution Certificate from GitHub Secrets (same secrets as WebWrapper)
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

      identities_check = \`security find-identity -v -p codesigning "#{actual_keychain_path}" 2>&1\`
      UI.message("Valid codesigning identities in CI keychain:\\n#{identities_check.strip}")

      all_identities_check = \`security find-identity -p codesigning "#{actual_keychain_path}" 2>&1\`
      if !identities_check.include?("Distribution:") && all_identities_check.include?("Distribution:")
        UI.important("All codesigning identities (including unverified chain):\\n#{all_identities_check.strip}")
      end

      # Collect SHA-1 fingerprints of valid Distribution identities (must have a matching private key)
      valid_sha1s = identities_check.scan(/([0-9A-F]{40})\\s+"(?:Apple|iPhone) Distribution:/i).flatten.map(&:upcase)
      all_sha1s = all_identities_check.scan(/([0-9A-F]{40})\\s+"(?:Apple|iPhone) Distribution:/i).flatten.map(&:upcase)

      # Also inspect all non-CA certs imported into the CI keychain for clear diagnostics (no private keys printed)
      imported_certs_info = []
      begin
        pem_dump = \`security find-certificate -a -p "#{actual_keychain_path}" 2>/dev/null\`
        pem_dump.scan(/-----BEGIN CERTIFICATE-----.*?-----END CERTIFICATE-----/m).each do |pem|
          x = OpenSSL::X509::Certificate.new(pem)
          subj = x.subject.to_s
          next if subj.include?("Worldwide Developer Relations")
          sha1 = Digest::SHA1.hexdigest(x.to_der).upcase
          imported_certs_info << { sha1: sha1, subject: subj, issuer: x.issuer.to_s, expires: x.not_after.utc.iso8601 }
        end
      rescue => _ex
      end
      if imported_certs_info.any?
        UI.message("Non-CA certificates found in CI keychain after .p12 import:")
        imported_certs_info.each do |ci|
          UI.message("  - SHA1=#{ci[:sha1]} | Subject=#{ci[:subject]} | Issuer=#{ci[:issuer]} | Expires=#{ci[:expires]}")
        end
      else
        UI.important("No non-CA certificates were found in CI keychain after importing IOS_DIST_SIGNING_KEY_P12_BASE64.")
      end

      active_dist_certs = begin
        require "spaceship"
        Spaceship::ConnectAPI.token = Spaceship::ConnectAPI::Token.from(hash: api_key)
        Spaceship::ConnectAPI::Certificate.all.select { |c| c.certificate_type.to_s.include?("DISTRIBUTION") }
      rescue => ex
        UI.important("Could not query active certificates via App Store Connect API (#{ex.message})")
        nil
      end

      if active_dist_certs
        active_by_sha1 = {}
        UI.message("Active Apple Distribution certificates on Developer Portal (#{active_dist_certs.length}):")
        active_dist_certs.each do |c|
          next unless c.certificate_content && !c.certificate_content.empty?
          begin
            x509 = OpenSSL::X509::Certificate.new(Base64.decode64(c.certificate_content))
            sha1 = Digest::SHA1.hexdigest(x509.to_der).upcase
            active_by_sha1[sha1] = c.id
            UI.message("  - ID=#{c.id} | SHA1=#{sha1} | Name=#{c.display_name || c.name} | Expires=#{x509.not_after.utc.iso8601}")
          rescue => _ex
          end
        end

        found_sha1 = valid_sha1s.find { |s| active_by_sha1.key?(s) }
        unverified_match = found_sha1 ? nil : all_sha1s.find { |s| active_by_sha1.key?(s) }

        if found_sha1
          matched_cert_id = active_by_sha1[found_sha1]
          UI.success("Verified secret .p12 matches active Apple Distribution certificate #{matched_cert_id}.")
        elsif unverified_match
          matched_cert_id = active_by_sha1[unverified_match]
          UI.important("Secret .p12 identity SHA1=#{unverified_match} matches active cert #{matched_cert_id}, but macOS chain validation flagged it (check WWDR intermediates / system trust). Attempting to continue with #{matched_cert_id}.")
        else
          active_ids = active_dist_certs.map(&:id).join(", ")
          cert_only_match = imported_certs_info.find { |ci| active_by_sha1.key?(ci[:sha1]) }
          if cert_only_match
            UI.important("Secret .p12 contains active cert #{active_by_sha1[cert_only_match[:sha1]]} (SHA1=#{cert_only_match[:sha1]}), BUT no paired private key was found in the keychain. Re-export the certificate WITH its private key as .p12.")
          else
            UI.important("Secret .p12 did NOT match any active Apple Distribution certificate (found #{valid_sha1s.length} valid local Distribution identity/identities; active portal cert IDs: #{active_ids}).")
          end
          if active_dist_certs.length < 3
            UI.message("Fewer than 3 Distribution certificates exist on Apple Developer Portal; falling back to creating a fresh certificate...")
            should_fetch_cert = true
          else
            UI.user_error!("IOS_DIST_SIGNING_KEY_P12_BASE64 does not provide a valid signing identity matching any of the 3 active Apple Distribution certificates (#{active_ids}), and Apple's 3-cert limit is reached. Update the secret with a .p12 (certificate + private key) matching one of those active certs, OR revoke one unused cert at https://developer.apple.com/account/resources/certificates/list and re-run.")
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
        out_p12 = File.expand_path("dist/${safeAppName}_Distribution.p12")
        exported = system("security", "export", "-k", actual_keychain_path, "-t", "identities", "-f", "pkcs12", "-P", p12_password, "-o", out_p12)

        if !exported || !File.exist?(out_p12) || File.size(out_p12) == 0
          cert_id = lane_context[SharedValues::CERT_CERTIFICATE_ID]
          raw_p12 = (cert_id && File.exist?("#{cert_id}.p12")) ? "#{cert_id}.p12" : Dir.glob("*.p12").first
          if raw_p12 && File.exist?(raw_p12)
            FileUtils.cp(raw_p12, out_p12)
            UI.important("Copied raw fastlane .p12 to #{out_p12} (empty passphrase unless re-encrypted).")
          end
        else
          UI.success("Exported Distribution .p12 to #{out_p12} for IOS_DIST_SIGNING_KEY_P12_BASE64 reuse.")
        end
      rescue => ex
        UI.important("Note: Could not export .p12 certificate (#{ex.message})")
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
      profile_xml = \`security cms -D -i "#{profile_path}" 2>/dev/null\`
      match = profile_xml.match(/<key>TeamIdentifier<\\/key>\\s*<array>\\s*<string>([^<]+)<\\/string>/m)
      team_id = match[1] if match
    end

    if team_id.nil? || team_id.empty?
      team_id = ENV["APPLE_TEAM_ID"] || "2W8PDVJT69"
    end

    app_version = ENV["APP_VERSION"]
    app_version = "1.0" if app_version.nil? || app_version.strip.empty?

    latest_tf = begin
      latest_testflight_build_number(
        api_key: api_key,
        app_identifier: "${config.packageName}",
        version: app_version,
        initial_build_number: 0
      )
    rescue => _ex
      0
    end

    run_num = (ENV["GITHUB_RUN_NUMBER"] || "1").to_i
    build_number = [latest_tf + 1, run_num].max.to_s

    profile_name = lane_context[SharedValues::SIGH_NAME]
    profile_uuid = lane_context[SharedValues::SIGH_UUID]

    # Resolve the exact Distribution signing identity from the CI keychain (supports Apple Distribution & iPhone Distribution)
    identities_out = \`security find-identity -v -p codesigning "#{actual_keychain_path}" 2>/dev/null\`
    dist_match = identities_out.match(/"((?:Apple|iPhone) Distribution:[^"]+)"/)
    if dist_match.nil?
      identities_all = \`security find-identity -p codesigning "#{actual_keychain_path}" 2>/dev/null\`
      dist_match = identities_all.match(/"((?:Apple|iPhone) Distribution:[^"]+)"/)
    end
    signing_identity = dist_match ? dist_match[1] : "Apple Distribution"

    UI.message("Targeting Apple Developer Team ID: #{team_id} (Version #{app_version}, Build #{build_number})")
    UI.message("Using signing identity: #{signing_identity}")
    UI.message("Using provisioning profile: #{profile_name} (#{profile_uuid})")

    # Switch target from Automatic/unsigned to Manual Distribution signing BEFORE archiving
    update_code_signing_settings(
      use_automatic_signing: false,
      path: "${safeAppName}.xcodeproj",
      targets: ["${safeAppName}"],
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
      "CODE_SIGN_IDENTITY=#{Shellwords.escape(signing_identity)}",
      "PROVISIONING_PROFILE_SPECIFIER=#{Shellwords.escape(profile_name.to_s)}",
      "MARKETING_VERSION=#{Shellwords.escape(app_version)}",
      "CURRENT_PROJECT_VERSION=#{Shellwords.escape(build_number)}"
    ]
    xc_args_list << "DEVELOPMENT_TEAM=#{Shellwords.escape(team_id)}" if team_id && !team_id.empty?
    xc_args = xc_args_list.join(" ")

    build_app(
      project: "${safeAppName}.xcodeproj",
      scheme: "${safeAppName}",
      export_method: "app-store-connect",
      export_options: export_opts,
      output_directory: "dist",
      output_name: "${safeAppName}.ipa",
      clean: true,
      xcargs: xc_args
    )

    { app_version: app_version, build_number: build_number }
  end

  desc "Push a new beta build to TestFlight using App Store Connect API Key"
  lane :beta do
    api_key = app_store_connect_api_key(
      key_id: ENV["APP_STORE_CONNECT_KEY_ID"],
      issuer_id: ENV["APP_STORE_CONNECT_ISSUER_ID"],
      key_content: ENV["APP_STORE_CONNECT_PRIVATE_KEY"],
      is_key_content_base64: false
    )

    build_signed_ipa(api_key: api_key)

    upload_to_testflight(
      api_key: api_key,
      app_identifier: "${config.packageName}",
      ipa: lane_context[SharedValues::IPA_OUTPUT_PATH] || "dist/${safeAppName}.ipa",
      skip_waiting_for_build_processing: true,
      distribute_external: false
    )
  end

  desc "Upload build to TestFlight and submit the processed build to the official Apple App Store"
  lane :release do
    api_key = app_store_connect_api_key(
      key_id: ENV["APP_STORE_CONNECT_KEY_ID"],
      issuer_id: ENV["APP_STORE_CONNECT_ISSUER_ID"],
      key_content: ENV["APP_STORE_CONNECT_PRIVATE_KEY"],
      is_key_content_base64: false
    )

    meta = build_signed_ipa(api_key: api_key)

    # 1. Upload once to App Store Connect / TestFlight and wait for Apple processing
    upload_to_testflight(
      api_key: api_key,
      app_identifier: "${config.packageName}",
      ipa: lane_context[SharedValues::IPA_OUTPUT_PATH] || "dist/${safeAppName}.ipa",
      skip_waiting_for_build_processing: false,
      distribute_external: false
    )

    # 2. Attach the processed build to the App Store version and submit for official App Store Review
    upload_to_app_store(
      api_key: api_key,
      app_identifier: "${config.packageName}",
      app_version: meta[:app_version],
      build_number: meta[:build_number],
      skip_binary_upload: true,
      skip_screenshots: true,
      skip_metadata: true,
      force: true,
      precheck_include_in_app_purchases: false,
      submit_for_review: true,
      automatic_release: ENV["AUTOMATIC_RELEASE"] == "true",
      submission_information: {
        add_id_info_uses_idfa: false,
        export_compliance_uses_encryption: false
      }
    )
  end
end
`,
    },
    {
      path: 'LaunchScreen.storyboard',
      name: 'LaunchScreen.storyboard',
      language: 'xml',
      category: 'xml',
      description: 'Native iOS LaunchScreen storyboard displaying SiteFocus dark hero brand and LaunchLogo',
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
                            <label opaque="NO" clipsSubviews="YES" userInteractionEnabled="NO" contentMode="left" horizontalHuggingPriority="251" verticalHuggingPriority="251" text="${safeAppName}" textAlignment="center" lineBreakMode="middleTruncation" baselineAdjustment="alignBaselines" minimumFontSize="18" translatesAutoresizingMaskIntoConstraints="NO" id="GJd-Yh-RWb">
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
                        <color key="backgroundColor" red="0.043137254901960784" green="0.070588235294117646" blue="0.094117647058823528" alpha="1" colorSpace="custom" customColorSpace="sRGB"/>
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
    },
    {
      path: 'Assets.xcassets/Contents.json',
      name: 'Contents.json',
      language: 'json',
      category: 'json',
      description: 'Xcode Asset Catalog root manifest',
      content: `{
  "info": {
    "author": "xcode",
    "version": 1
  }
}
`,
    },
    {
      path: 'Assets.xcassets/AccentColor.colorset/Contents.json',
      name: 'Contents.json',
      language: 'json',
      category: 'json',
      description: 'Xcode AccentColor (#14B8A6) colorset manifest',
      content: `{
  "colors": [
    {
      "color": {
        "color-space": "srgb",
        "components": {
          "alpha": "1.000",
          "blue": "0.651",
          "green": "0.722",
          "red": "0.078"
        }
      },
      "idiom": "universal"
    }
  ],
  "info": {
    "author": "xcode",
    "version": 1
  }
}
`,
    },
    {
      path: 'Assets.xcassets/AppIcon.appiconset/Contents.json',
      name: 'Contents.json',
      language: 'json',
      category: 'json',
      description: 'Xcode AppIcon.appiconset manifest for iPhone & iPad sizes',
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
    },
    {
      path: 'Assets.xcassets/LaunchLogo.imageset/Contents.json',
      name: 'Contents.json',
      language: 'json',
      category: 'json',
      description: 'Xcode LaunchLogo imageset manifest',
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
    },
  ];
}
