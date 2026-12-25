export const SITEFOCUS_XANO_BASE = 'https://x750-avvm-nhku.n7c.xano.io';

export const XANO_API_GROUPS = {
  auth: `${SITEFOCUS_XANO_BASE}/api:EaybRsuc`,
  projects: `${SITEFOCUS_XANO_BASE}/api:4W3R5mET`,
  workforce: `${SITEFOCUS_XANO_BASE}/api:mO-ilkMd`,
  platformOrgs: `${SITEFOCUS_XANO_BASE}/api:PxVp1KHb`,
  options: `${SITEFOCUS_XANO_BASE}/api:Y6ojz5c6`,
  publicOrgs: `${SITEFOCUS_XANO_BASE}/api:yRIKOQR9`,
  sms: `${SITEFOCUS_XANO_BASE}/api:xcZgO_th`,
} as const;

export const SITEFOCUS_ENDPOINTS = {
  // Auth (api:EaybRsuc)
  login: `${XANO_API_GROUPS.auth}/auth/login_v2`,
  signup: `${XANO_API_GROUPS.auth}/auth/signup_v2`,
  me: `${XANO_API_GROUPS.auth}/auth/me_v2`,
  logout: `${XANO_API_GROUPS.auth}/auth/logout_v2`,
  ping: `${XANO_API_GROUPS.auth}/auth/ping`,
  forgotPassword: `${XANO_API_GROUPS.auth}/auth/forgot-password`,
  resetPassword: `${XANO_API_GROUPS.auth}/auth/reset-password`,

  // Projects & Overview (api:4W3R5mET)
  // Note: Live Xano returns accessible projects on GET /api:EaybRsuc/auth/me_v2 (me.projects / me.projects_by_id).
  createProject: `${XANO_API_GROUPS.projects}/projects_v2`,
  projectOverview: (projectId: number | string) =>
    `${XANO_API_GROUPS.projects}/projects/${projectId}/overview`,
  overviewCurrent: (projectId: number | string) =>
    `${XANO_API_GROUPS.projects}/projects/${projectId}/overview/current`,
  overviewTodayStats: (projectId: number | string) =>
    `${XANO_API_GROUPS.projects}/projects/${projectId}/overview/today_stats`,

  // Workforce Trends & Reports (api:mO-ilkMd)
  workforceAnalytics: (projectId: number | string) =>
    `${XANO_API_GROUPS.workforce}/projects/${projectId}/workforce-analytics`,
  workforceSummary: (projectId: number | string) =>
    `${XANO_API_GROUPS.workforce}/projects/${projectId}/workforce-analytics/summary`,
  workforceReportDetail: (projectId: number | string, reportId: number | string) =>
    `${XANO_API_GROUPS.workforce}/projects/${projectId}/workforce-analytics/reports/${reportId}`,
  roomWorkers: (projectId: number | string, reportId: number | string) =>
    `${XANO_API_GROUPS.workforce}/projects/${projectId}/workforce-analytics/reports/${reportId}/workers`,

  // Workers, Badges & Locator (api:mO-ilkMd, api:Y6ojz5c6)
  projectWorkers: (projectId: number | string) =>
    `${XANO_API_GROUPS.workforce}/projects/${projectId}/workforce-analytics/workers`,
  createWorker: (projectId: number | string) =>
    `${XANO_API_GROUPS.workforce}/projects/${projectId}/workforce-analytics/workers/create`,
  editProjectWorker: (projectId: number | string, workerId: number | string) =>
    `${XANO_API_GROUPS.workforce}/projects/${projectId}/workforce-analytics/workers/${workerId}`,
  editGlobalWorker: (workerId: number | string) =>
    `${XANO_API_GROUPS.workforce}/workers/${workerId}`,
  unassignWorker: (projectId: number | string, workerId: number | string) =>
    `${XANO_API_GROUPS.workforce}/projects/${projectId}/workforce-analytics/workers/${workerId}/unassign`,
  bulkUploadWorkers: (projectId: number | string) =>
    `${XANO_API_GROUPS.workforce}/projects/${projectId}/workforce-analytics/workers/bulk_upload`,
  bulkUploadTemplate: (projectId: number | string) =>
    `${XANO_API_GROUPS.workforce}/projects/${projectId}/workforce-analytics/workers/bulk_upload_template`,
  locateWorkers: (projectId: number | string) =>
    `${XANO_API_GROUPS.workforce}/projects/${projectId}/workforce-analytics/workers/locator`,
  workerTrail: (projectId: number | string, workerId: number | string) =>
    `${XANO_API_GROUPS.workforce}/projects/${projectId}/workforce-analytics/workers/${workerId}/trail`,
  projectBadges: (projectId: number | string) =>
    `${XANO_API_GROUPS.workforce}/projects/${projectId}/workforce-analytics/badges`,
  createBadge: (projectId: number | string) =>
    `${XANO_API_GROUPS.workforce}/projects/${projectId}/workforce-analytics/badges/create`,
  assignBadge: (projectId: number | string, badgeId: number | string) =>
    `${XANO_API_GROUPS.workforce}/projects/${projectId}/workforce-analytics/badges/${badgeId}/assign`,
  unassignBadge: (projectId: number | string, badgeId: number | string) =>
    `${XANO_API_GROUPS.workforce}/projects/${projectId}/workforce-analytics/badges/${badgeId}/unassign`,
  trades: `${XANO_API_GROUPS.options}/trades`,

  // Organizations (api:4W3R5mET, api:PxVp1KHb, api:Y6ojz5c6)
  projectOrganizations: (projectId: number | string) =>
    `${XANO_API_GROUPS.projects}/projects/${projectId}/organizations`,
  projectOrganizationById: (projectId: number | string, orgId: number | string) =>
    `${XANO_API_GROUPS.projects}/projects/${projectId}/organizations/${orgId}`,
  orgWorkerCounts: (projectId: number | string) =>
    `${XANO_API_GROUPS.projects}/projects/${projectId}/organizations/worker_counts`,
  platformOrganizations: `${XANO_API_GROUPS.platformOrgs}/organizations`,
  globalOrganizationById: (orgId: number | string) =>
    `${XANO_API_GROUPS.platformOrgs}/organizations/${orgId}`,
  divisions: `${XANO_API_GROUPS.options}/divisions`,
  publicOrganizations: `${XANO_API_GROUPS.publicOrgs}/public/organizations`,

  // Monitors & Group Message (api:mO-ilkMd, api:xcZgO_th)
  monitors: (projectId: number | string) =>
    `${XANO_API_GROUPS.workforce}/projects/${projectId}/workforce-analytics/monitors`,
  attachMonitor: (projectId: number | string) =>
    `${XANO_API_GROUPS.workforce}/projects/${projectId}/workforce-analytics/monitors/attach`,
  startSmsJob: `${XANO_API_GROUPS.sms}/start_sms_job`,
  smsJobStatus: `${XANO_API_GROUPS.sms}/get_sms_job_status`,
} as const;

export interface XanoAuthResponse {
  authToken?: string;
  accessToken?: string;
  token?: string;
}

export interface XanoRoleEntry {
  role_key?: string;
  role?: string;
  name?: string;
  scope?: string;
  project_id?: number | string;
  organization_id?: number | string;
}

export interface XanoUserProfile {
  id?: number;
  name?: string;
  full_name?: string;
  display_name?: string;
  first_name?: string;
  last_name?: string;
  email?: string;
  role?: string;
  is_admin?: boolean;
  organization_id?: number;
  user?: {
    id?: number;
    name?: string;
    full_name?: string;
    display_name?: string;
    first_name?: string;
    last_name?: string;
    email?: string;
    role?: string;
    is_admin?: boolean;
    organization_id?: number;
  };
  roles?: Array<XanoRoleEntry | string>;
  projects?: Array<Record<string, unknown>>;
  projects_by_id?: Record<string, unknown>;
  me_response?: Omit<XanoUserProfile, 'me_response'>;
}

function buildUrl(base: string, params?: Record<string, string | number | boolean | undefined | null>): string {
  if (!params) return base;
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && String(v) !== '') {
      qs.set(k, String(v));
    }
  });
  const s = qs.toString();
  return s ? `${base}?${s}` : base;
}

async function xanoRequest<T = unknown>(
  url: string,
  options: {
    method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
    token?: string | null;
    body?: unknown;
    params?: Record<string, string | number | boolean | undefined | null>;
  } = {}
): Promise<T> {
  const { method = 'GET', token, body, params } = options;
  const targetUrl = buildUrl(url, params);
  const headers: Record<string, string> = {};
  if (!(body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch(targetUrl, {
    method,
    headers,
    body: body instanceof FormData ? body : body !== undefined ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    let message = `Request failed (${res.status})`;
    try {
      const parsed = JSON.parse(errText) as { message?: string; code?: string };
      if (parsed?.message) message = parsed.message;
    } catch {
      if (errText) message = errText;
    }
    throw new Error(message);
  }
  const text = await res.text();
  if (!text) return {} as T;
  try {
    return JSON.parse(text) as T;
  } catch {
    return { csv: text, raw: text } as unknown as T;
  }
}

/**
 * Unwraps Xano responses that may be returned either as a raw array `[...]`
 * or wrapped inside `{ items: [...] }`, `{ data: [...] }`, `{ results: [...] }`, etc.
 */
export function unwrapXanoList(
  payload: unknown,
  candidateKeys: string[] = ['items', 'data', 'results', 'records', 'rows', 'list']
): Array<Record<string, unknown>> {
  if (Array.isArray(payload)) {
    return payload.filter((r): r is Record<string, unknown> => Boolean(r && typeof r === 'object'));
  }
  if (payload && typeof payload === 'object') {
    const obj = payload as Record<string, unknown>;
    for (const key of candidateKeys) {
      if (Array.isArray(obj[key])) {
        return (obj[key] as unknown[]).filter(
          (r): r is Record<string, unknown> => Boolean(r && typeof r === 'object')
        );
      }
    }
  }
  return [];
}

export function extractImageUrl(val: unknown): string | undefined {
  if (!val) return undefined;
  if (typeof val === 'string' && val.trim()) return val.trim();
  if (typeof val === 'object') {
    const obj = val as Record<string, unknown>;
    const raw = obj.url || obj.path || obj.src;
    if (typeof raw === 'string' && raw.trim()) return raw.trim();
  }
  return undefined;
}

export function firstNonEmptyString(...values: unknown[]): string | undefined {
  for (const v of values) {
    if (typeof v === 'string') {
      const trimmed = v.trim();
      if (trimmed && trimmed.toLowerCase() !== 'null') return trimmed;
    }
  }
  return undefined;
}

export function unwrapMePayload(me: XanoUserProfile | null | undefined): XanoUserProfile | undefined {
  if (!me || typeof me !== 'object') return undefined;
  if (me.me_response && typeof me.me_response === 'object') {
    return me.me_response;
  }
  return me;
}

export function extractMeUserDisplayName(me: XanoUserProfile | null | undefined, fallback: string): string {
  const root = unwrapMePayload(me);
  if (!root) return fallback;
  const u = root.user && typeof root.user === 'object' ? root.user : me?.user && typeof me.user === 'object' ? me.user : undefined;
  return (
    firstNonEmptyString(
      u?.display_name,
      u?.full_name,
      [u?.first_name, u?.last_name].filter(Boolean).join(' ').trim(),
      u?.name,
      root.display_name,
      root.full_name,
      root.name,
      [root.first_name, root.last_name].filter(Boolean).join(' ').trim(),
      me?.display_name,
      me?.full_name,
      me?.name
    ) || fallback
  );
}

export function extractMeProjects(me: XanoUserProfile | null | undefined): Array<Record<string, unknown>> {
  const root = unwrapMePayload(me);
  if (!root) return [];
  if (Array.isArray(root.projects)) {
    return root.projects.filter((p): p is Record<string, unknown> => Boolean(p && typeof p === 'object'));
  }
  if (Array.isArray(me?.projects)) {
    return me.projects.filter((p): p is Record<string, unknown> => Boolean(p && typeof p === 'object'));
  }
  const byId = root.projects_by_id ?? me?.projects_by_id;
  if (byId && typeof byId === 'object' && !Array.isArray(byId)) {
    return Object.values(byId).filter(
      (p): p is Record<string, unknown> =>
        Boolean(
          p &&
            typeof p === 'object' &&
            !Array.isArray(p) &&
            ('project_name' in p || 'name' in p || 'project_id' in p || 'id' in p)
        )
    );
  }
  return [];
}

export function extractOwnerOrganizationId(me: XanoUserProfile | null | undefined): number | undefined {
  const root = unwrapMePayload(me);
  if (!root) return undefined;
  const direct = Number(
    root.user?.organization_id ??
      root.organization_id ??
      me?.user?.organization_id ??
      me?.organization_id
  );
  if (direct > 0) return direct;
  const roles = Array.isArray(root.roles) ? root.roles : Array.isArray(me?.roles) ? me.roles : [];
  for (const r of roles) {
    if (r && typeof r === 'object' && r.organization_id) {
      const num = Number(r.organization_id);
      if (num > 0) return num;
    }
  }
  for (const p of extractMeProjects(me)) {
    const num = Number(p.owner_organization ?? p.owner_organization_id ?? p.organization_id);
    if (num > 0) return num;
  }
  return undefined;
}

const ROLE_RANK: Record<string, number> = {
  project_viewer: 40,
  project_user: 50,
  project_admin: 60,
  platform_admin: 80,
  superadmin: 100,
};

export function hasXanoAdminRole(
  me: XanoUserProfile | null | undefined,
  projectId?: number | string | null
): boolean {
  const root = unwrapMePayload(me);
  if (!root) return false;
  if (root.is_admin === true || root.user?.is_admin === true || me?.is_admin === true || me?.user?.is_admin === true) {
    return true;
  }
  const legacyRole = String(root.role ?? root.user?.role ?? me?.role ?? me?.user?.role ?? '').toLowerCase();
  if (legacyRole.includes('admin') || legacyRole.includes('super')) return true;

  const roles = Array.isArray(root.roles) ? root.roles : Array.isArray(me?.roles) ? me.roles : [];
  if (roles.length > 0) {
    const matched = roles.some((entry) => {
      if (typeof entry === 'string') {
        const key = entry.toLowerCase();
        return (ROLE_RANK[key] ?? 0) >= 60 || key.includes('admin') || key.includes('super');
      }
      if (!entry || typeof entry !== 'object') return false;
      const key = String(entry.role_key ?? entry.role ?? entry.name ?? '').toLowerCase();
      const rank = ROLE_RANK[key] ?? (key.includes('admin') || key.includes('super') ? 80 : 0);
      if (rank < 60) return false;
      if (projectId == null || projectId === 0 || entry.scope === 'platform' || rank >= 80 || !entry.project_id) {
        return true;
      }
      return String(entry.project_id) === String(projectId);
    });
    if (matched) return true;
  }

  return false;
}

export const siteFocusApi = {
  login: (email: string, password: string) =>
    xanoRequest<XanoAuthResponse>(SITEFOCUS_ENDPOINTS.login, {
      method: 'POST',
      body: { email, password },
    }),

  signup: (payload: { name?: string; email: string; password: string }) =>
    xanoRequest<XanoAuthResponse>(SITEFOCUS_ENDPOINTS.signup, {
      method: 'POST',
      body: payload,
    }),

  resetPassword: (email: string) =>
    xanoRequest<Record<string, unknown>>(SITEFOCUS_ENDPOINTS.forgotPassword, {
      method: 'POST',
      body: { email },
    }),

  getMe: (token: string) =>
    xanoRequest<XanoUserProfile>(SITEFOCUS_ENDPOINTS.me, { token }),

  logout: (token: string) =>
    xanoRequest(SITEFOCUS_ENDPOINTS.logout, { method: 'POST', token }),

  ping: (token: string) =>
    xanoRequest<Record<string, unknown>>(SITEFOCUS_ENDPOINTS.ping, { method: 'POST', token }),

  getProjects: async (token: string) => {
    const me = await xanoRequest<XanoUserProfile>(SITEFOCUS_ENDPOINTS.me, { token });
    return extractMeProjects(me);
  },

  createProject: (payload: Record<string, unknown>, token: string) =>
    xanoRequest<Record<string, unknown>>(SITEFOCUS_ENDPOINTS.createProject, {
      method: 'POST',
      token,
      body: payload,
    }),

  getProjectOverview: (projectId: number | string, token: string) =>
    xanoRequest<Record<string, unknown>>(SITEFOCUS_ENDPOINTS.projectOverview(projectId), { token }),

  getOverviewCurrent: (projectId: number | string, token: string) =>
    xanoRequest<Record<string, unknown>>(SITEFOCUS_ENDPOINTS.overviewCurrent(projectId), { token }),

  getOverviewTodayStats: (projectId: number | string, token: string) =>
    xanoRequest<Record<string, unknown>>(SITEFOCUS_ENDPOINTS.overviewTodayStats(projectId), { token }),

  getWorkforceAnalytics: (
    projectId: number | string,
    token: string,
    params?: Record<string, string | number | undefined>
  ) =>
    xanoRequest<Record<string, unknown>>(SITEFOCUS_ENDPOINTS.workforceAnalytics(projectId), {
      token,
      params,
    }),

  getWorkforceSummary: (
    projectId: number | string,
    token: string,
    params?: Record<string, string | number | undefined>
  ) =>
    xanoRequest<Record<string, unknown>>(SITEFOCUS_ENDPOINTS.workforceSummary(projectId), {
      token,
      params,
    }),

  getWorkforceReportDetail: (
    projectId: number | string,
    reportId: number | string,
    token: string
  ) =>
    xanoRequest<Record<string, unknown>>(SITEFOCUS_ENDPOINTS.workforceReportDetail(projectId, reportId), {
      token,
    }),

  getRoomWorkers: (
    projectId: number | string,
    reportId: number | string,
    token: string
  ) =>
    xanoRequest<unknown>(SITEFOCUS_ENDPOINTS.roomWorkers(projectId, reportId), {
      token,
    }),

  getWorkers: (projectId: number | string, token: string) =>
    xanoRequest<unknown>(SITEFOCUS_ENDPOINTS.projectWorkers(projectId), { token }),

  createWorker: (projectId: number | string, payload: Record<string, unknown>, token: string) =>
    xanoRequest<Record<string, unknown>>(SITEFOCUS_ENDPOINTS.createWorker(projectId), {
      method: 'POST',
      token,
      body: payload,
    }),

  editProjectWorker: (
    projectId: number | string,
    workerId: number | string,
    payload: Record<string, unknown>,
    token: string
  ) =>
    xanoRequest<Record<string, unknown>>(SITEFOCUS_ENDPOINTS.editProjectWorker(projectId, workerId), {
      method: 'PATCH',
      token,
      body: payload,
    }),

  editGlobalWorker: (
    workerId: number | string,
    payload: Record<string, unknown>,
    token: string
  ) =>
    xanoRequest<Record<string, unknown>>(SITEFOCUS_ENDPOINTS.editGlobalWorker(workerId), {
      method: 'PATCH',
      token,
      body: payload,
    }),

  unassignWorker: (
    projectId: number | string,
    workerId: number | string,
    token: string
  ) =>
    xanoRequest<Record<string, unknown>>(SITEFOCUS_ENDPOINTS.unassignWorker(projectId, workerId), {
      method: 'POST',
      token,
    }),

  getWorkerTrail: (
    projectId: number | string,
    workerId: number | string,
    token: string
  ) =>
    xanoRequest<unknown>(SITEFOCUS_ENDPOINTS.workerTrail(projectId, workerId), { token }),

  bulkUploadWorkers: (projectId: number | string, payload: Record<string, unknown> | FormData, token: string) =>
    xanoRequest<Record<string, unknown>>(SITEFOCUS_ENDPOINTS.bulkUploadWorkers(projectId), {
      method: 'POST',
      token,
      body: payload,
    }),

  getBulkUploadTemplate: (projectId: number | string, token: string) =>
    xanoRequest<unknown>(SITEFOCUS_ENDPOINTS.bulkUploadTemplate(projectId), { token }),

  locateWorkers: (
    projectId: number | string,
    token: string,
    params?: Record<string, string | number | undefined>
  ) => {
    const normalized = params
      ? {
          ...params,
          q: params.q ?? params.search,
        }
      : undefined;
    if (normalized && 'search' in normalized) delete normalized.search;
    return xanoRequest<unknown>(SITEFOCUS_ENDPOINTS.locateWorkers(projectId), {
      token,
      params: normalized,
    });
  },

  getBadges: (projectId: number | string, token: string) =>
    xanoRequest<unknown>(SITEFOCUS_ENDPOINTS.projectBadges(projectId), { token }),

  createBadge: (projectId: number | string, payload: Record<string, unknown>, token: string) =>
    xanoRequest<Record<string, unknown>>(SITEFOCUS_ENDPOINTS.createBadge(projectId), {
      method: 'POST',
      token,
      body: payload,
    }),

  assignBadge: (
    projectId: number | string,
    badgeId: number | string,
    payload: Record<string, unknown>,
    token: string
  ) =>
    xanoRequest<Record<string, unknown>>(SITEFOCUS_ENDPOINTS.assignBadge(projectId, badgeId), {
      method: 'POST',
      token,
      body: payload,
    }),

  unassignBadge: (
    projectId: number | string,
    badgeId: number | string,
    token: string
  ) =>
    xanoRequest<Record<string, unknown>>(SITEFOCUS_ENDPOINTS.unassignBadge(projectId, badgeId), {
      method: 'POST',
      token,
    }),

  getTrades: (token: string) =>
    xanoRequest<unknown>(SITEFOCUS_ENDPOINTS.trades, { token }),

  getDivisions: (token: string) =>
    xanoRequest<unknown>(SITEFOCUS_ENDPOINTS.divisions, { token }),

  getProjectOrganizations: (
    projectId: number | string,
    token: string,
    params?: Record<string, string | number | boolean | undefined>
  ) =>
    xanoRequest<unknown>(SITEFOCUS_ENDPOINTS.projectOrganizations(projectId), { token, params }),

  getOrgWorkerCounts: (projectId: number | string, token: string) =>
    xanoRequest<unknown>(SITEFOCUS_ENDPOINTS.orgWorkerCounts(projectId), { token }),

  addOrganization: (projectId: number | string, payload: Record<string, unknown>, token: string) =>
    xanoRequest<Record<string, unknown>>(SITEFOCUS_ENDPOINTS.projectOrganizations(projectId), {
      method: 'POST',
      token,
      body: payload,
    }),

  updateProjectOrganization: (
    projectId: number | string,
    orgId: number | string,
    payload: Record<string, unknown>,
    token: string
  ) =>
    xanoRequest<Record<string, unknown>>(SITEFOCUS_ENDPOINTS.projectOrganizationById(projectId, orgId), {
      method: 'PATCH',
      token,
      body: payload,
    }),

  removeProjectOrganization: (projectId: number | string, orgId: number | string, token: string) =>
    xanoRequest(SITEFOCUS_ENDPOINTS.projectOrganizationById(projectId, orgId), {
      method: 'DELETE',
      token,
    }),

  getPlatformOrganizations: (token: string) =>
    xanoRequest<unknown>(SITEFOCUS_ENDPOINTS.platformOrganizations, { token }),

  getGlobalOrganization: (orgId: number | string, token: string) =>
    xanoRequest<Record<string, unknown>>(SITEFOCUS_ENDPOINTS.globalOrganizationById(orgId), { token }),

  updateGlobalOrganization: (
    orgId: number | string,
    payload: Record<string, unknown>,
    token: string
  ) =>
    xanoRequest<Record<string, unknown>>(SITEFOCUS_ENDPOINTS.globalOrganizationById(orgId), {
      method: 'PATCH',
      token,
      body: payload,
    }),

  getPublicOrganizations: (token?: string | null) =>
    xanoRequest<unknown>(SITEFOCUS_ENDPOINTS.publicOrganizations, { token }),

  getMonitors: (projectId: number | string, token: string) =>
    xanoRequest<unknown>(SITEFOCUS_ENDPOINTS.monitors(projectId), { token }),

  attachMonitor: (projectId: number | string, payload: Record<string, unknown>, token: string) => {
    const normalized = {
      ...payload,
      serial_number: payload.serial_number ?? payload.mac_address ?? payload.mac,
      auth_uuid: payload.auth_uuid ?? payload.uuid,
      room_name: payload.room_name ?? payload.zone_name,
      room_id: payload.room_id ?? payload.zone_id,
      protocol_version: payload.protocol_version ?? 2,
    };
    return xanoRequest<Record<string, unknown>>(SITEFOCUS_ENDPOINTS.attachMonitor(projectId), {
      method: 'POST',
      token,
      body: normalized,
    });
  },

  startSmsJob: (payload: Record<string, unknown> | FormData, token: string) => {
    let body = payload;
    if (payload instanceof FormData) {
      if (!payload.has('timeframe_key') && payload.has('audience')) {
        payload.append('timeframe_key', String(payload.get('audience') || '24h'));
      }
    } else {
      body = {
        ...payload,
        timeframe_key: payload.timeframe_key ?? payload.audience ?? '24h',
      };
    }
    return xanoRequest<Record<string, unknown>>(SITEFOCUS_ENDPOINTS.startSmsJob, {
      method: 'POST',
      token,
      body,
    });
  },

  getSmsJobStatus: (jobId: string | number, token: string) =>
    xanoRequest<Record<string, unknown>>(SITEFOCUS_ENDPOINTS.smsJobStatus, {
      token,
      params: { job_id: jobId },
    }),
};
