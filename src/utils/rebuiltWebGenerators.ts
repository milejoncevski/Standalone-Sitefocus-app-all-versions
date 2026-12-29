import { AppConfig, GeneratedFile } from '../types';

export function generateRebuiltEmbeddedFiles(config: AppConfig): GeneratedFile[] {
  const isAps = config.platform === 'aps';
  const manifestName = isAps ? 'aps-manifest.json' : 'procore-manifest.json';

  return [
    {
      path: manifestName,
      name: manifestName,
      language: 'json',
      category: 'json',
      description: `Standalone ${isAps ? 'Autodesk APS / ACC' : 'Procore Marketplace'} manifest pointing to self-hosted React build (Zero WeWeb dependency)`,
      content: JSON.stringify(
        {
          name: config.appName,
          slug: config.packageName,
          version: '2.0.0-standalone',
          architecture: 'react-spa-no-weweb',
          platform: isAps ? 'autodesk_acc_bim360' : 'procore_embedded',
          category: isAps ? config.apsCategory || 'Construction Management' : config.procoreCategory || 'Field Productivity',
          responsiveBreakpoints: ['360px', '390px', '430px', '768px', '1024px', '1440px'],
          screens: [
            'Projects',
            'Project Overview',
            'Workforce Trends',
            'Workers (Badge MAC + CSV Bulk Upload)',
            'Locate Workers',
            'Organizations (Add & Edit Drawers)',
            'Group Message (SMS/MMS)',
            'Monitors (Add Monitor Drawer)',
          ],
        },
        null,
        2
      ),
    },
    {
      path: 'src/api/siteFocusApi.ts',
      name: 'siteFocusApi.ts',
      language: 'typescript',
      category: 'typescript',
      description: 'Typed Xano REST API client extracted from sitefocus.app for standalone Procore/APS builds',
      content: `export const XANO_BASE = 'https://x750-avvm-nhku.n7c.xano.io';

export const ENDPOINTS = {
  login: \`\${XANO_BASE}/api:EaybRsuc/auth/login_v2\`,
  signup: \`\${XANO_BASE}/api:EaybRsuc/auth/signup_v2\`,
  me: \`\${XANO_BASE}/api:EaybRsuc/auth/me_v2\`,
  logout: \`\${XANO_BASE}/api:EaybRsuc/auth/logout_v2\`,
  ping: \`\${XANO_BASE}/api:EaybRsuc/auth/ping\`,
  forgotPassword: \`\${XANO_BASE}/api:EaybRsuc/auth/forgot-password\`,
  resetPassword: \`\${XANO_BASE}/api:EaybRsuc/auth/reset-password\`,
  createProject: \`\${XANO_BASE}/api:4W3R5mET/projects_v2\`,
  overview: (id: string | number) => \`\${XANO_BASE}/api:4W3R5mET/projects/\${id}/overview\`,
  overviewCurrent: (id: string | number) => \`\${XANO_BASE}/api:4W3R5mET/projects/\${id}/overview/current\`,
  overviewToday: (id: string | number) => \`\${XANO_BASE}/api:4W3R5mET/projects/\${id}/overview/today_stats\`,
  workforceAnalytics: (id: string | number) => \`\${XANO_BASE}/api:mO-ilkMd/projects/\${id}/workforce-analytics\`,
  workforceSummary: (id: string | number) => \`\${XANO_BASE}/api:mO-ilkMd/projects/\${id}/workforce-analytics/summary\`,
  reportDetail: (id: string | number, reportId: string | number) => \`\${XANO_BASE}/api:mO-ilkMd/projects/\${id}/workforce-analytics/reports/\${reportId}\`,
  roomWorkers: (id: string | number, reportId: string | number) => \`\${XANO_BASE}/api:mO-ilkMd/projects/\${id}/workforce-analytics/reports/\${reportId}/workers\`,
  workers: (id: string | number) => \`\${XANO_BASE}/api:mO-ilkMd/projects/\${id}/workforce-analytics/workers\`,
  createWorker: (id: string | number) => \`\${XANO_BASE}/api:mO-ilkMd/projects/\${id}/workforce-analytics/workers/create\`,
  editProjectWorker: (id: string | number, workerId: string | number) => \`\${XANO_BASE}/api:mO-ilkMd/projects/\${id}/workforce-analytics/workers/\${workerId}\`,
  editGlobalWorker: (workerId: string | number) => \`\${XANO_BASE}/api:mO-ilkMd/workers/\${workerId}\`,
  unassignWorker: (id: string | number, workerId: string | number) => \`\${XANO_BASE}/api:mO-ilkMd/projects/\${id}/workforce-analytics/workers/\${workerId}/unassign\`,
  workerTrail: (id: string | number, workerId: string | number) => \`\${XANO_BASE}/api:mO-ilkMd/projects/\${id}/workforce-analytics/workers/\${workerId}/trail\`,
  bulkUploadWorkers: (id: string | number) => \`\${XANO_BASE}/api:mO-ilkMd/projects/\${id}/workforce-analytics/workers/bulk_upload\`,
  bulkUploadTemplate: (id: string | number) => \`\${XANO_BASE}/api:mO-ilkMd/projects/\${id}/workforce-analytics/workers/bulk_upload_template\`,
  locateWorkers: (id: string | number) => \`\${XANO_BASE}/api:mO-ilkMd/projects/\${id}/workforce-analytics/workers/locator\`,
  badges: (id: string | number) => \`\${XANO_BASE}/api:mO-ilkMd/projects/\${id}/workforce-analytics/badges\`,
  createBadge: (id: string | number) => \`\${XANO_BASE}/api:mO-ilkMd/projects/\${id}/workforce-analytics/badges/create\`,
  assignBadge: (id: string | number, badgeId: string | number) => \`\${XANO_BASE}/api:mO-ilkMd/projects/\${id}/workforce-analytics/badges/\${badgeId}/assign\`,
  unassignBadge: (id: string | number, badgeId: string | number) => \`\${XANO_BASE}/api:mO-ilkMd/projects/\${id}/workforce-analytics/badges/\${badgeId}/unassign\`,
  trades: \`\${XANO_BASE}/api:Y6ojz5c6/trades\`,
  divisions: \`\${XANO_BASE}/api:Y6ojz5c6/divisions\`,
  orgs: (id: string | number) => \`\${XANO_BASE}/api:4W3R5mET/projects/\${id}/organizations\`,
  orgById: (id: string | number, orgId: string | number) => \`\${XANO_BASE}/api:4W3R5mET/projects/\${id}/organizations/\${orgId}\`,
  orgWorkerCounts: (id: string | number) => \`\${XANO_BASE}/api:4W3R5mET/projects/\${id}/organizations/worker_counts\`,
  platformOrgs: \`\${XANO_BASE}/api:PxVp1KHb/organizations\`,
  globalOrgById: (orgId: string | number) => \`\${XANO_BASE}/api:PxVp1KHb/organizations/\${orgId}\`,
  publicOrgs: \`\${XANO_BASE}/api:yRIKOQR9/public/organizations\`,
  monitors: (id: string | number) => \`\${XANO_BASE}/api:mO-ilkMd/projects/\${id}/workforce-analytics/monitors\`,
  attachMonitor: (id: string | number) => \`\${XANO_BASE}/api:mO-ilkMd/projects/\${id}/workforce-analytics/monitors/attach\`,
  startSmsJob: \`\${XANO_BASE}/api:xcZgO_th/start_sms_job\`,
  smsJobStatus: \`\${XANO_BASE}/api:xcZgO_th/get_sms_job_status\`,
};

export async function xanoFetch(url: string, method = 'GET', token?: string | null, body?: unknown) {
  const headers: Record<string, string> = {};
  if (!(body instanceof FormData)) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = \`Bearer \${token}\`;
  const res = await fetch(url, {
    method,
    headers,
    body: body instanceof FormData ? body : body !== undefined ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  if (!res.ok) {
    try {
      const errObj = JSON.parse(text);
      if (errObj?.message) throw new Error(\`HTTP \${res.status}: \${errObj.message}\`);
    } catch (e) {
      if (e instanceof Error && e.message.startsWith('HTTP ')) throw e;
    }
    throw new Error(\`HTTP \${res.status}\${text ? \`: \${text}\` : ''}\`);
  }
  if (!text) return {};
  try { return JSON.parse(text); } catch { return { csv: text }; }
}

export function parseCsvWorkersToRows(csvText: string): Record<string, unknown>[] {
  const lines = csvText
    .split(/\\r?\\n/)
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
`,
    },
    {
      path: 'src/SiteFocusStandaloneShell.tsx',
      name: 'SiteFocusStandaloneShell.tsx',
      language: 'typescript',
      category: 'typescript',
      description: `Complete standalone React UI shell for ${isAps ? 'Autodesk ACC' : 'Procore'} embedded iframe container wired to all Xano endpoints`,
      content: `import React, { useEffect, useRef, useState } from 'react';
import { ENDPOINTS, extractMeName, extractMeProjects, hasXanoAdminRole, parseCsvWorkersToRows, unwrapList, xanoFetch } from './api/siteFocusApi';
import { HostProjectContext, readHostContextFromUrl } from './${isAps ? 'ApsEmbedBridge' : 'ProcoreEmbedBridge'}';

export type ScreenKey = 'login' | 'projects' | 'overview' | 'trends' | 'workers' | 'locator' | 'organizations' | 'group-message' | 'monitors';

interface ProjectRow {
  id: number;
  name: string;
  address?: string;
  status?: string;
  procoreProjectId?: string;
  apsProjectId?: string;
}

interface SmsJobState {
  id: string | number;
  status: string;
  sent?: number;
  failed?: number;
  total?: number;
}

const normalizeMac = (value: string) => value.replace(/[:\\-]/g, '').trim().toUpperCase();

const isTerminalSmsStatus = (status: string) => {
  const s = status.toLowerCase();
  return ['completed', 'complete', 'done', 'succeeded', 'success', 'failed', 'error', 'cancelled', 'canceled'].some((k) => s.includes(k));
};

export function SiteFocusStandaloneShell() {
  const [screen, setScreen] = useState<ScreenKey>('login');
  const [authMode, setAuthMode] = useState<'signin' | 'signup' | 'reset'>('signin');
  const [signupName, setSignupName] = useState('');
  const [signupOrgId, setSignupOrgId] = useState('');
  const [publicOrgs, setPublicOrgs] = useState<any[]>([]);
  const [resetToken, setResetToken] = useState('');
  const [hostContext, setHostContext] = useState<HostProjectContext | null>(null);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('mile.joncevski@vaddcs.com');
  const [password, setPassword] = useState('');
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [ownerOrgId, setOwnerOrgId] = useState<number>(1);
  const [loginMessage, setLoginMessage] = useState<{ text: string; isError?: boolean } | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [projects, setProjects] = useState<ProjectRow[]>([]);
  const [selectedProject, setSelectedProject] = useState<ProjectRow | null>(null);
  const [overviewWindow, setOverviewWindow] = useState<'current' | 'today'>('current');
  const [overviewData, setOverviewData] = useState<any>(null);
  const [reportDetail, setReportDetail] = useState<any>(null);
  const [trendsData, setTrendsData] = useState<any>(null);
  const [workers, setWorkers] = useState<any[]>([]);
  const [badges, setBadges] = useState<any[]>([]);
  const [locatorRows, setLocatorRows] = useState<any[]>([]);
  const [locatorSearch, setLocatorSearch] = useState('');
  const [trailRows, setTrailRows] = useState<any[]>([]);
  const [orgs, setOrgs] = useState<any[]>([]);
  const [monitors, setMonitors] = useState<any[]>([]);
  const [trades, setTrades] = useState<string[]>(['General', 'Electrical', 'Concrete']);
  const [divisions, setDivisions] = useState<string[]>(['General', 'Electrical', 'Mechanical']);
  const [statusNotice, setStatusNotice] = useState<{ text: string; isError?: boolean } | null>(null);
  const [showCreateProject, setShowCreateProject] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');
  const [newWorkerFirst, setNewWorkerFirst] = useState('');
  const [newWorkerLast, setNewWorkerLast] = useState('');
  const [newWorkerEmail, setNewWorkerEmail] = useState('');
  const [newWorkerPhone, setNewWorkerPhone] = useState('');
  const [newWorkerOrg, setNewWorkerOrg] = useState('VADD');
  const [newWorkerMac, setNewWorkerMac] = useState('');
  const [editingWorker, setEditingWorker] = useState<any | null>(null);
  const [editWorkerFirst, setEditWorkerFirst] = useState('');
  const [editWorkerLast, setEditWorkerLast] = useState('');
  const [editWorkerEmail, setEditWorkerEmail] = useState('');
  const [editWorkerPhone, setEditWorkerPhone] = useState('');
  const [editWorkerOrg, setEditWorkerOrg] = useState('');
  const [editWorkerTrade, setEditWorkerTrade] = useState('General');
  const [editWorkerGlobal, setEditWorkerGlobal] = useState(false);
  const [newBadgeMac, setNewBadgeMac] = useState('');
  const [newBadgeLabel, setNewBadgeLabel] = useState('');
  const [badgeWorkerSelection, setBadgeWorkerSelection] = useState<Record<string, string>>({});
  const [showBulkModal, setShowBulkModal] = useState(false);
  const [bulkCsvText, setBulkCsvText] = useState('first_name,last_name,email,phone,organization,title,badge_mac\\n');
  const [bulkValidation, setBulkValidation] = useState<string | null>(null);
  const [isBulkValidating, setIsBulkValidating] = useState(false);
  const [isBulkUploading, setIsBulkUploading] = useState(false);
  const [newOrgName, setNewOrgName] = useState('');
  const [editingOrg, setEditingOrg] = useState<any | null>(null);
  const [editOrgName, setEditOrgName] = useState('');
  const [editOrgDivision, setEditOrgDivision] = useState('');
  const [editOrgRole, setEditOrgRole] = useState('Contractor');
  const [editOrgGlobal, setEditOrgGlobal] = useState(false);
  const [newMonitorMac, setNewMonitorMac] = useState('');
  const [newMonitorZone, setNewMonitorZone] = useState('');
  const [smsText, setSmsText] = useState('');
  const [smsAudience, setSmsAudience] = useState('24h');
  const [smsJob, setSmsJob] = useState<SmsJobState | null>(null);
  const smsPollRef = useRef<number | null>(null);

  const stopSmsPolling = () => {
    if (smsPollRef.current !== null) {
      window.clearInterval(smsPollRef.current);
      smsPollRef.current = null;
    }
  };

  useEffect(() => {
    setHostContext(readHostContextFromUrl());
    const params = new URLSearchParams(window.location.search);
    const tokenParam = params.get('reset_token') || params.get('token');
    if (tokenParam) {
      setResetToken(tokenParam);
      setAuthMode('reset');
    }
    return () => {
      stopSmsPolling();
    };
  }, []);

  useEffect(() => {
    if (authMode !== 'signup') return;
    xanoFetch(ENDPOINTS.publicOrgs, 'GET', null)
      .then((res) => setPublicOrgs(unwrapList(res)))
      .catch(() => setPublicOrgs([]));
  }, [authMode]);

  const applyMeProfile = (me: any, fallbackName: string) => {
    const root = me?.me_response && typeof me.me_response === 'object' ? me.me_response : me;
    setUsername(extractMeName(me, fallbackName));
    setIsAdmin(hasXanoAdminRole(me));
    const rawProjs = extractMeProjects(me);
    const liveProjects: ProjectRow[] = rawProjs.map((p: any, idx: number) => {
      const src = p?.project && typeof p.project === 'object' ? p.project : p;
      const pid = Number(src?.id ?? src?.project_id ?? p?.project_id ?? idx + 1) || idx + 1;
      const pname = [src?.name, src?.project_name, p?.project_name, p?.name].find((v) => typeof v === 'string' && v.trim()) || \`Project #\${pid}\`;
      const paddr = [src?.address, src?.project_address, src?.location].find((v) => typeof v === 'string' && v.trim()) || '';
      const pstatus = [src?.project_status, src?.status].find((v) => typeof v === 'string' && v.trim()) || 'Active';
      const procoreProjectId = src?.procore_project_id != null ? String(src.procore_project_id) : undefined;
      const apsProjectId = src?.aps_project_id != null ? String(src.aps_project_id) : undefined;
      return { id: pid, name: pname, address: paddr, status: pstatus, procoreProjectId, apsProjectId };
    });
    setProjects(liveProjects);
    const orgId = Number(root?.user?.organization_id ?? root?.organization_id ?? rawProjs[0]?.owner_organization ?? 0);
    if (orgId > 0) setOwnerOrgId(orgId);
    return liveProjects;
  };

  const refreshProjects = async (token: string) => {
    const me = await xanoFetch(ENDPOINTS.me, 'GET', token);
    applyMeProfile(me, username || 'User');
  };

  useEffect(() => {
    if (!authToken) return;
    xanoFetch(ENDPOINTS.ping, 'POST', authToken).catch(() => {});
    const id = window.setInterval(() => {
      xanoFetch(ENDPOINTS.ping, 'POST', authToken).catch(() => {});
    }, 60000);
    return () => {
      window.clearInterval(id);
    };
  }, [authToken]);

  const loadProjectData = async (proj: ProjectRow, token: string) => {
    setStatusNotice({ text: 'Syncing live project data...' });
    setOverviewData(null);
    setReportDetail(null);
    setTrendsData(null);
    setWorkers([]);
    setLocatorRows([]);
    setBadges([]);
    setTrailRows([]);
    setOrgs([]);
    setMonitors([]);
    const [ov, ovCur, ovToday, trSum, trAna, wk, loc, bg, og, counts, mon] = await Promise.allSettled([
      xanoFetch(ENDPOINTS.overview(proj.id), 'GET', token),
      xanoFetch(ENDPOINTS.overviewCurrent(proj.id), 'GET', token),
      xanoFetch(ENDPOINTS.overviewToday(proj.id), 'GET', token),
      xanoFetch(ENDPOINTS.workforceSummary(proj.id), 'GET', token),
      xanoFetch(ENDPOINTS.workforceAnalytics(proj.id), 'GET', token),
      xanoFetch(ENDPOINTS.workers(proj.id), 'GET', token),
      xanoFetch(ENDPOINTS.locateWorkers(proj.id), 'GET', token),
      xanoFetch(ENDPOINTS.badges(proj.id), 'GET', token),
      xanoFetch(\`\${ENDPOINTS.orgs(proj.id)}?include_removed=true\`, 'GET', token),
      xanoFetch(ENDPOINTS.orgWorkerCounts(proj.id), 'GET', token),
      xanoFetch(ENDPOINTS.monitors(proj.id), 'GET', token),
    ]);
    if (ovCur.status === 'fulfilled') setOverviewData(ovCur.value);
    else if (ov.status === 'fulfilled') setOverviewData(ov.value);
    if (overviewWindow === 'today' && ovToday.status === 'fulfilled') setOverviewData(ovToday.value);
    if (trSum.status === 'fulfilled' || trAna.status === 'fulfilled') {
      setTrendsData({
        summary: trSum.status === 'fulfilled' ? trSum.value : null,
        analytics: trAna.status === 'fulfilled' ? trAna.value : null,
      });
    }
    if (wk.status === 'fulfilled') setWorkers(unwrapList(wk.value));
    if (loc.status === 'fulfilled') setLocatorRows(unwrapList(loc.value));
    if (bg.status === 'fulfilled') setBadges(unwrapList(bg.value));
    if (og.status === 'fulfilled') {
      const countMap = new Map<number, number>();
      if (counts.status === 'fulfilled') {
        unwrapList(counts.value).forEach((c: any) => countMap.set(Number(c.organization_id ?? c.id), Number(c.workers_count ?? c.count ?? 0)));
      }
      setOrgs(unwrapList(og.value).map((o: any) => ({ ...o, workers_count: countMap.get(Number(o.id)) ?? o.workers_count ?? 0 })));
    }
    if (mon.status === 'fulfilled') setMonitors(unwrapList(mon.value));
    setStatusNotice(null);
  };

  const pollSmsJob = (jobId: string | number, token: string) => {
    stopSmsPolling();
    let attempts = 0;
    const fetchStatus = async () => {
      attempts += 1;
      try {
        const res = await xanoFetch(\`\${ENDPOINTS.smsJobStatus}?job_id=\${encodeURIComponent(String(jobId))}\`, 'GET', token);
        const status = String(res?.status ?? res?.job_status ?? 'pending');
        const nextState: SmsJobState = {
          id: jobId,
          status,
          sent: typeof res?.sent_count === 'number' ? res.sent_count : typeof res?.sent === 'number' ? res.sent : undefined,
          failed: typeof res?.failed_count === 'number' ? res.failed_count : typeof res?.failed === 'number' ? res.failed : undefined,
          total: typeof res?.total_count === 'number' ? res.total_count : typeof res?.total === 'number' ? res.total : undefined,
        };
        setSmsJob(nextState);
        if (isTerminalSmsStatus(status) || attempts >= 20) {
          stopSmsPolling();
        }
      } catch {
        if (attempts >= 20) stopSmsPolling();
      }
    };
    fetchStatus();
    smsPollRef.current = window.setInterval(fetchStatus, 3000);
  };

  const performLogout = () => {
    stopSmsPolling();
    if (authToken) xanoFetch(ENDPOINTS.logout, 'POST', authToken).catch(() => {});
    setAuthToken(null);
    setIsAdmin(false);
    setProjects([]);
    setSelectedProject(null);
    setSmsJob(null);
    setMobileMenuOpen(false);
    setScreen('login');
  };

  const startEditWorker = (w: any) => {
    setEditingWorker(w);
    setEditWorkerFirst(String(w.first_name ?? ''));
    setEditWorkerLast(String(w.last_name ?? ''));
    setEditWorkerEmail(String(w.pii?.email ?? w.email ?? ''));
    setEditWorkerPhone(String(w.pii?.phone_num ?? w.phone ?? ''));
    setEditWorkerOrg(String(w.organization ?? w.company_general ?? 'VADD'));
    setEditWorkerTrade(String(w.trade ?? trades[0] ?? 'General'));
    setEditWorkerGlobal(false);
  };

  const startEditOrg = (o: any) => {
    setEditingOrg(o);
    setEditOrgName(String(o.name ?? ''));
    setEditOrgDivision(String(o.comapny_division ?? o.division ?? divisions[0] ?? 'General'));
    setEditOrgRole(String(o.organization_role ?? o.role ?? 'Contractor'));
    setEditOrgGlobal(false);
  };

  if (screen === 'login') {
    return (
      <div className="min-h-screen grid md:grid-cols-2 bg-white">
        <div className="bg-[#0B1218] text-white flex flex-col items-center justify-center min-h-[190px] sm:min-h-[236px] py-8 sm:py-10 px-6 sm:px-8 text-center">
          <div className="w-[72px] h-[72px] rounded-2xl bg-[#131E29] border border-white/15 flex items-center justify-center mb-4 shrink-0">
            <svg viewBox="0 0 64 64" className="w-11 h-11 text-white" fill="currentColor" aria-hidden="true">
              <path d="M12 52V22l14-8v38H12zm18 0V12l18 8v32H30zm4-30v6h4v-6h-4zm8 0v6h4v-6h-4zm-8 10v6h4v-6h-4zm8 0v6h4v-6h-4zm-8 10v6h4v-6h-4zm8 0v6h4v-6h-4zM16 28v6h6v-6h-6zm0 10v6h6v-6h-6z" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold">Site Focus</h1>
          <p className="text-xs text-slate-300 mt-1 max-w-xs">Streamline your construction projects with powerful reporting tools</p>
          {hostContext && (
            <div className="mt-3 text-[11px] bg-white/10 border border-white/20 rounded px-2.5 py-1 text-slate-200">
              Host project: {hostContext.projectName} ({hostContext.projectId})
            </div>
          )}
        </div>
        <div className="flex items-center justify-center p-4 sm:p-8 bg-slate-50/50 min-w-0">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setLoginMessage(null);
              if (authMode === 'reset') {
                if (!resetToken.trim() || !password.trim()) {
                  setLoginMessage({ text: 'Reset token and new password are required.', isError: true });
                  return;
                }
                setIsSigningIn(true);
                try {
                  await xanoFetch(ENDPOINTS.resetPassword, 'POST', null, { token: resetToken.trim(), password });
                  setPassword('');
                  setResetToken('');
                  setAuthMode('signin');
                  setLoginMessage({ text: 'Password updated. You can now sign in.' });
                } catch (err) {
                  setLoginMessage({ text: err instanceof Error ? err.message : 'Password reset failed.', isError: true });
                } finally {
                  setIsSigningIn(false);
                }
                return;
              }
              if (!email.trim() || !password.trim()) {
                setLoginMessage({ text: 'Email and password are required.', isError: true });
                return;
              }
              setIsSigningIn(true);
              try {
                const signupPayload: Record<string, unknown> = {
                  name: signupName.trim() || undefined,
                  email: email.trim(),
                  password,
                };
                if (signupOrgId) signupPayload.organization_id = Number(signupOrgId);
                const auth =
                  authMode === 'signup'
                    ? await xanoFetch(ENDPOINTS.signup, 'POST', null, signupPayload)
                    : await xanoFetch(ENDPOINTS.login, 'POST', null, { email: email.trim(), password });
                const token = auth.authToken || auth.accessToken || auth.token;
                if (!token) throw new Error('Invalid credentials.');
                setAuthToken(token);
                const [me, tradesRes, divsRes, platOrgsRes] = await Promise.all([
                  xanoFetch(ENDPOINTS.me, 'GET', token),
                  xanoFetch(ENDPOINTS.trades, 'GET', token).catch(() => []),
                  xanoFetch(ENDPOINTS.divisions, 'GET', token).catch(() => []),
                  xanoFetch(ENDPOINTS.platformOrgs, 'GET', token).catch(() => []),
                ]);
                const fallbackName = signupName.trim() || email.split('@')[0].replace(/\\./g, ' ');
                const loadedProjects = applyMeProfile(me, fallbackName);
                const firstOrgId = Number(unwrapList(platOrgsRes)[0]?.id ?? 0);
                if (!me?.user?.organization_id && !loadedProjects.length && firstOrgId > 0) {
                  setOwnerOrgId(firstOrgId);
                }
                const tList = unwrapList(tradesRes).map((t: any) => String(t.name ?? '')).filter(Boolean);
                if (tList.length) setTrades(tList);
                const dList = unwrapList(divsRes).map((d: any) => String(d.name ?? '')).filter(Boolean);
                if (dList.length) setDivisions(dList);
                const matchedHostProject = hostContext
                  ? loadedProjects.find((p) => {
                      const ext = ${isAps ? 'p.apsProjectId' : 'p.procoreProjectId'};
                      return ext === hostContext.projectId || String(p.id) === hostContext.projectId;
                    })
                  : undefined;
                if (matchedHostProject) {
                  setSelectedProject(matchedHostProject);
                  setScreen('overview');
                  loadProjectData(matchedHostProject, token);
                } else {
                  setScreen('projects');
                }
              } catch (err) {
                setAuthToken(null);
                setIsAdmin(false);
                setLoginMessage({ text: err instanceof Error ? err.message : 'Authentication failed. Check email and password.', isError: true });
              } finally {
                setIsSigningIn(false);
              }
            }}
            className="w-full max-w-xs bg-white border border-slate-200 rounded-xl p-6 space-y-3 shadow-sm"
          >
            <div className="font-black text-xl text-center">VADD</div>
            {authMode === 'signup' && (
              <>
                <input value={signupName} onChange={(e) => setSignupName(e.target.value)} placeholder="Full name" className="w-full border rounded px-3 py-2 text-xs" />
                {publicOrgs.length > 0 && (
                  <select value={signupOrgId} onChange={(e) => setSignupOrgId(e.target.value)} className="w-full border rounded px-3 py-2 text-xs bg-white">
                    <option value="">Select organization (optional)</option>
                    {publicOrgs.map((o: any, idx: number) => (
                      <option key={o.id ?? idx} value={String(o.id ?? '')}>{o.name || \`Org #\${o.id}\`}</option>
                    ))}
                  </select>
                )}
              </>
            )}
            {authMode === 'reset' ? (
              <>
                <input value={resetToken} onChange={(e) => setResetToken(e.target.value)} placeholder="Reset token from email" className="w-full border rounded px-3 py-2 text-xs font-mono" />
                <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="New password" className="w-full border rounded px-3 py-2 text-xs" />
              </>
            ) : (
              <>
                <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full border rounded px-3 py-2 text-xs" />
                <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter password" className="w-full border rounded px-3 py-2 text-xs" />
              </>
            )}
            <div className="flex flex-wrap justify-between gap-2 text-[11px]">
              <button
                type="button"
                onClick={() => {
                  setLoginMessage(null);
                  setAuthMode((m) => (m === 'signin' ? 'signup' : 'signin'));
                }}
                className="text-[#1D6FE8]"
              >
                {authMode === 'signin' ? 'Create account' : 'Back to Sign in'}
              </button>
              {authMode === 'signin' && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={async () => {
                      setLoginMessage(null);
                      if (!email.trim()) {
                        setLoginMessage({ text: 'Enter your email address first.', isError: true });
                        return;
                      }
                      try {
                        await xanoFetch(ENDPOINTS.forgotPassword, 'POST', null, { email: email.trim() });
                        setLoginMessage({ text: 'Reset instructions sent. Check your email.' });
                      } catch (err) {
                        setLoginMessage({ text: err instanceof Error ? err.message : 'Could not request password reset.', isError: true });
                      }
                    }}
                    className="text-slate-500"
                  >
                    Forgot password?
                  </button>
                  <button
                    type="button"
                    onClick={() => { setLoginMessage(null); setAuthMode('reset'); }}
                    className="text-slate-500"
                  >
                    Have token?
                  </button>
                </div>
              )}
            </div>
            {loginMessage && (
              <div className={\`text-[11px] rounded px-2 py-1 border \${loginMessage.isError ? 'text-rose-600 bg-rose-50 border-rose-200' : 'text-teal-700 bg-teal-50 border-teal-200'}\`}>
                {loginMessage.text}
              </div>
            )}
            <button type="submit" disabled={isSigningIn} className="w-full py-2 rounded bg-[#1D6FE8] text-white text-xs font-semibold disabled:opacity-60">
              {isSigningIn ? 'Please wait...' : authMode === 'signup' ? 'Create account' : authMode === 'reset' ? 'Reset password' : 'Sign in'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const parsedBulkRows = parseCsvWorkersToRows(bulkCsvText);

  return (
    <div className="min-h-screen bg-[#FAFBFD] flex flex-col md:flex-row text-slate-900">
      {/* Compact mobile & narrow iframe top bar (<768px) */}
      <header className="md:hidden sticky top-0 z-20 bg-[#1B3150] text-white px-3 py-2.5 space-y-2 shadow-sm">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="font-bold text-sm tracking-tight truncate">${config.appName}</div>
            {selectedProject && <div className="text-[11px] text-slate-300 truncate">{selectedProject.name}</div>}
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => { setScreen('projects'); setMobileMenuOpen(false); }}
              className="px-2 py-1 rounded bg-white/10 text-[11px] font-medium"
            >
              Projects
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="px-2 py-1 rounded border border-white/30 text-[11px]"
            >
              {mobileMenuOpen ? 'Close' : 'Account'}
            </button>
          </div>
        </div>
        {mobileMenuOpen && (
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-white/10 text-xs">
            <span className="text-slate-200 truncate max-w-[60%]">{username}</span>
            <button
              type="button"
              onClick={performLogout}
              className="px-2.5 py-1 border border-white/40 rounded text-white text-[11px]"
            >
              Logout
            </button>
          </div>
        )}
        {screen !== 'projects' && (
          <nav className="flex gap-1.5 overflow-x-auto pb-0.5 text-xs">
            {(['overview', 'trends', 'workers', 'locator', 'organizations', 'group-message', 'monitors'] as ScreenKey[]).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setScreen(item)}
                className={\`shrink-0 px-2.5 py-1 rounded capitalize whitespace-nowrap \${screen === item ? 'bg-[#14B8A6] text-white font-semibold' : 'bg-white/10 text-slate-200'}\`}
              >
                {item.replace('-', ' ')}
              </button>
            ))}
          </nav>
        )}
      </header>

      {/* Tablet & Desktop sticky sidebar (>=768px) */}
      <aside className={\`hidden md:flex \${collapsed ? 'w-16' : 'w-56'} bg-[#1B3150] text-white p-3 shrink-0 flex-col justify-between md:sticky md:top-0 md:h-screen overflow-y-auto\`}>
        <div className="space-y-2">
          <div className="font-bold text-sm tracking-tight">{collapsed ? 'SF' : '${config.appName}'}</div>
          <button onClick={() => setScreen('projects')} className="block w-full text-left text-xs px-2 py-1.5 rounded hover:bg-white/10">
            {collapsed ? 'Proj' : 'Change Project'}
          </button>
          <div className="pt-2 border-t border-white/10 space-y-1 text-xs">
            {(['overview', 'trends', 'workers', 'locator', 'organizations', 'group-message', 'monitors'] as ScreenKey[]).map((item) => (
              <button
                key={item}
                onClick={() => setScreen(item)}
                className={\`block w-full text-left px-2 py-1.5 rounded capitalize \${screen === item ? 'bg-white/15 font-semibold' : 'text-slate-300'}\`}
              >
                {collapsed ? item.slice(0, 2).toUpperCase() : item.replace('-', ' ')}
              </button>
            ))}
          </div>
        </div>
        <div className="pt-4 border-t border-white/10 space-y-2 text-xs">
          <button
            onClick={performLogout}
            className="w-full text-left px-2.5 py-1.5 border border-white/40 rounded text-white"
          >
            {collapsed ? 'Out' : 'Logout'}
          </button>
          {!collapsed && <div className="text-slate-200 px-1 truncate">{username}</div>}
          <button onClick={() => setCollapsed((c) => !c)} className="w-full text-left text-slate-300 px-1">
            {collapsed ? '>' : '< Collapse'}
          </button>
        </div>
      </aside>
      <main className="flex-1 min-w-0 p-3 sm:p-5 lg:p-6 overflow-x-hidden">
        <div className="max-w-7xl mx-auto space-y-4">
        {statusNotice && (
          <div className={\`text-xs rounded px-3 py-1.5 border break-words \${statusNotice.isError ? 'text-rose-700 bg-rose-50 border-rose-200' : 'text-teal-700 bg-teal-50 border-teal-200'}\`}>
            {statusNotice.text}
          </div>
        )}
        {screen === 'projects' ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0">
                <h1 className="text-base sm:text-lg font-bold break-words">Welcome, {username}</h1>
                {hostContext && (
                  <p className="text-xs text-slate-500">Embedded host project: {hostContext.projectName} ({hostContext.projectId})</p>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button type="button" onClick={() => authToken && refreshProjects(authToken).catch(() => setStatusNotice({ text: 'Could not refresh projects', isError: true }))} className="px-3 py-1.5 rounded-lg border bg-white text-xs font-medium">
                  Refresh
                </button>
                {isAdmin && (
                  <button type="button" onClick={() => setShowCreateProject(true)} className="px-3 py-1.5 rounded-lg bg-[#14B8A6] text-white text-xs font-semibold">
                    + Create project
                  </button>
                )}
              </div>
            </div>
            {isAdmin && showCreateProject && (
              <div className="flex flex-wrap gap-2 p-3 bg-white border rounded-lg">
                <input value={newProjectName} onChange={(e) => setNewProjectName(e.target.value)} placeholder="Project Name" className="border rounded px-2.5 py-1 text-xs flex-1 min-w-[160px] w-full sm:w-auto" />
                <button
                  type="button"
                  onClick={async () => {
                    if (newProjectName.trim() && authToken) {
                      try {
                        const createBody: Record<string, unknown> = { owner_organization: ownerOrgId || 1, name: newProjectName.trim() };
                        if (hostContext) createBody.${isAps ? 'aps_project_id' : 'procore_project_id'} = hostContext.projectId;
                        const created = await xanoFetch(ENDPOINTS.createProject, 'POST', authToken, createBody);
                        await refreshProjects(authToken).catch(() => null);
                        if (created?.id || created?.project_id) {
                          const cid = Number(created.id ?? created.project_id);
                          setProjects((p) => (p.some((x) => x.id === cid) ? p : [{ id: cid, name: String(created.name ?? created.project_name ?? newProjectName.trim()) }, ...p]));
                        }
                        setNewProjectName('');
                        setShowCreateProject(false);
                      } catch (err) {
                        setStatusNotice({ text: err instanceof Error ? err.message : 'Create project failed', isError: true });
                      }
                    }
                  }}
                  className="px-3 py-1 rounded bg-[#14B8A6] text-white text-xs font-semibold"
                >
                  Create
                </button>
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
              {projects.map((p) => (
                <button
                  key={p.id}
                  onClick={() => {
                    setSelectedProject(p);
                    setScreen('overview');
                    if (authToken) loadProjectData(p, authToken);
                  }}
                  className="p-4 bg-white border rounded-xl text-left font-bold text-sm hover:border-[#14B8A6] break-words"
                >
                  {p.name}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h1 className="text-base sm:text-lg font-bold break-words">{selectedProject?.name} — {screen.toUpperCase()}</h1>
            </div>
            {screen === 'overview' && (
              <div className="space-y-3">
                <div className="flex flex-wrap gap-2 text-xs">
                  {(['current', 'today'] as const).map((m) => (
                    <button
                      key={m}
                      onClick={async () => {
                        setOverviewWindow(m);
                        if (selectedProject && authToken) {
                          const data = await xanoFetch(m === 'current' ? ENDPOINTS.overviewCurrent(selectedProject.id) : ENDPOINTS.overviewToday(selectedProject.id), 'GET', authToken);
                          setOverviewData(data);
                        }
                      }}
                      className={\`px-3 py-1 rounded border capitalize \${overviewWindow === m ? 'bg-[#14B8A6] text-white' : 'bg-white'}\`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
                {overviewData && (
                  <div className="p-4 bg-white border rounded-xl text-xs space-y-2">
                    <div className="font-bold">Live Project Overview ({overviewWindow})</div>
                    <div>Orgs Onsite: {overviewData.organizations_onsite ?? 0} · Workers Onsite: {overviewData.workers_onsite ?? 0}</div>
                    {Array.isArray(overviewData.recent_reports) && overviewData.recent_reports.map((r: any, idx: number) => (
                      <button
                        key={r.id ?? idx}
                        onClick={async () => {
                          if (!selectedProject || !authToken) return;
                          const [d, rw] = await Promise.all([
                            xanoFetch(ENDPOINTS.reportDetail(selectedProject.id, r.id ?? idx + 1), 'GET', authToken),
                            xanoFetch(ENDPOINTS.roomWorkers(selectedProject.id, r.id ?? idx + 1), 'GET', authToken),
                          ]);
                          setReportDetail({ detail: d, workers: unwrapList(rw) });
                        }}
                        className="block w-full text-left p-2 border rounded hover:bg-slate-50"
                      >
                        {r.title || r.name || \`Report #\${idx + 1}\`}
                      </button>
                    ))}
                    {reportDetail && <pre className="text-[10px] bg-slate-50 p-2 rounded overflow-x-auto max-w-full">{JSON.stringify(reportDetail, null, 2)}</pre>}
                  </div>
                )}
              </div>
            )}
            {screen === 'trends' && (
              <div className="p-4 bg-white border rounded-xl text-xs space-y-2">
                <button
                  onClick={async () => {
                    if (!selectedProject || !authToken) return;
                    const [s, a] = await Promise.all([
                      xanoFetch(ENDPOINTS.workforceSummary(selectedProject.id), 'GET', authToken),
                      xanoFetch(ENDPOINTS.workforceAnalytics(selectedProject.id), 'GET', authToken),
                    ]);
                    setTrendsData({ summary: s, analytics: a });
                  }}
                  className="px-3 py-1 rounded bg-[#14B8A6] text-white font-semibold"
                >
                  Refresh Live Trends
                </button>
                <div className="overflow-x-auto break-words">{trendsData ? JSON.stringify(trendsData) : '0 records'}</div>
              </div>
            )}
            {screen === 'workers' && (
              <div className="space-y-3 text-xs">
                <div className="flex flex-wrap gap-2 bg-white p-3 border rounded-xl">
                  <input value={newWorkerFirst} onChange={(e) => setNewWorkerFirst(e.target.value)} placeholder="First name *" className="border rounded px-2 py-1 flex-1 min-w-[140px] w-full sm:w-auto" />
                  <input value={newWorkerLast} onChange={(e) => setNewWorkerLast(e.target.value)} placeholder="Last name *" className="border rounded px-2 py-1 flex-1 min-w-[140px] w-full sm:w-auto" />
                  <input value={newWorkerEmail} onChange={(e) => setNewWorkerEmail(e.target.value)} placeholder="Email" className="border rounded px-2 py-1 flex-1 min-w-[140px] w-full sm:w-auto" />
                  <input value={newWorkerPhone} onChange={(e) => setNewWorkerPhone(e.target.value)} placeholder="Phone" className="border rounded px-2 py-1 flex-1 min-w-[140px] w-full sm:w-auto" />
                  <input value={newWorkerOrg} onChange={(e) => setNewWorkerOrg(e.target.value)} placeholder="Organization" className="border rounded px-2 py-1 flex-1 min-w-[140px] w-full sm:w-auto" />
                  <input value={newWorkerMac} onChange={(e) => setNewWorkerMac(e.target.value)} placeholder="Badge MAC (optional)" className="border rounded px-2 py-1 font-mono uppercase flex-1 min-w-[140px] w-full sm:w-auto" />
                  <button
                    onClick={async () => {
                      if (!selectedProject || !authToken) return;
                      if (!newWorkerFirst.trim() || !newWorkerLast.trim()) {
                        setStatusNotice({ text: 'First name and Last name are required.', isError: true });
                        return;
                      }
                      try {
                        const cleanMac = normalizeMac(newWorkerMac);
                        const payload: Record<string, unknown> = {
                          first_name: newWorkerFirst.trim(),
                          last_name: newWorkerLast.trim(),
                          pii: { phone_num: newWorkerPhone.trim(), email: newWorkerEmail.trim() },
                          company_general: newWorkerOrg.trim() || 'VADD',
                          organization: newWorkerOrg.trim() || 'VADD',
                          trade: trades[0] || 'General',
                          assign_to_project: true,
                        };
                        if (cleanMac) payload.badge_mac = cleanMac;
                        await xanoFetch(ENDPOINTS.createWorker(selectedProject.id), 'POST', authToken, payload);
                        setNewWorkerFirst(''); setNewWorkerLast(''); setNewWorkerEmail(''); setNewWorkerPhone(''); setNewWorkerMac('');
                        await loadProjectData(selectedProject, authToken);
                        setStatusNotice({ text: 'Worker added successfully.' });
                      } catch (err) {
                        setStatusNotice({ text: err instanceof Error ? err.message : 'Failed to create worker', isError: true });
                      }
                    }}
                    className="px-3 py-1 rounded bg-[#14B8A6] text-white font-semibold"
                  >
                    + Add Worker
                  </button>
                  <button
                    onClick={() => { setBulkValidation(null); setShowBulkModal((v) => !v); }}
                    className="px-3 py-1 rounded border border-[#14B8A6] text-[#0F766E] font-semibold"
                  >
                    Bulk Upload
                  </button>
                  <button
                    onClick={async () => {
                      if (!selectedProject || !authToken) return;
                      try {
                        const res = await xanoFetch(ENDPOINTS.bulkUploadTemplate(selectedProject.id), 'GET', authToken);
                        const csv = res?.csv || res?.template || 'first_name,last_name,email,phone,organization,title,badge_mac\\n';
                        setBulkCsvText(String(csv));
                        setBulkValidation(null);
                        setShowBulkModal(true);
                        setStatusNotice({ text: 'Loaded CSV bulk template from backend' });
                      } catch (err) {
                        setStatusNotice({ text: err instanceof Error ? err.message : 'Failed to load template', isError: true });
                      }
                    }}
                    className="px-3 py-1 rounded border font-medium"
                  >
                    CSV Template
                  </button>
                </div>

                {showBulkModal && (
                  <div className="bg-white p-4 border border-slate-200 rounded-xl space-y-3 max-h-[85vh] overflow-y-auto">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="font-bold text-sm">Bulk Upload Workers (.CSV)</div>
                      <button type="button" onClick={() => setShowBulkModal(false)} className="text-slate-500 hover:text-slate-800">Close</button>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="file"
                        accept=".csv,.txt"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          file.text().then((content) => { setBulkCsvText(content); setBulkValidation(null); }).catch(() => setStatusNotice({ text: 'Could not read CSV file', isError: true }));
                        }}
                        className="text-xs max-w-full"
                      />
                      <button
                        type="button"
                        onClick={() => { setBulkCsvText('first_name,last_name,email,phone,organization,title,badge_mac\\nJohn,Doe,john.doe@example.com,555-0101,VADD,Electrician,A1A1A1A1A1A1'); setBulkValidation(null); }}
                        className="px-2.5 py-1 rounded border font-medium"
                      >
                        Load Sample
                      </button>
                    </div>
                    <textarea
                      value={bulkCsvText}
                      onChange={(e) => { setBulkCsvText(e.target.value); setBulkValidation(null); }}
                      rows={5}
                      className="w-full border rounded p-2 font-mono text-[11px]"
                    />
                    {bulkValidation && (
                      <pre className="p-2 bg-slate-50 border rounded text-[10px] overflow-x-auto max-w-full whitespace-pre-wrap">{bulkValidation}</pre>
                    )}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-slate-600">{parsedBulkRows.length} worker row(s) ready</span>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          disabled={isBulkValidating || !parsedBulkRows.length}
                          onClick={async () => {
                            if (!selectedProject || !authToken || !parsedBulkRows.length) return;
                            setIsBulkValidating(true);
                            try {
                              const res = await xanoFetch(ENDPOINTS.bulkUploadWorkers(selectedProject.id), 'POST', authToken, { rows: parsedBulkRows, dry_run: true });
                              setBulkValidation(JSON.stringify(res, null, 2));
                              setStatusNotice({ text: 'Dry-run validation completed.' });
                            } catch (err) {
                              setBulkValidation(err instanceof Error ? err.message : 'Validation failed');
                              setStatusNotice({ text: err instanceof Error ? err.message : 'Dry-run validation failed', isError: true });
                            } finally {
                              setIsBulkValidating(false);
                            }
                          }}
                          className="px-3 py-1.5 rounded border border-slate-300 font-semibold disabled:opacity-50"
                        >
                          {isBulkValidating ? 'Validating...' : 'Validate CSV'}
                        </button>
                        <button
                          type="button"
                          disabled={isBulkUploading || !parsedBulkRows.length}
                          onClick={async () => {
                            if (!selectedProject || !authToken || !parsedBulkRows.length) return;
                            setIsBulkUploading(true);
                            try {
                              await xanoFetch(ENDPOINTS.bulkUploadWorkers(selectedProject.id), 'POST', authToken, { rows: parsedBulkRows, dry_run: false });
                              setShowBulkModal(false);
                              setBulkValidation(null);
                              await loadProjectData(selectedProject, authToken);
                              setStatusNotice({ text: \`Uploaded \${parsedBulkRows.length} worker(s).\` });
                            } catch (err) {
                              setStatusNotice({ text: err instanceof Error ? err.message : 'Bulk upload failed', isError: true });
                            } finally {
                              setIsBulkUploading(false);
                            }
                          }}
                          className="px-3 py-1.5 rounded bg-[#14B8A6] text-white font-semibold disabled:opacity-50"
                        >
                          {isBulkUploading ? 'Uploading...' : 'Upload CSV Rows'}
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {editingWorker && (
                  <div className="bg-white p-4 border border-teal-200 rounded-xl space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="font-bold">Edit Worker #{editingWorker.id}</div>
                      <button type="button" onClick={() => setEditingWorker(null)} className="text-slate-500">Cancel</button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <input value={editWorkerFirst} onChange={(e) => setEditWorkerFirst(e.target.value)} placeholder="First name" className="border rounded px-2 py-1 flex-1 min-w-[140px]" />
                      <input value={editWorkerLast} onChange={(e) => setEditWorkerLast(e.target.value)} placeholder="Last name" className="border rounded px-2 py-1 flex-1 min-w-[140px]" />
                      <input value={editWorkerEmail} onChange={(e) => setEditWorkerEmail(e.target.value)} placeholder="Email" className="border rounded px-2 py-1 flex-1 min-w-[140px]" />
                      <input value={editWorkerPhone} onChange={(e) => setEditWorkerPhone(e.target.value)} placeholder="Phone" className="border rounded px-2 py-1 flex-1 min-w-[140px]" />
                      <input value={editWorkerOrg} onChange={(e) => setEditWorkerOrg(e.target.value)} placeholder="Organization" className="border rounded px-2 py-1 flex-1 min-w-[140px]" />
                      <select value={editWorkerTrade} onChange={(e) => setEditWorkerTrade(e.target.value)} className="border rounded px-2 py-1 bg-white">
                        {trades.map((t) => (
                          <option key={t} value={t}>{t}</option>
                        ))}
                      </select>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label className="flex items-center gap-1.5 text-slate-700">
                        <input type="checkbox" checked={editWorkerGlobal} onChange={(e) => setEditWorkerGlobal(e.target.checked)} />
                        Apply changes globally (all projects)
                      </label>
                      <button
                        type="button"
                        onClick={async () => {
                          if (!selectedProject || !authToken || !editingWorker?.id) return;
                          if (!editWorkerFirst.trim() || !editWorkerLast.trim()) {
                            setStatusNotice({ text: 'First name and Last name are required.', isError: true });
                            return;
                          }
                          try {
                            const payload = {
                              first_name: editWorkerFirst.trim(),
                              last_name: editWorkerLast.trim(),
                              pii: { email: editWorkerEmail.trim(), phone_num: editWorkerPhone.trim() },
                              organization: editWorkerOrg.trim() || 'VADD',
                              company_general: editWorkerOrg.trim() || 'VADD',
                              trade: editWorkerTrade || trades[0] || 'General',
                            };
                            const targetUrl = editWorkerGlobal
                              ? ENDPOINTS.editGlobalWorker(editingWorker.id)
                              : ENDPOINTS.editProjectWorker(selectedProject.id, editingWorker.id);
                            await xanoFetch(targetUrl, 'PATCH', authToken, payload);
                            setEditingWorker(null);
                            await loadProjectData(selectedProject, authToken);
                            setStatusNotice({ text: editWorkerGlobal ? 'Global worker updated.' : 'Project worker updated.' });
                          } catch (err) {
                            setStatusNotice({ text: err instanceof Error ? err.message : 'Update worker failed', isError: true });
                          }
                        }}
                        className="px-3 py-1 rounded bg-[#14B8A6] text-white font-semibold"
                      >
                        Save Worker
                      </button>
                    </div>
                  </div>
                )}

                {workers.map((w, i) => (
                  <div key={w.id ?? i} className="p-3 bg-white border rounded-lg flex flex-wrap justify-between items-center gap-2">
                    <span className="font-medium break-words min-w-0">{w.first_name} {w.last_name}</span>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono break-all">{w.badge_mac || w.mac_address || '—'}</span>
                      <button
                        type="button"
                        onClick={() => startEditWorker(w)}
                        className="px-2 py-0.5 border rounded"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          if (!selectedProject || !authToken || !w.id) return;
                          try {
                            const tr = await xanoFetch(ENDPOINTS.workerTrail(selectedProject.id, w.id), 'GET', authToken);
                            setTrailRows(unwrapList(tr));
                            setStatusNotice({ text: \`Loaded \${unwrapList(tr).length} trail events for worker #\${w.id}\` });
                          } catch (err) {
                            setStatusNotice({ text: err instanceof Error ? err.message : 'Trail lookup failed', isError: true });
                          }
                        }}
                        className="px-2 py-0.5 border rounded"
                      >
                        Trail
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          if (!selectedProject || !authToken || !w.id) return;
                          try {
                            await xanoFetch(ENDPOINTS.unassignWorker(selectedProject.id, w.id), 'POST', authToken);
                            await loadProjectData(selectedProject, authToken);
                          } catch (err) {
                            setStatusNotice({ text: err instanceof Error ? err.message : 'Unassign failed', isError: true });
                          }
                        }}
                        className="px-2 py-0.5 border border-rose-300 text-rose-600 rounded"
                      >
                        Unassign
                      </button>
                    </div>
                  </div>
                ))}

                <div className="p-3 bg-white border rounded-xl space-y-2">
                  <div className="font-bold">Project Badges ({badges.length})</div>
                  <div className="flex flex-wrap gap-2">
                    <input value={newBadgeMac} onChange={(e) => setNewBadgeMac(e.target.value)} placeholder="Badge MAC *" className="border rounded px-2 py-1 font-mono uppercase flex-1 min-w-[140px]" />
                    <input value={newBadgeLabel} onChange={(e) => setNewBadgeLabel(e.target.value)} placeholder="Label (optional)" className="border rounded px-2 py-1 flex-1 min-w-[140px]" />
                    <button
                      type="button"
                      onClick={async () => {
                        if (!selectedProject || !authToken) return;
                        const mac = normalizeMac(newBadgeMac);
                        if (!mac) {
                          setStatusNotice({ text: 'Enter Badge MAC address.', isError: true });
                          return;
                        }
                        try {
                          const payload: Record<string, unknown> = { mac, badge_mac: mac };
                          if (newBadgeLabel.trim()) payload.label = newBadgeLabel.trim();
                          await xanoFetch(ENDPOINTS.createBadge(selectedProject.id), 'POST', authToken, payload);
                          setNewBadgeMac('');
                          setNewBadgeLabel('');
                          await loadProjectData(selectedProject, authToken);
                          setStatusNotice({ text: 'Badge created.' });
                        } catch (err) {
                          setStatusNotice({ text: err instanceof Error ? err.message : 'Create badge failed', isError: true });
                        }
                      }}
                      className="px-3 py-1 rounded bg-[#14B8A6] text-white font-semibold"
                    >
                      + Create Badge
                    </button>
                  </div>
                  {badges.map((b: any, idx: number) => {
                    const bid = String(b.id ?? idx);
                    const assignedWorkerId = b.worker_id ?? b.assigned_worker_id;
                    return (
                      <div key={bid} className="p-2 border rounded-lg flex flex-wrap justify-between items-center gap-2">
                        <div className="min-w-0">
                          <span className="font-mono font-medium">{b.badge_mac || b.mac || b.mac_address || \`Badge #\${b.id}\`}</span>
                          {b.label && <span className="ml-2 text-slate-500">{b.label}</span>}
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          {assignedWorkerId ? (
                            <>
                              <span className="text-slate-600">Worker #{assignedWorkerId}</span>
                              <button
                                type="button"
                                onClick={async () => {
                                  if (!selectedProject || !authToken || !b.id) return;
                                  try {
                                    await xanoFetch(ENDPOINTS.unassignBadge(selectedProject.id, b.id), 'POST', authToken, { worker_id: assignedWorkerId });
                                    await loadProjectData(selectedProject, authToken);
                                    setStatusNotice({ text: 'Badge unassigned.' });
                                  } catch (err) {
                                    setStatusNotice({ text: err instanceof Error ? err.message : 'Unassign badge failed', isError: true });
                                  }
                                }}
                                className="px-2 py-0.5 border border-rose-300 text-rose-600 rounded"
                              >
                                Unassign
                              </button>
                            </>
                          ) : (
                            <>
                              <select
                                value={badgeWorkerSelection[bid] ?? ''}
                                onChange={(e) => setBadgeWorkerSelection((prev) => ({ ...prev, [bid]: e.target.value }))}
                                className="border rounded px-2 py-0.5 bg-white"
                              >
                                <option value="">Select worker...</option>
                                {workers.map((w: any, wi: number) => (
                                  <option key={w.id ?? wi} value={String(w.id ?? '')}>
                                    {w.first_name} {w.last_name}
                                  </option>
                                ))}
                              </select>
                              <button
                                type="button"
                                onClick={async () => {
                                  const targetWorkerId = badgeWorkerSelection[bid];
                                  if (!selectedProject || !authToken || !b.id || !targetWorkerId) {
                                    setStatusNotice({ text: 'Select a worker to assign this badge.', isError: true });
                                    return;
                                  }
                                  try {
                                    await xanoFetch(ENDPOINTS.assignBadge(selectedProject.id, b.id), 'POST', authToken, { worker_id: Number(targetWorkerId) });
                                    setBadgeWorkerSelection((prev) => ({ ...prev, [bid]: '' }));
                                    await loadProjectData(selectedProject, authToken);
                                    setStatusNotice({ text: 'Badge assigned.' });
                                  } catch (err) {
                                    setStatusNotice({ text: err instanceof Error ? err.message : 'Assign badge failed', isError: true });
                                  }
                                }}
                                className="px-2 py-0.5 rounded bg-[#14B8A6] text-white font-medium"
                              >
                                Assign
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {trailRows.length > 0 && <pre className="p-2 bg-slate-50 border rounded text-[10px] overflow-x-auto max-w-full">{JSON.stringify(trailRows, null, 2)}</pre>}
              </div>
            )}
            {screen === 'locator' && (
              <div className="space-y-2 text-xs">
                <div className="flex flex-wrap gap-2">
                  <input value={locatorSearch} onChange={(e) => setLocatorSearch(e.target.value)} placeholder="Search worker" className="border rounded px-2 py-1 flex-1 min-w-[160px] bg-white" />
                  <button
                    onClick={async () => {
                      if (!selectedProject || !authToken) return;
                      const res = await xanoFetch(\`\${ENDPOINTS.locateWorkers(selectedProject.id)}?q=\${encodeURIComponent(locatorSearch)}\`, 'GET', authToken);
                      setLocatorRows(unwrapList(res));
                    }}
                    className="px-3 py-1 rounded bg-[#14B8A6] text-white font-semibold"
                  >
                    Locate
                  </button>
                </div>
                {locatorRows.map((w, i) => (
                  <div key={w.id ?? i} className="p-3 bg-white border rounded-lg flex flex-wrap justify-between gap-2">
                    <span className="break-words">{w.first_name} {w.last_name}</span>
                    <span className="text-slate-600">{w.zone_name || w.last_seen_location || '—'}</span>
                  </div>
                ))}
              </div>
            )}
            {screen === 'organizations' && (
              <div className="space-y-3 text-xs">
                <div className="flex flex-wrap gap-2 bg-white p-3 border rounded-xl">
                  <input value={newOrgName} onChange={(e) => setNewOrgName(e.target.value)} placeholder="Organization name" className="border rounded px-2 py-1 flex-1 min-w-[160px]" />
                  <button
                    onClick={async () => {
                      if (!selectedProject || !authToken || !newOrgName.trim()) {
                        setStatusNotice({ text: 'Organization name is required.', isError: true });
                        return;
                      }
                      try {
                        await xanoFetch(ENDPOINTS.orgs(selectedProject.id), 'POST', authToken, { name: newOrgName.trim(), comapny_division: divisions[0], organization_role: 'Contractor' });
                        setNewOrgName('');
                        await loadProjectData(selectedProject, authToken);
                        setStatusNotice({ text: 'Organization added.' });
                      } catch (err) {
                        setStatusNotice({ text: err instanceof Error ? err.message : 'Add organization failed', isError: true });
                      }
                    }}
                    className="px-3 py-1 rounded bg-[#14B8A6] text-white font-semibold"
                  >
                    + Add Org
                  </button>
                </div>

                {editingOrg && (
                  <div className="bg-white p-4 border border-teal-200 rounded-xl space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="font-bold">Edit Organization #{editingOrg.id}</div>
                      <button type="button" onClick={() => setEditingOrg(null)} className="text-slate-500">Cancel</button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <input value={editOrgName} onChange={(e) => setEditOrgName(e.target.value)} placeholder="Organization name" className="border rounded px-2 py-1 flex-1 min-w-[140px]" />
                      <select value={editOrgDivision} onChange={(e) => setEditOrgDivision(e.target.value)} className="border rounded px-2 py-1 bg-white">
                        {divisions.map((d) => (
                          <option key={d} value={d}>{d}</option>
                        ))}
                      </select>
                      <input value={editOrgRole} onChange={(e) => setEditOrgRole(e.target.value)} placeholder="Role" className="border rounded px-2 py-1 flex-1 min-w-[120px]" />
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      {isAdmin ? (
                        <label className="flex items-center gap-1.5 text-slate-700">
                          <input type="checkbox" checked={editOrgGlobal} onChange={(e) => setEditOrgGlobal(e.target.checked)} />
                          Update global organization record
                        </label>
                      ) : (
                        <span />
                      )}
                      <button
                        type="button"
                        onClick={async () => {
                          if (!selectedProject || !authToken || !editingOrg?.id || !editOrgName.trim()) {
                            setStatusNotice({ text: 'Organization name is required.', isError: true });
                            return;
                          }
                          try {
                            const payload = {
                              name: editOrgName.trim(),
                              comapny_division: editOrgDivision || divisions[0],
                              organization_role: editOrgRole.trim() || 'Contractor',
                            };
                            const targetUrl = editOrgGlobal && isAdmin
                              ? ENDPOINTS.globalOrgById(editingOrg.id)
                              : ENDPOINTS.orgById(selectedProject.id, editingOrg.id);
                            await xanoFetch(targetUrl, 'PATCH', authToken, payload);
                            setEditingOrg(null);
                            await loadProjectData(selectedProject, authToken);
                            setStatusNotice({ text: editOrgGlobal && isAdmin ? 'Global organization updated.' : 'Organization updated.' });
                          } catch (err) {
                            setStatusNotice({ text: err instanceof Error ? err.message : 'Update organization failed', isError: true });
                          }
                        }}
                        className="px-3 py-1 rounded bg-[#14B8A6] text-white font-semibold"
                      >
                        Save Org
                      </button>
                    </div>
                  </div>
                )}

                {orgs.map((o, i) => (
                  <div key={o.id ?? i} className="p-3 bg-white border rounded-lg flex flex-wrap justify-between items-center gap-2">
                    <span className="font-bold break-words">{o.name}</span>
                    <div className="flex flex-wrap items-center gap-2">
                      <span>{o.role || 'Contractor'} ({o.workers_count ?? 0})</span>
                      <button
                        type="button"
                        onClick={() => startEditOrg(o)}
                        className="px-2 py-0.5 border rounded"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          if (!selectedProject || !authToken || !o.id) return;
                          try {
                            await xanoFetch(ENDPOINTS.orgById(selectedProject.id, o.id), 'DELETE', authToken);
                            await loadProjectData(selectedProject, authToken);
                          } catch (err) {
                            setStatusNotice({ text: err instanceof Error ? err.message : 'Remove organization failed', isError: true });
                          }
                        }}
                        className="px-2 py-0.5 border border-rose-300 text-rose-600 rounded"
                      >
                        Remove
                      </button>
                      {isAdmin && (
                        <button
                          type="button"
                          onClick={async () => {
                            if (!selectedProject || !authToken || !o.id) return;
                            try {
                              await xanoFetch(ENDPOINTS.globalOrgById(o.id), 'DELETE', authToken);
                              await loadProjectData(selectedProject, authToken);
                              setStatusNotice({ text: 'Global organization deleted.' });
                            } catch (err) {
                              setStatusNotice({ text: err instanceof Error ? err.message : 'Global delete failed', isError: true });
                            }
                          }}
                          className="px-2 py-0.5 bg-rose-600 text-white rounded"
                        >
                          Delete Global
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
            {screen === 'group-message' && (
              <div className="bg-white p-4 border rounded-xl space-y-2 text-xs w-full max-w-md">
                <textarea value={smsText} onChange={(e) => setSmsText(e.target.value)} placeholder="Group SMS/MMS message" className="w-full border rounded p-2" />
                <select value={smsAudience} onChange={(e) => setSmsAudience(e.target.value)} className="w-full border rounded p-2">
                  <option value="24h">Workers onsite in the last 24 hours</option>
                  <option value="7d">Workers onsite in the last 7 days</option>
                </select>
                <button
                  onClick={async () => {
                    if (!selectedProject || !authToken) return;
                    if (!smsText.trim()) {
                      setStatusNotice({ text: 'Enter a broadcast message before sending.', isError: true });
                      return;
                    }
                    try {
                      const job = await xanoFetch(ENDPOINTS.startSmsJob, 'POST', authToken, { project_id: selectedProject.id, message: smsText.trim(), timeframe_key: smsAudience, audience: smsAudience });
                      const jobId = job.job_id ?? job.id;
                      if (jobId != null) {
                        setSmsJob({ id: jobId, status: String(job.status ?? 'queued') });
                        pollSmsJob(jobId, authToken);
                      }
                      setSmsText('');
                      setStatusNotice({ text: 'SMS job queued with live backend' });
                    } catch (err) {
                      setStatusNotice({ text: err instanceof Error ? err.message : 'SMS broadcast failed', isError: true });
                    }
                  }}
                  className="px-3 py-1.5 rounded bg-[#14B8A6] text-white font-semibold"
                >
                  Send SMS Broadcast
                </button>
                {smsJob && (
                  <div className="p-2.5 bg-slate-50 border rounded-lg space-y-0.5 text-[11px]">
                    <div className="font-semibold">Job #{smsJob.id} — {smsJob.status}</div>
                    {(smsJob.sent !== undefined || smsJob.failed !== undefined || smsJob.total !== undefined) && (
                      <div className="text-slate-600">
                        Sent: {smsJob.sent ?? 0} · Failed: {smsJob.failed ?? 0}{smsJob.total !== undefined ? \` · Total: \${smsJob.total}\` : ''}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
            {screen === 'monitors' && (
              <div className="space-y-3 text-xs">
                <div className="flex flex-wrap gap-2 bg-white p-3 border rounded-xl">
                  <input value={newMonitorMac} onChange={(e) => setNewMonitorMac(e.target.value)} placeholder="Monitor MAC / Serial *" className="border rounded px-2 py-1 font-mono uppercase flex-1 min-w-[140px]" />
                  <input value={newMonitorZone} onChange={(e) => setNewMonitorZone(e.target.value)} placeholder="Zone Name (optional)" className="border rounded px-2 py-1 flex-1 min-w-[140px]" />
                  <button
                    onClick={async () => {
                      if (!selectedProject || !authToken) return;
                      const mac = normalizeMac(newMonitorMac);
                      if (!mac) {
                        setStatusNotice({ text: 'Enter Monitor MAC address.', isError: true });
                        return;
                      }
                      try {
                        const payload: Record<string, unknown> = { serial_number: mac, mac, protocol_version: 2 };
                        if (newMonitorZone.trim()) payload.zone_name = newMonitorZone.trim();
                        await xanoFetch(ENDPOINTS.attachMonitor(selectedProject.id), 'POST', authToken, payload);
                        setNewMonitorMac(''); setNewMonitorZone('');
                        await loadProjectData(selectedProject, authToken);
                        setStatusNotice({ text: 'Monitor attached.' });
                      } catch (err) {
                        setStatusNotice({ text: err instanceof Error ? err.message : 'Attach monitor failed', isError: true });
                      }
                    }}
                    className="px-3 py-1 rounded bg-[#14B8A6] text-white font-semibold"
                  >
                    Attach Monitor
                  </button>
                </div>
                {monitors.map((m, i) => (
                  <div key={m.id ?? i} className="p-3 bg-white border rounded-lg flex flex-wrap justify-between items-center gap-2">
                    <span className="font-mono break-all">{m.mac || m.mac_address}</span>
                    <span>{m.zone_name || m.status}</span>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
        </div>
      </main>
    </div>
  );
}
`,
    },
    {
      path: isAps ? 'src/ApsEmbedBridge.ts' : 'src/ProcoreEmbedBridge.ts',
      name: isAps ? 'ApsEmbedBridge.ts' : 'ProcoreEmbedBridge.ts',
      language: 'typescript',
      category: 'typescript',
      description: `Standalone context bridge for ${isAps ? 'Autodesk ACC / BIM 360' : 'Procore'} project synchronization`,
      content: `export interface HostProjectContext {
  projectId: string;
  projectName: string;
  hostPlatform: '${isAps ? 'autodesk_acc' : 'procore'}';
}

export function readHostContextFromUrl(): HostProjectContext | null {
  const params = new URLSearchParams(window.location.search);
  const projectId = params.get('project_id');
  if (!projectId) return null;
  return {
    projectId,
    projectName: params.get('project_name') || 'Active Site',
    hostPlatform: '${isAps ? 'autodesk_acc' : 'procore'}',
  };
}
`,
    },
    {
      path: 'package.json',
      name: 'package.json',
      language: 'json',
      category: 'json',
      description: 'Standalone Vite + React package configuration (zero WeWeb scripts)',
      content: JSON.stringify(
        {
          name: config.packageName.replace(/[^a-z0-9-]/gi, '-').toLowerCase(),
          private: true,
          version: '2.0.0',
          scripts: {
            dev: 'vite --port 3000',
            build: 'vite build',
          },
          dependencies: {
            react: '^19.0.0',
            'react-dom': '^19.0.0',
            'lucide-react': '^0.511.0',
          },
          devDependencies: {
            '@tailwindcss/vite': '^4.1.0',
            '@types/react': '^19.0.0',
            '@types/react-dom': '^19.0.0',
            '@vitejs/plugin-react': '^4.4.0',
            tailwindcss: '^4.1.0',
            typescript: '^5.8.0',
            vite: '^6.3.0',
          },
        },
        null,
        2
      ),
    },
  ];
}
