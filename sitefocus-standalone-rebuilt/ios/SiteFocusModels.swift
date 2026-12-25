import Foundation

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
        return "\(firstName) \(lastName)".trimmingCharacters(in: .whitespaces)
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
