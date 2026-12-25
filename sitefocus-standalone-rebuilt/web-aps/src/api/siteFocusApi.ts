export const XANO_BASE = 'https://x750-avvm-nhku.n7c.xano.io';

export const ENDPOINTS = {
  login: `${XANO_BASE}/api:EaybRsuc/auth/login_v2`,
  signup: `${XANO_BASE}/api:EaybRsuc/auth/signup_v2`,
  me: `${XANO_BASE}/api:EaybRsuc/auth/me_v2`,
  logout: `${XANO_BASE}/api:EaybRsuc/auth/logout_v2`,
  ping: `${XANO_BASE}/api:EaybRsuc/auth/ping`,
  forgotPassword: `${XANO_BASE}/api:EaybRsuc/auth/forgot-password`,
  resetPassword: `${XANO_BASE}/api:EaybRsuc/auth/reset-password`,
  createProject: `${XANO_BASE}/api:4W3R5mET/projects_v2`,
  overview: (id: string | number) => `${XANO_BASE}/api:4W3R5mET/projects/${id}/overview`,
  overviewCurrent: (id: string | number) => `${XANO_BASE}/api:4W3R5mET/projects/${id}/overview/current`,
  overviewToday: (id: string | number) => `${XANO_BASE}/api:4W3R5mET/projects/${id}/overview/today_stats`,
  workforceAnalytics: (id: string | number) => `${XANO_BASE}/api:mO-ilkMd/projects/${id}/workforce-analytics`,
  workforceSummary: (id: string | number) => `${XANO_BASE}/api:mO-ilkMd/projects/${id}/workforce-analytics/summary`,
  reportDetail: (id: string | number, reportId: string | number) => `${XANO_BASE}/api:mO-ilkMd/projects/${id}/workforce-analytics/reports/${reportId}`,
  roomWorkers: (id: string | number, reportId: string | number) => `${XANO_BASE}/api:mO-ilkMd/projects/${id}/workforce-analytics/reports/${reportId}/workers`,
  workers: (id: string | number) => `${XANO_BASE}/api:mO-ilkMd/projects/${id}/workforce-analytics/workers`,
  createWorker: (id: string | number) => `${XANO_BASE}/api:mO-ilkMd/projects/${id}/workforce-analytics/workers/create`,
  editProjectWorker: (id: string | number, workerId: string | number) => `${XANO_BASE}/api:mO-ilkMd/projects/${id}/workforce-analytics/workers/${workerId}`,
  editGlobalWorker: (workerId: string | number) => `${XANO_BASE}/api:mO-ilkMd/workers/${workerId}`,
  unassignWorker: (id: string | number, workerId: string | number) => `${XANO_BASE}/api:mO-ilkMd/projects/${id}/workforce-analytics/workers/${workerId}/unassign`,
  workerTrail: (id: string | number, workerId: string | number) => `${XANO_BASE}/api:mO-ilkMd/projects/${id}/workforce-analytics/workers/${workerId}/trail`,
  bulkUploadWorkers: (id: string | number) => `${XANO_BASE}/api:mO-ilkMd/projects/${id}/workforce-analytics/workers/bulk_upload`,
  bulkUploadTemplate: (id: string | number) => `${XANO_BASE}/api:mO-ilkMd/projects/${id}/workforce-analytics/workers/bulk_upload_template`,
  locateWorkers: (id: string | number) => `${XANO_BASE}/api:mO-ilkMd/projects/${id}/workforce-analytics/workers/locator`,
  badges: (id: string | number) => `${XANO_BASE}/api:mO-ilkMd/projects/${id}/workforce-analytics/badges`,
  createBadge: (id: string | number) => `${XANO_BASE}/api:mO-ilkMd/projects/${id}/workforce-analytics/badges/create`,
  assignBadge: (id: string | number, badgeId: string | number) => `${XANO_BASE}/api:mO-ilkMd/projects/${id}/workforce-analytics/badges/${badgeId}/assign`,
  unassignBadge: (id: string | number, badgeId: string | number) => `${XANO_BASE}/api:mO-ilkMd/projects/${id}/workforce-analytics/badges/${badgeId}/unassign`,
  trades: `${XANO_BASE}/api:Y6ojz5c6/trades`,
  divisions: `${XANO_BASE}/api:Y6ojz5c6/divisions`,
  orgs: (id: string | number) => `${XANO_BASE}/api:4W3R5mET/projects/${id}/organizations`,
  orgById: (id: string | number, orgId: string | number) => `${XANO_BASE}/api:4W3R5mET/projects/${id}/organizations/${orgId}`,
  orgWorkerCounts: (id: string | number) => `${XANO_BASE}/api:4W3R5mET/projects/${id}/organizations/worker_counts`,
  platformOrgs: `${XANO_BASE}/api:PxVp1KHb/organizations`,
  globalOrgById: (orgId: string | number) => `${XANO_BASE}/api:PxVp1KHb/organizations/${orgId}`,
  publicOrgs: `${XANO_BASE}/api:yRIKOQR9/public/organizations`,
  monitors: (id: string | number) => `${XANO_BASE}/api:mO-ilkMd/projects/${id}/workforce-analytics/monitors`,
  attachMonitor: (id: string | number) => `${XANO_BASE}/api:mO-ilkMd/projects/${id}/workforce-analytics/monitors/attach`,
  startSmsJob: `${XANO_BASE}/api:xcZgO_th/start_sms_job`,
  smsJobStatus: `${XANO_BASE}/api:xcZgO_th/get_sms_job_status`,
};

export async function xanoFetch(url: string, method = 'GET', token?: string | null, body?: unknown) {
  const headers: Record<string, string> = {};
  if (!(body instanceof FormData)) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(url, {
    method,
    headers,
    body: body instanceof FormData ? body : body !== undefined ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  if (!res.ok) {
    try {
      const errObj = JSON.parse(text);
      if (errObj?.message) throw new Error(`HTTP ${res.status}: ${errObj.message}`);
    } catch (e) {
      if (e instanceof Error && e.message.startsWith('HTTP ')) throw e;
    }
    throw new Error(`HTTP ${res.status}${text ? `: ${text}` : ''}`);
  }
  if (!text) return {};
  try { return JSON.parse(text); } catch { return { csv: text }; }
}

export function parseCsvWorkersToRows(csvText: string): Record<string, unknown>[] {
  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (!lines.length) return [];
  const firstLower = lines[0].toLowerCase();
  const hasHeader = firstLower.includes('first') || firstLower.includes('name') || firstLower.includes('mac');
  const dataLines = hasHeader ? lines.slice(1) : lines;
  const rows: Record<string, unknown>[] = [];
  for (const row of dataLines) {
    const cols = row.split(',').map((c) => c.trim());
    const first_name = cols[0] ?? '';
    const last_name = cols[1] ?? '';
    if (!first_name && !last_name) continue;
    const item: Record<string, unknown> = {
      first_name,
      last_name,
      email: cols[2] ?? '',
      phone: cols[3] ?? '',
      organization: cols[4] || 'VADD',
      title: cols[5] ?? '',
    };
    if (cols[6]) item.badge_mac = cols[6].toUpperCase();
    rows.push(item);
  }
  return rows;
}

export function unwrapList(res: unknown, keys = ['items', 'data', 'results', 'workers', 'organizations', 'monitors', 'projects', 'badges', 'trail']): any[] {
  if (Array.isArray(res)) return res;
  if (res && typeof res === 'object') {
    const obj = res as Record<string, unknown>;
    for (const k of keys) {
      if (Array.isArray(obj[k])) return obj[k] as any[];
    }
  }
  return [];
}

export function unwrapMePayload(me: any): any {
  if (!me || typeof me !== 'object') return me;
  return me.me_response && typeof me.me_response === 'object' ? me.me_response : me;
}

export function extractMeProjects(me: any): any[] {
  const root = unwrapMePayload(me);
  if (!root || typeof root !== 'object') return [];
  if (Array.isArray(root.projects)) return root.projects;
  if (Array.isArray(me?.projects)) return me.projects;
  const byId = root.projects_by_id ?? me?.projects_by_id;
  if (byId && typeof byId === 'object' && !Array.isArray(byId)) {
    return Object.values(byId).filter(
      (p: any) => p && typeof p === 'object' && !Array.isArray(p) && ('project_name' in p || 'name' in p || 'project_id' in p || 'id' in p)
    );
  }
  return [];
}

export function extractMeName(me: any, fallback: string): string {
  const root = unwrapMePayload(me);
  const u = root?.user ?? me?.user;
  const candidate = u?.display_name || u?.full_name || [u?.first_name, u?.last_name].filter(Boolean).join(' ').trim() || u?.name || root?.display_name || root?.full_name || root?.name || me?.display_name || me?.full_name || me?.name;
  return typeof candidate === 'string' && candidate.trim() ? candidate.trim() : fallback;
}

export function hasXanoAdminRole(me: any): boolean {
  const root = unwrapMePayload(me);
  if (!root || typeof root !== 'object') return false;
  if (root.is_admin === true || root.user?.is_admin === true || me?.is_admin === true || me?.user?.is_admin === true) return true;
  const legacy = String(root.role ?? root.user?.role ?? me?.role ?? me?.user?.role ?? '').toLowerCase();
  if (legacy.includes('admin') || legacy.includes('super')) return true;
  const roles = Array.isArray(root.roles) ? root.roles : Array.isArray(me?.roles) ? me.roles : [];
  if (roles.length > 0) {
    const ranks: Record<string, number> = { project_viewer: 40, project_user: 50, project_admin: 60, platform_admin: 80, superadmin: 100 };
    return roles.some((r: any) => {
      const k = String(typeof r === 'string' ? r : (r?.role_key ?? r?.role ?? r?.name ?? '')).toLowerCase();
      return (ranks[k] ?? 0) >= 60 || k.includes('admin') || k.includes('super');
    });
  }
  return false;
}
