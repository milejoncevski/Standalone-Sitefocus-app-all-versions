package app.sitefocus

enum class ProjectScreen(val title: String) {
    OVERVIEW("Project Overview"),
    TRENDS("Workforce Trends"),
    WORKERS("Workers"),
    LOCATOR("Locator"),
    ORGANIZATIONS("Organizations"),
    GROUP_MESSAGE("Group Message"),
    MONITORS("Monitors")
}

data class SiteProject(
    val id: Int,
    val name: String,
    val address: String,
    val status: String = "Active",
    val started: String? = null,
    val maxOrgs: Int = 9,
    val maxWorkers: Int = 35
)

data class WorkerRecord(
    val id: Long,
    val firstName: String,
    val lastName: String,
    val email: String = "",
    val phone: String = "",
    val organization: String,
    val badgeMac: String,
    val title: String,
    val trade: String = "General",
    val lastSeenLocation: String,
    val lastSeenAt: String
) {
    val fullName: String get() = "$firstName $lastName".trim()
}

data class OrganizationRecord(
    val id: Long,
    val name: String,
    val role: String,
    val projectNumber: String,
    val division: String = "General",
    val pocName: String,
    val pocPhone: String = "",
    val pocEmail: String = "",
    val isPrimary: Boolean,
    val showOnOverview: Boolean,
    val workersCount: Int,
    val removed: Boolean = false
)

data class MonitorRecord(
    val id: Long,
    val status: String,
    val mac: String,
    val uuid: String,
    val zone: String,
    val zoneId: String = ""
)

data class BadgeRecord(
    val id: Long,
    val mac: String,
    val status: String,
    val workerId: Long? = null,
    val workerName: String? = null
)

data class TrailRecord(
    val id: Long,
    val zone: String,
    val timestamp: String,
    val event: String
)
