import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  BarChart3,
  Building2,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  Download,
  FileSpreadsheet,
  FileText,
  FolderKanban,
  History,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  MessageSquare,
  Pencil,
  Plus,
  Radio,
  RefreshCw,
  Search,
  Settings,
  Tag,
  Trash2,
  Upload,
  User,
  Users,
  X,
} from 'lucide-react';
import { Platform } from '../types';
import {
  extractImageUrl,
  extractMeProjects,
  extractMeUserDisplayName,
  extractOwnerOrganizationId,
  firstNonEmptyString,
  hasXanoAdminRole,
  siteFocusApi,
  unwrapXanoList,
  XanoUserProfile,
} from '../utils/siteFocusApi';

export type StandaloneScreen =
  | 'login'
  | 'projects'
  | 'overview'
  | 'trends'
  | 'workers'
  | 'locator'
  | 'organizations'
  | 'group-message'
  | 'monitors';

interface ProjectItem {
  id: number;
  name: string;
  address: string;
  status: string;
  started?: string;
  maxOrgs: number;
  maxWorkers: number;
  weather: {
    forecast: string;
    high: string;
    low: string;
    humidity: string;
    wind: string;
  };
  sceneHue: string;
  sceneVariant: 'campus' | 'tower' | 'substation' | 'industrial' | 'blueprint';
  sitePhotoUrl?: string;
}

interface WorkerItem {
  id: number;
  firstName: string;
  lastName: string;
  displayName?: string;
  email: string;
  phone: string;
  status: 'Active';
  organization: string;
  badgeMac: string;
  title: string;
  trade: string;
  lastSeenLocation: string;
  lastSeenAt: string;
}

interface OrgItem {
  id: number;
  name: string;
  role: string;
  projectNumber: string;
  pocName: string;
  pocPhone: string;
  pocEmail: string;
  primary: boolean;
  showOnOverview: boolean;
  workersCount: number;
  division: string;
  removed?: boolean;
}

interface MonitorItem {
  id: number;
  status: 'Assigned' | 'Available' | 'Maintenance';
  mac: string;
  uuid: string;
  zone: string;
  zoneId: string;
}

interface BadgeItem {
  id: number;
  mac: string;
  status: string;
  workerId?: number;
  workerName?: string;
}

interface DirectoryOrgItem {
  id: number;
  name: string;
  division: string;
  primaryName: string;
  primaryPhone: string;
  primaryEmail: string;
  source: 'platform' | 'public';
}

interface TrailEntry {
  id: number;
  zone: string;
  timestamp: string;
  event: string;
}

const EMPTY_PROJECT: ProjectItem = {
  id: 0,
  name: '',
  address: '',
  status: 'Active',
  maxOrgs: 0,
  maxWorkers: 0,
  weather: { forecast: '—', high: '—', low: '—', humidity: '—', wind: '—' },
  sceneHue: '#1E3A5F',
  sceneVariant: 'campus',
};

interface SiteFocusStandalonePreviewProps {
  appName: string;
  platform: Platform;
  isCompactViewport: boolean;
  isTabletOrWide: boolean;
  onLogEvent?: (msg: string) => void;
}

const ProjectThumbnail: React.FC<{
  variant: ProjectItem['sceneVariant'];
  hue: string;
  label: string;
  sitePhotoUrl?: string;
}> = ({ variant, hue, label, sitePhotoUrl }) => (
  <div
    className="w-full h-24 rounded-lg overflow-hidden relative flex items-end p-2 border border-slate-200/70"
    style={{
      background:
        variant === 'blueprint'
          ? 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)'
          : `linear-gradient(135deg, ${hue} 0%, #0f172a 100%)`,
    }}
  >
    {sitePhotoUrl ? (
      <img src={sitePhotoUrl} alt={label} className="absolute inset-0 w-full h-full object-cover" />
    ) : (
      <svg viewBox="0 0 220 96" className="absolute inset-0 w-full h-full" preserveAspectRatio="xMidYMid slice">
        {variant === 'blueprint' ? (
          <g stroke="#64748b" strokeWidth="1.2" fill="none" opacity="0.65">
            <rect x="28" y="42" width="164" height="36" fill="#e2e8f0" />
            <polygon points="24,42 110,18 196,42" fill="#f1f5f9" />
            <line x1="65" y1="42" x2="65" y2="78" />
            <line x1="110" y1="42" x2="110" y2="78" />
            <line x1="155" y1="42" x2="155" y2="78" />
          </g>
        ) : (
          <g>
            <rect x="0" y="72" width="220" height="24" fill="rgba(15,23,42,0.45)" />
            <rect x="22" y="34" width="68" height="44" rx="2" fill="rgba(255,255,255,0.18)" stroke="rgba(255,255,255,0.35)" />
            <rect x="96" y="20" width="54" height="58" rx="2" fill="rgba(255,255,255,0.24)" stroke="rgba(255,255,255,0.45)" />
            <rect x="156" y="42" width="42" height="36" rx="2" fill="rgba(255,255,255,0.14)" stroke="rgba(255,255,255,0.3)" />
            <line x1="62" y1="78" x2="62" y2="10" stroke="#f59e0b" strokeWidth="2" />
            <line x1="40" y1="14" x2="118" y2="14" stroke="#f59e0b" strokeWidth="2" />
            <line x1="106" y1="14" x2="106" y2="28" stroke="#fbbf24" strokeWidth="1" />
          </g>
        )}
      </svg>
    )}
    <span
      className={`relative text-[10px] font-mono tracking-tight px-1.5 py-0.5 rounded ${
        variant === 'blueprint' && !sitePhotoUrl
          ? 'bg-white/90 text-slate-700 border border-slate-300'
          : 'bg-slate-900/75 text-white/95'
      }`}
    >
      {label}
    </span>
  </div>
);

interface OverviewLiveData {
  onsiteOrgs: number;
  maxOrgs: number;
  onsiteWorkers: number;
  maxWorkers: number;
  orgsOnsite: Array<{ id?: number; name: string; workersCount: number }>;
  recentReports: Array<{ id?: number; title: string; date?: string; status?: string }>;
}

interface TrendPoint {
  day: string;
  onsite: number;
  hours: number;
  cumulative: number;
}

function mapXanoProject(raw: Record<string, unknown>, idx: number): ProjectItem {
  const src = (raw.project && typeof raw.project === 'object' ? raw.project : raw) as Record<string, unknown>;
  const id = Number(src.id ?? src.project_id ?? raw.project_id ?? idx + 1) || idx + 1;
  const name = firstNonEmptyString(src.name, src.project_name, src.title, raw.project_name, raw.name) || `Project #${id}`;
  const addressParts = [src.address, src.project_address, src.street_address, src.city, src.state, src.zip]
    .filter((v) => typeof v === 'string' && v.trim() && v.trim().toLowerCase() !== 'null')
    .map(String);
  const address =
    firstNonEmptyString(src.full_address, src.location, src.address, src.project_address) ||
    addressParts.join(', ') ||
    'No address specified';
  const weatherObj = (src.weather && typeof src.weather === 'object'
    ? src.weather
    : {}) as Record<string, unknown>;
  const hues = ['#1E3A5F', '#334155', '#0F766E', '#1D4ED8', '#0369A1', '#475569'];
  const variants: ProjectItem['sceneVariant'][] = ['campus', 'tower', 'substation', 'industrial', 'blueprint'];

  return {
    id,
    name,
    address,
    status: firstNonEmptyString(src.project_status, src.status, raw.project_status, raw.status) || 'Active',
    started: firstNonEmptyString(src.project_start_date, src.start_date, src.started_at, src.started),
    maxOrgs: Number(src.max_orgs ?? src.max_organizations ?? 9) || 9,
    maxWorkers: Number(src.max_workers ?? 35) || 35,
    weather: {
      forecast: firstNonEmptyString(weatherObj.forecast, src.forecast) || '—',
      high: firstNonEmptyString(weatherObj.high, weatherObj.temp_high) || '—',
      low: firstNonEmptyString(weatherObj.low, weatherObj.temp_low) || '—',
      humidity: firstNonEmptyString(weatherObj.humidity) || '—',
      wind: firstNonEmptyString(weatherObj.wind, weatherObj.wind_gusts) || '—',
    },
    sceneHue: hues[id % hues.length],
    sceneVariant: variants[id % variants.length],
    sitePhotoUrl: extractImageUrl(
      src.project_cover_image ?? src.cover_image ?? src.photo ?? src.site_photo ?? src.image ?? src.photo_url
    ),
  };
}

function mapXanoWorker(raw: Record<string, unknown>, idx: number): WorkerItem {
  const orgObj = (raw.organization && typeof raw.organization === 'object'
    ? raw.organization
    : {}) as Record<string, unknown>;
  const badgeObj = (raw.badge && typeof raw.badge === 'object'
    ? raw.badge
    : {}) as Record<string, unknown>;
  const fullName = String(raw.name ?? raw.full_name ?? '').trim();
  const splitName = fullName ? fullName.split(/\s+/) : [];
  const firstName = String(raw.first_name ?? raw.firstName ?? splitName[0] ?? 'Worker');
  const lastName = String(raw.last_name ?? raw.lastName ?? (splitName.slice(1).join(' ') || `#${idx + 1}`));
  const macRaw = String(
    raw.badge_mac ??
      raw.mac_address ??
      raw.mac ??
      badgeObj.mac_address ??
      badgeObj.mac ??
      ''
  )
    .trim()
    .toUpperCase();

  return {
    id: Number(raw.id ?? raw.worker_id ?? idx + 1) || idx + 1,
    firstName,
    lastName,
    displayName: raw.display_name ? String(raw.display_name) : undefined,
    email: String(raw.email ?? ''),
    phone: String(raw.phone ?? raw.phone_number ?? ''),
    status: 'Active',
    organization: String(
      orgObj.name ??
        raw.organization_name ??
        (typeof raw.organization === 'string' ? raw.organization : '') ??
        raw.employer ??
        'Unassigned'
    ),
    badgeMac: macRaw || '—',
    title: String(raw.title ?? raw.job_title ?? '—') || '—',
    trade: String(raw.trade ?? raw.trade_name ?? 'General') || 'General',
    lastSeenLocation: String(
      raw.last_seen_location ?? raw.zone_name ?? raw.room_name ?? raw.location ?? '—'
    ),
    lastSeenAt: String(raw.last_seen_at ?? raw.last_seen ?? raw.updated_at ?? '—'),
  };
}

function mapXanoOrg(raw: Record<string, unknown>, idx: number): OrgItem {
  const nestedOrg = (raw.organization && typeof raw.organization === 'object'
    ? raw.organization
    : {}) as Record<string, unknown>;
  return {
    id: Number(raw.id ?? raw.organization_id ?? nestedOrg.id ?? idx + 1) || idx + 1,
    name: String(raw.name ?? nestedOrg.name ?? raw.organization_name ?? `Organization #${idx + 1}`),
    role: String(raw.role ?? raw.project_role ?? 'Contractor'),
    projectNumber: String(raw.project_number ?? raw.org_project_number ?? '0'),
    pocName: String(raw.poc_name ?? raw.primary_contact_name ?? ''),
    pocPhone: String(raw.poc_phone ?? raw.primary_contact_phone ?? ''),
    pocEmail: String(raw.poc_email ?? raw.primary_contact_email ?? ''),
    primary: Boolean(raw.primary ?? raw.is_primary ?? false),
    showOnOverview: raw.show_on_overview !== undefined ? Boolean(raw.show_on_overview) : true,
    workersCount: Number(raw.workers_count ?? raw.worker_count ?? 0) || 0,
    division: String(raw.division ?? nestedOrg.division ?? 'General'),
    removed: Boolean(raw.removed ?? raw.is_removed ?? false),
  };
}

function mapXanoMonitor(raw: Record<string, unknown>, idx: number): MonitorItem {
  const zoneObj = (raw.zone && typeof raw.zone === 'object'
    ? raw.zone
    : {}) as Record<string, unknown>;
  const rawStatus = String(raw.status ?? 'Available').toLowerCase();
  const status: MonitorItem['status'] = rawStatus.includes('maint')
    ? 'Maintenance'
    : rawStatus.includes('assign') || zoneObj.name || raw.zone_name
    ? 'Assigned'
    : 'Available';
  return {
    id: Number(raw.id ?? idx + 1) || idx + 1,
    status,
    mac: String(raw.mac ?? raw.mac_address ?? '—').toUpperCase(),
    uuid: String(raw.uuid ?? raw.auth_uuid ?? '—') || '—',
    zone: String(zoneObj.name ?? raw.zone_name ?? (typeof raw.zone === 'string' ? raw.zone : '') ?? '—') || '—',
    zoneId: String(zoneObj.id ?? raw.zone_id ?? ''),
  };
}

function formatUsernameFromEmail(email: string): string {
  const local = email.split('@')[0]?.trim();
  if (!local) return 'Mile Joncevski';
  return local
    .split(/[._-]+/)
    .filter(Boolean)
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
    .join(' ');
}

export const SiteFocusStandalonePreview: React.FC<SiteFocusStandalonePreviewProps> = ({
  appName,
  platform,
  isCompactViewport,
  isTabletOrWide,
  onLogEvent,
}) => {
  const [screen, setScreen] = useState<StandaloneScreen>('login');
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [signupName, setSignupName] = useState('');
  const [loginEmail, setLoginEmail] = useState('mile.joncevski@vaddcs.com');
  const [loginPassword, setLoginPassword] = useState('');
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [meProfile, setMeProfile] = useState<XanoUserProfile | null>(null);
  const [ownerOrgId, setOwnerOrgId] = useState<number | undefined>(undefined);
  const [isAdmin, setIsAdmin] = useState(false); // Resolved from backend /auth/me_v2 roles & profile
  const [loggedInUserName, setLoggedInUserName] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [forgotNotice, setForgotNotice] = useState<string | null>(null);

  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [selectedProject, setSelectedProject] = useState<ProjectItem>(EMPTY_PROJECT);
  const [isSyncingProject, setIsSyncingProject] = useState(false);
  const [backendSyncError, setBackendSyncError] = useState<string | null>(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Admin Create Project drawer state
  const [createProjectOpen, setCreateProjectOpen] = useState(false);
  const [npName, setNpName] = useState('');
  const [npAddress, setNpAddress] = useState('');
  const [npStarted, setNpStarted] = useState('');
  const [npMaxOrgs, setNpMaxOrgs] = useState('10');
  const [npMaxWorkers, setNpMaxWorkers] = useState('50');

  // Project Overview state (current + today live snapshots)
  const [overviewWindow, setOverviewWindow] = useState<'current' | 'today'>('current');
  const [liveOverviewByWindow, setLiveOverviewByWindow] = useState<{
    current: OverviewLiveData | null;
    today: OverviewLiveData | null;
  }>({ current: null, today: null });

  // Workforce Trends state
  const [trendsSummaryFor, setTrendsSummaryFor] = useState<'Organization' | 'Trade' | 'All Workers'>('Organization');
  const [trendsDateRange, setTrendsDateRange] = useState<'Last 7 Days' | 'Last 14 Days' | 'Last 30 Days'>('Last 7 Days');
  const [appliedRangeLabel, setAppliedRangeLabel] = useState('Dec 2 – Dec 8');
  const [trendsTimezone, setTrendsTimezone] = useState('America/New_York');
  const [liveTrendsCounts, setLiveTrendsCounts] = useState<{
    organizations: number;
    workers: number;
    totalHours: number;
  } | null>(null);
  const [liveTrendSeries, setLiveTrendSeries] = useState<TrendPoint[] | null>(null);

  // Dynamic reference options from backend (trades & divisions)
  const [tradeOptions, setTradeOptions] = useState<string[]>(['General', 'Electrical', 'Concrete', 'Plumbing', 'HVAC']);
  const [divisionOptions, setDivisionOptions] = useState<string[]>(['General', 'Electrical', 'Mechanical', 'Management']);

  // Workers & Locator state & drawers
  const [workers, setWorkers] = useState<WorkerItem[]>([]);
  const [liveLocatorRows, setLiveLocatorRows] = useState<WorkerItem[] | null>(null);
  const [workerSearch, setWorkerSearch] = useState('');
  const [workerOrgFilter, setWorkerOrgFilter] = useState('All');
  const [badgeFilter, setBadgeFilter] = useState<'All' | 'Assigned' | 'Unassigned'>('All');
  const [createWorkerOpen, setCreateWorkerOpen] = useState(false);
  const [bulkUploadOpen, setBulkUploadOpen] = useState(false);
  const [isMutating, setIsMutating] = useState(false);

  // Create Worker form fields
  const [wFirst, setWFirst] = useState('');
  const [wLast, setWLast] = useState('');
  const [wDisplay, setWDisplay] = useState('');
  const [wEmail, setWEmail] = useState('');
  const [wPhone, setWPhone] = useState('');
  const [wStreet, setWStreet] = useState('');
  const [wCity, setWCity] = useState('');
  const [wState, setWState] = useState('TX');
  const [wZip, setWZip] = useState('');
  const [wEmgName, setWEmgName] = useState('');
  const [wEmgPhone, setWEmgPhone] = useState('');
  const [wEmgRel, setWEmgRel] = useState('');
  const [wTitle, setWTitle] = useState('');
  const [wExp, setWExp] = useState('Journeyman');
  const [wEmployer, setWEmployer] = useState('VADD');
  const [wTrade, setWTrade] = useState('General');
  const [wBadgeMac, setWBadgeMac] = useState('');

  // Bulk Upload CSV state
  const csvInputRef = useRef<HTMLInputElement>(null);
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [csvFileName, setCsvFileName] = useState<string | null>(null);
  const [csvPreviewRows, setCsvPreviewRows] = useState<WorkerItem[]>([]);

  // Locator state
  const [locatorSearch, setLocatorSearch] = useState('');
  const [locatorOrgFilter, setLocatorOrgFilter] = useState('All');
  const [locatorPage, setLocatorPage] = useState(1);

  // Organizations state & drawers
  const [orgs, setOrgs] = useState<OrgItem[]>([]);
  const [orgSearch, setOrgSearch] = useState('');
  const [showRemovedOrgs, setShowRemovedOrgs] = useState(false);
  const [addOrgOpen, setAddOrgOpen] = useState(false);
  const [editingOrg, setEditingOrg] = useState<OrgItem | null>(null);

  // Add Org form state
  const [aoName, setAoName] = useState('');
  const [aoDivision, setAoDivision] = useState('General');
  const [aoPrimaryName, setAoPrimaryName] = useState('');
  const [aoPrimaryPhone, setAoPrimaryPhone] = useState('');
  const [aoPrimaryEmail, setAoPrimaryEmail] = useState('');
  const [aoRole, setAoRole] = useState('');
  const [aoPocName, setAoPocName] = useState('');
  const [aoPocPhone, setAoPocPhone] = useState('');
  const [aoPocEmail, setAoPocEmail] = useState('');
  const [aoProjectNum, setAoProjectNum] = useState('');
  const [aoIsPrimary, setAoIsPrimary] = useState(false);
  const [aoShowOverview, setAoShowOverview] = useState(true);

  // Edit Org form state
  const [eoName, setEoName] = useState('');
  const [eoDivision, setEoDivision] = useState('');
  const [eoPrimaryName, setEoPrimaryName] = useState('');
  const [eoPrimaryPhone, setEoPrimaryPhone] = useState('');
  const [eoPrimaryEmail, setEoPrimaryEmail] = useState('');
  const [eoRole, setEoRole] = useState('');
  const [eoProjNum, setEoProjNum] = useState('');
  const [eoPocName, setEoPocName] = useState('');
  const [eoPocPhone, setEoPocPhone] = useState('');
  const [eoPocEmail, setEoPocEmail] = useState('');
  const [eoPrimary, setEoPrimary] = useState(false);
  const [eoShowOverview, setEoShowOverview] = useState(true);

  // Group Message state
  const [msgText, setMsgText] = useState('');
  const [msgAudience, setMsgAudience] = useState<'24h' | '7d' | ''>('');
  const [msgImageUrl, setMsgImageUrl] = useState<string | null>(null);
  const [msgImageFile, setMsgImageFile] = useState<File | null>(null);
  const [msgImageName, setMsgImageName] = useState<string | null>(null);
  const [msgSentNotice, setMsgSentNotice] = useState<string | null>(null);
  const msgFileRef = useRef<HTMLInputElement>(null);

  // Monitors state & drawer
  const [monitors, setMonitors] = useState<MonitorItem[]>([]);
  const [addMonitorOpen, setAddMonitorOpen] = useState(false);
  const [mMac, setMMac] = useState('');
  const [mUuid, setMUuid] = useState('');
  const [mZoneName, setMZoneName] = useState('');
  const [mZoneId, setMZoneId] = useState('');

  // Report Detail, Edit Worker, Worker Trail, Badges & Platform Org Directory state
  const [reportDetailState, setReportDetailState] = useState<{
    id: number;
    title: string;
    date?: string;
    status?: string;
    loading: boolean;
    detail: Record<string, unknown> | null;
    roomWorkers: WorkerItem[];
  } | null>(null);

  const [editingWorker, setEditingWorker] = useState<WorkerItem | null>(null);
  const [ewFirst, setEwFirst] = useState('');
  const [ewLast, setEwLast] = useState('');
  const [ewEmail, setEwEmail] = useState('');
  const [ewPhone, setEwPhone] = useState('');
  const [ewTitle, setEwTitle] = useState('');
  const [ewTrade, setEwTrade] = useState('General');
  const [ewOrg, setEwOrg] = useState('');
  const [ewBadgeMac, setEwBadgeMac] = useState('');

  const [trailWorker, setTrailWorker] = useState<WorkerItem | null>(null);
  const [workerTrailRows, setWorkerTrailRows] = useState<TrailEntry[]>([]);
  const [isLoadingTrail, setIsLoadingTrail] = useState(false);

  const [badges, setBadges] = useState<BadgeItem[]>([]);
  const [badgesDrawerOpen, setBadgesDrawerOpen] = useState(false);
  const [newBadgeMac, setNewBadgeMac] = useState('');
  const [assignTargetWorkerByBadge, setAssignTargetWorkerByBadge] = useState<Record<number, string>>({});

  const [directoryOrgs, setDirectoryOrgs] = useState<DirectoryOrgItem[]>([]);
  const [selectedDirectoryOrgKey, setSelectedDirectoryOrgKey] = useState('');

  // Quick banner feedback inside app
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const notify = (text: string) => {
    setToastMsg(text);
    onLogEvent?.(`[Standalone ${platform.toUpperCase()}] ${text}`);
    setTimeout(() => setToastMsg(null), 2600);
  };

  const navigateTo = (next: StandaloneScreen) => {
    setScreen(next);
    setMobileMenuOpen(false);
    onLogEvent?.(`[Navigation] -> ${next}`);
  };

  const parseOverviewPayload = (
    raw: Record<string, unknown> | undefined,
    fallbackProject: ProjectItem
  ): OverviewLiveData | null => {
    if (!raw || typeof raw !== 'object' || Object.keys(raw).length === 0) return null;
    const totals = (raw.totals && typeof raw.totals === 'object' ? raw.totals : raw) as Record<string, unknown>;
    const orgsListRaw = unwrapXanoList(raw.organizations_onsite ?? raw.orgs_onsite ?? raw.organizations, [
      'items',
      'data',
      'organizations',
    ]);
    const reportsRaw = unwrapXanoList(raw.recent_reports ?? raw.reports, ['items', 'data', 'reports']);
    return {
      onsiteOrgs: Number(totals.organizations_onsite ?? totals.orgs_onsite ?? totals.onsite_orgs ?? orgsListRaw.length ?? 0) || 0,
      maxOrgs: Number(totals.max_orgs ?? totals.max_organizations ?? fallbackProject.maxOrgs) || fallbackProject.maxOrgs,
      onsiteWorkers: Number(totals.workers_onsite ?? totals.onsite_workers ?? 0) || 0,
      maxWorkers: Number(totals.max_workers ?? fallbackProject.maxWorkers) || fallbackProject.maxWorkers,
      orgsOnsite: orgsListRaw.map((o, i) => ({
        id: Number(o.id ?? i + 1),
        name: String(o.name ?? o.organization_name ?? 'Organization'),
        workersCount: Number(o.workers_count ?? o.onsite_count ?? o.count ?? 0) || 0,
      })),
      recentReports: reportsRaw.map((r, i) => ({
        id: Number(r.id ?? i + 1),
        title: String(r.title ?? r.name ?? r.report_name ?? `Report #${i + 1}`),
        date: r.created_at || r.date ? String(r.created_at ?? r.date) : undefined,
        status: r.status ? String(r.status) : undefined,
      })),
    };
  };

  const applyTrendsResponse = (
    summaryRes: Record<string, unknown> | undefined,
    analyticsRes: Record<string, unknown> | undefined
  ) => {
    const src = (summaryRes && Object.keys(summaryRes).length > 0 ? summaryRes : analyticsRes) || {};
    if (Object.keys(src).length > 0) {
      const organizations = Number(src.organizations_count ?? src.organizations ?? src.total_organizations ?? 0) || 0;
      const workersCount = Number(src.workers_count ?? src.workers ?? src.total_workers ?? 0) || 0;
      const totalHours = Number(src.total_hours_worked ?? src.total_hours ?? src.hours_worked ?? 0) || 0;
      setLiveTrendsCounts({ organizations, workers: workersCount, totalHours });
      if (typeof src.timezone === 'string' && src.timezone) setTrendsTimezone(src.timezone);
      if (typeof src.date_range_label === 'string' && src.date_range_label) {
        setAppliedRangeLabel(src.date_range_label);
      }
    }
    const seriesSrc = analyticsRes || summaryRes || {};
    const rows = unwrapXanoList(
      seriesSrc.daily ?? seriesSrc.series ?? seriesSrc.days ?? seriesSrc.chart_data ?? seriesSrc,
      ['daily', 'series', 'days', 'chart_data', 'items', 'data']
    );
    if (rows.length > 0) {
      let runningCum = 0;
      const mapped: TrendPoint[] = rows.map((pt, idx) => {
        const onsite = Number(pt.workers_onsite ?? pt.onsite ?? pt.workers ?? 0) || 0;
        const hours = Number(pt.hours_worked ?? pt.total_hours ?? pt.hours ?? 0) || 0;
        const explicitCum = pt.cumulative_hours ?? pt.cumulative;
        runningCum = explicitCum !== undefined ? Number(explicitCum) || 0 : runningCum + hours;
        return {
          day: String(pt.date ?? pt.day ?? pt.label ?? `Day ${idx + 1}`),
          onsite,
          hours,
          cumulative: runningCum,
        };
      });
      setLiveTrendSeries(mapped);
    } else if (Object.keys(src).length > 0) {
      // Backend responded with empty activity — show zeroed series rather than mock bars
      setLiveTrendSeries([
        { day: 'Day 1', onsite: 0, hours: 0, cumulative: 0 },
        { day: 'Day 2', onsite: 0, hours: 0, cumulative: 0 },
        { day: 'Day 3', onsite: 0, hours: 0, cumulative: 0 },
        { day: 'Day 4', onsite: 0, hours: 0, cumulative: 0 },
        { day: 'Day 5', onsite: 0, hours: 0, cumulative: 0 },
        { day: 'Day 6', onsite: 0, hours: 0, cumulative: 0 },
        { day: 'Day 7', onsite: 0, hours: 0, cumulative: 0 },
      ]);
    }
  };

  const refreshLiveProjectData = async (proj: ProjectItem, token: string) => {
    setIsSyncingProject(true);
    setBackendSyncError(null);
    setWorkers([]);
    setLiveLocatorRows([]);
    setOrgs([]);
    setMonitors([]);
    setBadges([]);
    setLiveOverviewByWindow({ current: null, today: null });
    setLiveTrendsCounts(null);
    setLiveTrendSeries(null);
    const [
      overviewRes,
      currentRes,
      todayRes,
      summaryRes,
      analyticsRes,
      workersRes,
      locatorRes,
      orgsRes,
      orgCountsRes,
      monitorsRes,
    ] = await Promise.allSettled([
      siteFocusApi.getProjectOverview(proj.id, token),
      siteFocusApi.getOverviewCurrent(proj.id, token),
      siteFocusApi.getOverviewTodayStats(proj.id, token),
      siteFocusApi.getWorkforceSummary(proj.id, token),
      siteFocusApi.getWorkforceAnalytics(proj.id, token),
      siteFocusApi.getWorkers(proj.id, token),
      siteFocusApi.locateWorkers(proj.id, token),
      siteFocusApi.getProjectOrganizations(proj.id, token, { include_removed: true }),
      siteFocusApi.getOrgWorkerCounts(proj.id, token),
      siteFocusApi.getMonitors(proj.id, token),
    ]);

    let updatedProject = proj;
    if (overviewRes.status === 'fulfilled' && overviewRes.value && typeof overviewRes.value === 'object') {
      const ov = overviewRes.value as Record<string, unknown>;
      const projObj = (ov.project && typeof ov.project === 'object' ? ov.project : ov) as Record<string, unknown>;
      const merged = mapXanoProject({ ...projObj, id: proj.id }, 0);
      updatedProject = {
        ...proj,
        name: projObj.name ? merged.name : proj.name,
        address: projObj.address || projObj.street_address || projObj.location ? merged.address : proj.address,
        started: merged.started ?? proj.started,
        maxOrgs: projObj.max_orgs || projObj.max_organizations ? merged.maxOrgs : proj.maxOrgs,
        maxWorkers: projObj.max_workers ? merged.maxWorkers : proj.maxWorkers,
        sitePhotoUrl: merged.sitePhotoUrl ?? proj.sitePhotoUrl,
        weather:
          merged.weather.forecast !== '—' || merged.weather.high !== '—'
            ? merged.weather
            : proj.weather,
      };
      setSelectedProject(updatedProject);
      setProjects((prev) => prev.map((p) => (p.id === proj.id ? updatedProject : p)));
    }

    const currentParsed =
      currentRes.status === 'fulfilled'
        ? parseOverviewPayload(currentRes.value, updatedProject)
        : overviewRes.status === 'fulfilled'
        ? parseOverviewPayload(overviewRes.value, updatedProject)
        : null;
    const todayParsed =
      todayRes.status === 'fulfilled'
        ? parseOverviewPayload(todayRes.value, updatedProject)
        : null;
    setLiveOverviewByWindow({
      current: currentParsed,
      today: todayParsed ?? currentParsed,
    });

    if (summaryRes.status === 'fulfilled' || analyticsRes.status === 'fulfilled') {
      applyTrendsResponse(
        summaryRes.status === 'fulfilled' ? summaryRes.value : undefined,
        analyticsRes.status === 'fulfilled' ? analyticsRes.value : undefined
      );
    }

    if (workersRes.status === 'fulfilled') {
      const rawWorkers = unwrapXanoList(workersRes.value, ['workers', 'items', 'data', 'results']);
      setWorkers(rawWorkers.map(mapXanoWorker));
      onLogEvent?.(`[Xano] Hydrated ${rawWorkers.length} live workers for project #${proj.id}`);
    }

    if (locatorRes.status === 'fulfilled') {
      const rawLoc = unwrapXanoList(locatorRes.value, ['workers', 'locator', 'items', 'data', 'results']);
      setLiveLocatorRows(rawLoc.map(mapXanoWorker));
    } else {
      setLiveLocatorRows(null);
    }

    if (orgsRes.status === 'fulfilled') {
      const countsMap = new Map<number, number>();
      if (orgCountsRes.status === 'fulfilled') {
        const countRows = unwrapXanoList(orgCountsRes.value, ['organizations', 'counts', 'items', 'data']);
        countRows.forEach((c) => {
          const cid = Number(c.organization_id ?? c.id);
          const cnt = Number(c.workers_count ?? c.worker_count ?? c.count ?? 0);
          if (!Number.isNaN(cid)) countsMap.set(cid, cnt);
        });
      }
      const rawOrgs = unwrapXanoList(orgsRes.value, ['organizations', 'items', 'data', 'results']);
      const mappedOrgs = rawOrgs.map((o, i) => {
        const mapped = mapXanoOrg(o, i);
        const mergedCount = countsMap.get(mapped.id);
        return mergedCount !== undefined ? { ...mapped, workersCount: mergedCount } : mapped;
      });
      setOrgs(mappedOrgs);
      onLogEvent?.(`[Xano] Hydrated ${mappedOrgs.length} live organizations for project #${proj.id}`);
    }

    if (monitorsRes.status === 'fulfilled') {
      const rawMonitors = unwrapXanoList(monitorsRes.value, ['monitors', 'items', 'data', 'results']);
      setMonitors(rawMonitors.map(mapXanoMonitor));
      onLogEvent?.(`[Xano] Hydrated ${rawMonitors.length} live monitors for project #${proj.id}`);
    }

    siteFocusApi
      .getBadges(proj.id, token)
      .then((res) => {
        const rawBadges = unwrapXanoList(res, ['badges', 'items', 'data', 'results']);
        setBadges(
          rawBadges.map((b, idx) => {
            const wObj = (b.worker && typeof b.worker === 'object' ? b.worker : {}) as Record<string, unknown>;
            const wName =
              [wObj.first_name, wObj.last_name].filter(Boolean).join(' ') ||
              (b.worker_name ? String(b.worker_name) : undefined);
            return {
              id: Number(b.id ?? idx + 1) || idx + 1,
              mac: String(b.mac ?? b.mac_address ?? b.badge_mac ?? '—').toUpperCase(),
              status: String(b.status ?? (wName || b.worker_id ? 'Assigned' : 'Available')),
              workerId: b.worker_id ? Number(b.worker_id) : wObj.id ? Number(wObj.id) : undefined,
              workerName: wName,
            };
          })
        );
      })
      .catch(() => {});

    const rejected = [workersRes, orgsRes, monitorsRes].filter((r) => r.status === 'rejected');
    if (rejected.length === 3) {
      setBackendSyncError('Could not load live project records from Xano. Check your session or network.');
    }
    setIsSyncingProject(false);
  };

  useEffect(() => {
    if (!authToken) return;
    siteFocusApi.ping(authToken).catch(() => {});
    const timer = window.setInterval(() => {
      siteFocusApi.ping(authToken).catch(() => {});
    }, 60000);
    return () => window.clearInterval(timer);
  }, [authToken]);

  useEffect(() => {
    if (!authToken || screen === 'login' || screen === 'projects') return;
    if (screen === 'locator') {
      siteFocusApi
        .locateWorkers(selectedProject.id, authToken, {
          search: locatorSearch.trim() || undefined,
        })
        .then((res) => {
          const rows = unwrapXanoList(res, ['workers', 'locator', 'items', 'data', 'results']);
          setLiveLocatorRows(rows.map(mapXanoWorker));
        })
        .catch(() => {});
    }
  }, [authToken, screen, selectedProject.id, locatorSearch]);

  const hydrateProjectsFromMe = async (token: string, fallbackName?: string) => {
    const me = await siteFocusApi.getMe(token);
    setMeProfile(me);
    const fullName = extractMeUserDisplayName(me, fallbackName || loggedInUserName || 'User');
    setLoggedInUserName(fullName);
    setIsAdmin(hasXanoAdminRole(me));
    const resolvedProjects = extractMeProjects(me).map(mapXanoProject);
    setProjects(resolvedProjects);
    const derivedOrg = extractOwnerOrganizationId(me);
    if (derivedOrg) setOwnerOrgId(derivedOrg);
    return { me, resolvedProjects, fullName };
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const email = loginEmail.trim();
    const password = loginPassword;
    const fallbackName = formatUsernameFromEmail(email);
    setForgotNotice(null);
    setLoginError(null);

    if (!email || !password.trim()) {
      setLoginError('Email and password are required.');
      return;
    }

    setIsSigningIn(true);
    try {
      const authRes =
        authMode === 'signup'
          ? await siteFocusApi.signup({
              name: signupName.trim() || fallbackName,
              email,
              password,
            })
          : await siteFocusApi.login(email, password);
      const token = authRes.authToken || authRes.accessToken || authRes.token || null;
      if (!token) {
        throw new Error(authMode === 'signup' ? 'Signup failed. Please check your details.' : 'Invalid email or password.');
      }

      setAuthToken(token);
      const [meRes, tradesRes, divisionsRes, platOrgsRes] = await Promise.allSettled([
        siteFocusApi.getMe(token),
        siteFocusApi.getTrades(token),
        siteFocusApi.getDivisions(token),
        siteFocusApi.getPlatformOrganizations(token),
      ]);

      let resolvedProjects: ProjectItem[] = [];
      let derivedOrgId: number | undefined;
      if (meRes.status === 'fulfilled') {
        const me = meRes.value;
        setMeProfile(me);
        const fullName = extractMeUserDisplayName(me, fallbackName);
        setLoggedInUserName(fullName);
        const backendAdmin = hasXanoAdminRole(me);
        setIsAdmin(backendAdmin);
        resolvedProjects = extractMeProjects(me).map(mapXanoProject);
        derivedOrgId = extractOwnerOrganizationId(me);
        onLogEvent?.(`[Xano Auth] /auth/login_v2 + /auth/me_v2 verified (${fullName}, admin=${backendAdmin})`);
      } else {
        setLoggedInUserName(fallbackName);
        setIsAdmin(false);
      }

      if (!derivedOrgId && platOrgsRes.status === 'fulfilled') {
        const orgList = unwrapXanoList(platOrgsRes.value, ['organizations', 'items', 'data', 'results']);
        const firstId = Number(orgList[0]?.id);
        if (firstId > 0) derivedOrgId = firstId;
      }
      setOwnerOrgId(derivedOrgId);

      setProjects(resolvedProjects);
      setSelectedProject(resolvedProjects[0] ?? EMPTY_PROJECT);
      onLogEvent?.(`[Xano] Loaded ${resolvedProjects.length} live projects for account`);

      if (tradesRes.status === 'fulfilled') {
        const tradesList = unwrapXanoList(tradesRes.value, ['trades', 'items', 'data'])
          .map((t) => String(t.name ?? t.label ?? t.title ?? ''))
          .filter(Boolean);
        if (tradesList.length > 0) setTradeOptions(tradesList);
      }
      if (divisionsRes.status === 'fulfilled') {
        const divList = unwrapXanoList(divisionsRes.value, ['divisions', 'items', 'data'])
          .map((d) => String(d.name ?? d.label ?? d.title ?? ''))
          .filter(Boolean);
        if (divList.length > 0) setDivisionOptions(divList);
      }

      setScreen('projects');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Invalid email or password.';
      setLoginError(message);
      setAuthToken(null);
      setMeProfile(null);
      setIsAdmin(false);
      onLogEvent?.(`[Xano Auth] Login denied: ${message}`);
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleLogout = () => {
    if (authToken) {
      siteFocusApi.logout(authToken).catch(() => {});
      setAuthToken(null);
    }
    setMobileMenuOpen(false);
    setCreateProjectOpen(false);
    setMeProfile(null);
    setOwnerOrgId(undefined);
    setIsAdmin(false);
    setProjects([]);
    setSelectedProject(EMPTY_PROJECT);
    setWorkers([]);
    setOrgs([]);
    setMonitors([]);
    setBadges([]);
    setLiveOverviewByWindow({ current: null, today: null });
    setLiveTrendsCounts(null);
    setLiveTrendSeries(null);
    setLiveLocatorRows(null);
    setBackendSyncError(null);
    setScreen('login');
    onLogEvent?.(`[Auth] User logged out (${loggedInUserName})`);
  };

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!npName.trim()) {
      notify('Project Name is required');
      return;
    }
    const maxOrgsNum = Math.max(1, parseInt(npMaxOrgs, 10) || 10);
    const maxWorkersNum = Math.max(1, parseInt(npMaxWorkers, 10) || 50);

    if (authToken) {
      setIsMutating(true);
      try {
        let resolvedOrg = ownerOrgId;
        if (!resolvedOrg) {
          const platOrgs = await siteFocusApi.getPlatformOrganizations(authToken).catch(() => null);
          const list = platOrgs ? unwrapXanoList(platOrgs, ['organizations', 'items', 'data', 'results']) : [];
          const firstId = Number(list[0]?.id);
          if (firstId > 0) resolvedOrg = firstId;
        }
        const res = await siteFocusApi.createProject(
          {
            owner_organization: resolvedOrg ?? 1,
            name: npName.trim(),
            address: npAddress.trim() || '55 Rue Plumet, Paris, TX 20147',
            start_date: npStarted.trim() || undefined,
            max_orgs: maxOrgsNum,
            max_workers: maxWorkersNum,
          },
          authToken
        );
        const refreshed = await hydrateProjectsFromMe(authToken).catch(() => null);
        if (!refreshed || refreshed.resolvedProjects.length === 0) {
          const created = mapXanoProject(
            {
              ...res,
              name: res.name ?? res.project_name ?? npName.trim(),
              address: res.address ?? (npAddress.trim() || '55 Rue Plumet, Paris, TX 20147'),
              max_orgs: res.max_orgs ?? maxOrgsNum,
              max_workers: res.max_workers ?? maxWorkersNum,
            },
            0
          );
          setProjects((prev) => [created, ...prev]);
        }
        setCreateProjectOpen(false);
        setNpName('');
        setNpAddress('');
        setNpStarted('');
        setNpMaxOrgs('10');
        setNpMaxWorkers('50');
        notify(`Created project ${npName.trim()} on backend`);
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Failed to create project';
        notify(`Create project failed: ${msg}`);
      } finally {
        setIsMutating(false);
      }
      return;
    }
  };

  const handleSelectProject = (proj: ProjectItem) => {
    setSelectedProject(proj);
    setScreen('overview');
    setMobileMenuOpen(false);
    setLiveOverviewByWindow({ current: null, today: null });
    setLiveTrendsCounts(null);
    setLiveTrendSeries(null);
    setLiveLocatorRows(null);
    onLogEvent?.(`[Project Selected] ${proj.name} -> Project Overview`);

    if (authToken) {
      refreshLiveProjectData(proj, authToken);
    }
  };

  // Filtered Workers
  const filteredWorkers = useMemo(() => {
    return workers.filter((w) => {
      const full = `${w.firstName} ${w.lastName} ${w.displayName || ''} ${w.badgeMac} ${w.organization}`.toLowerCase();
      const matchesSearch = !workerSearch || full.includes(workerSearch.toLowerCase());
      const matchesOrg = workerOrgFilter === 'All' || w.organization === workerOrgFilter;
      const hasMac = w.badgeMac && w.badgeMac !== '—';
      const matchesBadge =
        badgeFilter === 'All' ||
        (badgeFilter === 'Assigned' && hasMac) ||
        (badgeFilter === 'Unassigned' && !hasMac);
      return matchesSearch && matchesOrg && matchesBadge;
    });
  }, [workers, workerSearch, workerOrgFilter, badgeFilter]);

  // Filtered Locator (uses live locator endpoint rows when available, falling back to workers)
  const filteredLocator = useMemo(() => {
    const source = liveLocatorRows ?? workers;
    return source.filter((w) => {
      const full = `${w.firstName} ${w.lastName}`.toLowerCase();
      const matchesSearch = !locatorSearch || full.includes(locatorSearch.toLowerCase());
      const matchesOrg = locatorOrgFilter === 'All' || w.organization === locatorOrgFilter;
      return matchesSearch && matchesOrg;
    });
  }, [liveLocatorRows, workers, locatorSearch, locatorOrgFilter]);

  const orgOptions = useMemo(() => {
    const names = Array.from(new Set(orgs.map((o) => o.name)));
    return names;
  }, [orgs]);

  // Filtered Organizations
  const filteredOrgs = useMemo(() => {
    return orgs.filter((o) => {
      if (!showRemovedOrgs && o.removed) return false;
      return !orgSearch || o.name.toLowerCase().includes(orgSearch.toLowerCase());
    });
  }, [orgs, orgSearch, showRemovedOrgs]);

  // Handlers
  const resetCreateWorkerForm = () => {
    setWFirst('');
    setWLast('');
    setWDisplay('');
    setWEmail('');
    setWPhone('');
    setWStreet('');
    setWCity('');
    setWState('TX');
    setWZip('');
    setWEmgName('');
    setWEmgPhone('');
    setWEmgRel('');
    setWTitle('');
    setWExp('Journeyman');
    setWEmployer(orgOptions[0] || 'VADD');
    setWTrade('General');
    setWBadgeMac('');
  };

  const handleCreateWorker = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!wFirst.trim() || !wLast.trim()) {
      notify('First Name and Last Name are required');
      return;
    }
    const badgeMac = wBadgeMac.trim().toUpperCase();
    const matchedOrg = orgs.find((o) => o.name === (wEmployer || 'VADD'));

    if (!authToken) {
      notify('Sign in first to save worker to backend');
      return;
    }

    setIsMutating(true);
    try {
      const createdRes = await siteFocusApi.createWorker(
        selectedProject.id,
        {
          first_name: wFirst.trim(),
          last_name: wLast.trim(),
          display_name: wDisplay.trim() || undefined,
          pii: {
            phone_num: wPhone.trim(),
            email: wEmail.trim(),
          },
          email: wEmail.trim(),
          phone: wPhone.trim(),
          street_address: wStreet.trim() || undefined,
          city: wCity.trim() || undefined,
          state_region: wState.trim() || undefined,
          state: wState.trim() || undefined,
          postal_code: wZip.trim() || undefined,
          zip: wZip.trim() || undefined,
          emergency_contact_name: wEmgName.trim() || undefined,
          emergency_contact_number: wEmgPhone.trim() || undefined,
          emergency_contact_phone: wEmgPhone.trim() || undefined,
          emergency_contact_relationship: wEmgRel.trim() || undefined,
          company_general: wEmployer || 'VADD',
          organization: wEmployer || 'VADD',
          organization_id_project: matchedOrg?.id,
          organization_id: matchedOrg?.id,
          assign_to_project: true,
          title: wTitle.trim() || undefined,
          experience_level: wExp,
          trade: wTrade,
          badge_mac: badgeMac || undefined,
        },
        authToken
      );
      const workersRes = await siteFocusApi.getWorkers(selectedProject.id, authToken).catch(() => null);
      if (workersRes) {
        setWorkers(unwrapXanoList(workersRes, ['workers', 'items', 'data', 'results']).map(mapXanoWorker));
      } else {
        setWorkers((prev) => [mapXanoWorker(createdRes, 0), ...prev]);
      }
      setCreateWorkerOpen(false);
      resetCreateWorkerForm();
      notify(`Created worker ${wFirst.trim()} ${wLast.trim()}${badgeMac ? ` (MAC: ${badgeMac})` : ''}`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to create worker';
      notify(`Create worker error: ${msg}`);
    } finally {
      setIsMutating(false);
    }
  };

  const parseCsvText = (text: string, name: string) => {
    const lines = text
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    const startIdx = lines[0]?.toLowerCase().includes('first') ? 1 : 0;
    const parsed: WorkerItem[] = lines.slice(startIdx).map((line, idx) => {
      const cols = line.split(',').map((c) => c.trim().replace(/^"|"$/g, ''));
      return {
        id: Date.now() + idx,
        firstName: cols[0] || `Worker`,
        lastName: cols[1] || `#${idx + 1}`,
        email: cols[2] || '',
        phone: cols[3] || '',
        organization: cols[4] || 'VADD',
        title: cols[5] || 'Field Worker',
        badgeMac: (cols[6] || 'AABBCCDDEEFF').toUpperCase(),
        status: 'Active',
        trade: 'General',
        lastSeenLocation: 'Checked In',
        lastSeenAt: 'Imported CSV',
      };
    });
    setCsvFileName(name);
    setCsvPreviewRows(parsed);
  };

  const handleCsvFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCsvFile(file);
    const reader = new FileReader();
    reader.onload = () => {
      parseCsvText(String(reader.result || ''), file.name);
    };
    reader.readAsText(file);
  };

  const handleLoadSampleCsv = () => {
    const sample = `first_name,last_name,email,phone,organization,title,badge_mac
Elena,Vance,elena@vadd.com,555-0201,VADD,Superintendent,B4E62D89A102
Marcus,Reed,marcus@vadd.com,555-0202,Test Practice Org1,Foreman,C82B9644F11A
Sofia,Chen,sofia@vadd.com,555-0203,Test Practice Org,Electrician,D0EF761299B4`;
    setCsvFile(new File([sample], 'sitefocus_workers_sample.csv', { type: 'text/csv' }));
    parseCsvText(sample, 'sitefocus_workers_sample.csv');
  };

  const handleConfirmCsvImport = async () => {
    if (csvPreviewRows.length === 0 || !authToken) return;
    setIsMutating(true);
    try {
      await siteFocusApi.bulkUploadWorkers(
        selectedProject.id,
        {
          rows: csvPreviewRows.map((r) => ({
            first_name: r.firstName,
            last_name: r.lastName,
            email: r.email,
            phone: r.phone,
            organization: r.organization,
            title: r.title,
            badge_mac: r.badgeMac,
          })),
          dry_run: false,
        },
        authToken
      );
      const workersRes = await siteFocusApi.getWorkers(selectedProject.id, authToken).catch(() => null);
      if (workersRes) {
        setWorkers(unwrapXanoList(workersRes, ['workers', 'items', 'data', 'results']).map(mapXanoWorker));
      } else {
        setWorkers((prev) => [...csvPreviewRows, ...prev]);
      }
      notify(`Uploaded ${csvPreviewRows.length} workers via Xano bulk import`);
      setCsvPreviewRows([]);
      setCsvFile(null);
      setCsvFileName(null);
      setBulkUploadOpen(false);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Bulk CSV upload failed';
      notify(`Bulk upload error: ${msg}`);
    } finally {
      setIsMutating(false);
    }
  };

  const openEditOrgDrawer = (org: OrgItem) => {
    setEditingOrg(org);
    setEoName(org.name);
    setEoDivision(org.division);
    setEoPrimaryName(org.pocName);
    setEoPrimaryPhone(org.pocPhone);
    setEoPrimaryEmail(org.pocEmail);
    setEoRole(org.role);
    setEoProjNum(org.projectNumber);
    setEoPocName(org.pocName);
    setEoPocPhone(org.pocPhone);
    setEoPocEmail(org.pocEmail);
    setEoPrimary(org.primary);
    setEoShowOverview(org.showOnOverview);
    if (authToken) {
      siteFocusApi
        .getGlobalOrganization(org.id, authToken)
        .then((res) => {
          if (res && typeof res === 'object') {
            if (typeof res.name === 'string' && res.name) setEoName(res.name);
            if (typeof res.division === 'string' && res.division) setEoDivision(res.division);
            if (typeof res.primary_contact_name === 'string') setEoPrimaryName(res.primary_contact_name);
            if (typeof res.primary_contact_phone === 'string') setEoPrimaryPhone(res.primary_contact_phone);
            if (typeof res.primary_contact_email === 'string') setEoPrimaryEmail(res.primary_contact_email);
          }
        })
        .catch(() => {});
    }
  };

  const handleSaveGlobalOrgDetails = async () => {
    if (!editingOrg || !authToken) return;
    setIsMutating(true);
    try {
      await siteFocusApi.updateGlobalOrganization(
        editingOrg.id,
        {
          name: eoName || editingOrg.name,
          division: eoDivision,
          primary_contact_name: eoPrimaryName,
          primary_contact_phone: eoPrimaryPhone,
          primary_contact_email: eoPrimaryEmail,
        },
        authToken
      );
      const orgsRes = await siteFocusApi
        .getProjectOrganizations(selectedProject.id, authToken, { include_removed: true })
        .catch(() => null);
      if (orgsRes) {
        setOrgs(unwrapXanoList(orgsRes, ['organizations', 'items', 'data', 'results']).map(mapXanoOrg));
      }
      notify(`Saved global organization details for ${eoName}`);
      setEditingOrg(null);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to update global organization';
      notify(`Save global failed: ${msg}`);
    } finally {
      setIsMutating(false);
    }
  };

  const handleSaveOrgDetails = async () => {
    if (!editingOrg || !authToken) return;
    setIsMutating(true);
    try {
      await siteFocusApi.updateProjectOrganization(
        selectedProject.id,
        editingOrg.id,
        {
          name: eoName || editingOrg.name,
          division: eoDivision,
          organization_role: eoRole,
          role: eoRole,
          org_project_number: eoProjNum,
          project_number: eoProjNum,
          org_project_POC: eoPocName || eoPrimaryName,
          poc_name: eoPocName || eoPrimaryName,
          poc_phone: eoPocPhone || eoPrimaryPhone,
          poc_email: eoPocEmail || eoPrimaryEmail,
          is_primary_org: eoPrimary,
          is_primary: eoPrimary,
          show_on_header: eoShowOverview,
          show_on_overview: eoShowOverview,
        },
        authToken
      );
      const orgsRes = await siteFocusApi
        .getProjectOrganizations(selectedProject.id, authToken, { include_removed: true })
        .catch(() => null);
      if (orgsRes) {
        setOrgs(unwrapXanoList(orgsRes, ['organizations', 'items', 'data', 'results']).map(mapXanoOrg));
      }
      notify(`Saved settings for ${eoName}`);
      setEditingOrg(null);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to update organization';
      notify(`Save failed: ${msg}`);
    } finally {
      setIsMutating(false);
    }
  };

  const loadDirectoryOrganizations = async () => {
    const token = authToken;
    const [platRes, pubRes] = await Promise.allSettled([
      token ? siteFocusApi.getPlatformOrganizations(token) : Promise.resolve([]),
      siteFocusApi.getPublicOrganizations(token),
    ]);
    const list: DirectoryOrgItem[] = [];
    if (platRes.status === 'fulfilled') {
      unwrapXanoList(platRes.value, ['organizations', 'items', 'data', 'results']).forEach((o, i) => {
        list.push({
          id: Number(o.id ?? i + 1) || i + 1,
          name: String(o.name ?? o.organization_name ?? ''),
          division: String(o.division ?? 'General'),
          primaryName: String(o.primary_contact_name ?? o.poc_name ?? ''),
          primaryPhone: String(o.primary_contact_phone ?? o.poc_phone ?? ''),
          primaryEmail: String(o.primary_contact_email ?? o.poc_email ?? ''),
          source: 'platform',
        });
      });
    }
    if (pubRes.status === 'fulfilled') {
      unwrapXanoList(pubRes.value, ['organizations', 'items', 'data', 'results']).forEach((o, i) => {
        const name = String(o.name ?? o.organization_name ?? '');
        if (name && !list.some((x) => x.name.toLowerCase() === name.toLowerCase())) {
          list.push({
            id: Number(o.id ?? i + 1000) || i + 1000,
            name,
            division: String(o.division ?? 'General'),
            primaryName: String(o.primary_contact_name ?? o.poc_name ?? ''),
            primaryPhone: String(o.primary_contact_phone ?? o.poc_phone ?? ''),
            primaryEmail: String(o.primary_contact_email ?? o.poc_email ?? ''),
            source: 'public',
          });
        }
      });
    }
    setDirectoryOrgs(list.filter((d) => d.name));
  };

  const handleOpenReportDetail = async (r: { id?: number; title: string; date?: string; status?: string }) => {
    const rid = r.id ?? 1;
    setReportDetailState({
      id: rid,
      title: r.title,
      date: r.date,
      status: r.status,
      loading: Boolean(authToken),
      detail: null,
      roomWorkers: [],
    });
    if (!authToken) return;
    const [detailRes, roomRes] = await Promise.allSettled([
      siteFocusApi.getWorkforceReportDetail(selectedProject.id, rid, authToken),
      siteFocusApi.getRoomWorkers(selectedProject.id, rid, authToken),
    ]);
    setReportDetailState((prev) =>
      prev && prev.id === rid
        ? {
            ...prev,
            loading: false,
            detail: detailRes.status === 'fulfilled' ? detailRes.value : null,
            roomWorkers:
              roomRes.status === 'fulfilled'
                ? unwrapXanoList(roomRes.value, ['workers', 'items', 'data', 'results']).map(mapXanoWorker)
                : [],
          }
        : prev
    );
  };

  const openEditWorkerDrawer = (w: WorkerItem) => {
    setEditingWorker(w);
    setEwFirst(w.firstName);
    setEwLast(w.lastName);
    setEwEmail(w.email);
    setEwPhone(w.phone);
    setEwTitle(w.title === '—' ? '' : w.title);
    setEwTrade(w.trade || 'General');
    setEwOrg(w.organization);
    setEwBadgeMac(w.badgeMac === '—' ? '' : w.badgeMac);
  };

  const handleSaveWorker = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingWorker || !authToken) return;
    setIsMutating(true);
    try {
      const matchedOrg = orgs.find((o) => o.name === ewOrg);
      await Promise.all([
        siteFocusApi.editGlobalWorker(
          editingWorker.id,
          {
            first_name: ewFirst.trim(),
            last_name: ewLast.trim(),
            email: ewEmail.trim(),
            phone: ewPhone.trim(),
            trade: ewTrade,
          },
          authToken
        ),
        siteFocusApi.editProjectWorker(
          selectedProject.id,
          editingWorker.id,
          {
            title: ewTitle.trim(),
            trade: ewTrade,
            organization: ewOrg,
            organization_id: matchedOrg?.id,
            badge_mac: ewBadgeMac.trim().toUpperCase() || undefined,
          },
          authToken
        ),
      ]);
      const workersRes = await siteFocusApi.getWorkers(selectedProject.id, authToken).catch(() => null);
      if (workersRes) {
        setWorkers(unwrapXanoList(workersRes, ['workers', 'items', 'data', 'results']).map(mapXanoWorker));
      }
      notify(`Updated worker ${ewFirst.trim()} ${ewLast.trim()}`);
      setEditingWorker(null);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to update worker';
      notify(`Update worker error: ${msg}`);
    } finally {
      setIsMutating(false);
    }
  };

  const handleUnassignWorker = async () => {
    if (!editingWorker || !authToken) return;
    setIsMutating(true);
    try {
      await siteFocusApi.unassignWorker(selectedProject.id, editingWorker.id, authToken);
      const workersRes = await siteFocusApi.getWorkers(selectedProject.id, authToken).catch(() => null);
      if (workersRes) {
        setWorkers(unwrapXanoList(workersRes, ['workers', 'items', 'data', 'results']).map(mapXanoWorker));
      } else {
        setWorkers((prev) => prev.filter((w) => w.id !== editingWorker.id));
      }
      notify(`Unassigned ${editingWorker.firstName} ${editingWorker.lastName} from project`);
      setEditingWorker(null);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to unassign worker';
      notify(`Unassign error: ${msg}`);
    } finally {
      setIsMutating(false);
    }
  };

  const handleOpenWorkerTrail = async (w: WorkerItem) => {
    setTrailWorker(w);
    setWorkerTrailRows([]);
    if (!authToken) return;
    setIsLoadingTrail(true);
    try {
      const res = await siteFocusApi.getWorkerTrail(selectedProject.id, w.id, authToken);
      const raw = unwrapXanoList(res, ['trail', 'events', 'items', 'data', 'results']);
      setWorkerTrailRows(
        raw.map((t, idx) => ({
          id: Number(t.id ?? idx + 1) || idx + 1,
          zone: String(t.zone_name ?? t.room_name ?? t.location ?? t.zone ?? 'Onsite Zone'),
          timestamp: String(t.timestamp ?? t.created_at ?? t.seen_at ?? '—'),
          event: String(t.event ?? t.status ?? 'Detected'),
        }))
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to load worker trail';
      notify(`Trail error: ${msg}`);
    } finally {
      setIsLoadingTrail(false);
    }
  };

  const handleDownloadCsvTemplate = async () => {
    let csvText = 'first_name,last_name,email,phone,organization,title,badge_mac\n';
    if (authToken) {
      try {
        const res = await siteFocusApi.getBulkUploadTemplate(selectedProject.id, authToken);
        if (typeof res === 'string' && res.trim()) {
          csvText = res;
        } else if (res && typeof res === 'object') {
          const obj = res as Record<string, unknown>;
          if (typeof obj.csv === 'string' && obj.csv.trim()) csvText = obj.csv;
          else if (typeof obj.template === 'string' && obj.template.trim()) csvText = obj.template;
          else if (typeof obj.raw === 'string' && obj.raw.trim()) csvText = obj.raw;
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Failed to download template';
        notify(`Template error: ${msg}`);
        return;
      }
    }
    const blob = new Blob([csvText], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `project_${selectedProject.id}_workers_template.csv`;
    a.click();
    URL.revokeObjectURL(url);
    notify('Downloaded bulk upload CSV template');
  };

  const reloadProjectBadges = async () => {
    if (!authToken) return;
    const res = await siteFocusApi.getBadges(selectedProject.id, authToken);
    const rawBadges = unwrapXanoList(res, ['badges', 'items', 'data', 'results']);
    setBadges(
      rawBadges.map((b, idx) => {
        const wObj = (b.worker && typeof b.worker === 'object' ? b.worker : {}) as Record<string, unknown>;
        const wName =
          [wObj.first_name, wObj.last_name].filter(Boolean).join(' ') ||
          (b.worker_name ? String(b.worker_name) : undefined);
        return {
          id: Number(b.id ?? idx + 1) || idx + 1,
          mac: String(b.mac ?? b.mac_address ?? b.badge_mac ?? '—').toUpperCase(),
          status: String(b.status ?? (wName || b.worker_id ? 'Assigned' : 'Available')),
          workerId: b.worker_id ? Number(b.worker_id) : wObj.id ? Number(wObj.id) : undefined,
          workerName: wName,
        };
      })
    );
  };

  const handleCreateBadge = async (e: React.FormEvent) => {
    e.preventDefault();
    const mac = newBadgeMac.trim().toUpperCase();
    if (!mac || !authToken) return;
    setIsMutating(true);
    try {
      await siteFocusApi.createBadge(selectedProject.id, { mac, mac_address: mac }, authToken);
      await reloadProjectBadges();
      setNewBadgeMac('');
      notify(`Created badge ${mac}`);
    } catch (err) {
      notify(`Create badge failed: ${err instanceof Error ? err.message : 'Error'}`);
    } finally {
      setIsMutating(false);
    }
  };

  const handleAssignBadgeToWorker = async (badgeId: number) => {
    const targetWorkerId = assignTargetWorkerByBadge[badgeId];
    if (!targetWorkerId || !authToken) return;
    setIsMutating(true);
    try {
      await siteFocusApi.assignBadge(
        selectedProject.id,
        badgeId,
        { worker_id: Number(targetWorkerId) },
        authToken
      );
      await Promise.all([reloadProjectBadges(), refreshLiveProjectData(selectedProject, authToken)]);
      notify('Assigned badge to worker');
    } catch (err) {
      notify(`Assign badge failed: ${err instanceof Error ? err.message : 'Error'}`);
    } finally {
      setIsMutating(false);
    }
  };

  const handleUnassignBadge = async (badgeId: number) => {
    if (!authToken) return;
    setIsMutating(true);
    try {
      await siteFocusApi.unassignBadge(selectedProject.id, badgeId, authToken);
      await Promise.all([reloadProjectBadges(), refreshLiveProjectData(selectedProject, authToken)]);
      notify('Unassigned badge');
    } catch (err) {
      notify(`Unassign badge failed: ${err instanceof Error ? err.message : 'Error'}`);
    } finally {
      setIsMutating(false);
    }
  };

  const handleRemoveOrg = async () => {
    if (!editingOrg || !authToken) return;
    setIsMutating(true);
    try {
      await siteFocusApi.removeProjectOrganization(selectedProject.id, editingOrg.id, authToken);
      const orgsRes = await siteFocusApi
        .getProjectOrganizations(selectedProject.id, authToken, { include_removed: true })
        .catch(() => null);
      if (orgsRes) {
        setOrgs(unwrapXanoList(orgsRes, ['organizations', 'items', 'data', 'results']).map(mapXanoOrg));
      } else {
        setOrgs((prev) => prev.map((o) => (o.id === editingOrg.id ? { ...o, removed: true } : o)));
      }
      notify(`Removed ${editingOrg.name} from project`);
      setEditingOrg(null);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to remove organization';
      notify(`Remove failed: ${msg}`);
    } finally {
      setIsMutating(false);
    }
  };

  const handleAddOrg = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aoName.trim()) {
      notify('Organization Name is required');
      return;
    }
    if (!authToken) return;
    setIsMutating(true);
    try {
      await siteFocusApi.addOrganization(
        selectedProject.id,
        {
          name: aoName.trim(),
          comapny_division: aoDivision,
          division: aoDivision,
          contact: {
            full_name: aoPrimaryName.trim(),
            phone: aoPrimaryPhone.trim(),
            email: aoPrimaryEmail.trim(),
          },
          primary_contact_name: aoPrimaryName.trim(),
          primary_contact_phone: aoPrimaryPhone.trim(),
          primary_contact_email: aoPrimaryEmail.trim(),
          organization_role: aoRole.trim() || 'Contractor',
          role: aoRole.trim() || 'Contractor',
          org_project_number: aoProjectNum.trim() || '0',
          project_number: aoProjectNum.trim() || '0',
          org_project_POC: aoPocName.trim() || aoPrimaryName.trim(),
          poc_name: aoPocName.trim() || aoPrimaryName.trim(),
          poc_phone: aoPocPhone.trim() || aoPrimaryPhone.trim(),
          poc_email: aoPocEmail.trim() || aoPrimaryEmail.trim(),
          is_primary_org: aoIsPrimary,
          is_primary: aoIsPrimary,
          show_on_header: aoShowOverview,
          show_on_overview: aoShowOverview,
        },
        authToken
      );
      const orgsRes = await siteFocusApi
        .getProjectOrganizations(selectedProject.id, authToken, { include_removed: true })
        .catch(() => null);
      if (orgsRes) {
        setOrgs(unwrapXanoList(orgsRes, ['organizations', 'items', 'data', 'results']).map(mapXanoOrg));
      }
      const createdName = aoName.trim();
      setAddOrgOpen(false);
      setAoName('');
      setAoRole('');
      setAoProjNumReset();
      notify(`Added organization ${createdName}`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to add organization';
      notify(`Add organization error: ${msg}`);
    } finally {
      setIsMutating(false);
    }
  };

  const setAoProjNumReset = () => {
    setAoProjectNum('');
    setAoPrimaryName('');
    setAoPrimaryPhone('');
    setAoPrimaryEmail('');
    setAoPocName('');
    setAoPocPhone('');
    setAoPocEmail('');
    setAoIsPrimary(false);
    setAoShowOverview(true);
  };

  const handleAttachMonitor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mMac.trim()) {
      notify('Monitor MAC is required');
      return;
    }
    if (!authToken) return;
    setIsMutating(true);
    try {
      const macUpper = mMac.trim().toUpperCase();
      await siteFocusApi.attachMonitor(
        selectedProject.id,
        {
          mac: macUpper,
          mac_address: macUpper,
          uuid: mUuid.trim() || undefined,
          zone_name: mZoneName.trim() || undefined,
          zone_id: mZoneId.trim() || undefined,
        },
        authToken
      );
      const monsRes = await siteFocusApi.getMonitors(selectedProject.id, authToken).catch(() => null);
      if (monsRes) {
        setMonitors(unwrapXanoList(monsRes, ['monitors', 'items', 'data', 'results']).map(mapXanoMonitor));
      }
      setMMac('');
      setMUuid('');
      setMZoneName('');
      setMZoneId('');
      setAddMonitorOpen(false);
      notify(`Attached monitor ${macUpper}`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to attach monitor';
      notify(`Attach monitor error: ${msg}`);
    } finally {
      setIsMutating(false);
    }
  };

  const handleGroupMessageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1024 * 1024) {
      notify('File exceeds 1 MB max size');
      return;
    }
    setMsgImageFile(file);
    const url = URL.createObjectURL(file);
    setMsgImageUrl(url);
    setMsgImageName(file.name);
  };

  const handleGroupMessageSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!msgText.trim() && !msgImageFile) {
      notify('Enter an SMS/MMS message or attach an image');
      return;
    }
    if (!authToken) return;
    const audLabel =
      msgAudience === '7d'
        ? 'Workers onsite in the last 7 days'
        : 'Workers onsite in the last 24 hours';

    setIsMutating(true);
    try {
      let res: Record<string, unknown>;
      if (msgImageFile) {
        const form = new FormData();
        form.append('project_id', String(selectedProject.id));
        form.append('message', msgText.trim());
        form.append('audience', msgAudience || '24h');
        form.append('image', msgImageFile);
        res = await siteFocusApi.startSmsJob(form, authToken);
      } else {
        res = await siteFocusApi.startSmsJob(
          {
            project_id: selectedProject.id,
            message: msgText.trim(),
            audience: msgAudience || '24h',
          },
          authToken
        );
      }
      const jobId = res.job_id ?? res.id;
      let statusLabel = res.status ? ` (${String(res.status)})` : '';
      if (jobId) {
        const statusRes = await siteFocusApi.getSmsJobStatus(String(jobId), authToken).catch(() => null);
        if (statusRes?.status) {
          statusLabel = ` (${String(statusRes.status)})`;
        }
      }
      setMsgSentNotice(`Queued SMS/MMS broadcast to "${audLabel}"${statusLabel}`);
      notify(`Group message sent to ${audLabel}`);
      setMsgText('');
      setMsgImageFile(null);
      setMsgImageUrl(null);
      setMsgImageName(null);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'SMS broadcast failed';
      setMsgSentNotice(`Error: ${msg}`);
      notify(`SMS error: ${msg}`);
    } finally {
      setIsMutating(false);
    }
  };

  // Live Chart bars from Workforce Analytics endpoint (no dummy series fallback)
  const chartData = useMemo(() => {
    return liveTrendSeries ?? [];
  }, [liveTrendSeries]);

  const currentSubtitle =
    screen === 'overview'
      ? 'PROJECT OVERVIEW'
      : screen === 'trends'
      ? 'WORKFORCE TRENDS'
      : screen === 'workers'
      ? 'WORKERS'
      : screen === 'locator'
      ? 'WORKERS LOCATOR'
      : screen === 'organizations'
      ? 'ORGANIZATIONS'
      : screen === 'group-message'
      ? 'GROUP MESSAGE'
      : screen === 'monitors'
      ? 'MONITORS'
      : 'PROJECTS';

  // Use persistent side rail only when viewport is tablet/wide AND not in projects root
  const showPermanentRail = isTabletOrWide && screen !== 'projects';

  // Render Login Screen matching image_90738867.png (adapted for all screen sizes)
  if (screen === 'login') {
    return (
      <div className="w-full h-full bg-white text-slate-900 overflow-y-auto flex flex-col">
        <div
          className={`flex-1 min-h-full ${
            isTabletOrWide ? 'grid grid-cols-2' : 'flex flex-col'
          }`}
        >
          {/* Left Hero / Dark Infrastructure Visual Banner */}
          <div
            className={`relative overflow-hidden bg-[#0B1218] text-white flex flex-col items-center justify-center text-center px-5 ${
              isTabletOrWide ? 'min-h-full py-12' : 'shrink-0 py-3.5'
            }`}
          >
            {/* Dark infrastructure server rack / telemetry pattern matching WebWrapper login */}
            <svg
              viewBox="0 0 400 400"
              preserveAspectRatio="xMidYMid slice"
              className="absolute inset-0 w-full h-full opacity-45"
            >
              <rect width="400" height="400" fill="#0A1016" />
              <g stroke="#1E293B" strokeWidth="1" fill="none">
                <rect x="30" y="15" width="340" height="370" />
                <line x1="120" y1="15" x2="120" y2="385" />
                <line x1="280" y1="15" x2="280" y2="385" />
              </g>
              <g stroke="#2DD4BF" strokeWidth="1.2" opacity="0.55" fill="none">
                <path d="M110,95 C140,145 95,210 135,280" />
                <path d="M250,70 C295,120 265,205 310,275" />
                <path d="M130,310 C190,260 220,335 285,295" />
              </g>
              <g stroke="#F59E0B" strokeWidth="1.1" opacity="0.6" fill="none">
                <path d="M75,45 C115,90 70,155 105,215" />
                <path d="M295,160 C345,195 315,270 355,330" />
              </g>
              {[40, 80, 120, 160, 200, 240, 280, 320].map((y) => (
                <g key={y}>
                  <circle cx="95" cy={y} r="2" fill="#4ADE80" opacity="0.8" />
                  <circle cx="305" cy={y + 12} r="2" fill="#38BDF8" opacity="0.7" />
                </g>
              ))}
            </svg>
            <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-black/35 to-black/65" />

            <div className={`relative z-10 max-w-xs ${isTabletOrWide ? 'space-y-2' : 'space-y-1'}`}>
              <div
                className={`rounded-xl border border-white/25 bg-white/10 mx-auto flex items-center justify-center ${
                  isTabletOrWide ? 'w-11 h-11' : 'w-8 h-8'
                }`}
              >
                <Building2 className={`${isTabletOrWide ? 'w-6 h-6' : 'w-4 h-4'} text-white`} />
              </div>
              <h1 className={`${isTabletOrWide ? 'text-xl' : 'text-sm'} font-bold tracking-tight text-white`}>
                Site Focus
              </h1>
              <p className={`${isTabletOrWide ? 'text-xs' : 'text-[10px]'} text-slate-200/90 leading-snug`}>
                Streamline your construction projects with powerful reporting tools
              </p>
            </div>
          </div>

          {/* Right Form Container */}
          <div className="bg-white flex-1 flex items-center justify-center p-4 sm:p-8">
            <form
              onSubmit={handleLoginSubmit}
              className="w-full max-w-[300px] bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-3.5"
            >
              <div className="text-center space-y-1">
                <div className="text-2xl font-black tracking-tighter text-slate-900 leading-none">
                  VADD
                </div>
                <div className="text-[9px] font-semibold tracking-[0.2em] text-slate-700 uppercase">
                  Construction Services
                </div>
                <div className="text-[11px] text-slate-500 pt-1">
                  {authMode === 'signup' ? 'Create your SiteFocus account' : 'Login to your account'}
                </div>
              </div>

              <div className="space-y-2.5 text-xs">
                {authMode === 'signup' && (
                  <div>
                    <label className="block text-[10px] font-medium text-slate-700 mb-1">Full Name</label>
                    <input
                      type="text"
                      value={signupName}
                      onChange={(e) => setSignupName(e.target.value)}
                      placeholder="Your name"
                      className="w-full text-xs px-2.5 py-2 rounded-md border border-slate-200 bg-[#EEF4FF] text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1D6FE8]"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-[10px] font-medium text-slate-700 mb-1">Email</label>
                  <input
                    type="email"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="mile.joncevski@vaddcs.com"
                    className="w-full text-xs px-2.5 py-2 rounded-md border border-slate-200 bg-[#EEF4FF] text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1D6FE8]"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-medium text-slate-700 mb-1">Password</label>
                  <input
                    type="password"
                    required
                    value={loginPassword}
                    onChange={(e) => {
                      setLoginPassword(e.target.value);
                      if (loginError) setLoginError(null);
                    }}
                    placeholder="Enter your password"
                    className="w-full text-xs px-2.5 py-2 rounded-md border border-slate-200 bg-[#EEF4FF] text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1D6FE8]"
                  />
                  {authMode === 'signin' && (
                    <div className="text-right mt-1">
                      <button
                        type="button"
                        onClick={() => {
                          if (!loginEmail.trim()) {
                            setLoginError('Enter your email address to reset your password.');
                            return;
                          }
                          siteFocusApi.resetPassword(loginEmail.trim()).catch(() => {});
                          setForgotNotice(`Password reset instructions sent to ${loginEmail.trim()}`);
                        }}
                        className="text-[10px] text-slate-500 hover:text-slate-800"
                      >
                        Forgot password?
                      </button>
                    </div>
                  )}
                </div>

                {loginError && (
                  <div className="text-[10px] text-rose-700 bg-rose-50 border border-rose-200 rounded px-2 py-1.5 font-medium">
                    {loginError}
                  </div>
                )}

                {forgotNotice && (
                  <div className="text-[10px] text-blue-700 bg-blue-50 border border-blue-200 rounded px-2 py-1.5">
                    {forgotNotice}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSigningIn}
                  className="w-full py-2 rounded-md bg-[#1D6FE8] hover:bg-[#155DC9] disabled:opacity-60 text-white text-xs font-semibold transition-colors shadow-2xs"
                >
                  {isSigningIn
                    ? authMode === 'signup'
                      ? 'Creating account...'
                      : 'Signing in...'
                    : authMode === 'signup'
                    ? 'Create account'
                    : 'Sign in'}
                </button>

                <div className="text-center pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode((m) => (m === 'signin' ? 'signup' : 'signin'));
                      setLoginError(null);
                      setForgotNotice(null);
                    }}
                    className="text-[10px] text-[#1D6FE8] hover:underline font-medium"
                  >
                    {authMode === 'signup' ? 'Already have an account? Sign in' : 'Create a new account'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    );
  }

  // Render Root Main Projects Screen (matches image_310108ca.png)
  if (screen === 'projects') {
    return (
      <div className="w-full h-full bg-[#FAFBFD] flex flex-col text-slate-900 overflow-hidden relative">
        <div className="flex flex-1 min-h-0">
          {/* Dark Navy Left Rail on Tablet/Desktop (with Logout, Username, Collapse) */}
          {isTabletOrWide && (
            <aside
              className={`${
                sidebarCollapsed ? 'w-14' : 'w-44'
              } bg-[#1B3150] text-white flex flex-col justify-between p-2.5 shrink-0 transition-all duration-200`}
            >
              <div className="text-xs font-bold tracking-wide text-slate-200 flex items-center gap-2 px-1 py-1.5">
                <FolderKanban className="w-4 h-4 text-[#14B8A6] shrink-0" />
                {!sidebarCollapsed && <span className="truncate">{appName}</span>}
              </div>

              <div className="space-y-2 border-t border-white/10 pt-2.5 text-[11px] text-slate-200">
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded border border-white/45 hover:bg-white/10 text-left text-[11px] font-medium text-white transition-colors"
                  title="Logout"
                >
                  <LogOut className="w-3.5 h-3.5 shrink-0" />
                  {!sidebarCollapsed && <span>Logout</span>}
                </button>

                <div className="flex items-center gap-2 px-1.5 py-1 text-slate-200">
                  <User className="w-3.5 h-3.5 text-slate-300 shrink-0" />
                  {!sidebarCollapsed && <span className="truncate">{loggedInUserName}</span>}
                </div>

                <button
                  type="button"
                  onClick={() => setSidebarCollapsed((c) => !c)}
                  className="w-full flex items-center gap-2 px-1.5 py-1 rounded hover:bg-white/10 text-slate-300 hover:text-white transition-colors"
                  title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                >
                  {sidebarCollapsed ? (
                    <ChevronRight className="w-3.5 h-3.5 shrink-0" />
                  ) : (
                    <ChevronLeft className="w-3.5 h-3.5 shrink-0" />
                  )}
                  {!sidebarCollapsed && <span>Collapse</span>}
                </button>
              </div>
            </aside>
          )}

          {/* Main Projects Grid */}
          <div className="flex-1 flex flex-col min-w-0 min-h-0">
            {/* Compact Mobile Top Bar showing Logged-in User & Logout */}
            {!isTabletOrWide && (
              <header className="h-11 bg-[#1B3150] text-white px-3 flex items-center justify-between gap-2 shrink-0">
                <div className="flex items-center gap-2 min-w-0">
                  <User className="w-3.5 h-3.5 text-[#14B8A6] shrink-0" />
                  <span className="text-xs font-semibold truncate">{loggedInUserName}</span>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-white/40 text-[10px] font-medium text-white hover:bg-white/10 shrink-0"
                >
                  <LogOut className="w-3 h-3" />
                  <span>Logout</span>
                </button>
              </header>
            )}

            <div className="flex-1 overflow-y-auto p-3 sm:p-5">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h1 className={`${isCompactViewport ? 'text-base' : 'text-lg'} font-bold text-slate-900 tracking-tight`}>
                    Welcome, {loggedInUserName}
                  </h1>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Select a project to view reports and manage construction activities
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (!authToken) return;
                      hydrateProjectsFromMe(authToken)
                        .then(({ resolvedProjects }) => notify(`Synced ${resolvedProjects.length} projects from Xano`))
                        .catch(() => notify('Could not refresh projects from Xano'));
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium shrink-0"
                    title="Refresh projects from Xano"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Refresh</span>
                  </button>
                  {(isAdmin || hasXanoAdminRole(meProfile, selectedProject.id)) && (
                    <button
                      type="button"
                      onClick={() => setCreateProjectOpen(true)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#14B8A6] hover:bg-[#0D9488] text-white text-xs font-semibold transition-colors shadow-2xs shrink-0"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Create project</span>
                    </button>
                  )}
                </div>
              </div>

              {projects.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-xl p-6 text-center text-xs text-slate-500 space-y-2">
                  <div>No projects returned for this account yet.</div>
                  <button
                    type="button"
                    onClick={() => {
                      if (!authToken) return;
                      hydrateProjectsFromMe(authToken).catch(() => notify('Could not refresh projects from Xano'));
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>Refresh Projects</span>
                  </button>
                </div>
              ) : (
                <div
                  className={`grid gap-3 ${
                    isTabletOrWide ? 'grid-cols-3' : isCompactViewport ? 'grid-cols-1' : 'grid-cols-2'
                  }`}
                >
                  {projects.map((proj) => (
                    <div
                      key={proj.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => handleSelectProject(proj)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') handleSelectProject(proj);
                      }}
                      className="bg-white border border-slate-200 hover:border-[#14B8A6] rounded-xl p-2.5 text-left transition-all shadow-2xs hover:shadow-sm flex flex-col gap-2 cursor-pointer"
                    >
                      <div className="relative">
                        <ProjectThumbnail
                          variant={proj.sceneVariant}
                          hue={proj.sceneHue}
                          label={`ID #${proj.id}`}
                          sitePhotoUrl={proj.sitePhotoUrl}
                        />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-slate-900 truncate">{proj.name}</div>
                        <div className="mt-1.5 flex items-center justify-between gap-2">
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#14B8A6] text-white">
                            {proj.status}
                          </span>
                          {proj.started && (
                            <span className="text-[9px] text-slate-400 truncate">Started: {proj.started}</span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ADMIN DRAWER: CREATE PROJECT */}
        {isAdmin && createProjectOpen && (
          <div className="absolute inset-0 z-50 bg-slate-900/40 flex justify-end">
            <div className="w-full max-w-[320px] bg-white h-full shadow-2xl flex flex-col overflow-hidden">
              <div className="p-3 border-b border-slate-200 flex items-center justify-between">
                <div>
                  <div className="text-sm font-bold text-slate-900">Create project</div>
                  <div className="text-[10px] text-slate-500">Admin project setup</div>
                </div>
                <button
                  type="button"
                  onClick={() => setCreateProjectOpen(false)}
                  className="p-1 text-slate-400 hover:text-slate-700"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleCreateProject} className="flex-1 overflow-y-auto p-3 space-y-2.5 text-[11px]">
                <div>
                  <label className="block text-[10px] font-semibold text-slate-700 mb-1">
                    Project Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    value={npName}
                    onChange={(e) => setNpName(e.target.value)}
                    placeholder="e.g. North Campus Annex"
                    className="w-full border border-slate-200 rounded px-2.5 py-1.5"
                    required
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-semibold text-slate-700 mb-1">Site Address</label>
                  <input
                    value={npAddress}
                    onChange={(e) => setNpAddress(e.target.value)}
                    placeholder="55 Rue Plumet, Paris, TX 20147"
                    className="w-full border border-slate-200 rounded px-2.5 py-1.5"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-700 mb-1">Max Organizations</label>
                    <input
                      type="number"
                      min={1}
                      value={npMaxOrgs}
                      onChange={(e) => setNpMaxOrgs(e.target.value)}
                      className="w-full border border-slate-200 rounded px-2.5 py-1.5"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-700 mb-1">Max Workers</label>
                    <input
                      type="number"
                      min={1}
                      value={npMaxWorkers}
                      onChange={(e) => setNpMaxWorkers(e.target.value)}
                      className="w-full border border-slate-200 rounded px-2.5 py-1.5"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-semibold text-slate-700 mb-1">Start Date (Optional)</label>
                  <input
                    value={npStarted}
                    onChange={(e) => setNpStarted(e.target.value)}
                    placeholder="Dec 9, 2026"
                    className="w-full border border-slate-200 rounded px-2.5 py-1.5"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setCreateProjectOpen(false)}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 text-slate-600"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-3 py-1.5 rounded-lg bg-[#14B8A6] hover:bg-[#0D9488] text-white font-semibold"
                  >
                    Create project
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {toastMsg && (
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-50 bg-slate-900 text-white text-[11px] px-3 py-1.5 rounded-full shadow-lg flex items-center gap-1.5 whitespace-nowrap">
            <Clock className="w-3 h-3 text-[#14B8A6]" />
            <span>{toastMsg}</span>
          </div>
        )}
      </div>
    );
  }

  // Shared Project Shell Sidebar Navigation
  const NavSidebarContent = ({ compactRail = false }: { compactRail?: boolean }) => (
    <div className="flex flex-col h-full bg-[#1B3150] text-white select-none">
      <div className="p-2.5 border-b border-white/10">
        <button
          type="button"
          onClick={() => navigateTo('projects')}
          className="w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-[11px] font-medium text-slate-200 hover:bg-white/10 transition-colors"
          title="Change Project"
        >
          <FolderKanban className="w-3.5 h-3.5 text-slate-300 shrink-0" />
          {!compactRail && <span className="truncate">Change Project</span>}
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-2 py-2.5 space-y-3">
        <button
          type="button"
          onClick={() => navigateTo('overview')}
          className={`w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-[11px] font-medium transition-colors ${
            screen === 'overview' ? 'bg-white/15 text-white' : 'text-slate-300 hover:bg-white/10'
          }`}
        >
          <LayoutDashboard className="w-3.5 h-3.5 shrink-0" />
          {!compactRail && <span className="truncate">Project Overview</span>}
        </button>

        <div>
          {!compactRail && (
            <div className="px-2.5 mb-1 text-[9px] font-bold uppercase tracking-wider text-slate-400">
              Workforce
            </div>
          )}
          <div className="space-y-0.5">
            {[
              { id: 'trends' as const, label: 'Workforce Trends', icon: BarChart3 },
              { id: 'workers' as const, label: 'Workers', icon: Users },
              { id: 'locator' as const, label: 'Locator', icon: Compass },
              { id: 'organizations' as const, label: 'Organizations', icon: Building2 },
              { id: 'group-message' as const, label: 'Group Message', icon: MessageSquare },
            ].map((item) => {
              const Icon = item.icon;
              const active = screen === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateTo(item.id)}
                  className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-[11px] font-medium transition-colors ${
                    active ? 'bg-white/15 text-white' : 'text-slate-300 hover:bg-white/10'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  {!compactRail && <span className="truncate">{item.label}</span>}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          {!compactRail && (
            <div className="px-2.5 mb-1 text-[9px] font-bold uppercase tracking-wider text-slate-400">
              Infrastructure
            </div>
          )}
          <button
            type="button"
            onClick={() => navigateTo('monitors')}
            className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-[11px] font-medium transition-colors ${
              screen === 'monitors' ? 'bg-white/15 text-white' : 'text-slate-300 hover:bg-white/10'
            }`}
          >
            <Radio className="w-3.5 h-3.5 shrink-0" />
            {!compactRail && <span className="truncate">Monitors</span>}
          </button>
        </div>
      </div>

      <div className="p-2.5 border-t border-white/10 space-y-2 text-[11px] text-slate-200">
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded border border-white/45 hover:bg-white/10 text-left text-[11px] font-medium text-white transition-colors"
          title="Logout"
        >
          <LogOut className="w-3.5 h-3.5 shrink-0" />
          {!compactRail && <span>Logout</span>}
        </button>

        <div className="flex items-center gap-2 px-1.5 py-0.5">
          <User className="w-3.5 h-3.5 text-slate-300 shrink-0" />
          {!compactRail && <span className="truncate">{loggedInUserName}</span>}
        </div>

        <button
          type="button"
          onClick={() => {
            if (isTabletOrWide) {
              setSidebarCollapsed((c) => !c);
            } else {
              setMobileMenuOpen(false);
            }
          }}
          className="w-full flex items-center gap-2 px-1.5 py-1 rounded hover:bg-white/10 text-slate-300 hover:text-white transition-colors"
        >
          {compactRail ? <ChevronRight className="w-3.5 h-3.5 shrink-0" /> : <ChevronLeft className="w-3.5 h-3.5 shrink-0" />}
          {!compactRail && <span>Collapse</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="w-full h-full bg-[#FAFBFD] text-slate-900 flex flex-col relative overflow-hidden">
      <div className="flex flex-1 min-h-0">
        {/* Permanent Left Sidebar for Tablet / Wide Layouts */}
        {showPermanentRail && (
          <aside className={`${sidebarCollapsed ? 'w-12' : 'w-44'} shrink-0 transition-all duration-200`}>
            <NavSidebarContent compactRail={sidebarCollapsed} />
          </aside>
        )}

        {/* Mobile Drawer Navigation */}
        {!showPermanentRail && mobileMenuOpen && (
          <div className="absolute inset-0 z-40 flex">
            <div className="w-52 h-full shadow-2xl">
              <NavSidebarContent />
            </div>
            <button
              type="button"
              aria-label="Close navigation"
              onClick={() => setMobileMenuOpen(false)}
              className="flex-1 bg-slate-900/40"
            />
          </div>
        )}

        {/* Right Primary Content Column */}
        <div className="flex-1 flex flex-col min-w-0 min-h-0">
          {/* Top Application Strip */}
          <header className="h-11 bg-white border-b border-slate-200 px-3 flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              {!showPermanentRail && (
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(true)}
                  className="p-1.5 -ml-1 rounded-md text-slate-700 hover:bg-slate-100 shrink-0"
                  aria-label="Open menu"
                >
                  <Menu className="w-4 h-4" />
                </button>
              )}
              <span className="font-black text-xs tracking-tighter text-slate-900 border border-slate-300 px-1.5 py-0.5 rounded bg-slate-50 shrink-0">
                VADD
              </span>
              <span className="text-xs font-bold text-slate-900 truncate">{selectedProject.name}</span>
              <span className="text-[9px] text-slate-400 font-medium uppercase tracking-wide truncate hidden sm:inline">
                {currentSubtitle}
              </span>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              {authToken && (
                <button
                  type="button"
                  onClick={() => refreshLiveProjectData(selectedProject, authToken)}
                  disabled={isSyncingProject}
                  className="p-1 rounded text-slate-500 hover:bg-slate-100 disabled:opacity-50"
                  title="Sync live backend data"
                  aria-label="Refresh backend data"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isSyncingProject ? 'animate-spin text-[#14B8A6]' : ''}`} />
                </button>
              )}
              <button
                type="button"
                onClick={() => navigateTo('projects')}
                className="text-[10px] font-medium px-2 py-1 rounded border border-slate-200 text-slate-600 hover:bg-slate-50"
              >
                Projects
              </button>
              <button
                type="button"
                onClick={() => notify('Project workspace settings')}
                className="p-1 rounded text-slate-500 hover:bg-slate-100"
                aria-label="Settings"
              >
                <Settings className="w-3.5 h-3.5" />
              </button>
            </div>
          </header>

          {/* Scrollable Subscreen Content */}
          <div className="flex-1 overflow-y-auto p-3 space-y-3 min-h-0">
            {backendSyncError && (
              <div className="px-3 py-2 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-[11px] flex items-center justify-between gap-2">
                <span>{backendSyncError}</span>
                {authToken && (
                  <button
                    type="button"
                    onClick={() => refreshLiveProjectData(selectedProject, authToken)}
                    className="underline font-semibold shrink-0"
                  >
                    Retry
                  </button>
                )}
              </div>
            )}
            {/* 1. PROJECT OVERVIEW */}
            {screen === 'overview' && (
              <div className="space-y-3">
                {/* Project Header & Weather Card */}
                <div className="bg-white border border-slate-200 rounded-xl p-3 shadow-2xs space-y-3">
                  <div className={`grid gap-3 ${isTabletOrWide ? 'grid-cols-2' : 'grid-cols-1'}`}>
                    <div>
                      <h2 className="text-base font-extrabold text-slate-900 tracking-tight uppercase">
                        {selectedProject.name}
                      </h2>
                      <div className="flex items-start gap-1 text-[11px] text-slate-500 mt-1">
                        <MapPin className="w-3.5 h-3.5 text-[#14B8A6] shrink-0 mt-0.5" />
                        <span>{selectedProject.address}</span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 mt-2.5">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-[#14B8A6] text-white">
                          {selectedProject.status}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[10px] text-slate-500">
                          <Calendar className="w-3 h-3 text-[#14B8A6]" />
                          {selectedProject.started || 'Active schedule'}
                        </span>
                      </div>
                      {selectedProject.sitePhotoUrl && (
                        <div className="mt-2.5 rounded-lg overflow-hidden border border-slate-200 max-w-[220px]">
                          <img
                            src={selectedProject.sitePhotoUrl}
                            alt={`${selectedProject.name} site`}
                            className="w-full h-24 object-cover"
                          />
                        </div>
                      )}
                    </div>

                    <div className="bg-slate-50/70 border border-slate-100 rounded-lg p-2.5">
                      <div className="text-[11px] font-bold text-slate-800 mb-1.5">Weather</div>
                      <div className="grid grid-cols-2 gap-x-2 gap-y-1 text-[10px]">
                        <div>
                          <span className="text-slate-400 uppercase block text-[8px]">Forecast</span>
                          <span className="font-semibold text-slate-800">{selectedProject.weather.forecast}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 uppercase block text-[8px]">High / Low</span>
                          <span className="font-semibold text-slate-800 tabular-nums">
                            {selectedProject.weather.high} / {selectedProject.weather.low}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400 uppercase block text-[8px]">Humidity</span>
                          <span className="font-semibold text-slate-800 tabular-nums">{selectedProject.weather.humidity}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 uppercase block text-[8px]">Wind Gusts</span>
                          <span className="font-semibold text-slate-800 tabular-nums">{selectedProject.weather.wind}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Current | Today Toggle + Locate Worker CTA */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5">
                    {(['current', 'today'] as const).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => {
                          setOverviewWindow(mode);
                          if (authToken) {
                            const req =
                              mode === 'current'
                                ? siteFocusApi.getOverviewCurrent(selectedProject.id, authToken)
                                : siteFocusApi.getOverviewTodayStats(selectedProject.id, authToken);
                            req
                              .then((res) => {
                                const parsed = parseOverviewPayload(res, selectedProject);
                                if (parsed) {
                                  setLiveOverviewByWindow((prev) => ({ ...prev, [mode]: parsed }));
                                }
                              })
                              .catch(() => {});
                          }
                        }}
                        className={`px-3 py-1 rounded-md text-[11px] font-semibold capitalize transition-colors ${
                          overviewWindow === mode ? 'bg-slate-100 text-[#0D9488]' : 'text-slate-500 hover:text-slate-800'
                        }`}
                      >
                        {mode}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => navigateTo('locator')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-blue-500 text-blue-600 bg-white hover:bg-blue-50 text-[11px] font-semibold transition-colors"
                  >
                    <Compass className="w-3.5 h-3.5" />
                    Locate Worker
                  </button>
                </div>

                {/* Total KPI Cards + Organizations Onsite + Recent Reports */}
                {(() => {
                  const activeSnap = liveOverviewByWindow[overviewWindow];
                  const maxOrgsVal = activeSnap?.maxOrgs ?? selectedProject.maxOrgs;
                  const maxWorkersVal = activeSnap?.maxWorkers ?? selectedProject.maxWorkers;
                  const onsiteOrgs = activeSnap?.onsiteOrgs ?? 0;
                  const orgPct = Math.min(100, Math.round((onsiteOrgs / Math.max(1, maxOrgsVal)) * 100));
                  const onsiteWorkers = activeSnap?.onsiteWorkers ?? 0;
                  const workerPct = Math.min(100, Math.round((onsiteWorkers / Math.max(1, maxWorkersVal)) * 100));
                  const orgsOnsiteList = activeSnap?.orgsOnsite ?? [];
                  const reportsList = activeSnap?.recentReports ?? [];

                  return (
                    <>
                      <div>
                        <div className="text-xs font-bold text-slate-900 mb-2">Total</div>
                        <div className={`grid gap-2.5 ${isCompactViewport ? 'grid-cols-1' : 'grid-cols-2'}`}>
                          <div className="bg-white border border-slate-200 rounded-xl p-3 shadow-2xs">
                            <div className="text-[11px] font-semibold text-slate-700 mb-2">Organizations</div>
                            <div className="flex items-end justify-between gap-2">
                              <div className="flex gap-4">
                                <div>
                                  <div className="text-[8px] font-bold text-slate-400 uppercase">Onsite</div>
                                  <div className="text-lg font-bold text-slate-900 tabular-nums">{onsiteOrgs}</div>
                                </div>
                                <div>
                                  <div className="text-[8px] font-bold text-slate-400 uppercase">Max</div>
                                  <div className="text-lg font-bold text-slate-900 tabular-nums">{maxOrgsVal}</div>
                                </div>
                              </div>
                              <div className="w-24">
                                <div className="h-1.5 bg-slate-200 rounded-full overflow-hidden">
                                  <div className="h-full bg-[#14B8A6]" style={{ width: `${orgPct}%` }} />
                                </div>
                                <div className="text-[9px] text-slate-500 mt-1 tabular-nums">
                                  <span className="text-[#0D9488] font-bold">{orgPct}%</span> of max orgs
                                </div>
                              </div>
                            </div>
                          </div>

                          <div className="bg-white border border-slate-200 rounded-xl p-3 shadow-2xs">
                            <div className="text-[11px] font-semibold text-slate-700 mb-2">Workers</div>
                            <div className="flex items-end justify-between gap-2">
                              <div className="flex gap-4">
                                <div>
                                  <div className="text-[8px] font-bold text-slate-400 uppercase">Onsite</div>
                                  <div className="text-lg font-bold text-slate-900 tabular-nums">{onsiteWorkers}</div>
                                </div>
                                <div>
                                  <div className="text-[8px] font-bold text-slate-400 uppercase">Max</div>
                                  <div className="text-lg font-bold text-slate-900 tabular-nums">{maxWorkersVal}</div>
                                </div>
                              </div>
                              <div className="w-24">
                                <div className="h-1.5 bg-slate-200 rounded-full overflow-hidden">
                                  <div className="h-full bg-[#14B8A6]" style={{ width: `${workerPct}%` }} />
                                </div>
                                <div className="text-[9px] text-slate-500 mt-1 tabular-nums">
                                  <span className="text-[#0D9488] font-bold">{workerPct}%</span> of max workers
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Organizations Onsite Card */}
                      <div>
                        <div className="text-xs font-bold text-slate-900 mb-1.5">Organizations Onsite</div>
                        <div className="bg-white border border-slate-200 rounded-xl p-4 text-center shadow-2xs">
                          {orgsOnsiteList.length > 0 ? (
                            <div className="space-y-1.5 text-left">
                              {orgsOnsiteList.map((o, idx) => (
                                <div
                                  key={o.id ?? idx}
                                  className="flex items-center justify-between text-[11px] py-1 border-b border-slate-100 last:border-0"
                                >
                                  <span className="font-semibold text-slate-800">{o.name}</span>
                                  <span className="text-slate-500 tabular-nums">{o.workersCount} workers</span>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <>
                              <div className="text-xs font-medium text-slate-600">No organizations currently onsite</div>
                              <div className="text-[10px] text-slate-400 mt-0.5">Organizations will appear here, once onsite</div>
                            </>
                          )}
                        </div>
                      </div>

                      {/* Recent Reports Card */}
                      <div>
                        <div className="text-xs font-bold text-slate-900 mb-1.5">Recent Reports</div>
                        <div className="bg-white border border-slate-200 rounded-xl p-4 text-center shadow-2xs">
                          {reportsList.length > 0 ? (
                            <div className="space-y-1.5 text-left">
                              {reportsList.map((r, idx) => (
                                <button
                                  key={r.id ?? idx}
                                  type="button"
                                  onClick={() => handleOpenReportDetail(r)}
                                  className="w-full flex items-center justify-between text-[11px] py-1.5 px-1 rounded hover:bg-slate-50 border-b border-slate-100 last:border-0 text-left transition-colors"
                                >
                                  <span className="font-semibold text-slate-800 flex items-center gap-1.5">
                                    <FileText className="w-3.5 h-3.5 text-[#14B8A6]" />
                                    {r.title}
                                  </span>
                                  <span className="text-[10px] text-blue-600 font-medium">
                                    {r.date || r.status || 'View details'} →
                                  </span>
                                </button>
                              ))}
                            </div>
                          ) : (
                            <>
                              <div className="text-xs font-medium text-slate-600">No reports yet</div>
                              <div className="text-[10px] text-slate-400 mt-0.5">Reports will appear here once created.</div>
                            </>
                          )}
                        </div>
                      </div>
                    </>
                  );
                })()}
              </div>
            )}

            {/* 2. WORKFORCE TRENDS */}
            {screen === 'trends' && (
              <div className="space-y-3">
                <div className="bg-white border border-slate-200 rounded-xl p-3 shadow-2xs">
                  <h2 className="text-sm font-extrabold text-slate-900 tracking-tight uppercase">Workforce Trends</h2>
                  <p className="text-[10px] text-slate-500 mt-0.5">Summary of workforce activity over time</p>
                </div>

                {/* Filter Controls */}
                <div className="space-y-1.5">
                  <div className="text-[10px] text-slate-600 font-medium">Summary for:</div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <select
                      value={trendsSummaryFor}
                      onChange={(e) => setTrendsSummaryFor(e.target.value as any)}
                      className="text-[11px] bg-white border border-slate-300 rounded-lg px-2 py-1.5 text-slate-800"
                    >
                      <option value="Organization">Organization</option>
                      <option value="Trade">Trade</option>
                      <option value="All Workers">All Workers</option>
                    </select>
                    <select
                      value={trendsDateRange}
                      onChange={(e) => setTrendsDateRange(e.target.value as any)}
                      className="text-[11px] bg-white border border-slate-300 rounded-lg px-2 py-1.5 text-slate-800"
                    >
                      <option value="Last 7 Days">Last 7 Days</option>
                      <option value="Last 14 Days">Last 14 Days</option>
                      <option value="Last 30 Days">Last 30 Days</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => {
                        const fallbackLabel =
                          trendsDateRange === 'Last 30 Days'
                            ? 'Nov 9 – Dec 8'
                            : trendsDateRange === 'Last 14 Days'
                            ? 'Nov 25 – Dec 8'
                            : 'Dec 2 – Dec 8';
                        setAppliedRangeLabel(fallbackLabel);
                        if (authToken) {
                          const rangeParam =
                            trendsDateRange === 'Last 30 Days' ? '30d' : trendsDateRange === 'Last 14 Days' ? '14d' : '7d';
                          const groupParam =
                            trendsSummaryFor === 'Trade'
                              ? 'trade'
                              : trendsSummaryFor === 'All Workers'
                              ? 'all'
                              : 'organization';
                          Promise.allSettled([
                            siteFocusApi.getWorkforceSummary(selectedProject.id, authToken, {
                              range: rangeParam,
                              group_by: groupParam,
                            }),
                            siteFocusApi.getWorkforceAnalytics(selectedProject.id, authToken, {
                              range: rangeParam,
                              group_by: groupParam,
                            }),
                          ]).then(([sumR, anaR]) => {
                            applyTrendsResponse(
                              sumR.status === 'fulfilled' ? sumR.value : undefined,
                              anaR.status === 'fulfilled' ? anaR.value : undefined
                            );
                          });
                        }
                        notify(`Applied ${trendsSummaryFor} trend filter (${trendsDateRange})`);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-[#14B8A6] hover:bg-[#0D9488] text-white text-[11px] font-semibold"
                    >
                      Apply
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setTrendsSummaryFor('Organization');
                        setTrendsDateRange('Last 7 Days');
                        setAppliedRangeLabel('Dec 2 – Dec 8');
                      }}
                      className="text-[11px] text-slate-500 hover:text-slate-800 px-1.5"
                    >
                      Clear all
                    </button>
                  </div>
                  <div className="text-[10px]">
                    <span className="text-blue-600 font-semibold">Showing: {appliedRangeLabel}</span>
                    <span className="text-slate-400 block text-[9px]">{trendsTimezone}</span>
                  </div>
                </div>

                {/* Summary Strip */}
                <div className="bg-white border border-slate-200 rounded-xl p-3 grid grid-cols-3 gap-2 shadow-2xs">
                  <div>
                    <div className="text-[8px] font-bold text-slate-400 uppercase">Organizations</div>
                    <div className="text-sm font-bold text-slate-900 tabular-nums mt-0.5">
                      {liveTrendsCounts?.organizations ?? 0}
                    </div>
                  </div>
                  <div>
                    <div className="text-[8px] font-bold text-slate-400 uppercase">Workers</div>
                    <div className="text-sm font-bold text-slate-900 tabular-nums mt-0.5">
                      {liveTrendsCounts?.workers ?? 0}
                    </div>
                  </div>
                  <div>
                    <div className="text-[8px] font-bold text-slate-400 uppercase">Total Hours Worked</div>
                    <div className="text-sm font-bold text-slate-900 tabular-nums mt-0.5">
                      {Math.round(liveTrendsCounts?.totalHours ?? 0)}
                    </div>
                  </div>
                </div>

                {/* 3 Stacked Trend Charts */}
                {chartData.length === 0 ? (
                  <div className="bg-white border border-slate-200 rounded-xl p-5 text-center text-xs text-slate-500 shadow-2xs">
                    {isSyncingProject
                      ? 'Loading live workforce trends from Xano...'
                      : 'No workforce analytics records returned for this project and date range yet.'}
                  </div>
                ) : (
                  [
                    { title: 'Workers Onsite Per Day', key: 'onsite' as const, color: '#14B8A6' },
                    { title: 'Total Hours Worked Per Day', key: 'hours' as const, color: '#2563EB' },
                    { title: 'Cumulative Hours Worked', key: 'cumulative' as const, color: '#0F766E' },
                  ].map((chart) => {
                    const maxVal = Math.max(...chartData.map((d) => d[chart.key]), 1);
                    return (
                      <div key={chart.title} className="bg-white border border-slate-200 rounded-xl p-3 shadow-2xs">
                        <div className="text-xs font-bold text-slate-900 mb-2">{chart.title}</div>
                        <div className="h-28 flex items-end gap-1.5 border-l border-b border-slate-200 pl-2 pb-1 pt-2 relative">
                          {chartData.map((d) => {
                            const hPct = Math.max(8, Math.round((d[chart.key] / maxVal) * 100));
                            return (
                              <div key={d.day} className="flex-1 flex flex-col items-center justify-end h-full gap-1">
                                <div
                                  className="w-full max-w-[26px] rounded-t transition-all duration-300"
                                  style={{ height: `${hPct}%`, backgroundColor: chart.color }}
                                  title={`${d.day}: ${d[chart.key]}`}
                                />
                                <span className="text-[8px] text-slate-400 font-mono truncate">{d.day.replace('Dec ', 'D')}</span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}

            {/* 3. WORKERS SCREEN */}
            {screen === 'workers' && (
              <div className="space-y-3">
                <div className="bg-white border border-slate-200 rounded-xl p-3 shadow-2xs flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <button
                      type="button"
                      onClick={() => navigateTo('overview')}
                      className="inline-flex items-center gap-1 text-[10px] text-slate-500 hover:text-slate-900"
                    >
                      <ArrowLeft className="w-3 h-3" /> Back to Project
                    </button>
                    <h2 className="text-base font-bold text-slate-900">Workers</h2>
                    <p className="text-[10px] text-slate-500 tabular-nums">
                      Project: {selectedProject.name} · {workers.length} workers
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setCreateWorkerOpen(true)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#14B8A6] hover:bg-[#0D9488] text-white text-[11px] font-semibold"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Worker
                    </button>
                    <button
                      type="button"
                      onClick={() => setBulkUploadOpen(true)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-blue-500 text-blue-600 bg-white hover:bg-blue-50 text-[11px] font-semibold"
                    >
                      <Upload className="w-3.5 h-3.5" /> Bulk Upload
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setBadgesDrawerOpen(true);
                        reloadProjectBadges().catch(() => {});
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 text-slate-700 bg-white hover:bg-slate-50 text-[11px] font-semibold"
                    >
                      <Tag className="w-3.5 h-3.5 text-[#14B8A6]" /> Badges ({badges.length})
                    </button>
                  </div>
                </div>

                {/* Filters Card */}
                <div className="bg-white border border-slate-200 rounded-xl p-3 space-y-2.5 shadow-2xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="relative flex-1 min-w-[130px]">
                      <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2" />
                      <input
                        type="text"
                        value={workerSearch}
                        onChange={(e) => setWorkerSearch(e.target.value)}
                        placeholder="Search worker"
                        className="w-full pl-8 pr-2 py-1.5 text-[11px] border border-slate-300 rounded-lg bg-white"
                      />
                    </div>
                    <select
                      value={workerOrgFilter}
                      onChange={(e) => setWorkerOrgFilter(e.target.value)}
                      className="text-[11px] border border-slate-300 rounded-lg px-2 py-1.5 bg-white text-slate-700"
                    >
                      <option value="All">Filter by: Organization</option>
                      {orgOptions.map((o) => (
                        <option key={o} value={o}>
                          {o}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => {
                        setWorkerSearch('');
                        setWorkerOrgFilter('All');
                        setBadgeFilter('All');
                      }}
                      className="text-[10px] text-slate-500 hover:text-slate-800"
                    >
                      Clear all
                    </button>
                  </div>

                  {/* Badge Status Segmented Filter */}
                  <div className="flex items-center gap-2 text-[10px]">
                    <span className="text-slate-500 font-medium">Badge status:</span>
                    <div className="inline-flex border border-slate-200 rounded-lg p-0.5 bg-slate-50">
                      {(['All', 'Assigned', 'Unassigned'] as const).map((status) => (
                        <button
                          key={status}
                          type="button"
                          onClick={() => setBadgeFilter(status)}
                          className={`px-2.5 py-1 rounded-md font-semibold transition-colors ${
                            badgeFilter === status ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500'
                          }`}
                        >
                          {status}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Responsive Table / Mobile Cards */}
                  {isCompactViewport ? (
                    <div className="space-y-2 pt-1">
                      {filteredWorkers.map((w) => (
                        <div key={w.id} className="border border-slate-200 rounded-lg p-2.5 bg-slate-50/40 space-y-1.5">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-slate-900">
                              {w.firstName} {w.lastName}
                            </span>
                            <span className="px-2 py-0.5 rounded-full text-[9px] font-semibold bg-[#EEF2FF] text-indigo-700">
                              {w.status}
                            </span>
                          </div>
                          <div className="text-[10px] text-slate-600">{w.organization} · {w.title}</div>
                          <div className="flex items-center justify-between gap-2">
                            <div className="text-[10px] font-mono text-slate-800 bg-white border border-slate-200 rounded px-2 py-0.5 inline-block">
                              Badge MAC: {w.badgeMac}
                            </div>
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => handleOpenWorkerTrail(w)}
                                className="p-1 text-slate-500 hover:text-[#0D9488]"
                                title="View Trail"
                              >
                                <History className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => openEditWorkerDrawer(w)}
                                className="p-1 text-slate-500 hover:text-slate-900"
                                title="Edit Worker"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-[11px]">
                        <thead>
                          <tr className="border-b border-slate-300 text-slate-700 font-semibold">
                            <th className="py-2 pr-2">Worker</th>
                            <th className="py-2 px-2">Status</th>
                            <th className="py-2 px-2">Organization</th>
                            <th className="py-2 px-2">Badge MAC</th>
                            <th className="py-2 px-2">Title</th>
                            <th className="py-2 pl-2 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {filteredWorkers.map((w) => (
                            <tr key={w.id} className="hover:bg-slate-50">
                              <td className="py-2 pr-2 font-medium text-slate-900 whitespace-nowrap">
                                {w.firstName} {w.lastName}
                              </td>
                              <td className="py-2 px-2">
                                <span className="px-2 py-0.5 rounded-full text-[9px] font-semibold bg-[#EEF2FF] text-indigo-700">
                                  {w.status}
                                </span>
                              </td>
                              <td className="py-2 px-2 text-slate-600">{w.organization}</td>
                              <td className="py-2 px-2 font-mono text-[10px] text-slate-800 tabular-nums">
                                {w.badgeMac}
                              </td>
                              <td className="py-2 px-2 text-slate-600">{w.title}</td>
                              <td className="py-2 pl-2 text-right whitespace-nowrap">
                                <button
                                  type="button"
                                  onClick={() => handleOpenWorkerTrail(w)}
                                  className="p-1 text-slate-400 hover:text-[#0D9488]"
                                  title="Worker Trail"
                                >
                                  <History className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => openEditWorkerDrawer(w)}
                                  className="p-1 text-slate-400 hover:text-slate-900"
                                  title="Edit Worker"
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* 4. LOCATE WORKERS (LOCATOR) */}
            {screen === 'locator' && (
              <div className="space-y-3">
                <div className="bg-white border border-slate-200 rounded-xl p-3 shadow-2xs">
                  <button
                    type="button"
                    onClick={() => navigateTo('overview')}
                    className="inline-flex items-center gap-1 text-[10px] text-slate-500 hover:text-slate-900"
                  >
                    <ArrowLeft className="w-3 h-3" /> Back to Project
                  </button>
                  <h2 className="text-base font-bold text-slate-900">Locate Workers</h2>
                  <p className="text-[10px] text-slate-500 tabular-nums">
                    Project: {selectedProject.name} · {filteredLocator.length} workers
                  </p>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl p-3 space-y-2.5 shadow-2xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="relative flex-1 min-w-[130px]">
                      <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2" />
                      <input
                        type="text"
                        value={locatorSearch}
                        onChange={(e) => setLocatorSearch(e.target.value)}
                        placeholder="Search by name"
                        className="w-full pl-8 pr-2 py-1.5 text-[11px] border border-slate-300 rounded-lg bg-white"
                      />
                    </div>
                    <select
                      value={locatorOrgFilter}
                      onChange={(e) => setLocatorOrgFilter(e.target.value)}
                      className="text-[11px] border border-slate-300 rounded-lg px-2 py-1.5 bg-white text-slate-700"
                    >
                      <option value="All">Filter by: Organization</option>
                      {orgOptions.map((o) => (
                        <option key={o} value={o}>
                          {o}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => {
                        setLocatorSearch('');
                        setLocatorOrgFilter('All');
                      }}
                      className="text-[10px] text-slate-500 hover:text-slate-800"
                    >
                      Clear all
                    </button>
                  </div>

                  {/* Pagination Row */}
                  <div className="flex items-center justify-between text-[10px] text-slate-500">
                    <div className="flex items-center gap-2">
                      {[1, 2].map((p) => (
                        <button
                          key={p}
                          type="button"
                          onClick={() => setLocatorPage(p)}
                          className={`font-semibold ${locatorPage === p ? 'text-slate-900 underline' : 'text-slate-400'}`}
                        >
                          {p}
                        </button>
                      ))}
                    </div>
                    <span className="tabular-nums">1-{filteredLocator.length} of {filteredLocator.length} workers</span>
                  </div>

                  {isCompactViewport ? (
                    <div className="space-y-2">
                      {filteredLocator.map((w) => (
                        <div key={w.id} className="border border-slate-200 rounded-lg p-2.5 space-y-1">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-slate-900">
                              {w.firstName} {w.lastName}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleOpenWorkerTrail(w)}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-100 text-[9px] font-semibold text-slate-700 hover:bg-slate-200"
                            >
                              <History className="w-3 h-3" /> Trail
                            </button>
                          </div>
                          <div className="text-[10px] text-slate-600">
                            Zone: <span className="font-medium text-slate-800">{w.lastSeenLocation}</span>
                          </div>
                          <div className="text-[9px] text-slate-400 tabular-nums">{w.lastSeenAt}</div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-[11px]">
                        <thead>
                          <tr className="border-b border-slate-300 text-slate-700 font-semibold">
                            <th className="py-2 pr-2">Worker</th>
                            <th className="py-2 px-2">Status</th>
                            <th className="py-2 px-2">Title</th>
                            <th className="py-2 px-2">Last Seen Location</th>
                            <th className="py-2 px-2">Last Seen At ↓</th>
                            <th className="py-2 pl-2 text-right">Trail</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {filteredLocator.map((w) => (
                            <tr key={w.id} className="hover:bg-emerald-50/40">
                              <td className="py-2 pr-2 font-medium text-slate-900 whitespace-nowrap">
                                {w.firstName} {w.lastName}
                              </td>
                              <td className="py-2 px-2">
                                <span className="px-2 py-0.5 rounded-full text-[9px] font-semibold bg-[#EEF2FF] text-indigo-700">
                                  {w.status}
                                </span>
                              </td>
                              <td className="py-2 px-2 text-slate-600">{w.title}</td>
                              <td className="py-2 px-2 text-slate-800">{w.lastSeenLocation}</td>
                              <td className="py-2 px-2 text-slate-500 text-[10px] tabular-nums">{w.lastSeenAt}</td>
                              <td className="py-2 pl-2 text-right">
                                <button
                                  type="button"
                                  onClick={() => handleOpenWorkerTrail(w)}
                                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-slate-200 text-[10px] font-medium text-slate-700 hover:bg-slate-100"
                                >
                                  <History className="w-3 h-3 text-[#14B8A6]" /> Trail
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* 5. ORGANIZATIONS SCREEN */}
            {screen === 'organizations' && (
              <div className="space-y-3">
                <div className="bg-white border border-slate-200 rounded-xl p-3 shadow-2xs flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <button
                      type="button"
                      onClick={() => navigateTo('overview')}
                      className="inline-flex items-center gap-1 text-[10px] text-slate-500 hover:text-slate-900"
                    >
                      <ArrowLeft className="w-3 h-3" /> Back to Project
                    </button>
                    <h2 className="text-base font-bold text-slate-900">Organizations</h2>
                    <p className="text-[10px] text-slate-500 tabular-nums">
                      Project: {selectedProject.name} · {filteredOrgs.length} organizations
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setAddOrgOpen(true);
                      loadDirectoryOrganizations().catch(() => {});
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#14B8A6] hover:bg-[#0D9488] text-white text-[11px] font-semibold"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Organization
                  </button>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl p-3 space-y-2.5 shadow-2xs">
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="relative flex-1 min-w-[140px]">
                      <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2" />
                      <input
                        type="text"
                        value={orgSearch}
                        onChange={(e) => setOrgSearch(e.target.value)}
                        placeholder="Search organization"
                        className="w-full pl-8 pr-2 py-1.5 text-[11px] border border-slate-300 rounded-lg bg-white"
                      />
                    </div>
                    <label className="inline-flex items-center gap-1.5 text-[11px] text-slate-600 cursor-pointer">
                      <span>Show Removed</span>
                      <input
                        type="checkbox"
                        checked={showRemovedOrgs}
                        onChange={(e) => setShowRemovedOrgs(e.target.checked)}
                        className="rounded text-[#14B8A6]"
                      />
                    </label>
                  </div>

                  <div className="space-y-2">
                    {filteredOrgs.map((org) => (
                      <div
                        key={org.id}
                        className={`border rounded-xl p-2.5 flex items-center justify-between gap-2 ${
                          org.removed ? 'border-rose-200 bg-rose-50/40' : 'border-slate-200 bg-white'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-8 h-8 rounded-lg bg-slate-100 border border-slate-200 text-slate-600 font-bold text-xs flex items-center justify-center shrink-0">
                            {org.name.charAt(0).toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="text-xs font-bold text-slate-900 truncate">{org.name}</span>
                              <span className="text-[10px] text-slate-500">{org.role}</span>
                              <span className="text-[10px] text-slate-400 font-mono">Project# {org.projectNumber}</span>
                              {org.pocName && <span className="text-[10px] text-slate-500">{org.pocName}</span>}
                            </div>
                            {org.primary && (
                              <span className="inline-block mt-1 px-2 py-0.5 rounded-full text-[9px] font-semibold bg-[#EEF2FF] text-indigo-700">
                                Primary
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-2.5 shrink-0">
                          {org.showOnOverview && !isCompactViewport && (
                            <span className="text-[10px] text-slate-500 hidden sm:inline">Show on overview</span>
                          )}
                          <div className="text-center">
                            <div className="text-xs font-bold text-slate-900 tabular-nums">{org.workersCount}</div>
                            <div className="text-[8px] uppercase text-slate-400">Workers</div>
                          </div>
                          <button
                            type="button"
                            onClick={() => openEditOrgDrawer(org)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100"
                            title="Edit Organization"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 6. GROUP MESSAGE */}
            {screen === 'group-message' && (
              <div className="space-y-3">
                <div className="bg-white border border-slate-200 rounded-xl p-3 shadow-2xs">
                  <button
                    type="button"
                    onClick={() => navigateTo('overview')}
                    className="inline-flex items-center gap-1 text-[10px] text-slate-500 hover:text-slate-900"
                  >
                    <ArrowLeft className="w-3 h-3" /> Back to Project
                  </button>
                  <h2 className="text-base font-bold text-slate-900">Group Message</h2>
                  <p className="text-[10px] text-slate-500">Project: {selectedProject.name}</p>
                </div>

                <form
                  onSubmit={handleGroupMessageSubmit}
                  className="bg-white border border-slate-200 rounded-xl p-3.5 space-y-3 shadow-2xs max-w-lg mx-auto"
                >
                  <div>
                    <textarea
                      rows={3}
                      maxLength={160}
                      value={msgText}
                      onChange={(e) => setMsgText(e.target.value)}
                      placeholder="Message"
                      className="w-full text-xs border border-slate-200 rounded-lg p-2.5 bg-white focus:ring-2 focus:ring-[#14B8A6]"
                    />
                    <div className="text-right text-[10px] text-slate-400 tabular-nums mt-0.5">
                      {msgText.length}/160
                    </div>
                  </div>

                  {/* MMS Image Dropzone */}
                  <div>
                    <input
                      ref={msgFileRef}
                      type="file"
                      accept=".png,.jpg,.jpeg,.gif"
                      onChange={handleGroupMessageUpload}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => msgFileRef.current?.click()}
                      className="w-full border border-dashed border-slate-300 hover:border-[#14B8A6] rounded-lg p-4 text-center transition-colors bg-slate-50/40"
                    >
                      {msgImageUrl ? (
                        <div className="flex flex-col items-center gap-1.5">
                          <img src={msgImageUrl} alt="MMS Attachment" className="h-16 rounded object-cover" />
                          <span className="text-[10px] font-medium text-slate-700">{msgImageName} (click to replace)</span>
                        </div>
                      ) : (
                        <>
                          <Upload className="w-4 h-4 text-slate-400 mx-auto mb-1" />
                          <div className="text-[11px] font-medium text-slate-700">Drop files here or click to upload</div>
                          <div className="text-[9px] text-slate-400 mt-0.5">
                            Allowed file types: .png, .jpg, .gif · Max file size: 1 MB
                          </div>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Audience Dropdown */}
                  <div>
                    <select
                      value={msgAudience}
                      onChange={(e) => setMsgAudience(e.target.value as any)}
                      className="w-full text-xs border border-slate-200 rounded-lg px-2.5 py-2 bg-white text-slate-700"
                    >
                      <option value="">Audience</option>
                      <option value="24h">Workers onsite in the last 24 hours</option>
                      <option value="7d">Workers onsite in the last 7 days</option>
                    </select>
                  </div>

                  <button
                    type="submit"
                    className="px-4 py-1.5 rounded-lg bg-[#14B8A6] hover:bg-[#0D9488] text-white text-xs font-semibold"
                  >
                    Submit
                  </button>

                  {msgSentNotice && (
                    <div className="p-2 rounded-lg bg-teal-50 border border-teal-200 text-teal-900 text-[11px] flex items-center gap-1.5">
                      <Check className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                      <span>{msgSentNotice}</span>
                    </div>
                  )}
                </form>
              </div>
            )}

            {/* 7. MONITORS SCREEN */}
            {screen === 'monitors' && (
              <div className="space-y-3">
                <div className="bg-white border border-slate-200 rounded-xl p-3 shadow-2xs flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <button
                      type="button"
                      onClick={() => navigateTo('overview')}
                      className="inline-flex items-center gap-1 text-[10px] text-slate-500 hover:text-slate-900"
                    >
                      <ArrowLeft className="w-3 h-3" /> Back to Project
                    </button>
                    <h2 className="text-base font-bold text-slate-900">Monitors</h2>
                    <p className="text-[10px] text-slate-500 tabular-nums">
                      Project: {selectedProject.name} · {monitors.length} monitors
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAddMonitorOpen(true)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#14B8A6] hover:bg-[#0D9488] text-white text-[11px] font-semibold"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Monitor
                  </button>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl p-3 shadow-2xs">
                  {isCompactViewport ? (
                    <div className="space-y-2">
                      {monitors.map((m) => (
                        <div key={m.id} className="border border-slate-200 rounded-lg p-2.5 space-y-1">
                          <div className="flex items-center justify-between">
                            <span className="font-mono text-[11px] font-bold text-slate-900">{m.mac}</span>
                            <span className="px-2 py-0.5 rounded-full text-[9px] font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                              {m.status}
                            </span>
                          </div>
                          <div className="text-[10px] text-slate-600">Zone: {m.zone}</div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-[11px]">
                        <thead>
                          <tr className="border-b border-slate-300 text-slate-700 font-semibold">
                            <th className="py-2 pr-2">Status</th>
                            <th className="py-2 px-2">MAC</th>
                            <th className="py-2 px-2">UUID</th>
                            <th className="py-2 px-2">Zone</th>
                            <th className="py-2 pl-2 text-right">Edit</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {monitors.map((m) => (
                            <tr key={m.id} className="hover:bg-slate-50">
                              <td className="py-2 pr-2">
                                <span className="px-2 py-0.5 rounded-full text-[9px] font-semibold border border-slate-200 text-slate-700 bg-white">
                                  {m.status}
                                </span>
                              </td>
                              <td className="py-2 px-2 font-mono text-[10px] text-slate-800">{m.mac}</td>
                              <td className="py-2 px-2 text-slate-500">{m.uuid}</td>
                              <td className="py-2 px-2 text-slate-800">{m.zone}</td>
                              <td className="py-2 pl-2 text-right">
                                <button
                                  type="button"
                                  onClick={() => notify(`Editing monitor ${m.mac}`)}
                                  className="p-1 text-slate-400 hover:text-slate-800"
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Mobile Bottom Quick Bar on Phones */}
          {!showPermanentRail && (
            <nav className="h-12 bg-white border-t border-slate-200 px-2 flex items-center justify-around shrink-0">
              {[
                { id: 'overview' as const, label: 'Overview', icon: LayoutDashboard },
                { id: 'workers' as const, label: 'Workers', icon: Users },
                { id: 'locator' as const, label: 'Locator', icon: Compass },
                { id: 'organizations' as const, label: 'Orgs', icon: Building2 },
                { id: 'monitors' as const, label: 'Monitors', icon: Radio },
              ].map((tab) => {
                const Icon = tab.icon;
                const active = screen === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => navigateTo(tab.id)}
                    className={`flex flex-col items-center justify-center px-1.5 py-1 rounded-md text-[9px] font-semibold ${
                      active ? 'text-[#0D9488]' : 'text-slate-500'
                    }`}
                  >
                    <Icon className="w-4 h-4 mb-0.5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </nav>
          )}
        </div>
      </div>

      {/* DRAWER 1: CREATE WORKER (matches image_c6bd88e0.png) */}
      {createWorkerOpen && (
        <div className="absolute inset-0 z-50 bg-slate-900/40 flex justify-end">
          <div className="w-full max-w-[330px] bg-white h-full shadow-2xl flex flex-col overflow-hidden">
            <div className="p-3 border-b border-slate-200 flex items-center justify-between">
              <span className="text-sm font-bold text-slate-900">Create Worker</span>
              <button type="button" onClick={() => setCreateWorkerOpen(false)} className="p-1 text-slate-400 hover:text-slate-700">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateWorker} className="flex-1 overflow-y-auto p-3 space-y-3 text-[11px]">
              <div className="font-semibold text-slate-800 text-xs">Worker Details</div>

              {/* Contact Info */}
              <div className="space-y-1.5">
                <div className="text-[10px] font-bold text-slate-500 uppercase">Contact Info</div>
                <div className="grid grid-cols-2 gap-1.5">
                  <input value={wFirst} onChange={(e) => setWFirst(e.target.value)} placeholder="First Name" className="border border-slate-200 rounded px-2 py-1.5" />
                  <input value={wLast} onChange={(e) => setWLast(e.target.value)} placeholder="Last Name" className="border border-slate-200 rounded px-2 py-1.5" />
                </div>
                <div className="text-[9px] text-slate-400">If different from above</div>
                <input value={wDisplay} onChange={(e) => setWDisplay(e.target.value)} placeholder="Display Name" className="w-full border border-slate-200 rounded px-2 py-1.5" />
                <div className="grid grid-cols-2 gap-1.5">
                  <input value={wEmail} onChange={(e) => setWEmail(e.target.value)} placeholder="Email" className="border border-slate-200 rounded px-2 py-1.5" />
                  <input value={wPhone} onChange={(e) => setWPhone(e.target.value)} placeholder="Phone" className="border border-slate-200 rounded px-2 py-1.5" />
                </div>
                <input value={wStreet} onChange={(e) => setWStreet(e.target.value)} placeholder="Street Address" className="w-full border border-slate-200 rounded px-2 py-1.5" />
                <div className="grid grid-cols-3 gap-1.5">
                  <input value={wCity} onChange={(e) => setWCity(e.target.value)} placeholder="City" className="border border-slate-200 rounded px-2 py-1.5" />
                  <input value={wState} onChange={(e) => setWState(e.target.value)} placeholder="State" className="border border-slate-200 rounded px-2 py-1.5" />
                  <input value={wZip} onChange={(e) => setWZip(e.target.value)} placeholder="Zip Code" className="border border-slate-200 rounded px-2 py-1.5" />
                </div>
              </div>

              {/* Emergency Contact */}
              <div className="space-y-1.5 pt-1 border-t border-slate-100">
                <div className="text-[10px] font-bold text-slate-500 uppercase">Emergency Contact</div>
                <div className="grid grid-cols-2 gap-1.5">
                  <input value={wEmgName} onChange={(e) => setWEmgName(e.target.value)} placeholder="Full Name" className="border border-slate-200 rounded px-2 py-1.5" />
                  <input value={wEmgPhone} onChange={(e) => setWEmgPhone(e.target.value)} placeholder="Phone" className="border border-slate-200 rounded px-2 py-1.5" />
                </div>
                <input value={wEmgRel} onChange={(e) => setWEmgRel(e.target.value)} placeholder="Relationship" className="w-full border border-slate-200 rounded px-2 py-1.5" />
              </div>

              {/* Job Info */}
              <div className="space-y-1.5 pt-1 border-t border-slate-100">
                <div className="text-[10px] font-bold text-slate-500 uppercase">Job Info</div>
                <input value={wTitle} onChange={(e) => setWTitle(e.target.value)} placeholder="Title" className="w-full border border-slate-200 rounded px-2 py-1.5" />
                <select value={wExp} onChange={(e) => setWExp(e.target.value)} className="w-full border border-slate-200 rounded px-2 py-1.5 bg-white">
                  <option value="Apprentice">Apprentice</option>
                  <option value="Journeyman">Journeyman</option>
                  <option value="Foreman">Foreman</option>
                  <option value="Superintendent">Superintendent</option>
                </select>
                <select value={wEmployer} onChange={(e) => setWEmployer(e.target.value)} className="w-full border border-slate-200 rounded px-2 py-1.5 bg-white">
                  {orgOptions.map((o) => (
                    <option key={o} value={o}>{o}</option>
                  ))}
                </select>
                <select value={wTrade} onChange={(e) => setWTrade(e.target.value)} className="w-full border border-slate-200 rounded px-2 py-1.5 bg-white">
                  {tradeOptions.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>

              {/* Badge Info (Critical: MAC address) */}
              <div className="space-y-1.5 pt-1 border-t border-slate-100">
                <div className="text-[10px] font-bold text-teal-700 uppercase">Badge Info (MAC Address)</div>
                <input
                  value={wBadgeMac}
                  onChange={(e) => setWBadgeMac(e.target.value)}
                  placeholder="Badge MAC (e.g. A1B2C3D4E5F6)"
                  className="w-full border border-teal-300 rounded px-2 py-1.5 font-mono uppercase focus:ring-2 focus:ring-[#14B8A6]"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="submit"
                  disabled={isMutating}
                  className="px-3 py-1.5 rounded-lg bg-[#14B8A6] hover:bg-[#0D9488] disabled:opacity-50 text-white font-semibold"
                >
                  {isMutating ? 'Saving...' : 'Create Worker'}
                </button>
                <button
                  type="button"
                  onClick={resetCreateWorkerForm}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 font-medium"
                >
                  Reset
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DRAWER 2: BULK UPLOAD CSV */}
      {bulkUploadOpen && (
        <div className="absolute inset-0 z-50 bg-slate-900/40 flex justify-end">
          <div className="w-full max-w-[330px] bg-white h-full shadow-2xl flex flex-col overflow-hidden">
            <div className="p-3 border-b border-slate-200 flex items-center justify-between">
              <span className="text-sm font-bold text-slate-900">Bulk Upload Workers (.CSV)</span>
              <button type="button" onClick={() => setBulkUploadOpen(false)} className="p-1 text-slate-400 hover:text-slate-700">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-3 space-y-3 text-[11px]">
              <p className="text-slate-500 leading-relaxed">
                Upload a CSV file directly to create workers and assign badge MAC addresses in bulk.
              </p>

              <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 font-mono text-[9px] text-slate-700 break-all">
                Columns: first_name, last_name, email, phone, organization, title, badge_mac
              </div>

              <input
                ref={csvInputRef}
                type="file"
                accept=".csv,text/csv"
                onChange={handleCsvFileChange}
                className="hidden"
              />

              <button
                type="button"
                onClick={() => csvInputRef.current?.click()}
                className="w-full border border-dashed border-blue-400 bg-blue-50/40 hover:bg-blue-50 rounded-xl p-4 text-center space-y-1 transition-colors"
              >
                <FileSpreadsheet className="w-5 h-5 text-blue-600 mx-auto" />
                <div className="font-semibold text-blue-700">
                  {csvFileName || 'Choose CSV File (.csv)'}
                </div>
                <div className="text-[9px] text-slate-500">Click to select CSV from device</div>
              </button>

              <div className="grid grid-cols-1 gap-1.5">
                <button
                  type="button"
                  onClick={handleDownloadCsvTemplate}
                  className="w-full inline-flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-lg border border-teal-300 text-teal-800 bg-teal-50/50 hover:bg-teal-50 font-semibold"
                >
                  <Download className="w-3.5 h-3.5" /> Download CSV Template
                </button>
                <button
                  type="button"
                  onClick={handleLoadSampleCsv}
                  className="w-full py-1.5 px-2.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 font-medium"
                >
                  Load Sample CSV Preview (3 Workers + MACs)
                </button>
              </div>

              {csvPreviewRows.length > 0 && (
                <div className="space-y-1.5">
                  <div className="font-semibold text-slate-800">
                    Parsed Preview ({csvPreviewRows.length} rows):
                  </div>
                  <div className="border border-slate-200 rounded-lg divide-y divide-slate-100 max-h-44 overflow-y-auto">
                    {csvPreviewRows.map((row) => (
                      <div key={row.id} className="p-2 flex items-center justify-between gap-2">
                        <div>
                          <div className="font-semibold text-slate-900">{row.firstName} {row.lastName}</div>
                          <div className="text-[9px] text-slate-500">{row.organization} · {row.title}</div>
                        </div>
                        <span className="font-mono text-[9px] bg-teal-50 text-teal-800 border border-teal-200 px-1.5 py-0.5 rounded">
                          {row.badgeMac}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  disabled={csvPreviewRows.length === 0}
                  onClick={handleConfirmCsvImport}
                  className="px-3 py-1.5 rounded-lg bg-[#14B8A6] hover:bg-[#0D9488] disabled:opacity-40 text-white font-semibold"
                >
                  Import CSV ({csvPreviewRows.length})
                </button>
                <button
                  type="button"
                  onClick={() => setBulkUploadOpen(false)}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 text-slate-600"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* DRAWER 3: ADD ORGANIZATION (matches image_dc248e00.png) */}
      {addOrgOpen && (
        <div className="absolute inset-0 z-50 bg-slate-900/40 flex justify-end">
          <div className="w-full max-w-[330px] bg-white h-full shadow-2xl flex flex-col overflow-hidden">
            <div className="p-3 border-b border-slate-200 flex items-center justify-between">
              <div>
                <div className="text-sm font-bold text-slate-900">Add Organization</div>
                <div className="text-[9px] text-slate-400">Create organization and, optionally, attach to project.</div>
              </div>
              <button type="button" onClick={() => setAddOrgOpen(false)} className="p-1 text-slate-400 hover:text-slate-700">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddOrg} className="flex-1 overflow-y-auto p-3 space-y-3 text-[11px]">
              {directoryOrgs.length > 0 && (
                <div className="space-y-1 p-2 rounded-lg bg-slate-50 border border-slate-200">
                  <div className="text-[10px] font-bold text-slate-600 uppercase">Quick-fill from Directory</div>
                  <select
                    value={selectedDirectoryOrgKey}
                    onChange={(e) => {
                      const val = e.target.value;
                      setSelectedDirectoryOrgKey(val);
                      const picked = directoryOrgs.find((d) => `${d.source}:${d.id}` === val);
                      if (picked) {
                        setAoName(picked.name);
                        if (picked.division) setAoDivision(picked.division);
                        if (picked.primaryName) setAoPrimaryName(picked.primaryName);
                        if (picked.primaryPhone) setAoPrimaryPhone(picked.primaryPhone);
                        if (picked.primaryEmail) setAoPrimaryEmail(picked.primaryEmail);
                      }
                    }}
                    className="w-full border border-slate-200 rounded px-2 py-1.5 bg-white text-[11px]"
                  >
                    <option value="">Select platform / public organization...</option>
                    {directoryOrgs.map((d) => (
                      <option key={`${d.source}:${d.id}`} value={`${d.source}:${d.id}`}>
                        {d.name} ({d.source})
                      </option>
                    ))}
                  </select>
                </div>
              )}
              <div className="text-xs font-bold text-slate-900">Organization Details</div>
              <div className="space-y-1.5">
                <div className="text-[10px] text-slate-500 font-semibold">General Info</div>
                <input value={aoName} onChange={(e) => setAoName(e.target.value)} placeholder="Name" className="w-full border border-slate-200 rounded px-2 py-1.5" />
                <select value={aoDivision} onChange={(e) => setAoDivision(e.target.value)} className="w-full border border-slate-200 rounded px-2 py-1.5 bg-white">
                  {divisionOptions.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5 pt-1 border-t border-slate-100">
                <div className="text-[10px] text-slate-500 font-semibold">Primary Organization Contact</div>
                <div className="grid grid-cols-2 gap-1.5">
                  <input value={aoPrimaryName} onChange={(e) => setAoPrimaryName(e.target.value)} placeholder="Full Name" className="border border-slate-200 rounded px-2 py-1.5" />
                  <input value={aoPrimaryPhone} onChange={(e) => setAoPrimaryPhone(e.target.value)} placeholder="Phone" className="border border-slate-200 rounded px-2 py-1.5" />
                </div>
                <input value={aoPrimaryEmail} onChange={(e) => setAoPrimaryEmail(e.target.value)} placeholder="Email" className="w-full border border-slate-200 rounded px-2 py-1.5" />
              </div>

              <div className="space-y-1.5 pt-1 border-t border-slate-100">
                <div className="text-[10px] text-slate-500 font-semibold">Project-specific Info</div>
                <input value={aoRole} onChange={(e) => setAoRole(e.target.value)} placeholder="Role on project" className="w-full border border-slate-200 rounded px-2 py-1.5" />
                <div className="text-[9px] text-slate-400">Project POC</div>
                <div className="grid grid-cols-2 gap-1.5">
                  <input value={aoPocName} onChange={(e) => setAoPocName(e.target.value)} placeholder="Name" className="border border-slate-200 rounded px-2 py-1.5" />
                  <input value={aoPocPhone} onChange={(e) => setAoPocPhone(e.target.value)} placeholder="Phone" className="border border-slate-200 rounded px-2 py-1.5" />
                </div>
                <input value={aoPocEmail} onChange={(e) => setAoPocEmail(e.target.value)} placeholder="Email" className="w-full border border-slate-200 rounded px-2 py-1.5" />
                <input value={aoProjectNum} onChange={(e) => setAoProjectNum(e.target.value)} placeholder="Organization's project number" className="w-full border border-slate-200 rounded px-2 py-1.5" />

                <div className="flex items-center justify-between pt-1 text-[10px]">
                  <label className="flex items-center gap-1.5">
                    <span>Primary project org</span>
                    <input type="checkbox" checked={aoIsPrimary} onChange={(e) => setAoIsPrimary(e.target.checked)} className="accent-[#14B8A6]" />
                  </label>
                  <label className="flex items-center gap-1.5">
                    <span>Show on overview</span>
                    <input type="checkbox" checked={aoShowOverview} onChange={(e) => setAoShowOverview(e.target.checked)} className="accent-[#14B8A6]" />
                  </label>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button type="submit" className="px-3 py-1.5 rounded-lg bg-[#14B8A6] text-white font-semibold">
                  Add Organization
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAoName('');
                    setAoRole('');
                    setAoProjNumReset();
                  }}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 text-slate-600"
                >
                  Reset Form
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DRAWER 4: EDIT ORGANIZATION (matches image_d990c93c.png) */}
      {editingOrg && (
        <div className="absolute inset-0 z-50 bg-slate-900/40 flex justify-end">
          <div className="w-full max-w-[330px] bg-white h-full shadow-2xl flex flex-col overflow-hidden">
            <div className="p-3 border-b border-slate-200 flex items-center justify-between">
              <div>
                <div className="text-sm font-bold text-slate-900">{editingOrg.name}</div>
                <div className="text-[9px] text-slate-400">Organization settings</div>
              </div>
              <button type="button" onClick={() => setEditingOrg(null)} className="p-1 text-slate-400 hover:text-slate-700">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-3 text-[11px]">
              {/* Card 1: Organization Details */}
              <div className="border border-slate-200 rounded-xl p-2.5 space-y-2">
                <div>
                  <div className="text-xs font-bold text-slate-900">Organization Details</div>
                  <div className="text-[9px] text-slate-400">Changes here affect this organization across all projects.</div>
                </div>
                <input value={eoName} onChange={(e) => setEoName(e.target.value)} className="w-full border border-slate-200 rounded px-2 py-1.5" />
                <select value={eoDivision} onChange={(e) => setEoDivision(e.target.value)} className="w-full border border-slate-200 rounded px-2 py-1.5 bg-white">
                  {divisionOptions.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
                <div className="text-[10px] text-slate-500 font-semibold">Primary Organization Contact</div>
                <div className="grid grid-cols-2 gap-1.5">
                  <input value={eoPrimaryName} onChange={(e) => setEoPrimaryName(e.target.value)} placeholder="Full Name" className="border border-slate-200 rounded px-2 py-1.5" />
                  <input value={eoPrimaryPhone} onChange={(e) => setEoPrimaryPhone(e.target.value)} placeholder="Phone" className="border border-slate-200 rounded px-2 py-1.5" />
                </div>
                <input value={eoPrimaryEmail} onChange={(e) => setEoPrimaryEmail(e.target.value)} placeholder="Email" className="w-full border border-slate-200 rounded px-2 py-1.5" />
                <div className="flex justify-end gap-1.5">
                  <button type="button" onClick={handleSaveGlobalOrgDetails} className="px-2.5 py-1 rounded bg-[#14B8A6] text-white font-semibold">
                    Save Organization
                  </button>
                  <button type="button" onClick={() => openEditOrgDrawer(editingOrg)} className="px-2.5 py-1 rounded border border-slate-200 text-slate-600">
                    Reset Form
                  </button>
                </div>
              </div>

              {/* Card 2: Project Settings */}
              <div className="border border-slate-200 rounded-xl p-2.5 space-y-2">
                <div className="text-xs font-bold text-slate-900">Project Settings</div>
                <input value={eoRole} onChange={(e) => setEoRole(e.target.value)} placeholder="Role on project" className="w-full border border-slate-200 rounded px-2 py-1.5" />
                <input value={eoProjNum} onChange={(e) => setEoProjNum(e.target.value)} placeholder="Project number" className="w-full border border-slate-200 rounded px-2 py-1.5" />
                <div className="text-[10px] text-slate-500 font-semibold">Project POC</div>
                <div className="grid grid-cols-2 gap-1.5">
                  <input value={eoPocName} onChange={(e) => setEoPocName(e.target.value)} placeholder="Name" className="border border-slate-200 rounded px-2 py-1.5" />
                  <input value={eoPocPhone} onChange={(e) => setEoPocPhone(e.target.value)} placeholder="Phone" className="border border-slate-200 rounded px-2 py-1.5" />
                </div>
                <input value={eoPocEmail} onChange={(e) => setEoPocEmail(e.target.value)} placeholder="Email" className="w-full border border-slate-200 rounded px-2 py-1.5" />
                <div className="flex items-center justify-between text-[10px]">
                  <label className="flex items-center gap-1.5">
                    <span>Primary organization</span>
                    <input type="checkbox" checked={eoPrimary} onChange={(e) => setEoPrimary(e.target.checked)} className="accent-[#14B8A6]" />
                  </label>
                  <label className="flex items-center gap-1.5">
                    <span>Show on overview</span>
                    <input type="checkbox" checked={eoShowOverview} onChange={(e) => setEoShowOverview(e.target.checked)} className="accent-[#14B8A6]" />
                  </label>
                </div>
                <div className="flex justify-end gap-1.5">
                  <button type="button" onClick={handleSaveOrgDetails} className="px-2.5 py-1 rounded bg-[#14B8A6] text-white font-semibold">
                    Save Project Settings
                  </button>
                  <button type="button" onClick={() => openEditOrgDrawer(editingOrg)} className="px-2.5 py-1 rounded border border-slate-200 text-slate-600">
                    Reset Form
                  </button>
                </div>
              </div>

              {/* Card 3: Danger Zone */}
              <div className="border border-rose-300 rounded-xl p-2.5 space-y-2 bg-rose-50/30">
                <div className="text-xs font-bold text-rose-700">Danger Zone</div>
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="font-semibold text-slate-800">Remove organization from project</div>
                    <div className="text-[9px] text-slate-500">Remove the organization and all associated workers from this project.</div>
                  </div>
                  <button
                    type="button"
                    onClick={handleRemoveOrg}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-rose-300 text-rose-600 bg-white hover:bg-rose-50 font-semibold shrink-0"
                  >
                    <Trash2 className="w-3 h-3" /> Remove
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* DRAWER 5: ADD MONITOR (matches image_c0757fa3.png) */}
      {addMonitorOpen && (
        <div className="absolute inset-0 z-50 bg-slate-900/40 flex justify-end">
          <div className="w-full max-w-[310px] bg-white h-full shadow-2xl flex flex-col overflow-hidden">
            <div className="p-3 border-b border-slate-200 flex items-center justify-between">
              <span className="text-sm font-bold text-slate-900">Add Monitor</span>
              <button type="button" onClick={() => setAddMonitorOpen(false)} className="p-1 text-slate-400 hover:text-slate-700">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleAttachMonitor} className="p-3 space-y-2.5 text-[11px]">
              <div className="text-xs font-bold text-slate-800">Monitor Details</div>
              <input value={mMac} onChange={(e) => setMMac(e.target.value)} placeholder="MAC" className="w-full border border-slate-200 rounded px-2.5 py-1.5 font-mono uppercase" />
              <input value={mUuid} onChange={(e) => setMUuid(e.target.value)} placeholder="Auth UUID" className="w-full border border-slate-200 rounded px-2.5 py-1.5 font-mono" />
              <input value={mZoneName} onChange={(e) => setMZoneName(e.target.value)} placeholder="Zone name" className="w-full border border-slate-200 rounded px-2.5 py-1.5" />
              <input value={mZoneId} onChange={(e) => setMZoneId(e.target.value)} placeholder="Zone ID" className="w-full border border-slate-200 rounded px-2.5 py-1.5" />
              <div className="flex items-center justify-end gap-2 pt-2">
                <button type="submit" className="px-3 py-1.5 rounded-lg bg-[#14B8A6] text-white font-semibold">
                  Attach Monitor
                </button>
                <button type="button" onClick={() => setAddMonitorOpen(false)} className="px-3 py-1.5 rounded-lg border border-slate-200 text-slate-600">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DRAWER 6: EDIT WORKER + UNASSIGN */}
      {editingWorker && (
        <div className="absolute inset-0 z-50 bg-slate-900/40 flex justify-end">
          <div className="w-full max-w-[330px] bg-white h-full shadow-2xl flex flex-col overflow-hidden">
            <div className="p-3 border-b border-slate-200 flex items-center justify-between">
              <span className="text-sm font-bold text-slate-900">Edit Worker</span>
              <button type="button" onClick={() => setEditingWorker(null)} className="p-1 text-slate-400 hover:text-slate-700">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveWorker} className="flex-1 overflow-y-auto p-3 space-y-2.5 text-[11px]">
              <div className="grid grid-cols-2 gap-1.5">
                <input value={ewFirst} onChange={(e) => setEwFirst(e.target.value)} placeholder="First Name" className="border border-slate-200 rounded px-2 py-1.5" />
                <input value={ewLast} onChange={(e) => setEwLast(e.target.value)} placeholder="Last Name" className="border border-slate-200 rounded px-2 py-1.5" />
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <input value={ewEmail} onChange={(e) => setEwEmail(e.target.value)} placeholder="Email" className="border border-slate-200 rounded px-2 py-1.5" />
                <input value={ewPhone} onChange={(e) => setEwPhone(e.target.value)} placeholder="Phone" className="border border-slate-200 rounded px-2 py-1.5" />
              </div>
              <input value={ewTitle} onChange={(e) => setEwTitle(e.target.value)} placeholder="Job Title" className="w-full border border-slate-200 rounded px-2 py-1.5" />
              <select value={ewOrg} onChange={(e) => setEwOrg(e.target.value)} className="w-full border border-slate-200 rounded px-2 py-1.5 bg-white">
                {orgOptions.map((o) => (
                  <option key={o} value={o}>{o}</option>
                ))}
              </select>
              <select value={ewTrade} onChange={(e) => setEwTrade(e.target.value)} className="w-full border border-slate-200 rounded px-2 py-1.5 bg-white">
                {tradeOptions.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
              <input value={ewBadgeMac} onChange={(e) => setEwBadgeMac(e.target.value)} placeholder="Badge MAC" className="w-full border border-teal-300 rounded px-2 py-1.5 font-mono uppercase" />
              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={handleUnassignWorker}
                  disabled={isMutating}
                  className="px-2.5 py-1.5 rounded-lg border border-rose-300 text-rose-600 hover:bg-rose-50 font-semibold"
                >
                  Unassign Worker
                </button>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => setEditingWorker(null)}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-slate-600"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isMutating}
                    className="px-3 py-1.5 rounded-lg bg-[#14B8A6] text-white font-semibold"
                  >
                    {isMutating ? 'Saving...' : 'Save'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DRAWER 7: WORKER TRAIL */}
      {trailWorker && (
        <div className="absolute inset-0 z-50 bg-slate-900/40 flex justify-end">
          <div className="w-full max-w-[320px] bg-white h-full shadow-2xl flex flex-col overflow-hidden">
            <div className="p-3 border-b border-slate-200 flex items-center justify-between">
              <div>
                <div className="text-sm font-bold text-slate-900">Worker Trail</div>
                <div className="text-[10px] text-slate-500">{trailWorker.firstName} {trailWorker.lastName}</div>
              </div>
              <button type="button" onClick={() => setTrailWorker(null)} className="p-1 text-slate-400 hover:text-slate-700">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-3 space-y-2 text-[11px]">
              {isLoadingTrail ? (
                <div className="text-slate-500 py-6 text-center">Loading movement trail...</div>
              ) : workerTrailRows.length === 0 ? (
                <div className="border border-slate-200 rounded-lg p-3 text-slate-600 space-y-1">
                  <div className="font-semibold text-slate-800">Last Recorded Zone</div>
                  <div>{trailWorker.lastSeenLocation || '—'}</div>
                  <div className="text-[10px] text-slate-400">{trailWorker.lastSeenAt || 'No additional trail events'}</div>
                </div>
              ) : (
                workerTrailRows.map((entry) => (
                  <div key={entry.id} className="border border-slate-200 rounded-lg p-2.5 flex items-center justify-between gap-2">
                    <div>
                      <div className="font-semibold text-slate-900">{entry.zone}</div>
                      <div className="text-[10px] text-slate-500">{entry.timestamp}</div>
                    </div>
                    <span className="px-2 py-0.5 rounded-full text-[9px] font-semibold bg-teal-50 text-teal-800 border border-teal-200">
                      {entry.event}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* DRAWER 8: PROJECT BADGES */}
      {badgesDrawerOpen && (
        <div className="absolute inset-0 z-50 bg-slate-900/40 flex justify-end">
          <div className="w-full max-w-[340px] bg-white h-full shadow-2xl flex flex-col overflow-hidden">
            <div className="p-3 border-b border-slate-200 flex items-center justify-between">
              <div>
                <div className="text-sm font-bold text-slate-900">Badges</div>
                <div className="text-[10px] text-slate-500">{selectedProject.name}</div>
              </div>
              <button type="button" onClick={() => setBadgesDrawerOpen(false)} className="p-1 text-slate-400 hover:text-slate-700">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-3 space-y-3 text-[11px]">
              <form onSubmit={handleCreateBadge} className="flex gap-1.5">
                <input
                  value={newBadgeMac}
                  onChange={(e) => setNewBadgeMac(e.target.value)}
                  placeholder="New Badge MAC"
                  className="flex-1 border border-slate-200 rounded px-2 py-1.5 font-mono uppercase"
                />
                <button
                  type="submit"
                  disabled={isMutating || !newBadgeMac.trim()}
                  className="px-3 py-1.5 rounded bg-[#14B8A6] text-white font-semibold disabled:opacity-40"
                >
                  Create
                </button>
              </form>

              <div className="space-y-2">
                {badges.length === 0 ? (
                  <div className="text-center text-slate-500 py-4 border border-slate-200 rounded-lg">
                    No badges loaded for this project yet.
                  </div>
                ) : (
                  badges.map((b) => (
                    <div key={b.id} className="border border-slate-200 rounded-lg p-2.5 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="font-mono font-bold text-slate-900">{b.mac}</span>
                        <span className="px-2 py-0.5 rounded-full text-[9px] font-semibold bg-slate-100 text-slate-700">
                          {b.status}
                        </span>
                      </div>
                      {b.workerId || b.workerName ? (
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10px] text-slate-600">Assigned: {b.workerName || `Worker #${b.workerId}`}</span>
                          <button
                            type="button"
                            onClick={() => handleUnassignBadge(b.id)}
                            className="text-[10px] text-rose-600 font-semibold hover:underline"
                          >
                            Unassign
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5">
                          <select
                            value={assignTargetWorkerByBadge[b.id] || ''}
                            onChange={(e) =>
                              setAssignTargetWorkerByBadge((prev) => ({ ...prev, [b.id]: e.target.value }))
                            }
                            className="flex-1 border border-slate-200 rounded px-2 py-1 text-[10px] bg-white"
                          >
                            <option value="">Select worker to assign...</option>
                            {workers.map((w) => (
                              <option key={w.id} value={w.id}>
                                {w.firstName} {w.lastName}
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            onClick={() => handleAssignBadgeToWorker(b.id)}
                            disabled={!assignTargetWorkerByBadge[b.id] || isMutating}
                            className="px-2 py-1 rounded bg-blue-600 text-white text-[10px] font-semibold disabled:opacity-40"
                          >
                            Assign
                          </button>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* DRAWER 9: REPORT DETAIL & ROOM WORKERS */}
      {reportDetailState && (
        <div className="absolute inset-0 z-50 bg-slate-900/40 flex justify-end">
          <div className="w-full max-w-[340px] bg-white h-full shadow-2xl flex flex-col overflow-hidden">
            <div className="p-3 border-b border-slate-200 flex items-center justify-between">
              <div>
                <div className="text-sm font-bold text-slate-900">{reportDetailState.title}</div>
                <div className="text-[10px] text-slate-500">
                  {reportDetailState.date || reportDetailState.status || `Report #${reportDetailState.id}`}
                </div>
              </div>
              <button type="button" onClick={() => setReportDetailState(null)} className="p-1 text-slate-400 hover:text-slate-700">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-3 space-y-3 text-[11px]">
              {reportDetailState.loading ? (
                <div className="text-center text-slate-500 py-6">Loading report details...</div>
              ) : (
                <>
                  {reportDetailState.detail && Object.keys(reportDetailState.detail).length > 0 && (
                    <div className="border border-slate-200 rounded-lg p-2.5 space-y-1 bg-slate-50/50">
                      <div className="font-bold text-slate-800">Report Summary</div>
                      <div className="text-[10px] text-slate-600">
                        Total Workers: {String(reportDetailState.detail.workers_count ?? reportDetailState.roomWorkers.length)}
                      </div>
                      {Boolean(reportDetailState.detail.zone_name) && (
                        <div className="text-[10px] text-slate-600">
                          Zone: {String(reportDetailState.detail.zone_name)}
                        </div>
                      )}
                    </div>
                  )}
                  <div className="space-y-1.5">
                    <div className="font-bold text-slate-800">Workers in Report ({reportDetailState.roomWorkers.length})</div>
                    {reportDetailState.roomWorkers.length === 0 ? (
                      <div className="text-[10px] text-slate-500">No individual worker entries returned.</div>
                    ) : (
                      reportDetailState.roomWorkers.map((rw) => (
                        <div key={rw.id} className="border border-slate-200 rounded-lg p-2 flex items-center justify-between">
                          <div>
                            <div className="font-semibold text-slate-900">{rw.firstName} {rw.lastName}</div>
                            <div className="text-[10px] text-slate-500">{rw.organization}</div>
                          </div>
                          <span className="font-mono text-[9px] text-slate-700">{rw.badgeMac}</span>
                        </div>
                      ))
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Inline Toast Feedback */}
      {toastMsg && (
        <div className="absolute bottom-14 left-1/2 -translate-x-1/2 z-50 bg-slate-900 text-white text-[11px] px-3 py-1.5 rounded-full shadow-lg flex items-center gap-1.5 whitespace-nowrap">
          <Clock className="w-3 h-3 text-[#14B8A6]" />
          <span>{toastMsg}</span>
        </div>
      )}
    </div>
  );
};
