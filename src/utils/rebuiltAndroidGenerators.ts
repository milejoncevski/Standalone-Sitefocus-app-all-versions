import { AppConfig, GeneratedFile } from '../types';

export function generateRebuiltAndroidFiles(config: AppConfig): GeneratedFile[] {
  const pkgPath = config.packageName.replace(/\./g, '/');

  return [
    {
      path: `app/src/main/java/${pkgPath}/MainActivity.kt`,
      name: 'MainActivity.kt',
      language: 'kotlin',
      category: 'kotlin',
      description: 'Standalone Jetpack Compose + Material 3 Activity with edge-to-edge WindowInsets across phones, foldables, and tablets (No WeWeb)',
      content: `package ${config.packageName}

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            val colors = lightColorScheme(
                primary = Color(0xFF14B8A6),
                secondary = Color(0xFF1B3150),
                background = Color(0xFFFAFBFD),
                surface = Color.White
            )
            MaterialTheme(colorScheme = colors) {
                SiteFocusStandaloneApp(modifier = Modifier.safeDrawingPadding().imePadding())
            }
        }
    }
}
`,
    },
    {
      path: `app/src/main/java/${pkgPath}/SiteFocusModels.kt`,
      name: 'SiteFocusModels.kt',
      language: 'kotlin',
      category: 'kotlin',
      description: 'Kotlin data models for Projects, Workers (Badge MAC), Organizations, Badges, Trails, and Monitors',
      content: `package ${config.packageName}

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
`,
    },
    {
      path: `app/src/main/java/${pkgPath}/SiteFocusApiClient.kt`,
      name: 'SiteFocusApiClient.kt',
      language: 'kotlin',
      category: 'kotlin',
      description: 'Standalone HttpURLConnection + Coroutines Xano API client matching simulator payloads and surfacing HTTP errors',
      content: `package ${config.packageName}

import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL

object SiteFocusEndpoints {
    const val BASE = "https://x750-avvm-nhku.n7c.xano.io"
    const val AUTH_GROUP = "$BASE/api:EaybRsuc"
    const val PROJECTS_GROUP = "$BASE/api:4W3R5mET"
    const val WORKFORCE_GROUP = "$BASE/api:mO-ilkMd"
    const val PLATFORM_ORGS_GROUP = "$BASE/api:PxVp1KHb"
    const val OPTIONS_GROUP = "$BASE/api:Y6ojz5c6"
    const val SMS_GROUP = "$BASE/api:xcZgO_th"

    const val LOGIN = "$AUTH_GROUP/auth/login_v2"
    const val SIGNUP = "$AUTH_GROUP/auth/signup_v2"
    const val ME = "$AUTH_GROUP/auth/me_v2"
    const val LOGOUT = "$AUTH_GROUP/auth/logout_v2"
    const val PING = "$AUTH_GROUP/auth/ping"
    const val FORGOT_PASSWORD = "$AUTH_GROUP/auth/forgot-password"
    const val RESET_PASSWORD = "$AUTH_GROUP/auth/reset-password"

    const val CREATE_PROJECT = "$PROJECTS_GROUP/projects_v2"
    fun projectOverview(projectId: Int) = "$PROJECTS_GROUP/projects/$projectId/overview"
    fun overviewCurrent(projectId: Int) = "$PROJECTS_GROUP/projects/$projectId/overview/current"
    fun overviewToday(projectId: Int) = "$PROJECTS_GROUP/projects/$projectId/overview/today_stats"
    fun workforceAnalytics(projectId: Int) = "$WORKFORCE_GROUP/projects/$projectId/workforce-analytics"
    fun workforceSummary(projectId: Int) = "$WORKFORCE_GROUP/projects/$projectId/workforce-analytics/summary"
    fun reportDetail(projectId: Int, reportId: Int) = "$WORKFORCE_GROUP/projects/$projectId/workforce-analytics/reports/$reportId"
    fun roomWorkers(projectId: Int, reportId: Int) = "$WORKFORCE_GROUP/projects/$projectId/workforce-analytics/reports/$reportId/workers"
    fun projectWorkers(projectId: Int) = "$WORKFORCE_GROUP/projects/$projectId/workforce-analytics/workers"
    fun createWorker(projectId: Int) = "$WORKFORCE_GROUP/projects/$projectId/workforce-analytics/workers/create"
    fun editProjectWorker(projectId: Int, workerId: Int) = "$WORKFORCE_GROUP/projects/$projectId/workforce-analytics/workers/$workerId"
    fun editGlobalWorker(workerId: Int) = "$WORKFORCE_GROUP/workers/$workerId"
    fun unassignWorker(projectId: Int, workerId: Int) = "$WORKFORCE_GROUP/projects/$projectId/workforce-analytics/workers/$workerId/unassign"
    fun workerTrail(projectId: Int, workerId: Int) = "$WORKFORCE_GROUP/projects/$projectId/workforce-analytics/workers/$workerId/trail"
    fun bulkUploadWorkers(projectId: Int) = "$WORKFORCE_GROUP/projects/$projectId/workforce-analytics/workers/bulk_upload"
    fun bulkUploadTemplate(projectId: Int) = "$WORKFORCE_GROUP/projects/$projectId/workforce-analytics/workers/bulk_upload_template"
    fun locateWorkers(projectId: Int) = "$WORKFORCE_GROUP/projects/$projectId/workforce-analytics/workers/locator"
    fun projectBadges(projectId: Int) = "$WORKFORCE_GROUP/projects/$projectId/workforce-analytics/badges"
    fun createBadge(projectId: Int) = "$WORKFORCE_GROUP/projects/$projectId/workforce-analytics/badges/create"
    fun assignBadge(projectId: Int, badgeId: Int) = "$WORKFORCE_GROUP/projects/$projectId/workforce-analytics/badges/$badgeId/assign"
    fun unassignBadge(projectId: Int, badgeId: Int) = "$WORKFORCE_GROUP/projects/$projectId/workforce-analytics/badges/$badgeId/unassign"
    const val TRADES = "$OPTIONS_GROUP/trades"
    const val DIVISIONS = "$OPTIONS_GROUP/divisions"
    fun projectOrgs(projectId: Int) = "$PROJECTS_GROUP/projects/$projectId/organizations"
    fun projectOrgById(projectId: Int, orgId: Int) = "$PROJECTS_GROUP/projects/$projectId/organizations/$orgId"
    fun orgWorkerCounts(projectId: Int) = "$PROJECTS_GROUP/projects/$projectId/organizations/worker_counts"
    const val PLATFORM_ORGS = "$PLATFORM_ORGS_GROUP/organizations"
    fun globalOrgById(orgId: Int) = "$PLATFORM_ORGS_GROUP/organizations/$orgId"
    const val PUBLIC_ORGS = "$BASE/api:yRIKOQR9/public/organizations"
    fun monitors(projectId: Int) = "$WORKFORCE_GROUP/projects/$projectId/workforce-analytics/monitors"
    fun attachMonitor(projectId: Int) = "$WORKFORCE_GROUP/projects/$projectId/workforce-analytics/monitors/attach"
    const val START_SMS_JOB = "$SMS_GROUP/start_sms_job"
    const val SMS_JOB_STATUS = "$SMS_GROUP/get_sms_job_status"
}

fun JSONObject.safeString(vararg keys: String): String {
    for (k in keys) {
        if (!isNull(k)) {
            val v = optString(k, "").trim()
            if (v.isNotEmpty() && !v.equals("null", ignoreCase = true)) return v
        }
    }
    return ""
}

fun JSONObject.safeInt(vararg keys: String, default: Int = 0): Int {
    for (k in keys) {
        if (!isNull(k)) {
            val v = optInt(k, Int.MIN_VALUE)
            if (v != Int.MIN_VALUE && v > 0) return v
        }
    }
    return default
}

fun JSONObject.safeLong(vararg keys: String, default: Long = 0L): Long {
    for (k in keys) {
        if (!isNull(k)) {
            val v = optLong(k, Long.MIN_VALUE)
            if (v != Long.MIN_VALUE && v > 0L) return v
        }
    }
    return default
}

object SiteFocusApiClient {
    private fun unwrapJsonArray(raw: String): JSONArray {
        val trimmed = raw.trim()
        if (trimmed.startsWith("[")) return JSONArray(trimmed)
        if (trimmed.startsWith("{")) {
            val obj = JSONObject(trimmed)
            listOf("items", "data", "results", "workers", "organizations", "monitors", "projects", "badges", "trail", "trades", "divisions", "events").forEach { key ->
                obj.optJSONArray(key)?.let { return it }
            }
        }
        return JSONArray()
    }

    suspend fun request(
        endpoint: String,
        method: String = "GET",
        token: String? = null,
        jsonBody: JSONObject? = null
    ): String = withContext(Dispatchers.IO) {
        val conn = (URL(endpoint).openConnection() as HttpURLConnection).apply {
            requestMethod = method
            connectTimeout = 15000
            readTimeout = 15000
            setRequestProperty("Accept", "application/json")
            if (jsonBody != null) {
                setRequestProperty("Content-Type", "application/json")
            }
            if (!token.isNullOrBlank()) {
                setRequestProperty("Authorization", "Bearer $token")
            }
            if (jsonBody != null) {
                doOutput = true
                val bytes = jsonBody.toString().toByteArray(Charsets.UTF_8)
                setFixedLengthStreamingMode(bytes.size)
                outputStream.use { it.write(bytes) }
            } else if (method == "POST" || method == "PATCH") {
                doOutput = true
                setFixedLengthStreamingMode(0)
            }
        }
        if (conn.responseCode !in 200..299) {
            val err = conn.errorStream?.bufferedReader()?.use { it.readText() } ?: ""
            val parsedMsg = runCatching { JSONObject(err).safeString("message") }.getOrNull()
            val detail = if (!parsedMsg.isNullOrBlank()) parsedMsg else err
            throw IllegalStateException("HTTP \${conn.responseCode}: $detail".trim())
        }
        conn.inputStream?.bufferedReader()?.use { it.readText() } ?: ""
    }

    suspend fun loginWithResult(email: String, password: String): Pair<String?, String?> {
        return try {
            val body = JSONObject().put("email", email).put("password", password)
            val raw = request(SiteFocusEndpoints.LOGIN, method = "POST", jsonBody = body)
            val json = JSONObject(raw)
            val token = json.safeString("authToken", "accessToken", "token").ifBlank { null }
            if (token != null) token to null else null to "Login response missing authToken."
        } catch (e: Exception) {
            null to (e.message ?: "Unable to reach SiteFocus backend.")
        }
    }

    suspend fun login(email: String, password: String): String? = loginWithResult(email, password).first

    suspend fun signup(name: String, email: String, password: String, organizationId: Int? = null): Pair<String?, String?> {
        return try {
            val body = JSONObject().put("name", name).put("email", email).put("password", password)
            if (organizationId != null && organizationId > 0) body.put("organization_id", organizationId)
            val raw = request(SiteFocusEndpoints.SIGNUP, method = "POST", jsonBody = body)
            val json = JSONObject(raw)
            val token = json.safeString("authToken", "accessToken", "token").ifBlank { null }
            if (token != null) token to null else null to "Signup response missing authToken."
        } catch (e: Exception) {
            null to (e.message ?: "Signup failed.")
        }
    }

    suspend fun fetchPublicOrganizations(): List<Pair<Int, String>> = runCatching {
        val arr = unwrapJsonArray(request(SiteFocusEndpoints.PUBLIC_ORGS)) ?: JSONArray()
        buildList {
            for (i in 0 until arr.length()) {
                val obj = arr.optJSONObject(i) ?: continue
                val id = obj.safeInt("id", default = 0)
                val name = obj.safeString("name", "organization_name")
                if (id > 0 && name.isNotBlank()) add(id to name)
            }
        }
    }.getOrDefault(emptyList())

    suspend fun resetPassword(email: String): Pair<Boolean, String?> = try {
        request(SiteFocusEndpoints.FORGOT_PASSWORD, method = "POST", jsonBody = JSONObject().put("email", email))
        true to null
    } catch (e: Exception) {
        false to (e.message ?: "Reset password request failed.")
    }

    suspend fun confirmResetPassword(resetToken: String, newPassword: String): Pair<Boolean, String?> = try {
        val body = JSONObject().put("token", resetToken.trim()).put("password", newPassword)
        request(SiteFocusEndpoints.RESET_PASSWORD, method = "POST", jsonBody = body)
        true to null
    } catch (e: Exception) {
        false to (e.message ?: "Password reset failed.")
    }

    suspend fun ping(token: String) = runCatching {
        request(SiteFocusEndpoints.PING, method = "POST", token = token)
    }

    suspend fun fetchMeWithError(token: String): Pair<JSONObject?, String?> {
        return try {
            val raw = request(SiteFocusEndpoints.ME, token = token)
            JSONObject(raw) to null
        } catch (e: Exception) {
            null to (e.message ?: "Failed to load /auth/me_v2.")
        }
    }

    suspend fun fetchMe(token: String): JSONObject? = fetchMeWithError(token).first

    suspend fun logout(token: String) = runCatching {
        request(SiteFocusEndpoints.LOGOUT, method = "POST", token = token)
    }

    fun unwrapMe(me: JSONObject): JSONObject = me.optJSONObject("me_response") ?: me

    fun extractProjects(me: JSONObject): JSONArray {
        val root = unwrapMe(me)
        root.optJSONArray("projects")?.let { return it }
        me.optJSONArray("projects")?.let { return it }
        root.optJSONArray("items")?.let { return it }
        root.optJSONArray("data")?.let { return it }
        val byId = root.optJSONObject("projects_by_id") ?: me.optJSONObject("projects_by_id")
        if (byId != null) {
            val arr = JSONArray()
            val keys = byId.keys()
            while (keys.hasNext()) {
                val obj = byId.optJSONObject(keys.next())
                if (obj != null && (obj.has("project_name") || obj.has("name") || obj.has("project_id") || obj.has("id"))) {
                    arr.put(obj)
                }
            }
            return arr
        }
        return JSONArray()
    }

    suspend fun fetchPlatformOrganizations(token: String): JSONArray? = runCatching {
        unwrapJsonArray(request(SiteFocusEndpoints.PLATFORM_ORGS, token = token))
    }.getOrNull()

    suspend fun fetchTrades(token: String): List<String> = runCatching {
        val arr = unwrapJsonArray(request(SiteFocusEndpoints.TRADES, token = token))
        buildList {
            for (i in 0 until arr.length()) {
                val obj = arr.optJSONObject(i) ?: continue
                val label = obj.safeString("name", "label", "title")
                if (label.isNotBlank()) add(label)
            }
        }
    }.getOrDefault(emptyList())

    suspend fun fetchDivisions(token: String): List<String> = runCatching {
        val arr = unwrapJsonArray(request(SiteFocusEndpoints.DIVISIONS, token = token))
        buildList {
            for (i in 0 until arr.length()) {
                val obj = arr.optJSONObject(i) ?: continue
                val label = obj.safeString("name", "label", "title")
                if (label.isNotBlank()) add(label)
            }
        }
    }.getOrDefault(emptyList())

    suspend fun createProjectWithResult(
        name: String,
        address: String,
        ownerOrgId: Int,
        maxOrgs: Int,
        maxWorkers: Int,
        token: String
    ): Pair<JSONObject?, String?> = try {
        val body = JSONObject()
            .put("owner_organization", if (ownerOrgId > 0) ownerOrgId else 1)
            .put("name", name.trim())
            .put("address", address.trim().ifBlank { "55 Rue Plumet, Paris, TX 20147" })
            .put("max_orgs", maxOrgs.coerceAtLeast(1))
            .put("max_workers", maxWorkers.coerceAtLeast(1))
        JSONObject(request(SiteFocusEndpoints.CREATE_PROJECT, method = "POST", token = token, jsonBody = body)) to null
    } catch (e: Exception) {
        null to (e.message ?: "Could not create project on Xano.")
    }

    suspend fun fetchProjectOverview(projectId: Int, token: String): JSONObject? = runCatching {
        JSONObject(request(SiteFocusEndpoints.projectOverview(projectId), token = token))
    }.getOrNull()

    suspend fun fetchOverviewCurrent(projectId: Int, token: String): JSONObject? = runCatching {
        JSONObject(request(SiteFocusEndpoints.overviewCurrent(projectId), token = token))
    }.getOrNull()

    suspend fun fetchOverviewToday(projectId: Int, token: String): JSONObject? = runCatching {
        JSONObject(request(SiteFocusEndpoints.overviewToday(projectId), token = token))
    }.getOrNull()

    suspend fun fetchWorkforceSummary(projectId: Int, token: String): JSONObject? = runCatching {
        JSONObject(request(SiteFocusEndpoints.workforceSummary(projectId), token = token))
    }.getOrNull()

    suspend fun fetchWorkforceAnalytics(projectId: Int, token: String): JSONObject? = runCatching {
        JSONObject(request(SiteFocusEndpoints.workforceAnalytics(projectId), token = token))
    }.getOrNull()

    suspend fun fetchWorkers(projectId: Int, token: String): JSONArray? = runCatching {
        unwrapJsonArray(request(SiteFocusEndpoints.projectWorkers(projectId), token = token))
    }.getOrNull()

    suspend fun createWorkerWithResult(
        projectId: Int,
        firstName: String,
        lastName: String,
        email: String,
        phone: String,
        organizationName: String,
        organizationId: Long?,
        title: String,
        trade: String,
        experienceLevel: String,
        badgeMac: String,
        token: String
    ): Pair<Boolean, String?> = try {
        val cleanFirst = firstName.trim()
        val cleanLast = lastName.trim()
        val cleanEmail = email.trim()
        val cleanPhone = phone.trim()
        val cleanOrg = organizationName.trim().ifBlank { "VADD" }
        val cleanMac = badgeMac.trim().uppercase()
        val pii = JSONObject()
            .put("phone_num", cleanPhone)
            .put("email", cleanEmail)
        val body = JSONObject()
            .put("first_name", cleanFirst)
            .put("last_name", cleanLast)
            .put("pii", pii)
            .put("email", cleanEmail)
            .put("phone", cleanPhone)
            .put("company_general", cleanOrg)
            .put("organization", cleanOrg)
            .put("assign_to_project", true)
            .put("trade", trade.ifBlank { "General" })
            .put("experience_level", experienceLevel.ifBlank { "Journeyman" })
        if (organizationId != null && organizationId > 0L) {
            body.put("organization_id_project", organizationId)
            body.put("organization_id", organizationId)
        }
        if (title.trim().isNotBlank()) {
            body.put("title", title.trim())
        }
        if (cleanMac.isNotBlank()) {
            body.put("badge_mac", cleanMac)
        }
        request(SiteFocusEndpoints.createWorker(projectId), method = "POST", token = token, jsonBody = body)
        true to null
    } catch (e: Exception) {
        false to (e.message ?: "Failed to create worker on Xano.")
    }

    suspend fun editWorkerWithResult(
        projectId: Int,
        workerId: Long,
        firstName: String,
        lastName: String,
        email: String,
        phone: String,
        organizationName: String,
        organizationId: Long?,
        title: String,
        trade: String,
        badgeMac: String,
        token: String
    ): Pair<Boolean, String?> = try {
        val globalBody = JSONObject()
            .put("first_name", firstName.trim())
            .put("last_name", lastName.trim())
            .put("email", email.trim())
            .put("phone", phone.trim())
            .put("trade", trade.ifBlank { "General" })
        val projBody = JSONObject()
            .put("title", title.trim())
            .put("trade", trade.ifBlank { "General" })
            .put("organization", organizationName.trim().ifBlank { "VADD" })
        if (organizationId != null && organizationId > 0L) {
            projBody.put("organization_id", organizationId)
        }
        val cleanMac = badgeMac.trim().uppercase()
        if (cleanMac.isNotBlank()) {
            projBody.put("badge_mac", cleanMac)
        }
        request(SiteFocusEndpoints.editGlobalWorker(workerId.toInt()), method = "PATCH", token = token, jsonBody = globalBody)
        request(SiteFocusEndpoints.editProjectWorker(projectId, workerId.toInt()), method = "PATCH", token = token, jsonBody = projBody)
        true to null
    } catch (e: Exception) {
        false to (e.message ?: "Failed to update worker on Xano.")
    }

    suspend fun unassignWorkerWithResult(projectId: Int, workerId: Int, token: String): Pair<Boolean, String?> = try {
        request(SiteFocusEndpoints.unassignWorker(projectId, workerId), method = "POST", token = token)
        true to null
    } catch (e: Exception) {
        false to (e.message ?: "Failed to unassign worker.")
    }

    suspend fun fetchWorkerTrail(projectId: Int, workerId: Int, token: String): JSONArray? = runCatching {
        unwrapJsonArray(request(SiteFocusEndpoints.workerTrail(projectId, workerId), token = token))
    }.getOrNull()

    suspend fun locateWorkers(projectId: Int, search: String = "", token: String): JSONArray? = runCatching {
        val url = if (search.isBlank()) {
            SiteFocusEndpoints.locateWorkers(projectId)
        } else {
            "\${SiteFocusEndpoints.locateWorkers(projectId)}?q=\${java.net.URLEncoder.encode(search.trim(), "UTF-8")}"
        }
        unwrapJsonArray(request(url, token = token))
    }.getOrNull()

    suspend fun fetchBulkUploadTemplateWithResult(projectId: Int, token: String): Pair<String, String?> = try {
        val raw = request(SiteFocusEndpoints.bulkUploadTemplate(projectId), token = token).trim()
        val csvText = if (raw.startsWith("{")) {
            val obj = JSONObject(raw)
            obj.safeString("csv", "template", "raw").ifBlank {
                "first_name,last_name,email,phone,organization,title,badge_mac\\n"
            }
        } else if (raw.isNotBlank()) {
            raw
        } else {
            "first_name,last_name,email,phone,organization,title,badge_mac\\n"
        }
        csvText to null
    } catch (e: Exception) {
        "first_name,last_name,email,phone,organization,title,badge_mac\\n" to (e.message ?: "Failed to load CSV template.")
    }

    suspend fun validateBulkUploadWorkersWithResult(
        projectId: Int,
        rows: JSONArray,
        token: String
    ): Pair<String?, String?> = try {
        val body = JSONObject()
            .put("rows", rows)
            .put("dry_run", true)
        val raw = request(SiteFocusEndpoints.bulkUploadWorkers(projectId), method = "POST", token = token, jsonBody = body)
        (raw.ifBlank { "Validation passed." }) to null
    } catch (e: Exception) {
        null to (e.message ?: "Bulk CSV validation failed.")
    }

    suspend fun bulkUploadWorkersWithResult(
        projectId: Int,
        rows: JSONArray,
        token: String
    ): Pair<Boolean, String?> = try {
        val body = JSONObject()
            .put("rows", rows)
            .put("dry_run", false)
        request(SiteFocusEndpoints.bulkUploadWorkers(projectId), method = "POST", token = token, jsonBody = body)
        true to null
    } catch (e: Exception) {
        false to (e.message ?: "Bulk CSV upload failed on Xano.")
    }

    suspend fun fetchBadges(projectId: Int, token: String): JSONArray? = runCatching {
        unwrapJsonArray(request(SiteFocusEndpoints.projectBadges(projectId), token = token))
    }.getOrNull()

    suspend fun createBadgeWithResult(projectId: Int, mac: String, token: String): Pair<Boolean, String?> = try {
        val cleanMac = mac.trim().uppercase()
        val body = JSONObject().put("mac", cleanMac).put("badge_mac", cleanMac).put("mac_address", cleanMac)
        request(SiteFocusEndpoints.createBadge(projectId), method = "POST", token = token, jsonBody = body)
        true to null
    } catch (e: Exception) {
        false to (e.message ?: "Failed to create badge.")
    }

    suspend fun assignBadgeWithResult(projectId: Int, badgeId: Int, workerId: Long, token: String): Pair<Boolean, String?> = try {
        val body = JSONObject().put("worker_id", workerId)
        request(SiteFocusEndpoints.assignBadge(projectId, badgeId), method = "POST", token = token, jsonBody = body)
        true to null
    } catch (e: Exception) {
        false to (e.message ?: "Failed to assign badge.")
    }

    suspend fun unassignBadgeWithResult(projectId: Int, badgeId: Int, token: String): Pair<Boolean, String?> = try {
        request(SiteFocusEndpoints.unassignBadge(projectId, badgeId), method = "POST", token = token)
        true to null
    } catch (e: Exception) {
        false to (e.message ?: "Failed to unassign badge.")
    }

    suspend fun fetchOrganizations(projectId: Int, token: String): JSONArray? = runCatching {
        unwrapJsonArray(request("\${SiteFocusEndpoints.projectOrgs(projectId)}?include_removed=true", token = token))
    }.getOrNull()

    suspend fun fetchOrgWorkerCounts(projectId: Int, token: String): JSONArray? = runCatching {
        unwrapJsonArray(request(SiteFocusEndpoints.orgWorkerCounts(projectId), token = token))
    }.getOrNull()

    suspend fun addOrganizationWithResult(
        projectId: Int,
        name: String,
        division: String,
        role: String,
        projectNumber: String,
        pocName: String,
        pocPhone: String,
        pocEmail: String,
        isPrimary: Boolean,
        showOnOverview: Boolean,
        token: String
    ): Pair<Boolean, String?> = try {
        val cleanName = name.trim()
        val cleanDiv = division.ifBlank { "General" }
        val cleanRole = role.trim().ifBlank { "Contractor" }
        val cleanProjNum = projectNumber.trim().ifBlank { "0" }
        val cleanPoc = pocName.trim()
        val cleanPhone = pocPhone.trim()
        val cleanEmail = pocEmail.trim()
        val contact = JSONObject()
            .put("full_name", cleanPoc)
            .put("phone", cleanPhone)
            .put("email", cleanEmail)
        val body = JSONObject()
            .put("name", cleanName)
            .put("comapny_division", cleanDiv)
            .put("division", cleanDiv)
            .put("contact", contact)
            .put("primary_contact_name", cleanPoc)
            .put("primary_contact_phone", cleanPhone)
            .put("primary_contact_email", cleanEmail)
            .put("organization_role", cleanRole)
            .put("role", cleanRole)
            .put("org_project_number", cleanProjNum)
            .put("project_number", cleanProjNum)
            .put("org_project_POC", cleanPoc)
            .put("poc_name", cleanPoc)
            .put("poc_phone", cleanPhone)
            .put("poc_email", cleanEmail)
            .put("is_primary_org", isPrimary)
            .put("is_primary", isPrimary)
            .put("show_on_header", showOnOverview)
            .put("show_on_overview", showOnOverview)
        request(SiteFocusEndpoints.projectOrgs(projectId), method = "POST", token = token, jsonBody = body)
        true to null
    } catch (e: Exception) {
        false to (e.message ?: "Failed to add organization on Xano.")
    }

    suspend fun updateProjectOrganizationWithResult(
        projectId: Int,
        orgId: Int,
        name: String,
        division: String,
        role: String,
        projectNumber: String,
        pocName: String,
        pocPhone: String,
        pocEmail: String,
        isPrimary: Boolean,
        showOnOverview: Boolean,
        token: String
    ): Pair<Boolean, String?> = try {
        val body = JSONObject()
            .put("name", name.trim())
            .put("division", division.ifBlank { "General" })
            .put("organization_role", role.trim().ifBlank { "Contractor" })
            .put("role", role.trim().ifBlank { "Contractor" })
            .put("org_project_number", projectNumber.trim().ifBlank { "0" })
            .put("project_number", projectNumber.trim().ifBlank { "0" })
            .put("org_project_POC", pocName.trim())
            .put("poc_name", pocName.trim())
            .put("poc_phone", pocPhone.trim())
            .put("poc_email", pocEmail.trim())
            .put("is_primary_org", isPrimary)
            .put("is_primary", isPrimary)
            .put("show_on_header", showOnOverview)
            .put("show_on_overview", showOnOverview)
        request(SiteFocusEndpoints.projectOrgById(projectId, orgId), method = "PATCH", token = token, jsonBody = body)
        true to null
    } catch (e: Exception) {
        false to (e.message ?: "Failed to update organization.")
    }

    suspend fun removeOrganizationWithResult(projectId: Int, orgId: Int, token: String): Pair<Boolean, String?> = try {
        request(SiteFocusEndpoints.projectOrgById(projectId, orgId), method = "DELETE", token = token)
        true to null
    } catch (e: Exception) {
        false to (e.message ?: "Failed to remove organization.")
    }

    suspend fun updateGlobalOrganizationWithResult(
        orgId: Int,
        name: String,
        division: String,
        role: String,
        token: String
    ): Pair<Boolean, String?> = try {
        val cleanDiv = division.ifBlank { "General" }
        val cleanRole = role.trim().ifBlank { "Contractor" }
        val body = JSONObject()
            .put("name", name.trim())
            .put("comapny_division", cleanDiv)
            .put("organization_role", cleanRole)
        request(SiteFocusEndpoints.globalOrgById(orgId), method = "PATCH", token = token, jsonBody = body)
        true to null
    } catch (e: Exception) {
        false to (e.message ?: "Failed to update global organization.")
    }

    suspend fun deleteGlobalOrganizationWithResult(orgId: Int, token: String): Pair<Boolean, String?> = try {
        request(SiteFocusEndpoints.globalOrgById(orgId), method = "DELETE", token = token)
        true to null
    } catch (e: Exception) {
        false to (e.message ?: "Failed to delete global organization.")
    }

    suspend fun fetchMonitors(projectId: Int, token: String): JSONArray? = runCatching {
        unwrapJsonArray(request(SiteFocusEndpoints.monitors(projectId), token = token))
    }.getOrNull()

    suspend fun attachMonitorWithResult(
        projectId: Int,
        mac: String,
        uuid: String,
        zoneName: String,
        zoneId: String,
        token: String
    ): Pair<Boolean, String?> = try {
        val macUpper = mac.trim().uppercase()
        val body = JSONObject()
            .put("mac", macUpper)
            .put("mac_address", macUpper)
            .put("serial_number", macUpper)
            .put("protocol_version", 2)
        if (uuid.trim().isNotBlank()) {
            body.put("uuid", uuid.trim())
            body.put("auth_uuid", uuid.trim())
        }
        if (zoneName.trim().isNotBlank()) {
            body.put("zone_name", zoneName.trim())
            body.put("room_name", zoneName.trim())
        }
        if (zoneId.trim().isNotBlank()) {
            body.put("zone_id", zoneId.trim())
            body.put("room_id", zoneId.trim())
        }
        request(SiteFocusEndpoints.attachMonitor(projectId), method = "POST", token = token, jsonBody = body)
        true to null
    } catch (e: Exception) {
        false to (e.message ?: "Failed to attach monitor.")
    }

    suspend fun startSmsJobWithResult(
        projectId: Int,
        message: String,
        audience: String,
        token: String
    ): Pair<JSONObject?, String?> = try {
        val cleanAudience = audience.ifBlank { "24h" }
        val body = JSONObject()
            .put("project_id", projectId)
            .put("message", message.trim())
            .put("timeframe_key", cleanAudience)
            .put("audience", cleanAudience)
        JSONObject(request(SiteFocusEndpoints.START_SMS_JOB, method = "POST", token = token, jsonBody = body)) to null
    } catch (e: Exception) {
        null to (e.message ?: "SMS broadcast failed.")
    }

    suspend fun fetchSmsJobStatus(jobId: String, token: String): JSONObject? = runCatching {
        JSONObject(request("\${SiteFocusEndpoints.SMS_JOB_STATUS}?job_id=$jobId", token = token))
    }.getOrNull()
}
`,
    },
    {
      path: `app/src/main/java/${pkgPath}/SiteFocusScreens.kt`,
      name: 'SiteFocusScreens.kt',
      language: 'kotlin',
      category: 'kotlin',
      description: 'Adaptive Jetpack Compose multi-screen UI wired to live Xano endpoints with full phone & tablet support across all 7 modules',
      content: `package ${config.packageName}

import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import kotlinx.coroutines.launch
import org.json.JSONArray
import org.json.JSONObject

private fun parseCsvWorkersToJson(csvText: String): JSONArray {
    val arr = JSONArray()
    val lines = csvText.lines().map { it.trim() }.filter { it.isNotBlank() }
    if (lines.isEmpty()) return arr
    val firstCols = lines.first().split(",").map { it.trim().lowercase() }
    val hasHeader = firstCols.any { it.contains("first") || it.contains("name") || it.contains("mac") }
    val dataLines = if (hasHeader) lines.drop(1) else lines
    for (line in dataLines) {
        val cols = line.split(",").map { it.trim() }
        val fn = cols.getOrNull(0).orEmpty()
        val ln = cols.getOrNull(1).orEmpty()
        if (fn.isBlank() && ln.isBlank()) continue
        val obj = JSONObject()
            .put("first_name", fn)
            .put("last_name", ln)
            .put("email", cols.getOrNull(2).orEmpty())
            .put("phone", cols.getOrNull(3).orEmpty())
            .put("organization", cols.getOrNull(4).orEmpty().ifBlank { "VADD" })
            .put("title", cols.getOrNull(5).orEmpty())
        val mac = cols.getOrNull(6).orEmpty().uppercase()
        if (mac.isNotBlank()) obj.put("badge_mac", mac)
        arr.put(obj)
    }
    return arr
}

private fun mapWorkerRecord(w: org.json.JSONObject, idx: Int): WorkerRecord {
    val orgObj = w.optJSONObject("organization")
    val badgeObj = w.optJSONObject("badge")
    val orgName = orgObj?.safeString("name")?.ifBlank { null }
        ?: w.safeString("organization_name", "organization", "employer").ifBlank { "Unassigned" }
    val mac = w.safeString("badge_mac", "mac_address", "mac")
        .ifBlank { badgeObj?.safeString("mac_address", "mac") ?: "" }
        .ifBlank { "—" }
        .uppercase()
    val rawFullName = w.safeString("name", "full_name")
    val splitParts = if (rawFullName.isNotBlank()) rawFullName.split(Regex("\\\\s+")) else emptyList()
    val parsedFirst = w.safeString("first_name", "firstName")
        .ifBlank { splitParts.firstOrNull() ?: "Worker" }
    val parsedLast = w.safeString("last_name", "lastName")
        .ifBlank { if (splitParts.size > 1) splitParts.drop(1).joinToString(" ") else "" }
    return WorkerRecord(
        id = w.safeLong("id", "worker_id", default = idx + 1L),
        firstName = parsedFirst,
        lastName = parsedLast,
        email = w.safeString("email"),
        phone = w.safeString("phone", "phone_number"),
        organization = orgName,
        badgeMac = mac,
        title = w.safeString("title", "job_title").ifBlank { "—" },
        trade = w.safeString("trade", "trade_name").ifBlank { "General" },
        lastSeenLocation = w.safeString("zone_name", "last_seen_location", "room_name", "location").ifBlank { "—" },
        lastSeenAt = w.safeString("last_seen_at", "last_seen", "updated_at").ifBlank { "—" }
    )
}

@Composable
fun SiteFocusStandaloneApp(modifier: Modifier = Modifier) {
    val projects = remember { mutableStateListOf<SiteProject>() }

    var isAuthenticated by remember { mutableStateOf(false) }
    var authToken by remember { mutableStateOf<String?>(null) }
    var authError by remember { mutableStateOf<String?>(null) }
    var isSigningIn by remember { mutableStateOf(false) }
    var isAdmin by remember { mutableStateOf(false) }
    var currentUsername by remember { mutableStateOf("") }
    var selectedProject by remember { mutableStateOf<SiteProject?>(null) }
    var activeScreen by remember { mutableStateOf(ProjectScreen.OVERVIEW) }
    var sidebarCollapsed by remember { mutableStateOf(false) }

    var onsiteOrgsCurrent by remember { mutableStateOf(0) }
    var onsiteWorkersCurrent by remember { mutableStateOf(0) }
    var onsiteOrgsToday by remember { mutableStateOf(0) }
    var onsiteWorkersToday by remember { mutableStateOf(0) }
    var ownerOrganizationId by remember { mutableStateOf(1) }

    var trendsOrgs by remember { mutableStateOf(0) }
    var trendsWorkers by remember { mutableStateOf(0) }
    var trendsHours by remember { mutableStateOf(0) }

    var isSyncing by remember { mutableStateOf(false) }
    var syncError by remember { mutableStateOf<String?>(null) }
    var actionNotice by remember { mutableStateOf<String?>(null) }
    val scope = rememberCoroutineScope()

    val workers = remember { mutableStateListOf<WorkerRecord>() }
    val locatorRows = remember { mutableStateListOf<WorkerRecord>() }
    val orgs = remember { mutableStateListOf<OrganizationRecord>() }
    val monitors = remember { mutableStateListOf<MonitorRecord>() }
    val badges = remember { mutableStateListOf<BadgeRecord>() }
    val tradeOptions = remember { mutableStateListOf("General", "Electrical", "Concrete", "Plumbing", "HVAC") }
    val divisionOptions = remember { mutableStateListOf("General", "Electrical", "Mechanical", "Management") }

    fun clearProjectData() {
        onsiteOrgsCurrent = 0
        onsiteWorkersCurrent = 0
        onsiteOrgsToday = 0
        onsiteWorkersToday = 0
        trendsOrgs = 0
        trendsWorkers = 0
        trendsHours = 0
        syncError = null
        actionNotice = null
        workers.clear()
        locatorRows.clear()
        orgs.clear()
        monitors.clear()
        badges.clear()
    }

    fun extractUsername(me: org.json.JSONObject, fallback: String): String {
        val root = SiteFocusApiClient.unwrapMe(me)
        val u = root.optJSONObject("user") ?: me.optJSONObject("user")
        val direct = listOfNotNull(
            u?.safeString("display_name", "full_name", "name"),
            root.safeString("display_name", "full_name", "name"),
            me.safeString("display_name", "full_name", "name")
        ).firstOrNull { it.isNotBlank() }
        if (!direct.isNullOrBlank()) return direct
        val first = u?.safeString("first_name")?.ifBlank { null } ?: root.safeString("first_name").ifBlank { me.safeString("first_name") }
        val last = u?.safeString("last_name")?.ifBlank { null } ?: root.safeString("last_name").ifBlank { me.safeString("last_name") }
        val full = "$first $last".trim()
        return full.ifBlank { fallback }
    }

    fun checkIsAdmin(me: org.json.JSONObject): Boolean {
        val root = SiteFocusApiClient.unwrapMe(me)
        val u = root.optJSONObject("user") ?: me.optJSONObject("user")
        if (root.optBoolean("is_admin", false) || me.optBoolean("is_admin", false) || (u?.optBoolean("is_admin", false) == true)) return true
        val legacyRole = listOf(root.safeString("role"), u?.safeString("role") ?: "", me.safeString("role")).firstOrNull { it.isNotBlank() }?.lowercase() ?: ""
        if (legacyRole.contains("admin") || legacyRole.contains("super")) return true
        val rolesArr = root.optJSONArray("roles") ?: me.optJSONArray("roles") ?: return false
        val adminKeys = setOf("project_admin", "platform_admin", "superadmin", "admin")
        for (i in 0 until rolesArr.length()) {
            val item = rolesArr.opt(i)
            val key = when (item) {
                is String -> item.lowercase()
                is org.json.JSONObject -> item.safeString("role_key", "role", "name").lowercase()
                else -> ""
            }
            if (key in adminKeys || key.contains("admin") || key.contains("super")) return true
        }
        return false
    }

    fun extractOwnerOrgId(me: org.json.JSONObject): Int? {
        val root = SiteFocusApiClient.unwrapMe(me)
        val u = root.optJSONObject("user") ?: me.optJSONObject("user")
        val uOrg = u?.safeInt("organization_id", default = 0) ?: 0
        if (uOrg > 0) return uOrg
        val mOrg = root.safeInt("organization_id", default = 0).takeIf { it > 0 } ?: me.safeInt("organization_id", default = 0)
        if (mOrg > 0) return mOrg
        val rolesArr = root.optJSONArray("roles") ?: me.optJSONArray("roles")
        if (rolesArr != null) {
            for (i in 0 until rolesArr.length()) {
                val oid = rolesArr.optJSONObject(i)?.safeInt("organization_id", default = 0) ?: 0
                if (oid > 0) return oid
            }
        }
        val projs = SiteFocusApiClient.extractProjects(me)
        for (i in 0 until projs.length()) {
            val p = projs.optJSONObject(i) ?: continue
            val oid = p.safeInt("owner_organization", "owner_organization_id", "organization_id", default = 0)
            if (oid > 0) return oid
        }
        return null
    }

    fun applyMeToState(me: org.json.JSONObject, fallbackName: String): Int? {
        currentUsername = extractUsername(me, fallbackName)
        isAdmin = checkIsAdmin(me)
        val foundOrg = extractOwnerOrgId(me)
        if (foundOrg != null) ownerOrganizationId = foundOrg
        val liveProjs = SiteFocusApiClient.extractProjects(me)
        syncError = null
        projects.clear()
        for (i in 0 until liveProjs.length()) {
            val raw = liveProjs.optJSONObject(i) ?: continue
            val p = raw.optJSONObject("project") ?: raw
            val pid = p.safeInt("id", "project_id", default = raw.safeInt("project_id", "id", default = i + 1))
            val pname = p.safeString("name", "project_name", "title")
                .ifBlank { raw.safeString("project_name", "name") }
                .ifBlank { "Project #$pid" }
            val paddr = p.safeString("full_address", "address", "project_address", "location")
            val pstatus = p.safeString("project_status", "status")
                .ifBlank { raw.safeString("project_status", "status") }
                .ifBlank { "Active" }
            val pstart = p.safeString("project_start_date", "start_date", "started_at").ifBlank { null }
            projects.add(
                SiteProject(
                    id = pid,
                    name = pname,
                    address = paddr,
                    status = pstatus,
                    started = pstart,
                    maxOrgs = p.safeInt("max_orgs", "max_organizations", default = 10),
                    maxWorkers = p.safeInt("max_workers", default = 50)
                )
            )
        }
        return foundOrg
    }

    suspend fun refreshProjects(token: String) {
        val (me, err) = SiteFocusApiClient.fetchMeWithError(token)
        if (me == null) {
            syncError = err ?: "Could not load projects from Xano."
            return
        }
        val derivedOrg = applyMeToState(me, currentUsername.ifBlank { "User" })
        if (derivedOrg == null) {
            SiteFocusApiClient.fetchPlatformOrganizations(token)?.let { orgsList ->
                val firstId = orgsList.optJSONObject(0)?.safeInt("id", default = 0) ?: 0
                if (firstId > 0) ownerOrganizationId = firstId
            }
        }
    }

    fun syncProject(proj: SiteProject, token: String) {
        scope.launch {
            isSyncing = true
            syncError = null
            val ovCur = SiteFocusApiClient.fetchOverviewCurrent(proj.id, token)
            val ovToday = SiteFocusApiClient.fetchOverviewToday(proj.id, token)
            val sum = SiteFocusApiClient.fetchWorkforceSummary(proj.id, token)
            val wkArr = SiteFocusApiClient.fetchWorkers(proj.id, token)
            val locArr = SiteFocusApiClient.locateWorkers(proj.id, "", token)
            val ogArr = SiteFocusApiClient.fetchOrganizations(proj.id, token)
            val cntArr = SiteFocusApiClient.fetchOrgWorkerCounts(proj.id, token)
            val mnArr = SiteFocusApiClient.fetchMonitors(proj.id, token)
            val bgArr = SiteFocusApiClient.fetchBadges(proj.id, token)

            if (ovCur == null && sum == null && wkArr == null && locArr == null && ogArr == null && mnArr == null) {
                syncError = "Could not sync live project records from Xano."
                isSyncing = false
                return@launch
            }
            ovCur?.let {
                onsiteOrgsCurrent = it.optInt("organizations_onsite", it.optInt("orgs_onsite", 0))
                onsiteWorkersCurrent = it.optInt("workers_onsite", it.optInt("onsite_workers", 0))
            }
            ovToday?.let {
                onsiteOrgsToday = it.optInt("organizations_onsite", it.optInt("orgs_onsite", onsiteOrgsCurrent))
                onsiteWorkersToday = it.optInt("workers_onsite", it.optInt("onsite_workers", onsiteWorkersCurrent))
            }
            sum?.let {
                trendsOrgs = it.optInt("organizations_count", it.optInt("organizations", 0))
                trendsWorkers = it.optInt("workers_count", it.optInt("workers", 0))
                trendsHours = it.optInt("total_hours_worked", it.optInt("total_hours", 0))
            }
            wkArr?.let { arr ->
                workers.clear()
                for (i in 0 until arr.length()) {
                    val w = arr.optJSONObject(i) ?: continue
                    workers.add(mapWorkerRecord(w, i))
                }
            }
            locArr?.let { arr ->
                locatorRows.clear()
                for (i in 0 until arr.length()) {
                    val w = arr.optJSONObject(i) ?: continue
                    locatorRows.add(mapWorkerRecord(w, i))
                }
            }
            val countsMap = mutableMapOf<Long, Int>()
            cntArr?.let { arr ->
                for (i in 0 until arr.length()) {
                    val c = arr.optJSONObject(i) ?: continue
                    val cid = c.safeLong("organization_id", "id", default = -1L)
                    if (cid > 0L) {
                        countsMap[cid] = c.optInt("workers_count", c.optInt("worker_count", c.optInt("count", 0)))
                    }
                }
            }
            ogArr?.let { arr ->
                orgs.clear()
                for (i in 0 until arr.length()) {
                    val o = arr.optJSONObject(i) ?: continue
                    val nested = o.optJSONObject("organization")
                    val oid = o.safeLong("id", "organization_id", default = nested?.safeLong("id", default = i + 1L) ?: (i + 1L))
                    val oname = o.safeString("name", "organization_name")
                        .ifBlank { nested?.safeString("name") ?: "" }
                        .ifBlank { "Org" }
                    orgs.add(
                        OrganizationRecord(
                            id = oid,
                            name = oname,
                            role = o.safeString("role", "project_role").ifBlank { "Contractor" },
                            projectNumber = o.safeString("project_number", "org_project_number").ifBlank { "0" },
                            division = o.safeString("division").ifBlank { nested?.safeString("division") ?: "" }.ifBlank { "General" },
                            pocName = o.safeString("poc_name", "primary_contact_name"),
                            pocPhone = o.safeString("poc_phone", "primary_contact_phone"),
                            pocEmail = o.safeString("poc_email", "primary_contact_email"),
                            isPrimary = o.optBoolean("is_primary", o.optBoolean("primary", false)),
                            showOnOverview = if (o.has("show_on_overview")) o.optBoolean("show_on_overview", true) else true,
                            workersCount = countsMap[oid] ?: o.optInt("workers_count", o.optInt("worker_count", 0)),
                            removed = o.optBoolean("removed", o.optBoolean("is_removed", false))
                        )
                    )
                }
            }
            mnArr?.let { arr ->
                monitors.clear()
                for (i in 0 until arr.length()) {
                    val m = arr.optJSONObject(i) ?: continue
                    val zoneObj = m.optJSONObject("zone")
                    val zname = zoneObj?.safeString("name")?.ifBlank { null }
                        ?: m.safeString("zone_name", "room_name").ifBlank { "—" }
                    monitors.add(
                        MonitorRecord(
                            id = m.optLong("id", i + 1L),
                            status = m.safeString("status").ifBlank { "Available" },
                            mac = m.safeString("mac", "mac_address").ifBlank { "—" }.uppercase(),
                            uuid = m.safeString("uuid", "auth_uuid").ifBlank { "—" },
                            zone = zname,
                            zoneId = zoneObj?.safeString("id") ?: m.safeString("zone_id")
                        )
                    )
                }
            }
            bgArr?.let { arr ->
                badges.clear()
                for (i in 0 until arr.length()) {
                    val b = arr.optJSONObject(i) ?: continue
                    val wObj = b.optJSONObject("worker")
                    val wName = if (wObj != null) {
                        "\${wObj.safeString("first_name")} \${wObj.safeString("last_name")}".trim().ifBlank { null }
                    } else {
                        b.safeString("worker_name").ifBlank { null }
                    }
                    val wid = b.safeLong("worker_id", default = wObj?.safeLong("id", default = 0L) ?: 0L).takeIf { it > 0L }
                    badges.add(
                        BadgeRecord(
                            id = b.safeLong("id", default = i + 1L),
                            mac = b.safeString("mac", "mac_address", "badge_mac").ifBlank { "—" }.uppercase(),
                            status = b.safeString("status").ifBlank { if (wid != null || wName != null) "Assigned" else "Available" },
                            workerId = wid,
                            workerName = wName
                        )
                    )
                }
            }
            isSyncing = false
        }
    }

    Surface(modifier = modifier.fillMaxSize(), color = Color(0xFFFAFBFD)) {
        if (!isAuthenticated) {
            LoginScreen(
                authError = authError,
                isSigningIn = isSigningIn,
                onSignIn = { email, password ->
                    val cleanEmail = email.trim()
                    if (cleanEmail.isBlank() || password.isBlank()) {
                        authError = "Email and password are required."
                        return@LoginScreen
                    }
                    authError = null
                    isSigningIn = true
                    val raw = cleanEmail.substringBefore("@").replace(".", " ")
                    val fallback = if (raw.isBlank()) "User" else raw.split(" ").joinToString(" ") { p -> p.replaceFirstChar { it.uppercase() } }
                    scope.launch {
                        val (token, loginErr) = SiteFocusApiClient.loginWithResult(cleanEmail, password)
                        if (token != null) {
                            authToken = token
                            projects.clear()
                            clearProjectData()
                            SiteFocusApiClient.ping(token)
                            val (me, meErr) = SiteFocusApiClient.fetchMeWithError(token)
                            val derivedOrg = if (me != null) applyMeToState(me, fallback) else {
                                currentUsername = fallback
                                isAdmin = false
                                syncError = meErr ?: "Could not load projects from Xano."
                                null
                            }
                            if (derivedOrg == null) {
                                SiteFocusApiClient.fetchPlatformOrganizations(token)?.let { orgsList ->
                                    val firstId = orgsList.optJSONObject(0)?.safeInt("id", default = 0) ?: 0
                                    if (firstId > 0) ownerOrganizationId = firstId
                                }
                            }
                            val liveTrades = SiteFocusApiClient.fetchTrades(token)
                            if (liveTrades.isNotEmpty()) {
                                tradeOptions.clear()
                                tradeOptions.addAll(liveTrades)
                            }
                            val liveDivs = SiteFocusApiClient.fetchDivisions(token)
                            if (liveDivs.isNotEmpty()) {
                                divisionOptions.clear()
                                divisionOptions.addAll(liveDivs)
                            }
                            isAuthenticated = true
                        } else {
                            authToken = null
                            isAdmin = false
                            isAuthenticated = false
                            authError = loginErr ?: "Invalid email or password."
                        }
                        isSigningIn = false
                    }
                },
                onSignUp = { name, email, password, orgId ->
                    val cleanEmail = email.trim()
                    if (cleanEmail.isBlank() || password.isBlank()) {
                        authError = "Email and password are required."
                        return@LoginScreen
                    }
                    authError = null
                    isSigningIn = true
                    val raw = cleanEmail.substringBefore("@").replace(".", " ")
                    val fallback = name.trim().ifBlank {
                        if (raw.isBlank()) "User" else raw.split(" ").joinToString(" ") { p -> p.replaceFirstChar { it.uppercase() } }
                    }
                    scope.launch {
                        val (token, signupErr) = SiteFocusApiClient.signup(fallback, cleanEmail, password, orgId)
                        if (token != null) {
                            authToken = token
                            projects.clear()
                            clearProjectData()
                            SiteFocusApiClient.ping(token)
                            val (me, meErr) = SiteFocusApiClient.fetchMeWithError(token)
                            if (me != null) applyMeToState(me, fallback) else {
                                currentUsername = fallback
                                isAdmin = false
                                syncError = meErr ?: "Could not load projects from Xano."
                            }
                            val liveTrades = SiteFocusApiClient.fetchTrades(token)
                            if (liveTrades.isNotEmpty()) { tradeOptions.clear(); tradeOptions.addAll(liveTrades) }
                            val liveDivs = SiteFocusApiClient.fetchDivisions(token)
                            if (liveDivs.isNotEmpty()) { divisionOptions.clear(); divisionOptions.addAll(liveDivs) }
                            isAuthenticated = true
                        } else {
                            authToken = null
                            isAdmin = false
                            isAuthenticated = false
                            authError = signupErr ?: "Signup failed."
                        }
                        isSigningIn = false
                    }
                }
            )
        } else {
            val current = selectedProject
            if (current == null) {
                ProjectsGridScreen(
                    username = currentUsername,
                    isAdmin = isAdmin,
                    projects = projects,
                    syncError = syncError,
                    sidebarCollapsed = sidebarCollapsed,
                    onToggleCollapse = { sidebarCollapsed = !sidebarCollapsed },
                    onRefresh = { authToken?.let { t -> scope.launch { refreshProjects(t) } } },
                    onLogout = {
                        val t = authToken
                        authToken = null
                        selectedProject = null
                        isAdmin = false
                        isAuthenticated = false
                        projects.clear()
                        clearProjectData()
                        if (t != null) scope.launch { SiteFocusApiClient.logout(t) }
                    },
                    onCreateProject = { name, address, maxOrgs, maxWorkers, onDone ->
                        val t = authToken
                        if (t == null) {
                            onDone("Not signed in.")
                            return@ProjectsGridScreen
                        }
                        scope.launch {
                            val (created, err) = SiteFocusApiClient.createProjectWithResult(name, address, ownerOrganizationId, maxOrgs, maxWorkers, t)
                            if (created != null) {
                                refreshProjects(t)
                                onDone(null)
                            } else {
                                onDone(err ?: "Could not create project on Xano.")
                            }
                        }
                    },
                    onSelect = { proj ->
                        selectedProject = proj
                        activeScreen = ProjectScreen.OVERVIEW
                        clearProjectData()
                        authToken?.let { t -> syncProject(proj, t) }
                    }
                )
            } else {
                BoxWithConstraints(modifier = Modifier.fillMaxSize()) {
                    val isWide = maxWidth >= 600.dp
                    val autoCompactRail = maxWidth < 840.dp
                    val effectiveCollapsed = sidebarCollapsed || autoCompactRail
                    if (isWide) {
                        Row(modifier = Modifier.fillMaxSize()) {
                            NavigationRail(
                                containerColor = Color(0xFF1B3150),
                                contentColor = Color.White,
                                modifier = Modifier.width(if (effectiveCollapsed) 76.dp else 196.dp)
                            ) {
                                TextButton(onClick = { selectedProject = null }) {
                                    Text(if (effectiveCollapsed) "Proj" else "Change Project", color = Color.White, maxLines = 1)
                                }
                                Column(
                                    modifier = Modifier.weight(1f).verticalScroll(rememberScrollState()),
                                    horizontalAlignment = Alignment.CenterHorizontally
                                ) {
                                    ProjectScreen.entries.forEach { screen ->
                                        NavigationRailItem(
                                            selected = activeScreen == screen,
                                            onClick = { activeScreen = screen },
                                            icon = { Text(screen.title.take(2), fontWeight = FontWeight.Bold) },
                                            label = { if (!effectiveCollapsed) Text(screen.title, maxLines = 1) }
                                        )
                                    }
                                }
                                OutlinedButton(onClick = {
                                    val t = authToken
                                    authToken = null
                                    selectedProject = null
                                    isAdmin = false
                                    isAuthenticated = false
                                    projects.clear()
                                    clearProjectData()
                                    if (t != null) scope.launch { SiteFocusApiClient.logout(t) }
                                }) {
                                    Text(if (effectiveCollapsed) "Out" else "Logout", color = Color.White, maxLines = 1)
                                }
                                Text(if (effectiveCollapsed) currentUsername.take(2) else currentUsername, color = Color.White, style = MaterialTheme.typography.labelSmall, maxLines = 1)
                                TextButton(onClick = { sidebarCollapsed = !sidebarCollapsed }) {
                                    Text(if (effectiveCollapsed) ">" else "< Collapse", color = Color.LightGray, maxLines = 1)
                                }
                            }
                            Box(modifier = Modifier.weight(1f).fillMaxHeight(), contentAlignment = Alignment.TopCenter) {
                                Box(modifier = Modifier.fillMaxSize().widthIn(max = 1120.dp)) {
                                ProjectScreenRouter(
                                    project = current,
                                    screen = activeScreen,
                                    authToken = authToken,
                                    isAdmin = isAdmin,
                                    isSyncing = isSyncing,
                                    syncError = syncError,
                                    actionNotice = actionNotice,
                                    onsiteOrgsCurrent = onsiteOrgsCurrent,
                                    onsiteWorkersCurrent = onsiteWorkersCurrent,
                                    onsiteOrgsToday = onsiteOrgsToday,
                                    onsiteWorkersToday = onsiteWorkersToday,
                                    trendsOrgs = trendsOrgs,
                                    trendsWorkers = trendsWorkers,
                                    trendsHours = trendsHours,
                                    workers = workers,
                                    locatorRows = locatorRows,
                                    orgs = orgs,
                                    monitors = monitors,
                                    badges = badges,
                                    tradeOptions = tradeOptions,
                                    divisionOptions = divisionOptions,
                                    onSetError = { syncError = it },
                                    onSetNotice = { actionNotice = it },
                                    onSync = { authToken?.let { t -> syncProject(current, t) } },
                                    onChangeProject = { selectedProject = null }
                                )
                                }
                            }
                        }
                    } else {
                        Scaffold(
                            topBar = {
                                Column(modifier = Modifier.fillMaxWidth().background(Color(0xFF1B3150))) {
                                    Row(
                                        modifier = Modifier.fillMaxWidth().padding(horizontal = 12.dp, vertical = 6.dp),
                                        horizontalArrangement = Arrangement.SpaceBetween,
                                        verticalAlignment = Alignment.CenterVertically
                                    ) {
                                        Text(current.name, color = Color.White, fontWeight = FontWeight.Bold, maxLines = 1, modifier = Modifier.weight(1f))
                                        TextButton(onClick = { selectedProject = null }) { Text("Projects", color = Color(0xFF2DD4BF)) }
                                        TextButton(onClick = {
                                            val t = authToken
                                            authToken = null
                                            selectedProject = null
                                            isAdmin = false
                                            isAuthenticated = false
                                            projects.clear()
                                            clearProjectData()
                                            if (t != null) scope.launch { SiteFocusApiClient.logout(t) }
                                        }) { Text("Logout", color = Color.LightGray) }
                                    }
                                    ScrollableTabRow(
                                        selectedTabIndex = ProjectScreen.entries.indexOf(activeScreen),
                                        containerColor = Color(0xFF1B3150),
                                        contentColor = Color.White,
                                        edgePadding = 8.dp
                                    ) {
                                        ProjectScreen.entries.forEach { screen ->
                                            Tab(
                                                selected = activeScreen == screen,
                                                onClick = { activeScreen = screen },
                                                text = { Text(screen.title, maxLines = 1) }
                                            )
                                        }
                                    }
                                }
                            }
                        ) { innerPadding ->
                            Box(modifier = Modifier.padding(innerPadding).fillMaxSize()) {
                                ProjectScreenRouter(
                                    project = current,
                                    screen = activeScreen,
                                    authToken = authToken,
                                    isAdmin = isAdmin,
                                    isSyncing = isSyncing,
                                    syncError = syncError,
                                    actionNotice = actionNotice,
                                    onsiteOrgsCurrent = onsiteOrgsCurrent,
                                    onsiteWorkersCurrent = onsiteWorkersCurrent,
                                    onsiteOrgsToday = onsiteOrgsToday,
                                    onsiteWorkersToday = onsiteWorkersToday,
                                    trendsOrgs = trendsOrgs,
                                    trendsWorkers = trendsWorkers,
                                    trendsHours = trendsHours,
                                    workers = workers,
                                    locatorRows = locatorRows,
                                    orgs = orgs,
                                    monitors = monitors,
                                    badges = badges,
                                    tradeOptions = tradeOptions,
                                    divisionOptions = divisionOptions,
                                    onSetError = { syncError = it },
                                    onSetNotice = { actionNotice = it },
                                    onSync = { authToken?.let { t -> syncProject(current, t) } },
                                    onChangeProject = { selectedProject = null }
                                )
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun LoginScreen(
    authError: String?,
    isSigningIn: Boolean,
    onSignIn: (String, String) -> Unit,
    onSignUp: (String, String, String, Int?) -> Unit
) {
    val scope = rememberCoroutineScope()
    var authMode by remember { mutableStateOf("login") } // login | signup | forgot | reset
    var fullName by remember { mutableStateOf("") }
    var email by remember { mutableStateOf("mile.joncevski@vaddcs.com") }
    var password by remember { mutableStateOf("") }
    var resetToken by remember { mutableStateOf("") }
    var localMsg by remember { mutableStateOf<String?>(null) }
    var localErr by remember { mutableStateOf<String?>(null) }
    var isWorking by remember { mutableStateOf(false) }
    var publicOrgs by remember { mutableStateOf<List<Pair<Int, String>>>(emptyList()) }
    var selectedOrgId by remember { mutableStateOf<Int?>(null) }

    LaunchedEffect(authMode) {
        if (authMode == "signup" && publicOrgs.isEmpty()) {
            publicOrgs = SiteFocusApiClient.fetchPublicOrganizations()
        }
    }

    @Composable
    fun AuthFormCard(cardModifier: Modifier) {
        Card(modifier = cardModifier) {
            Column(modifier = Modifier.padding(18.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Text("VADD", style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Black)
                Text("CONSTRUCTION SERVICES", style = MaterialTheme.typography.labelSmall, color = Color.Gray)
                Text(
                    when (authMode) {
                        "signup" -> "Create your account"
                        "forgot" -> "Reset your password"
                        "reset" -> "Enter reset token & new password"
                        else -> "Login to your account"
                    },
                    style = MaterialTheme.typography.bodySmall,
                    color = Color.Gray
                )
                if (authMode == "signup") {
                    OutlinedTextField(
                        value = fullName,
                        onValueChange = { fullName = it },
                        label = { Text("Full Name") },
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth()
                    )
                }
                if (authMode != "reset") {
                    OutlinedTextField(
                        value = email,
                        onValueChange = { email = it },
                        label = { Text("Email") },
                        singleLine = true,
                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Email),
                        modifier = Modifier.fillMaxWidth()
                    )
                }
                if (authMode == "reset") {
                    OutlinedTextField(
                        value = resetToken,
                        onValueChange = { resetToken = it },
                        label = { Text("Reset Token") },
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth()
                    )
                }
                if (authMode == "login" || authMode == "signup" || authMode == "reset") {
                    OutlinedTextField(
                        value = password,
                        onValueChange = { password = it },
                        label = { Text(if (authMode == "reset") "New Password" else "Password") },
                        singleLine = true,
                        visualTransformation = PasswordVisualTransformation(),
                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Password),
                        modifier = Modifier.fillMaxWidth()
                    )
                }
                if (authMode == "signup" && publicOrgs.isNotEmpty()) {
                    Text("Organization (optional)", style = MaterialTheme.typography.labelSmall, color = Color.Gray)
                    Row(
                        modifier = Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()),
                        horizontalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        FilterChip(
                            selected = selectedOrgId == null,
                            onClick = { selectedOrgId = null },
                            label = { Text("None") }
                        )
                        publicOrgs.forEach { (id, orgName) ->
                            FilterChip(
                                selected = selectedOrgId == id,
                                onClick = { selectedOrgId = id },
                                label = { Text(orgName, maxLines = 1) }
                            )
                        }
                    }
                }
                val displayErr = localErr ?: authError
                if (displayErr != null) {
                    Text(displayErr, color = MaterialTheme.colorScheme.error, style = MaterialTheme.typography.bodySmall)
                }
                if (localMsg != null) {
                    Text(localMsg!!, color = Color(0xFF0F766E), style = MaterialTheme.typography.bodySmall)
                }
                Button(
                    enabled = !isSigningIn && !isWorking,
                    modifier = Modifier.fillMaxWidth(),
                    onClick = {
                        localErr = null
                        localMsg = null
                        when (authMode) {
                            "login" -> onSignIn(email, password)
                            "signup" -> onSignUp(fullName, email, password, selectedOrgId)
                            "forgot" -> {
                                val cleanEmail = email.trim()
                                if (cleanEmail.isBlank()) {
                                    localErr = "Enter your email address."
                                    return@Button
                                }
                                isWorking = true
                                scope.launch {
                                    val (ok, err) = SiteFocusApiClient.resetPassword(cleanEmail)
                                    isWorking = false
                                    if (ok) localMsg = "Reset instructions sent to $cleanEmail." else localErr = err ?: "Request failed."
                                }
                            }
                            "reset" -> {
                                if (resetToken.trim().isBlank() || password.isBlank()) {
                                    localErr = "Reset token and new password are required."
                                    return@Button
                                }
                                isWorking = true
                                scope.launch {
                                    val (ok, err) = SiteFocusApiClient.confirmResetPassword(resetToken, password)
                                    isWorking = false
                                    if (ok) {
                                        password = ""
                                        resetToken = ""
                                        localMsg = "Password updated. Sign in with your new password."
                                        authMode = "login"
                                    } else {
                                        localErr = err ?: "Reset password failed."
                                    }
                                }
                            }
                        }
                    }
                ) {
                    Text(
                        when {
                            isSigningIn || isWorking -> "Please wait..."
                            authMode == "signup" -> "Create account"
                            authMode == "forgot" -> "Send reset link"
                            authMode == "reset" -> "Update password"
                            else -> "Sign in"
                        }
                    )
                }
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    if (authMode == "login") {
                        TextButton(onClick = { localErr = null; localMsg = null; authMode = "forgot" }) {
                            Text("Forgot password?", style = MaterialTheme.typography.labelSmall)
                        }
                        TextButton(onClick = { localErr = null; localMsg = null; authMode = "signup" }) {
                            Text("Create account", style = MaterialTheme.typography.labelSmall)
                        }
                    } else if (authMode == "forgot") {
                        TextButton(onClick = { localErr = null; localMsg = null; authMode = "reset" }) {
                            Text("Have token?", style = MaterialTheme.typography.labelSmall)
                        }
                        TextButton(onClick = { localErr = null; localMsg = null; authMode = "login" }) {
                            Text("Back to sign in", style = MaterialTheme.typography.labelSmall)
                        }
                    } else {
                        TextButton(onClick = { localErr = null; localMsg = null; authMode = "login" }) {
                            Text("Back to sign in", style = MaterialTheme.typography.labelSmall)
                        }
                    }
                }
            }
        }
    }

    BoxWithConstraints(modifier = Modifier.fillMaxSize()) {
        val isWide = maxWidth >= 600.dp
        if (isWide) {
            Row(modifier = Modifier.fillMaxSize()) {
                Box(modifier = Modifier.weight(1f).fillMaxHeight().background(Color(0xFF0B1218)).verticalScroll(rememberScrollState()).padding(32.dp)) {
                    Column(
                        modifier = Modifier.fillMaxWidth().align(Alignment.Center),
                        verticalArrangement = Arrangement.Center,
                        horizontalAlignment = Alignment.CenterHorizontally
                    ) {
                        Surface(
                            color = Color(0xFF131D27),
                            shape = RoundedCornerShape(16.dp),
                            border = BorderStroke(1.dp, Color.White.copy(alpha = 0.22f)),
                            modifier = Modifier.size(76.dp)
                        ) {
                            Box(contentAlignment = Alignment.Center, modifier = Modifier.fillMaxSize()) {
                                Image(
                                    painter = painterResource(id = R.drawable.ic_launcher_foreground),
                                    contentDescription = "SiteFocus Logo",
                                    modifier = Modifier.size(58.dp)
                                )
                            }
                        }
                        Spacer(Modifier.height(14.dp))
                        Text("Site Focus", color = Color.White, style = MaterialTheme.typography.headlineMedium, fontWeight = FontWeight.Bold)
                        Spacer(Modifier.height(6.dp))
                        Text(
                            "Streamline your construction projects with powerful reporting tools",
                            color = Color(0xFFCBD5E1),
                            style = MaterialTheme.typography.bodySmall,
                            textAlign = TextAlign.Center
                        )
                    }
                }
                Box(
                    modifier = Modifier.weight(1f).fillMaxHeight().padding(24.dp).verticalScroll(rememberScrollState()),
                    contentAlignment = Alignment.Center
                ) {
                    AuthFormCard(cardModifier = Modifier.fillMaxWidth().widthIn(max = 360.dp))
                }
            }
        } else {
            Column(
                modifier = Modifier.fillMaxSize().background(Color.White).verticalScroll(rememberScrollState())
            ) {
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .heightIn(min = if (this@BoxWithConstraints.maxHeight < 460.dp) 168.dp else 228.dp)
                        .background(Color(0xFF0B1218))
                        .padding(horizontal = 24.dp, vertical = if (this@BoxWithConstraints.maxHeight < 460.dp) 20.dp else 32.dp),
                    contentAlignment = Alignment.Center
                ) {
                    Column(
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        Surface(
                            color = Color(0xFF131D27),
                            shape = RoundedCornerShape(16.dp),
                            border = BorderStroke(1.dp, Color.White.copy(alpha = 0.22f)),
                            modifier = Modifier.size(72.dp)
                        ) {
                            Box(contentAlignment = Alignment.Center, modifier = Modifier.fillMaxSize()) {
                                Image(
                                    painter = painterResource(id = R.drawable.ic_launcher_foreground),
                                    contentDescription = "SiteFocus Logo",
                                    modifier = Modifier.size(54.dp)
                                )
                            }
                        }
                        Text("Site Focus", color = Color.White, style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Bold)
                        Text(
                            "Streamline your construction projects with powerful reporting tools",
                            color = Color(0xFFCBD5E1),
                            style = MaterialTheme.typography.bodySmall,
                            textAlign = TextAlign.Center
                        )
                    }
                }
                Box(
                    modifier = Modifier.fillMaxWidth().padding(20.dp),
                    contentAlignment = Alignment.Center
                ) {
                    AuthFormCard(cardModifier = Modifier.fillMaxWidth().widthIn(max = 420.dp))
                }
            }
        }
    }
}

@Composable
fun ProjectsGridScreen(
    username: String,
    isAdmin: Boolean,
    projects: List<SiteProject>,
    syncError: String?,
    sidebarCollapsed: Boolean,
    onToggleCollapse: () -> Unit,
    onRefresh: () -> Unit,
    onLogout: () -> Unit,
    onCreateProject: (String, String, Int, Int, (String?) -> Unit) -> Unit,
    onSelect: (SiteProject) -> Unit
) {
    var showCreateDialog by remember { mutableStateOf(false) }
    var newName by remember { mutableStateOf("") }
    var newAddress by remember { mutableStateOf("") }
    var newMaxOrgs by remember { mutableStateOf("10") }
    var newMaxWorkers by remember { mutableStateOf("50") }
    var createErr by remember { mutableStateOf<String?>(null) }
    var isSavingProj by remember { mutableStateOf(false) }

    BoxWithConstraints(modifier = Modifier.fillMaxSize().padding(16.dp), contentAlignment = Alignment.TopCenter) {
        val isCompact = maxWidth < 600.dp
        val useSingleCol = maxWidth < 460.dp
        Column(modifier = Modifier.fillMaxSize().widthIn(max = 1200.dp)) {
            if (isCompact) {
                Column(modifier = Modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text("Welcome, $username", style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Bold)
                    Text("Select a project to view reports and manage construction activities", style = MaterialTheme.typography.bodySmall, color = Color.Gray)
                    Row(modifier = Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        if (isAdmin) {
                            Button(
                                onClick = { createErr = null; showCreateDialog = true },
                                colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF14B8A6))
                            ) {
                                Text("Create project", maxLines = 1)
                            }
                        }
                        TextButton(onClick = onRefresh) { Text("Refresh", maxLines = 1) }
                        OutlinedButton(onClick = onLogout) { Text("Logout", maxLines = 1) }
                    }
                }
            } else {
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text("Welcome, $username", style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Bold)
                        Text("Select a project to view reports and manage construction activities", style = MaterialTheme.typography.bodySmall, color = Color.Gray)
                    }
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        if (isAdmin) {
                            Button(
                                onClick = { createErr = null; showCreateDialog = true },
                                colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF14B8A6))
                            ) {
                                Text("Create project")
                            }
                        }
                        TextButton(onClick = onRefresh) { Text("Refresh") }
                        TextButton(onClick = onToggleCollapse) { Text(if (sidebarCollapsed) "Expand" else "Collapse") }
                        OutlinedButton(onClick = onLogout) { Text("Logout") }
                    }
                }
            }
            if (syncError != null) {
                Spacer(Modifier.height(8.dp))
                Text(syncError, color = MaterialTheme.colorScheme.error, style = MaterialTheme.typography.bodySmall)
            }
            Spacer(Modifier.height(12.dp))
            if (projects.isEmpty()) {
                Card(modifier = Modifier.fillMaxWidth()) {
                    Column(modifier = Modifier.padding(20.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        Text("No projects returned from Xano for this account yet.", style = MaterialTheme.typography.bodyMedium)
                        OutlinedButton(onClick = onRefresh) { Text("Refresh Projects") }
                    }
                }
            } else {
                LazyVerticalGrid(
                    columns = if (useSingleCol) GridCells.Fixed(1) else GridCells.Adaptive(minSize = 220.dp),
                    modifier = Modifier.fillMaxWidth().weight(1f),
                    horizontalArrangement = Arrangement.spacedBy(12.dp),
                    verticalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    items(projects, key = { it.id }) { project ->
                        Card(modifier = Modifier.fillMaxWidth().clickable { onSelect(project) }) {
                            Column(modifier = Modifier.padding(12.dp)) {
                                Box(modifier = Modifier.fillMaxWidth().height(84.dp).background(Color(0xFF1B3150)))
                                Spacer(Modifier.height(8.dp))
                                Text(project.name, fontWeight = FontWeight.Bold)
                                if (project.address.isNotBlank()) {
                                    Text(project.address, style = MaterialTheme.typography.bodySmall, color = Color.Gray, maxLines = 1)
                                }
                                Spacer(Modifier.height(4.dp))
                                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                                    SuggestionChip(onClick = { onSelect(project) }, label = { Text(project.status) })
                                    project.started?.let { s ->
                                        Text("Started: $s", style = MaterialTheme.typography.labelSmall, color = Color.Gray, modifier = Modifier.padding(top = 12.dp))
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }

    if (isAdmin && showCreateDialog) {
        AlertDialog(
            onDismissRequest = { if (!isSavingProj) showCreateDialog = false },
            title = { Text("Create project") },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.verticalScroll(rememberScrollState())) {
                    OutlinedTextField(value = newName, onValueChange = { newName = it }, label = { Text("Project Name*") }, singleLine = true, modifier = Modifier.fillMaxWidth())
                    OutlinedTextField(value = newAddress, onValueChange = { newAddress = it }, label = { Text("Site Address") }, singleLine = true, modifier = Modifier.fillMaxWidth())
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        OutlinedTextField(value = newMaxOrgs, onValueChange = { newMaxOrgs = it }, label = { Text("Max Orgs") }, keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number), modifier = Modifier.weight(1f))
                        OutlinedTextField(value = newMaxWorkers, onValueChange = { newMaxWorkers = it }, label = { Text("Max Workers") }, keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number), modifier = Modifier.weight(1f))
                    }
                    createErr?.let { err ->
                        Text(err, color = MaterialTheme.colorScheme.error, style = MaterialTheme.typography.bodySmall)
                    }
                }
            },
            confirmButton = {
                Button(
                    enabled = !isSavingProj,
                    onClick = {
                        if (newName.isBlank()) {
                            createErr = "Project Name is required."
                            return@Button
                        }
                        createErr = null
                        isSavingProj = true
                        val maxO = newMaxOrgs.toIntOrNull()?.coerceAtLeast(1) ?: 10
                        val maxW = newMaxWorkers.toIntOrNull()?.coerceAtLeast(1) ?: 50
                        onCreateProject(newName.trim(), newAddress.trim(), maxO, maxW) { err ->
                            isSavingProj = false
                            if (err == null) {
                                newName = ""
                                newAddress = ""
                                showCreateDialog = false
                            } else {
                                createErr = err
                            }
                        }
                    }
                ) { Text(if (isSavingProj) "Creating..." else "Create") }
            },
            dismissButton = {
                TextButton(enabled = !isSavingProj, onClick = { showCreateDialog = false }) { Text("Cancel") }
            }
        )
    }
}

@Composable
fun ProjectScreenRouter(
    project: SiteProject,
    screen: ProjectScreen,
    authToken: String?,
    isAdmin: Boolean,
    isSyncing: Boolean,
    syncError: String?,
    actionNotice: String?,
    onsiteOrgsCurrent: Int,
    onsiteWorkersCurrent: Int,
    onsiteOrgsToday: Int,
    onsiteWorkersToday: Int,
    trendsOrgs: Int,
    trendsWorkers: Int,
    trendsHours: Int,
    workers: MutableList<WorkerRecord>,
    locatorRows: MutableList<WorkerRecord>,
    orgs: MutableList<OrganizationRecord>,
    monitors: MutableList<MonitorRecord>,
    badges: MutableList<BadgeRecord>,
    tradeOptions: List<String>,
    divisionOptions: List<String>,
    onSetError: (String?) -> Unit,
    onSetNotice: (String?) -> Unit,
    onSync: () -> Unit,
    onChangeProject: () -> Unit
) {
    val scope = rememberCoroutineScope()

    // Overview window toggle
    var overviewWindow by remember(project.id) { mutableStateOf("current") }

    // Workers filters & dialogs
    var workerSearch by remember(project.id) { mutableStateOf("") }
    var workerBadgeFilter by remember(project.id) { mutableStateOf("All") }
    var showAddWorkerDialog by remember { mutableStateOf(false) }
    var wFirst by remember { mutableStateOf("") }
    var wLast by remember { mutableStateOf("") }
    var wEmail by remember { mutableStateOf("") }
    var wPhone by remember { mutableStateOf("") }
    var wOrgName by remember { mutableStateOf("") }
    var wTrade by remember { mutableStateOf("General") }
    var wTitle by remember { mutableStateOf("") }
    var wExp by remember { mutableStateOf("Journeyman") }
    var wBadgeMac by remember { mutableStateOf("") }
    var workerDialogErr by remember { mutableStateOf<String?>(null) }
    var isSavingWorker by remember { mutableStateOf(false) }

    // Edit Worker dialog
    var editingWorker by remember { mutableStateOf<WorkerRecord?>(null) }
    var ewFirst by remember { mutableStateOf("") }
    var ewLast by remember { mutableStateOf("") }
    var ewEmail by remember { mutableStateOf("") }
    var ewPhone by remember { mutableStateOf("") }
    var ewOrgName by remember { mutableStateOf("") }
    var ewTrade by remember { mutableStateOf("General") }
    var ewTitle by remember { mutableStateOf("") }
    var ewBadgeMac by remember { mutableStateOf("") }
    var editWorkerErr by remember { mutableStateOf<String?>(null) }

    // Worker Trail dialog
    var trailWorker by remember { mutableStateOf<WorkerRecord?>(null) }
    val trailRows = remember { mutableStateListOf<TrailRecord>() }
    var isLoadingTrail by remember { mutableStateOf(false) }

    // Badges & Bulk Upload dialogs
    var showBadgesDialog by remember { mutableStateOf(false) }
    var newBadgeMac by remember { mutableStateOf("") }
    var badgeErr by remember { mutableStateOf<String?>(null) }

    var showBulkUploadDialog by remember { mutableStateOf(false) }
    var bulkCsvText by remember { mutableStateOf("first_name,last_name,email,phone,organization,title,badge_mac\\n") }
    var bulkCsvErr by remember { mutableStateOf<String?>(null) }
    var bulkValidationResult by remember { mutableStateOf<String?>(null) }
    var isValidatingBulk by remember { mutableStateOf(false) }
    var isUploadingBulk by remember { mutableStateOf(false) }
    val context = LocalContext.current
    val csvPickerLauncher = rememberLauncherForActivityResult(ActivityResultContracts.GetContent()) { uri ->
        if (uri != null) {
            runCatching {
                context.contentResolver.openInputStream(uri)?.bufferedReader()?.use { it.readText() } ?: ""
            }.onSuccess { text ->
                if (text.isNotBlank()) {
                    bulkCsvText = text
                    bulkCsvErr = null
                } else {
                    bulkCsvErr = "Selected file was empty."
                }
            }.onFailure {
                bulkCsvErr = "Could not read selected CSV file."
            }
        }
    }

    // Locator filters
    var locatorQuery by remember(project.id) { mutableStateOf("") }
    var locatorOrgFilter by remember(project.id) { mutableStateOf("All") }

    // Organizations filters & dialogs
    var showRemovedOrgs by remember(project.id) { mutableStateOf(false) }
    var showAddOrgDialog by remember { mutableStateOf(false) }
    var aoName by remember { mutableStateOf("") }
    var aoDivision by remember { mutableStateOf("General") }
    var aoRole by remember { mutableStateOf("Contractor") }
    var aoProjNum by remember { mutableStateOf("0") }
    var aoPocName by remember { mutableStateOf("") }
    var aoPocPhone by remember { mutableStateOf("") }
    var aoPocEmail by remember { mutableStateOf("") }
    var aoPrimary by remember { mutableStateOf(false) }
    var aoShowOverview by remember { mutableStateOf(true) }
    var orgDialogErr by remember { mutableStateOf<String?>(null) }
    var isSavingOrg by remember { mutableStateOf(false) }

    var editingOrg by remember { mutableStateOf<OrganizationRecord?>(null) }
    var editOrgGlobal by remember { mutableStateOf(false) }

    // Group message state
    var smsText by remember(project.id) { mutableStateOf("") }
    var smsAudience by remember(project.id) { mutableStateOf("24h") }
    var smsStatus by remember(project.id) { mutableStateOf<String?>(null) }
    var smsIsError by remember(project.id) { mutableStateOf(false) }
    var isSendingSms by remember { mutableStateOf(false) }

    // Monitor dialog
    var showAddMonitorDialog by remember { mutableStateOf(false) }
    var monitorMac by remember { mutableStateOf("") }
    var monitorUuid by remember { mutableStateOf("") }
    var monitorZone by remember { mutableStateOf("") }
    var monitorZoneId by remember { mutableStateOf("") }
    var monitorErr by remember { mutableStateOf<String?>(null) }
    var isSavingMonitor by remember { mutableStateOf(false) }

    fun openTrail(w: WorkerRecord) {
        val t = authToken ?: return
        trailWorker = w
        trailRows.clear()
        isLoadingTrail = true
        scope.launch {
            val arr = SiteFocusApiClient.fetchWorkerTrail(project.id, w.id.toInt(), t)
            if (arr != null) {
                for (i in 0 until arr.length()) {
                    val row = arr.optJSONObject(i) ?: continue
                    trailRows.add(
                        TrailRecord(
                            id = row.optLong("id", i + 1L),
                            zone = row.safeString("zone_name", "room_name", "location", "zone").ifBlank { "Onsite Zone" },
                            timestamp = row.safeString("timestamp", "created_at", "seen_at").ifBlank { "—" },
                            event = row.safeString("event", "status").ifBlank { "Detected" }
                        )
                    )
                }
            }
            isLoadingTrail = false
        }
    }

    Column(modifier = Modifier.fillMaxSize().padding(14.dp)) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text(screen.title, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold, maxLines = 1, modifier = Modifier.weight(1f))
            Row(modifier = Modifier.horizontalScroll(rememberScrollState())) {
                TextButton(onClick = onSync, enabled = !isSyncing) { Text(if (isSyncing) "Syncing..." else "Sync", maxLines = 1) }
                TextButton(onClick = onChangeProject) { Text("Change Project", maxLines = 1) }
            }
        }
        if (syncError != null) {
            Text(syncError, color = MaterialTheme.colorScheme.error, style = MaterialTheme.typography.bodySmall)
        }
        if (actionNotice != null) {
            Text(actionNotice, color = Color(0xFF0F766E), style = MaterialTheme.typography.bodySmall, fontWeight = FontWeight.Medium)
        }
        Spacer(Modifier.height(8.dp))

        when (screen) {
            ProjectScreen.OVERVIEW -> {
                BoxWithConstraints(modifier = Modifier.fillMaxSize()) {
                    val splitKpis = maxWidth >= 480.dp
                    Column(verticalArrangement = Arrangement.spacedBy(10.dp), modifier = Modifier.verticalScroll(rememberScrollState())) {
                        Row(modifier = Modifier.horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            FilterChip(selected = overviewWindow == "current", onClick = { overviewWindow = "current" }, label = { Text("Current Onsite") })
                            FilterChip(selected = overviewWindow == "today", onClick = { overviewWindow = "today" }, label = { Text("Today Stats") })
                        }
                        val shownOrgs = if (overviewWindow == "today") onsiteOrgsToday else onsiteOrgsCurrent
                        val shownWorkers = if (overviewWindow == "today") onsiteWorkersToday else onsiteWorkersCurrent
                        Card(modifier = Modifier.fillMaxWidth()) {
                            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                                Text(project.name.uppercase(), style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
                                if (project.address.isNotBlank()) {
                                    Text(project.address, style = MaterialTheme.typography.bodySmall, color = Color.Gray)
                                }
                                HorizontalDivider()
                                if (splitKpis) {
                                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                                        Card(modifier = Modifier.weight(1f), colors = CardDefaults.cardColors(containerColor = Color(0xFFF8FAFC))) {
                                            Column(modifier = Modifier.padding(12.dp)) {
                                                Text("Organizations Onsite", style = MaterialTheme.typography.labelSmall, color = Color.Gray)
                                                Text("$shownOrgs / \${project.maxOrgs}", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                                            }
                                        }
                                        Card(modifier = Modifier.weight(1f), colors = CardDefaults.cardColors(containerColor = Color(0xFFF8FAFC))) {
                                            Column(modifier = Modifier.padding(12.dp)) {
                                                Text("Workers Onsite", style = MaterialTheme.typography.labelSmall, color = Color.Gray)
                                                Text("$shownWorkers / \${project.maxWorkers}", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                                            }
                                        }
                                    }
                                } else {
                                    Text("Organizations Onsite: $shownOrgs / \${project.maxOrgs}", fontWeight = FontWeight.Medium)
                                    Text("Workers Onsite: $shownWorkers / \${project.maxWorkers}", fontWeight = FontWeight.Medium)
                                }
                                Text("Total Project Workers Loaded: \${workers.size}", style = MaterialTheme.typography.bodySmall, color = Color.Gray)
                                Text("Total Project Monitors: \${monitors.size}", style = MaterialTheme.typography.bodySmall, color = Color.Gray)
                            }
                        }
                    }
                }
            }

            ProjectScreen.TRENDS -> {
                BoxWithConstraints(modifier = Modifier.fillMaxSize()) {
                    val stackStats = maxWidth < 400.dp
                    Column(verticalArrangement = Arrangement.spacedBy(10.dp), modifier = Modifier.verticalScroll(rememberScrollState())) {
                        Card(modifier = Modifier.fillMaxWidth()) {
                            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                                Text("Live Workforce Trends", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                                if (stackStats) {
                                    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                                        Text("Organizations: $trendsOrgs", fontWeight = FontWeight.Bold)
                                        Text("Workers: $trendsWorkers", fontWeight = FontWeight.Bold)
                                        Text("Total Hours: $trendsHours", fontWeight = FontWeight.Bold)
                                    }
                                } else {
                                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                                        Column {
                                            Text("Organizations", style = MaterialTheme.typography.labelSmall, color = Color.Gray)
                                            Text("$trendsOrgs", style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
                                        }
                                        Column {
                                            Text("Workers", style = MaterialTheme.typography.labelSmall, color = Color.Gray)
                                            Text("$trendsWorkers", style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
                                        }
                                        Column {
                                            Text("Total Hours", style = MaterialTheme.typography.labelSmall, color = Color.Gray)
                                            Text("$trendsHours", style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
                                        }
                                    }
                                }
                                Button(onClick = onSync, enabled = !isSyncing) {
                                    Text(if (isSyncing) "Refreshing..." else "Refresh Live Trends")
                                }
                            }
                        }
                    }
                }
            }

            ProjectScreen.WORKERS -> {
                val filteredWorkers = workers.filter { w ->
                    val q = workerSearch.trim().lowercase()
                    val matchSearch = q.isBlank() || "\${w.fullName} \${w.organization} \${w.badgeMac} \${w.trade}".lowercase().contains(q)
                    val hasMac = w.badgeMac.isNotBlank() && w.badgeMac != "—"
                    val matchBadge = when (workerBadgeFilter) {
                        "Assigned" -> hasMac
                        "Unassigned" -> !hasMac
                        else -> true
                    }
                    matchSearch && matchBadge
                }
                Column(verticalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxSize()) {
                    Row(
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                        modifier = Modifier.fillMaxWidth().horizontalScroll(rememberScrollState())
                    ) {
                        Button(
                            onClick = {
                                workerDialogErr = null
                                wOrgName = orgs.firstOrNull { !it.removed }?.name ?: "VADD"
                                wTrade = tradeOptions.firstOrNull() ?: "General"
                                showAddWorkerDialog = true
                            },
                            colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF14B8A6))
                        ) { Text("+ Add Worker", maxLines = 1) }
                        OutlinedButton(
                            onClick = {
                                bulkCsvErr = null
                                showBulkUploadDialog = true
                            },
                            border = BorderStroke(1.dp, Color(0xFF2563EB))
                        ) { Text("Bulk Upload", color = Color(0xFF2563EB), maxLines = 1) }
                        OutlinedButton(onClick = { badgeErr = null; showBadgesDialog = true }) {
                            Text("Badges (\${badges.size})", maxLines = 1)
                        }
                    }
                    OutlinedTextField(
                        value = workerSearch,
                        onValueChange = { workerSearch = it },
                        label = { Text("Search name, org, or MAC") },
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth()
                    )
                    Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        listOf("All", "Assigned", "Unassigned").forEach { mode ->
                            FilterChip(selected = workerBadgeFilter == mode, onClick = { workerBadgeFilter = mode }, label = { Text(mode) })
                        }
                    }
                    if (filteredWorkers.isEmpty()) {
                        Text("No workers match current filter.", color = Color.Gray, style = MaterialTheme.typography.bodySmall)
                    } else {
                        LazyColumn(verticalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.weight(1f)) {
                            items(filteredWorkers) { w ->
                                Card(modifier = Modifier.fillMaxWidth()) {
                                    Column(modifier = Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                                        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                                            Column(modifier = Modifier.weight(1f)) {
                                                Text(w.fullName, fontWeight = FontWeight.Bold)
                                                Text("\${w.organization} · \${w.trade}", style = MaterialTheme.typography.bodySmall, color = Color.Gray)
                                                Text("Badge MAC: \${w.badgeMac}", fontFamily = FontFamily.Monospace, style = MaterialTheme.typography.labelSmall)
                                            }
                                        }
                                        Row(modifier = Modifier.horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                                            TextButton(onClick = {
                                                editWorkerErr = null
                                                editingWorker = w
                                                ewFirst = w.firstName
                                                ewLast = w.lastName
                                                ewEmail = w.email
                                                ewPhone = w.phone
                                                ewOrgName = w.organization
                                                ewTrade = w.trade
                                                ewTitle = if (w.title == "—") "" else w.title
                                                ewBadgeMac = if (w.badgeMac == "—") "" else w.badgeMac
                                            }) { Text("Edit") }
                                            TextButton(onClick = { openTrail(w) }) { Text("Trail") }
                                            TextButton(onClick = {
                                                val t = authToken ?: return@TextButton
                                                onSetError(null)
                                                scope.launch {
                                                    val (ok, err) = SiteFocusApiClient.unassignWorkerWithResult(project.id, w.id.toInt(), t)
                                                    if (ok) {
                                                        onSetNotice("Unassigned \${w.fullName}")
                                                        onSync()
                                                    } else {
                                                        onSetError(err ?: "Failed to unassign worker.")
                                                    }
                                                }
                                            }) { Text("Unassign", color = MaterialTheme.colorScheme.error) }
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }

            ProjectScreen.LOCATOR -> {
                val baseSource = if (locatorRows.isNotEmpty() || locatorQuery.isNotBlank()) locatorRows else workers
                val activeOrgNames = listOf("All") + orgs.filter { !it.removed }.map { it.name }.distinct()
                val shownLoc = baseSource.filter { w ->
                    val q = locatorQuery.trim().lowercase()
                    val matchQ = q.isBlank() || "\${w.fullName} \${w.lastSeenLocation}".lowercase().contains(q)
                    val matchOrg = locatorOrgFilter == "All" || w.organization == locatorOrgFilter
                    matchQ && matchOrg
                }
                Column(verticalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxSize()) {
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
                        OutlinedTextField(
                            value = locatorQuery,
                            onValueChange = { locatorQuery = it },
                            label = { Text("Search worker by name") },
                            singleLine = true,
                            modifier = Modifier.weight(1f)
                        )
                        Button(onClick = {
                            val t = authToken ?: return@Button
                            onSetError(null)
                            scope.launch {
                                val arr = SiteFocusApiClient.locateWorkers(project.id, locatorQuery, t)
                                if (arr == null) {
                                    onSetError("Could not query worker locator from Xano.")
                                } else {
                                    locatorRows.clear()
                                    for (i in 0 until arr.length()) {
                                        val w = arr.optJSONObject(i) ?: continue
                                        locatorRows.add(mapWorkerRecord(w, i))
                                    }
                                }
                            }
                        }) { Text("Locate") }
                    }
                    Row(modifier = Modifier.horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        activeOrgNames.forEach { orgN ->
                            FilterChip(selected = locatorOrgFilter == orgN, onClick = { locatorOrgFilter = orgN }, label = { Text(orgN) })
                        }
                    }
                    if (shownLoc.isEmpty()) {
                        Text("No located workers returned for this search.", color = Color.Gray, style = MaterialTheme.typography.bodySmall)
                    } else {
                        LazyColumn(verticalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.weight(1f)) {
                            items(shownLoc) { w ->
                                Card(modifier = Modifier.fillMaxWidth()) {
                                    Row(modifier = Modifier.padding(12.dp).fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                                        Column(modifier = Modifier.weight(1f)) {
                                            Text(w.fullName, fontWeight = FontWeight.Bold)
                                            Text("Zone: \${w.lastSeenLocation} · \${w.lastSeenAt}", style = MaterialTheme.typography.bodySmall, color = Color.Gray)
                                        }
                                        TextButton(onClick = { openTrail(w) }) { Text("Trail") }
                                    }
                                }
                            }
                        }
                    }
                }
            }

            ProjectScreen.ORGANIZATIONS -> {
                val visibleOrgs = orgs.filter { showRemovedOrgs || !it.removed }
                Column(verticalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxSize()) {
                    Row(modifier = Modifier.horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
                        Button(
                            onClick = {
                                orgDialogErr = null
                                editingOrg = null
                                aoName = ""
                                aoDivision = divisionOptions.firstOrNull() ?: "General"
                                aoRole = "Contractor"
                                aoProjNum = "0"
                                aoPocName = ""
                                aoPocPhone = ""
                                aoPocEmail = ""
                                aoPrimary = false
                                aoShowOverview = true
                                showAddOrgDialog = true
                            },
                            colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF14B8A6))
                        ) { Text("+ Add Organization", maxLines = 1) }
                        FilterChip(selected = showRemovedOrgs, onClick = { showRemovedOrgs = !showRemovedOrgs }, label = { Text("Show Removed", maxLines = 1) })
                    }
                    LazyColumn(verticalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.weight(1f)) {
                        items(visibleOrgs) { o ->
                            Card(modifier = Modifier.fillMaxWidth()) {
                                Column(modifier = Modifier.padding(12.dp)) {
                                    Text("\${o.name} (\${o.workersCount} workers)", fontWeight = FontWeight.Bold)
                                    Text("\${o.role} · Div: \${o.division}" + if (o.removed) " · [Removed]" else "", style = MaterialTheme.typography.bodySmall, color = Color.Gray)
                                    Row(modifier = Modifier.horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                        TextButton(onClick = {
                                            orgDialogErr = null
                                            editingOrg = o
                                            editOrgGlobal = false
                                            aoName = o.name
                                            aoDivision = o.division
                                            aoRole = o.role
                                            aoProjNum = o.projectNumber
                                            aoPocName = o.pocName
                                            aoPocPhone = o.pocPhone
                                            aoPocEmail = o.pocEmail
                                            aoPrimary = o.isPrimary
                                            aoShowOverview = o.showOnOverview
                                            showAddOrgDialog = true
                                        }) { Text("Edit") }
                                        if (!o.removed) {
                                            TextButton(onClick = {
                                                val t = authToken ?: return@TextButton
                                                onSetError(null)
                                                scope.launch {
                                                    val (ok, err) = SiteFocusApiClient.removeOrganizationWithResult(project.id, o.id.toInt(), t)
                                                    if (ok) {
                                                        onSetNotice("Removed \${o.name}")
                                                        onSync()
                                                    } else {
                                                        onSetError(err ?: "Failed to remove organization.")
                                                    }
                                                }
                                            }) { Text("Remove", color = MaterialTheme.colorScheme.error) }
                                        }
                                        if (isAdmin) {
                                            TextButton(onClick = {
                                                val t = authToken ?: return@TextButton
                                                onSetError(null)
                                                scope.launch {
                                                    val (ok, err) = SiteFocusApiClient.deleteGlobalOrganizationWithResult(o.id.toInt(), t)
                                                    if (ok) {
                                                        onSetNotice("Deleted global org \${o.name}")
                                                        onSync()
                                                    } else {
                                                        onSetError(err ?: "Failed to delete global organization.")
                                                    }
                                                }
                                            }) { Text("Delete Global", color = MaterialTheme.colorScheme.error) }
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }

            ProjectScreen.GROUP_MESSAGE -> {
                Column(verticalArrangement = Arrangement.spacedBy(10.dp), modifier = Modifier.fillMaxWidth().widthIn(max = 640.dp).verticalScroll(rememberScrollState())) {
                    Text("Audience", style = MaterialTheme.typography.labelMedium, fontWeight = FontWeight.Bold)
                    Row(modifier = Modifier.horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        FilterChip(selected = smsAudience == "24h", onClick = { smsAudience = "24h" }, label = { Text("Last 24 hours") })
                        FilterChip(selected = smsAudience == "7d", onClick = { smsAudience = "7d" }, label = { Text("Last 7 days") })
                    }
                    OutlinedTextField(
                        value = smsText,
                        onValueChange = { smsText = it },
                        label = { Text("SMS / MMS Message*") },
                        minLines = 3,
                        modifier = Modifier.fillMaxWidth()
                    )
                    Button(
                        enabled = !isSendingSms,
                        onClick = {
                            if (smsText.isBlank()) {
                                smsIsError = true
                                smsStatus = "Please enter a message before sending."
                                return@Button
                            }
                            val t = authToken ?: return@Button
                            isSendingSms = true
                            smsStatus = null
                            smsIsError = false
                            scope.launch {
                                val (res, err) = SiteFocusApiClient.startSmsJobWithResult(project.id, smsText, smsAudience, t)
                                if (res != null) {
                                    val jid = res.safeString("job_id", "id")
                                    var statusSuffix = res.safeString("status").let { if (it.isNotBlank()) " ($it)" else "" }
                                    if (jid.isNotBlank()) {
                                        val st = SiteFocusApiClient.fetchSmsJobStatus(jid, t)?.safeString("status")
                                        if (!st.isNullOrBlank()) statusSuffix = " ($st)"
                                    }
                                    smsIsError = false
                                    smsStatus = "Queued SMS broadcast to $smsAudience$statusSuffix"
                                    smsText = ""
                                } else {
                                    smsIsError = true
                                    smsStatus = err ?: "SMS broadcast failed."
                                }
                                isSendingSms = false
                            }
                        }
                    ) { Text(if (isSendingSms) "Sending..." else "Send Broadcast") }
                    smsStatus?.let {
                        Text(it, color = if (smsIsError) MaterialTheme.colorScheme.error else Color(0xFF0F766E), style = MaterialTheme.typography.bodySmall)
                    }
                }
            }

            ProjectScreen.MONITORS -> {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxSize()) {
                    Button(
                        onClick = {
                            monitorErr = null
                            monitorMac = ""
                            monitorUuid = ""
                            monitorZone = ""
                            monitorZoneId = ""
                            showAddMonitorDialog = true
                        },
                        colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF14B8A6))
                    ) { Text("+ Attach Monitor") }
                    LazyColumn(verticalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.weight(1f)) {
                        items(monitors) { m ->
                            Card(modifier = Modifier.fillMaxWidth()) {
                                Row(modifier = Modifier.padding(12.dp).fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
                                    Column(modifier = Modifier.weight(1f)) {
                                        Text(m.mac, fontFamily = FontFamily.Monospace, fontWeight = FontWeight.Bold)
                                        Text("Zone: \${m.zone} · UUID: \${m.uuid}", style = MaterialTheme.typography.bodySmall, color = Color.Gray)
                                    }
                                    Text(m.status, style = MaterialTheme.typography.labelSmall, maxLines = 1)
                                }
                            }
                        }
                    }
                }
            }
        }
    }

    // Add Worker Dialog
    if (showAddWorkerDialog) {
        val orgChoices = (orgs.filter { !it.removed }.map { it.name } + "VADD").distinct()
        AlertDialog(
            onDismissRequest = { if (!isSavingWorker) showAddWorkerDialog = false },
            title = { Text("Add Worker") },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.heightIn(max = 460.dp).verticalScroll(rememberScrollState()).imePadding()) {
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        OutlinedTextField(value = wFirst, onValueChange = { wFirst = it }, label = { Text("First Name*") }, singleLine = true, modifier = Modifier.weight(1f))
                        OutlinedTextField(value = wLast, onValueChange = { wLast = it }, label = { Text("Last Name*") }, singleLine = true, modifier = Modifier.weight(1f))
                    }
                    OutlinedTextField(value = wEmail, onValueChange = { wEmail = it }, label = { Text("Email") }, singleLine = true, keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Email), modifier = Modifier.fillMaxWidth())
                    OutlinedTextField(value = wPhone, onValueChange = { wPhone = it }, label = { Text("Phone") }, singleLine = true, keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Phone), modifier = Modifier.fillMaxWidth())
                    Text("Organization", style = MaterialTheme.typography.labelSmall, color = Color.Gray)
                    Row(modifier = Modifier.horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        orgChoices.forEach { orgChoice ->
                            FilterChip(selected = wOrgName == orgChoice, onClick = { wOrgName = orgChoice }, label = { Text(orgChoice) })
                        }
                    }
                    Text("Trade", style = MaterialTheme.typography.labelSmall, color = Color.Gray)
                    Row(modifier = Modifier.horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        tradeOptions.forEach { tr ->
                            FilterChip(selected = wTrade == tr, onClick = { wTrade = tr }, label = { Text(tr) })
                        }
                    }
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        OutlinedTextField(value = wTitle, onValueChange = { wTitle = it }, label = { Text("Job Title") }, singleLine = true, modifier = Modifier.weight(1f))
                        OutlinedTextField(value = wBadgeMac, onValueChange = { wBadgeMac = it }, label = { Text("Badge MAC") }, singleLine = true, modifier = Modifier.weight(1f))
                    }
                    Text("Experience", style = MaterialTheme.typography.labelSmall, color = Color.Gray)
                    Row(modifier = Modifier.horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        listOf("Apprentice", "Journeyman", "Foreman", "Superintendent").forEach { exp ->
                            FilterChip(selected = wExp == exp, onClick = { wExp = exp }, label = { Text(exp) })
                        }
                    }
                    workerDialogErr?.let { err ->
                        Text(err, color = MaterialTheme.colorScheme.error, style = MaterialTheme.typography.bodySmall)
                    }
                }
            },
            confirmButton = {
                Button(
                    enabled = !isSavingWorker,
                    onClick = {
                        if (wFirst.isBlank() || wLast.isBlank()) {
                            workerDialogErr = "First Name and Last Name are required."
                            return@Button
                        }
                        val t = authToken ?: return@Button
                        workerDialogErr = null
                        isSavingWorker = true
                        val matchedOrgId = orgs.firstOrNull { it.name == wOrgName }?.id
                        scope.launch {
                            val (ok, err) = SiteFocusApiClient.createWorkerWithResult(
                                projectId = project.id,
                                firstName = wFirst,
                                lastName = wLast,
                                email = wEmail,
                                phone = wPhone,
                                organizationName = wOrgName,
                                organizationId = matchedOrgId,
                                title = wTitle,
                                trade = wTrade,
                                experienceLevel = wExp,
                                badgeMac = wBadgeMac,
                                token = t
                            )
                            isSavingWorker = false
                            if (ok) {
                                onSetNotice("Created worker \${wFirst.trim()} \${wLast.trim()}")
                                wFirst = ""; wLast = ""; wEmail = ""; wPhone = ""; wTitle = ""; wBadgeMac = ""
                                showAddWorkerDialog = false
                                onSync()
                            } else {
                                workerDialogErr = err ?: "Failed to create worker."
                            }
                        }
                    }
                ) { Text(if (isSavingWorker) "Saving..." else "Save Worker") }
            },
            dismissButton = {
                TextButton(enabled = !isSavingWorker, onClick = { showAddWorkerDialog = false }) { Text("Cancel") }
            }
        )
    }

    // Edit Worker Dialog
    val ewTarget = editingWorker
    if (ewTarget != null) {
        val orgChoices = (orgs.filter { !it.removed }.map { it.name } + ewTarget.organization + "VADD").distinct()
        AlertDialog(
            onDismissRequest = { if (!isSavingWorker) editingWorker = null },
            title = { Text("Edit Worker") },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.heightIn(max = 460.dp).verticalScroll(rememberScrollState()).imePadding()) {
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        OutlinedTextField(value = ewFirst, onValueChange = { ewFirst = it }, label = { Text("First Name*") }, singleLine = true, modifier = Modifier.weight(1f))
                        OutlinedTextField(value = ewLast, onValueChange = { ewLast = it }, label = { Text("Last Name*") }, singleLine = true, modifier = Modifier.weight(1f))
                    }
                    OutlinedTextField(value = ewEmail, onValueChange = { ewEmail = it }, label = { Text("Email") }, singleLine = true, modifier = Modifier.fillMaxWidth())
                    OutlinedTextField(value = ewPhone, onValueChange = { ewPhone = it }, label = { Text("Phone") }, singleLine = true, modifier = Modifier.fillMaxWidth())
                    Text("Organization", style = MaterialTheme.typography.labelSmall, color = Color.Gray)
                    Row(modifier = Modifier.horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        orgChoices.forEach { orgChoice ->
                            FilterChip(selected = ewOrgName == orgChoice, onClick = { ewOrgName = orgChoice }, label = { Text(orgChoice) })
                        }
                    }
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        OutlinedTextField(value = ewTitle, onValueChange = { ewTitle = it }, label = { Text("Job Title") }, singleLine = true, modifier = Modifier.weight(1f))
                        OutlinedTextField(value = ewBadgeMac, onValueChange = { ewBadgeMac = it }, label = { Text("Badge MAC") }, singleLine = true, modifier = Modifier.weight(1f))
                    }
                    editWorkerErr?.let { err ->
                        Text(err, color = MaterialTheme.colorScheme.error, style = MaterialTheme.typography.bodySmall)
                    }
                }
            },
            confirmButton = {
                Button(
                    enabled = !isSavingWorker,
                    onClick = {
                        val t = authToken ?: return@Button
                        if (ewFirst.isBlank() || ewLast.isBlank()) {
                            editWorkerErr = "First and Last Name are required."
                            return@Button
                        }
                        editWorkerErr = null
                        isSavingWorker = true
                        val matchedOrgId = orgs.firstOrNull { it.name == ewOrgName }?.id
                        scope.launch {
                            val (ok, err) = SiteFocusApiClient.editWorkerWithResult(
                                projectId = project.id,
                                workerId = ewTarget.id,
                                firstName = ewFirst,
                                lastName = ewLast,
                                email = ewEmail,
                                phone = ewPhone,
                                organizationName = ewOrgName,
                                organizationId = matchedOrgId,
                                title = ewTitle,
                                trade = ewTrade,
                                badgeMac = ewBadgeMac,
                                token = t
                            )
                            isSavingWorker = false
                            if (ok) {
                                onSetNotice("Updated worker \${ewFirst.trim()} \${ewLast.trim()}")
                                editingWorker = null
                                onSync()
                            } else {
                                editWorkerErr = err ?: "Failed to update worker."
                            }
                        }
                    }
                ) { Text(if (isSavingWorker) "Saving..." else "Update") }
            },
            dismissButton = {
                TextButton(enabled = !isSavingWorker, onClick = { editingWorker = null }) { Text("Cancel") }
            }
        )
    }

    // Worker Trail Dialog
    val twTarget = trailWorker
    if (twTarget != null) {
        AlertDialog(
            onDismissRequest = { trailWorker = null },
            title = { Text("Trail · \${twTarget.fullName}") },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(6.dp), modifier = Modifier.heightIn(max = 320.dp).verticalScroll(rememberScrollState())) {
                    if (isLoadingTrail) {
                        CircularProgressIndicator(modifier = Modifier.size(24.dp))
                    } else if (trailRows.isEmpty()) {
                        Text("No movement trail events returned.", color = Color.Gray, style = MaterialTheme.typography.bodySmall)
                    } else {
                        trailRows.forEach { tr ->
                            Text("\${tr.zone} · \${tr.event} (\${tr.timestamp})", style = MaterialTheme.typography.bodySmall)
                            HorizontalDivider()
                        }
                    }
                }
            },
            confirmButton = { TextButton(onClick = { trailWorker = null }) { Text("Close") } }
        )
    }

    // Badges Dialog
    if (showBadgesDialog) {
        AlertDialog(
            onDismissRequest = { showBadgesDialog = false },
            title = { Text("Project Badges") },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.heightIn(max = 360.dp).verticalScroll(rememberScrollState())) {
                    Row(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalAlignment = Alignment.CenterVertically) {
                        OutlinedTextField(value = newBadgeMac, onValueChange = { newBadgeMac = it }, label = { Text("New Badge MAC") }, singleLine = true, modifier = Modifier.weight(1f))
                        Button(onClick = {
                            if (newBadgeMac.isBlank()) { badgeErr = "Enter MAC address."; return@Button }
                            val t = authToken ?: return@Button
                            scope.launch {
                                val (ok, err) = SiteFocusApiClient.createBadgeWithResult(project.id, newBadgeMac, t)
                                if (ok) { newBadgeMac = ""; badgeErr = null; onSync() } else { badgeErr = err }
                            }
                        }) { Text("Add") }
                    }
                    badgeErr?.let { err ->
                        Text(err, color = MaterialTheme.colorScheme.error, style = MaterialTheme.typography.bodySmall)
                    }
                    badges.forEach { b ->
                        var assignMenuExpanded by remember(b.id) { mutableStateOf(false) }
                        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                            Column(modifier = Modifier.weight(1f)) {
                                Text(b.mac, fontFamily = FontFamily.Monospace, fontWeight = FontWeight.Bold)
                                Text(b.workerName ?: b.status, style = MaterialTheme.typography.labelSmall, color = Color.Gray)
                            }
                            if (b.workerId != null) {
                                TextButton(onClick = {
                                    val t = authToken ?: return@TextButton
                                    scope.launch {
                                        val (ok, err) = SiteFocusApiClient.unassignBadgeWithResult(project.id, b.id.toInt(), t)
                                        if (ok) onSync() else badgeErr = err
                                    }
                                }) { Text("Unassign") }
                            } else if (workers.isNotEmpty()) {
                                Box {
                                    TextButton(onClick = { assignMenuExpanded = true }) {
                                        Text("Assign")
                                    }
                                    DropdownMenu(
                                        expanded = assignMenuExpanded,
                                        onDismissRequest = { assignMenuExpanded = false }
                                    ) {
                                        workers.forEach { w ->
                                            DropdownMenuItem(
                                                text = { Text(w.fullName.ifBlank { "Worker #\${w.id}" }) },
                                                onClick = {
                                                    assignMenuExpanded = false
                                                    val t = authToken ?: return@DropdownMenuItem
                                                    scope.launch {
                                                        val (ok, err) = SiteFocusApiClient.assignBadgeWithResult(project.id, b.id.toInt(), w.id, t)
                                                        if (ok) { badgeErr = null; onSync() } else { badgeErr = err }
                                                    }
                                                }
                                            )
                                        }
                                    }
                                }
                            }
                        }
                        HorizontalDivider()
                    }
                }
            },
            confirmButton = { TextButton(onClick = { showBadgesDialog = false }) { Text("Close") } }
        )
    }

    // Bulk Upload CSV Dialog
    if (showBulkUploadDialog) {
        val parsedRows = remember(bulkCsvText) { parseCsvWorkersToJson(bulkCsvText) }
        AlertDialog(
            onDismissRequest = { if (!isUploadingBulk) showBulkUploadDialog = false },
            title = { Text("Bulk Upload Workers (.CSV)") },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.heightIn(max = 460.dp).verticalScroll(rememberScrollState()).imePadding()) {
                    Text(
                        "Pick a .csv file or paste CSV rows below (first_name,last_name,email,phone,organization,title,badge_mac).",
                        style = MaterialTheme.typography.bodySmall,
                        color = Color.Gray
                    )
                    Row(
                        modifier = Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()),
                        horizontalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        OutlinedButton(onClick = { csvPickerLauncher.launch("*/*") }) {
                            Text("Choose CSV File", maxLines = 1)
                        }
                        OutlinedButton(onClick = {
                            val t = authToken ?: return@OutlinedButton
                            scope.launch {
                                val (tpl, err) = SiteFocusApiClient.fetchBulkUploadTemplateWithResult(project.id, t)
                                bulkCsvText = tpl
                                bulkCsvErr = err
                            }
                        }) { Text("CSV Template", maxLines = 1) }
                        TextButton(onClick = {
                            bulkCsvText = "first_name,last_name,email,phone,organization,title,badge_mac\\nElena,Vance,elena@vadd.com,555-0201,VADD,Superintendent,B4E62D89A102\\nMarcus,Reed,marcus@vadd.com,555-0202,VADD,Foreman,C82B9644F11A"
                            bulkCsvErr = null
                        }) { Text("Load Sample", maxLines = 1) }
                    }
                    OutlinedTextField(
                        value = bulkCsvText,
                        onValueChange = { bulkCsvText = it; bulkValidationResult = null },
                        label = { Text("CSV Content") },
                        minLines = 4,
                        maxLines = 6,
                        modifier = Modifier.fillMaxWidth()
                    )
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        OutlinedButton(
                            enabled = !isValidatingBulk && !isUploadingBulk && parsedRows.length() > 0,
                            onClick = {
                                val t = authToken ?: return@OutlinedButton
                                bulkCsvErr = null
                                bulkValidationResult = null
                                isValidatingBulk = true
                                scope.launch {
                                    val (res, err) = SiteFocusApiClient.validateBulkUploadWorkersWithResult(project.id, parsedRows, t)
                                    isValidatingBulk = false
                                    if (err != null) bulkCsvErr = err else bulkValidationResult = res
                                }
                            }
                        ) { Text(if (isValidatingBulk) "Validating..." else "Validate CSV", maxLines = 1) }
                    }
                    Text(
                        "Parsed \${parsedRows.length()} worker rows ready to upload.",
                        style = MaterialTheme.typography.labelSmall,
                        color = Color(0xFF0F766E)
                    )
                    bulkValidationResult?.let { res ->
                        Surface(color = Color(0xFFF0FDFA), shape = RoundedCornerShape(6.dp), modifier = Modifier.fillMaxWidth()) {
                            Text(res, style = MaterialTheme.typography.labelSmall, color = Color(0xFF0F766E), modifier = Modifier.padding(8.dp))
                        }
                    }
                    bulkCsvErr?.let { err ->
                        Text(err, color = MaterialTheme.colorScheme.error, style = MaterialTheme.typography.bodySmall)
                    }
                }
            },
            confirmButton = {
                Button(
                    enabled = !isUploadingBulk && parsedRows.length() > 0,
                    onClick = {
                        val t = authToken ?: return@Button
                        bulkCsvErr = null
                        isUploadingBulk = true
                        scope.launch {
                            val (ok, err) = SiteFocusApiClient.bulkUploadWorkersWithResult(project.id, parsedRows, t)
                            isUploadingBulk = false
                            if (ok) {
                                onSetNotice("Bulk uploaded \${parsedRows.length()} workers to project")
                                bulkValidationResult = null
                                showBulkUploadDialog = false
                                onSync()
                            } else {
                                bulkCsvErr = err ?: "Bulk CSV upload failed."
                            }
                        }
                    }
                ) { Text(if (isUploadingBulk) "Uploading..." else "Upload (\${parsedRows.length()})") }
            },
            dismissButton = {
                TextButton(enabled = !isUploadingBulk, onClick = { showBulkUploadDialog = false }) { Text("Cancel") }
            }
        )
    }

    // Add / Edit Organization Dialog
    if (showAddOrgDialog) {
        val isEditing = editingOrg != null
        AlertDialog(
            onDismissRequest = { if (!isSavingOrg) showAddOrgDialog = false },
            title = { Text(if (isEditing) "Edit Organization" else "Add Organization") },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.heightIn(max = 460.dp).verticalScroll(rememberScrollState()).imePadding()) {
                    OutlinedTextField(value = aoName, onValueChange = { aoName = it }, label = { Text("Organization Name*") }, singleLine = true, modifier = Modifier.fillMaxWidth())
                    Text("Division", style = MaterialTheme.typography.labelSmall, color = Color.Gray)
                    Row(modifier = Modifier.horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        divisionOptions.forEach { div ->
                            FilterChip(selected = aoDivision == div, onClick = { aoDivision = div }, label = { Text(div) })
                        }
                    }
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        OutlinedTextField(value = aoRole, onValueChange = { aoRole = it }, label = { Text("Role") }, singleLine = true, modifier = Modifier.weight(1f))
                        OutlinedTextField(value = aoProjNum, onValueChange = { aoProjNum = it }, label = { Text("Project #") }, singleLine = true, modifier = Modifier.weight(1f))
                    }
                    OutlinedTextField(value = aoPocName, onValueChange = { aoPocName = it }, label = { Text("Contact Name") }, singleLine = true, modifier = Modifier.fillMaxWidth())
                    OutlinedTextField(value = aoPocPhone, onValueChange = { aoPocPhone = it }, label = { Text("Contact Phone") }, singleLine = true, modifier = Modifier.fillMaxWidth())
                    OutlinedTextField(value = aoPocEmail, onValueChange = { aoPocEmail = it }, label = { Text("Contact Email") }, singleLine = true, modifier = Modifier.fillMaxWidth())
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.SpaceBetween, modifier = Modifier.fillMaxWidth()) {
                        Text("Primary Organization")
                        Switch(checked = aoPrimary, onCheckedChange = { aoPrimary = it })
                    }
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.SpaceBetween, modifier = Modifier.fillMaxWidth()) {
                        Text("Show on Overview")
                        Switch(checked = aoShowOverview, onCheckedChange = { aoShowOverview = it })
                    }
                    if (isEditing && isAdmin) {
                        Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.fillMaxWidth()) {
                            Checkbox(checked = editOrgGlobal, onCheckedChange = { editOrgGlobal = it })
                            Text("Update global organization record", style = MaterialTheme.typography.bodySmall)
                        }
                    }
                    orgDialogErr?.let { err ->
                        Text(err, color = MaterialTheme.colorScheme.error, style = MaterialTheme.typography.bodySmall)
                    }
                }
            },
            confirmButton = {
                Button(
                    enabled = !isSavingOrg,
                    onClick = {
                        if (aoName.isBlank()) {
                            orgDialogErr = "Organization Name is required."
                            return@Button
                        }
                        val t = authToken ?: return@Button
                        orgDialogErr = null
                        isSavingOrg = true
                        scope.launch {
                            val targetEdit = editingOrg
                            val (ok, err) = if (targetEdit == null) {
                                SiteFocusApiClient.addOrganizationWithResult(
                                    projectId = project.id,
                                    name = aoName,
                                    division = aoDivision,
                                    role = aoRole,
                                    projectNumber = aoProjNum,
                                    pocName = aoPocName,
                                    pocPhone = aoPocPhone,
                                    pocEmail = aoPocEmail,
                                    isPrimary = aoPrimary,
                                    showOnOverview = aoShowOverview,
                                    token = t
                                )
                            } else if (editOrgGlobal && isAdmin) {
                                SiteFocusApiClient.updateGlobalOrganizationWithResult(
                                    orgId = targetEdit.id.toInt(),
                                    name = aoName,
                                    division = aoDivision,
                                    role = aoRole,
                                    token = t
                                )
                            } else {
                                SiteFocusApiClient.updateProjectOrganizationWithResult(
                                    projectId = project.id,
                                    orgId = targetEdit.id.toInt(),
                                    name = aoName,
                                    division = aoDivision,
                                    role = aoRole,
                                    projectNumber = aoProjNum,
                                    pocName = aoPocName,
                                    pocPhone = aoPocPhone,
                                    pocEmail = aoPocEmail,
                                    isPrimary = aoPrimary,
                                    showOnOverview = aoShowOverview,
                                    token = t
                                )
                            }
                            isSavingOrg = false
                            if (ok) {
                                onSetNotice(
                                    when {
                                        targetEdit == null -> "Added \${aoName.trim()}"
                                        editOrgGlobal && isAdmin -> "Updated global org \${aoName.trim()}"
                                        else -> "Updated \${aoName.trim()}"
                                    }
                                )
                                showAddOrgDialog = false
                                editingOrg = null
                                editOrgGlobal = false
                                onSync()
                            } else {
                                orgDialogErr = err ?: "Failed to save organization."
                            }
                        }
                    }
                ) { Text(if (isSavingOrg) "Saving..." else if (isEditing) "Update" else "Add") }
            },
            dismissButton = {
                TextButton(enabled = !isSavingOrg, onClick = { showAddOrgDialog = false; editingOrg = null }) { Text("Cancel") }
            }
        )
    }

    // Attach Monitor Dialog
    if (showAddMonitorDialog) {
        AlertDialog(
            onDismissRequest = { if (!isSavingMonitor) showAddMonitorDialog = false },
            title = { Text("Attach Monitor") },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.heightIn(max = 460.dp).verticalScroll(rememberScrollState()).imePadding()) {
                    OutlinedTextField(value = monitorMac, onValueChange = { monitorMac = it }, label = { Text("Monitor MAC*") }, singleLine = true, modifier = Modifier.fillMaxWidth())
                    OutlinedTextField(value = monitorUuid, onValueChange = { monitorUuid = it }, label = { Text("UUID / Auth UUID") }, singleLine = true, modifier = Modifier.fillMaxWidth())
                    OutlinedTextField(value = monitorZone, onValueChange = { monitorZone = it }, label = { Text("Zone / Room Name") }, singleLine = true, modifier = Modifier.fillMaxWidth())
                    OutlinedTextField(value = monitorZoneId, onValueChange = { monitorZoneId = it }, label = { Text("Zone / Room ID") }, singleLine = true, modifier = Modifier.fillMaxWidth())
                    monitorErr?.let { err ->
                        Text(err, color = MaterialTheme.colorScheme.error, style = MaterialTheme.typography.bodySmall)
                    }
                }
            },
            confirmButton = {
                Button(
                    enabled = !isSavingMonitor,
                    onClick = {
                        if (monitorMac.isBlank()) {
                            monitorErr = "Monitor MAC is required."
                            return@Button
                        }
                        val t = authToken ?: return@Button
                        monitorErr = null
                        isSavingMonitor = true
                        scope.launch {
                            val (ok, err) = SiteFocusApiClient.attachMonitorWithResult(
                                projectId = project.id,
                                mac = monitorMac,
                                uuid = monitorUuid,
                                zoneName = monitorZone,
                                zoneId = monitorZoneId,
                                token = t
                            )
                            isSavingMonitor = false
                            if (ok) {
                                onSetNotice("Attached monitor \${monitorMac.trim().uppercase()}")
                                showAddMonitorDialog = false
                                onSync()
                            } else {
                                monitorErr = err ?: "Failed to attach monitor."
                            }
                        }
                    }
                ) { Text(if (isSavingMonitor) "Attaching..." else "Attach") }
            },
            dismissButton = {
                TextButton(enabled = !isSavingMonitor, onClick = { showAddMonitorDialog = false }) { Text("Cancel") }
            }
        )
    }
}
`,
    },
    {
      path: 'app/src/main/AndroidManifest.xml',
      name: 'AndroidManifest.xml',
      language: 'xml',
      category: 'xml',
      description: 'Standalone Android manifest configured for phones, foldables, and tablets (Zero WebView / Zero WeWeb)',
      content: `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">
    <uses-permission android:name="android.permission.INTERNET" />
    <supports-screens
        android:smallScreens="true"
        android:normalScreens="true"
        android:largeScreens="true"
        android:xlargeScreens="true"
        android:anyDensity="true" />
    <application
        android:allowBackup="true"
        android:icon="@mipmap/ic_launcher"
        android:roundIcon="@mipmap/ic_launcher_round"
        android:label="${config.appName}"
        android:resizeableActivity="true"
        android:supportsRtl="true"
        android:theme="@style/Theme.Material3.DayNight.NoActionBar">
        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:resizeableActivity="true"
            android:windowSoftInputMode="adjustResize"
            android:configChanges="orientation|screenSize|screenLayout|smallestScreenSize|keyboardHidden|keyboard|density">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>
    </application>
</manifest>
`,
    },
    {
      path: 'app/src/main/res/drawable/ic_launcher_background.xml',
      name: 'ic_launcher_background.xml',
      language: 'xml',
      category: 'xml',
      description: 'Adaptive launcher icon background vector fill matching SiteFocus dark canvas',
      content: `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <path
        android:fillColor="${config.logoBgColor || '#0B1218'}"
        android:pathData="M0,0h108v108h-108z" />
</vector>
`,
    },
    {
      path: 'app/src/main/res/drawable/ic_launcher_foreground.xml',
      name: 'ic_launcher_foreground.xml',
      language: 'xml',
      category: 'xml',
      description: 'SiteFocus building logo VectorDrawable used for app launcher icon and welcome screen',
      content: `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <path
        android:fillColor="#00000000"
        android:strokeColor="#FFFFFF"
        android:strokeWidth="5"
        android:strokeLineJoin="round"
        android:strokeLineCap="round"
        android:pathData="M40,74 L40,34 C40,31.5 42,29.5 44.5,29.5 L63.5,29.5 C66,29.5 68,31.5 68,34 L68,74 Z" />
    <path
        android:fillColor="#00000000"
        android:strokeColor="#FFFFFF"
        android:strokeWidth="5"
        android:strokeLineJoin="round"
        android:strokeLineCap="round"
        android:pathData="M40,51 L33.5,51 C31.5,51 30,52.5 30,54.5 L30,74 L40,74" />
    <path
        android:fillColor="#00000000"
        android:strokeColor="#FFFFFF"
        android:strokeWidth="5"
        android:strokeLineJoin="round"
        android:strokeLineCap="round"
        android:pathData="M68,45 L74.5,45 C76.5,45 78,46.5 78,48.5 L78,74 L68,74" />
    <path
        android:fillColor="#00000000"
        android:strokeColor="#FFFFFF"
        android:strokeWidth="4.2"
        android:strokeLineCap="round"
        android:pathData="M49,39 L59,39 M49,48 L59,48 M49,57 L59,57 M49,66 L59,66" />
</vector>
`,
    },
    {
      path: 'app/src/main/res/mipmap-anydpi-v26/ic_launcher.xml',
      name: 'ic_launcher.xml',
      language: 'xml',
      category: 'xml',
      description: 'Adaptive Android app launcher icon definition',
      content: `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@drawable/ic_launcher_background" />
    <foreground android:drawable="@drawable/ic_launcher_foreground" />
</adaptive-icon>
`,
    },
    {
      path: 'app/src/main/res/mipmap-anydpi-v26/ic_launcher_round.xml',
      name: 'ic_launcher_round.xml',
      language: 'xml',
      category: 'xml',
      description: 'Adaptive Android round app launcher icon definition',
      content: `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@drawable/ic_launcher_background" />
    <foreground android:drawable="@drawable/ic_launcher_foreground" />
</adaptive-icon>
`,
    },
    {
      path: 'app/build.gradle.kts',
      name: 'app/build.gradle.kts',
      language: 'kotlin',
      category: 'gradle',
      description: 'Jetpack Compose + Material 3 Gradle build configuration for SDK 35 & Play Store AAB release',
      content: `plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
    id("org.jetbrains.kotlin.plugin.compose")
}

android {
    namespace = "${config.packageName}"
    compileSdk = 35

    defaultConfig {
        applicationId = "${config.packageName}"
        minSdk = 26
        targetSdk = 35
        versionCode = 1
        versionName = "1.0.0"
    }

    signingConfigs {
        create("release") {
            val keystorePath = System.getenv("ANDROID_KEYSTORE_PATH")
            if (!keystorePath.isNullOrBlank()) {
                storeFile = file(keystorePath)
                storePassword = System.getenv("ANDROID_KEYSTORE_PASSWORD")
                keyAlias = System.getenv("ANDROID_KEY_ALIAS")
                keyPassword = System.getenv("ANDROID_KEY_PASSWORD")
            }
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
            if (!System.getenv("ANDROID_KEYSTORE_PATH").isNullOrBlank()) {
                signingConfig = signingConfigs.getByName("release")
            }
        }
    }

    buildFeatures {
        compose = true
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions {
        jvmTarget = "17"
    }
}

dependencies {
    implementation(platform("androidx.compose:compose-bom:2024.10.01"))
    implementation("androidx.compose.ui:ui")
    implementation("androidx.compose.material3:material3")
    implementation("androidx.activity:activity-compose:1.9.3")
    implementation("com.google.android.material:material:1.12.0")
}
`,
    },
    {
      path: 'app/proguard-rules.pro',
      name: 'app/proguard-rules.pro',
      language: 'text',
      category: 'config',
      description: 'ProGuard / R8 keep rules for Play Store release builds',
      content: `-keep class ${config.packageName}.** { *; }
`,
    },
    {
      path: 'build.gradle.kts',
      name: 'build.gradle.kts',
      language: 'kotlin',
      category: 'gradle',
      description: 'Root Android Gradle Plugin & Kotlin 2.0 plugin declarations',
      content: `plugins {
    id("com.android.application") version "8.7.2" apply false
    id("org.jetbrains.kotlin.android") version "2.0.21" apply false
    id("org.jetbrains.kotlin.plugin.compose") version "2.0.21" apply false
}
`,
    },
    {
      path: 'gradle.properties',
      name: 'gradle.properties',
      language: 'properties',
      category: 'gradle',
      description: 'Gradle JVM and AndroidX flags required by Jetpack Compose',
      content: `org.gradle.jvmargs=-Xmx2048m -Dfile.encoding=UTF-8
android.useAndroidX=true
android.enableJetifier=false
kotlin.code.style=official
`,
    },
    {
      path: 'settings.gradle.kts',
      name: 'settings.gradle.kts',
      language: 'kotlin',
      category: 'gradle',
      description: 'Root settings.gradle.kts for standalone Android app',
      content: `pluginManagement {
    repositories { google(); mavenCentral(); gradlePluginPortal() }
}
dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories { google(); mavenCentral() }
}
rootProject.name = "${config.appName.replace(/\s+/g, '')}"
include(":app")
`,
    },
  ];
}
