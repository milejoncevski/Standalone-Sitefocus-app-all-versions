package app.sitefocus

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
            throw IllegalStateException("HTTP ${conn.responseCode}: $detail".trim())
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
            "${SiteFocusEndpoints.locateWorkers(projectId)}?q=${java.net.URLEncoder.encode(search.trim(), "UTF-8")}"
        }
        unwrapJsonArray(request(url, token = token))
    }.getOrNull()

    suspend fun fetchBulkUploadTemplateWithResult(projectId: Int, token: String): Pair<String, String?> = try {
        val raw = request(SiteFocusEndpoints.bulkUploadTemplate(projectId), token = token).trim()
        val csvText = if (raw.startsWith("{")) {
            val obj = JSONObject(raw)
            obj.safeString("csv", "template", "raw").ifBlank {
                "first_name,last_name,email,phone,organization,title,badge_mac\n"
            }
        } else if (raw.isNotBlank()) {
            raw
        } else {
            "first_name,last_name,email,phone,organization,title,badge_mac\n"
        }
        csvText to null
    } catch (e: Exception) {
        "first_name,last_name,email,phone,organization,title,badge_mac\n" to (e.message ?: "Failed to load CSV template.")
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
        unwrapJsonArray(request("${SiteFocusEndpoints.projectOrgs(projectId)}?include_removed=true", token = token))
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
        JSONObject(request("${SiteFocusEndpoints.SMS_JOB_STATUS}?job_id=$jobId", token = token))
    }.getOrNull()
}
