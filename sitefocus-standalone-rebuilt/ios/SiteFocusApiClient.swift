import Foundation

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
    static let authGroup = "\(base)/api:EaybRsuc"
    static let projectsGroup = "\(base)/api:4W3R5mET"
    static let workforceGroup = "\(base)/api:mO-ilkMd"
    static let platformOrgsGroup = "\(base)/api:PxVp1KHb"
    static let optionsGroup = "\(base)/api:Y6ojz5c6"
    static let smsGroup = "\(base)/api:xcZgO_th"

    static let login = "\(authGroup)/auth/login_v2"
    static let signup = "\(authGroup)/auth/signup_v2"
    static let me = "\(authGroup)/auth/me_v2"
    static let logout = "\(authGroup)/auth/logout_v2"
    static let ping = "\(authGroup)/auth/ping"
    static let forgotPassword = "\(authGroup)/auth/forgot-password"
    static let resetPassword = "\(authGroup)/auth/reset-password"

    static let createProject = "\(projectsGroup)/projects_v2"
    static func projectOverview(_ projectId: Int) -> String { "\(projectsGroup)/projects/\(projectId)/overview" }
    static func overviewCurrent(_ projectId: Int) -> String { "\(projectsGroup)/projects/\(projectId)/overview/current" }
    static func overviewToday(_ projectId: Int) -> String { "\(projectsGroup)/projects/\(projectId)/overview/today_stats" }
    static func workforceAnalytics(_ projectId: Int) -> String { "\(workforceGroup)/projects/\(projectId)/workforce-analytics" }
    static func workforceSummary(_ projectId: Int) -> String { "\(workforceGroup)/projects/\(projectId)/workforce-analytics/summary" }
    static func reportDetail(_ projectId: Int, reportId: Int) -> String { "\(workforceGroup)/projects/\(projectId)/workforce-analytics/reports/\(reportId)" }
    static func roomWorkers(_ projectId: Int, reportId: Int) -> String { "\(workforceGroup)/projects/\(projectId)/workforce-analytics/reports/\(reportId)/workers" }
    static func projectWorkers(_ projectId: Int) -> String { "\(workforceGroup)/projects/\(projectId)/workforce-analytics/workers" }
    static func createWorker(_ projectId: Int) -> String { "\(workforceGroup)/projects/\(projectId)/workforce-analytics/workers/create" }
    static func editProjectWorker(_ projectId: Int, workerId: Int) -> String { "\(workforceGroup)/projects/\(projectId)/workforce-analytics/workers/\(workerId)" }
    static func editGlobalWorker(_ workerId: Int) -> String { "\(workforceGroup)/workers/\(workerId)" }
    static func unassignWorker(_ projectId: Int, workerId: Int) -> String { "\(workforceGroup)/projects/\(projectId)/workforce-analytics/workers/\(workerId)/unassign" }
    static func workerTrail(_ projectId: Int, workerId: Int) -> String { "\(workforceGroup)/projects/\(projectId)/workforce-analytics/workers/\(workerId)/trail" }
    static func bulkUploadWorkers(_ projectId: Int) -> String { "\(workforceGroup)/projects/\(projectId)/workforce-analytics/workers/bulk_upload" }
    static func bulkUploadTemplate(_ projectId: Int) -> String { "\(workforceGroup)/projects/\(projectId)/workforce-analytics/workers/bulk_upload_template" }
    static func locateWorkers(_ projectId: Int) -> String { "\(workforceGroup)/projects/\(projectId)/workforce-analytics/workers/locator" }
    static func projectBadges(_ projectId: Int) -> String { "\(workforceGroup)/projects/\(projectId)/workforce-analytics/badges" }
    static func createBadge(_ projectId: Int) -> String { "\(workforceGroup)/projects/\(projectId)/workforce-analytics/badges/create" }
    static func assignBadge(_ projectId: Int, badgeId: Int) -> String { "\(workforceGroup)/projects/\(projectId)/workforce-analytics/badges/\(badgeId)/assign" }
    static func unassignBadge(_ projectId: Int, badgeId: Int) -> String { "\(workforceGroup)/projects/\(projectId)/workforce-analytics/badges/\(badgeId)/unassign" }
    static let trades = "\(optionsGroup)/trades"
    static let divisions = "\(optionsGroup)/divisions"
    static func projectOrgs(_ projectId: Int) -> String { "\(projectsGroup)/projects/\(projectId)/organizations" }
    static func projectOrgById(_ projectId: Int, orgId: Int) -> String { "\(projectsGroup)/projects/\(projectId)/organizations/\(orgId)" }
    static func orgWorkerCounts(_ projectId: Int) -> String { "\(projectsGroup)/projects/\(projectId)/organizations/worker_counts" }
    static let platformOrgs = "\(platformOrgsGroup)/organizations"
    static func globalOrgById(_ orgId: Int) -> String { "\(platformOrgsGroup)/organizations/\(orgId)" }
    static let publicOrgs = "\(base)/api:yRIKOQR9/public/organizations"
    static func monitors(_ projectId: Int) -> String { "\(workforceGroup)/projects/\(projectId)/workforce-analytics/monitors" }
    static func attachMonitor(_ projectId: Int) -> String { "\(workforceGroup)/projects/\(projectId)/workforce-analytics/monitors/attach" }
    static let startSmsJob = "\(smsGroup)/start_sms_job"
    static let smsJobStatus = "\(smsGroup)/get_sms_job_status"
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
            request.setValue("Bearer \(token)", forHTTPHeaderField: "Authorization")
        }
        if let body {
            request.httpBody = try JSONSerialization.data(withJSONObject: body)
        }
        let (data, response) = try await URLSession.shared.data(for: request)
        if let http = response as? HTTPURLResponse, !(200...299).contains(http.statusCode) {
            if let obj = try? JSONSerialization.jsonObject(with: data) as? [String: Any],
               let msg = obj["message"] as? String, !msg.isEmpty {
                throw SiteFocusApiError.message("HTTP \(http.statusCode): \(msg)")
            }
            let rawErr = String(data: data, encoding: .utf8) ?? ""
            throw SiteFocusApiError.message("HTTP \(http.statusCode)\(rawErr.isEmpty ? "" : ": \(rawErr)")")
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
        return "first_name,last_name,email,phone,organization,title,badge_mac\n"
    }

    func locateWorkers(projectId: Int, search: String = "", token: String) async throws -> [[String: Any]] {
        let q = search.trimmingCharacters(in: .whitespaces).addingPercentEncoding(withAllowedCharacters: .urlQueryAllowed) ?? ""
        let url = q.isEmpty ? SiteFocusEndpoints.locateWorkers(projectId) : "\(SiteFocusEndpoints.locateWorkers(projectId))?q=\(q)"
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
        unwrapArray(try await requestJSON(urlString: "\(SiteFocusEndpoints.projectOrgs(projectId))?include_removed=true", token: token))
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
        (try await requestJSON(urlString: "\(SiteFocusEndpoints.smsJobStatus)?job_id=\(jobId)", token: token) as? [String: Any]) ?? [:]
    }
}
