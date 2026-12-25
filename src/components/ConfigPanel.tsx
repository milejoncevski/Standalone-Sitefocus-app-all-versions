import React, { useRef, useState } from 'react';
import { AppConfig } from '../types';
import { readFileAsDataUrl, generatePlatformIcons } from '../utils/iconGenerator';
import { downloadPrebuiltApk } from '../utils/apkDownload';
import {
  Globe,
  Smartphone,
  Package,
  Palette,
  RefreshCw,
  Upload,
  Download,
  Terminal,
  WifiOff,
  MapPin,
  ExternalLink,
  Sun,
  Layers,
  Sparkles,
  Zap,
  Building2,
  Box,
  Image as ImageIcon,
  Trash2,
  CheckCircle2
} from 'lucide-react';

interface ConfigPanelProps {
  config: AppConfig;
  onChange: (newConfig: AppConfig) => void;
  onDownloadZip: () => void;
  isDownloadingZip: boolean;
  onDownloadGitHubRepo?: (edition: 'standalone' | 'webwrapper') => void;
  downloadingGitHubRepo?: 'standalone' | 'webwrapper' | null;
}

const COLOR_PRESETS = [
  { name: 'Indigo Brand', primary: '#4F46E5', status: '#EEF2FF' },
  { name: 'Emerald Focus', primary: '#059669', status: '#ECFDF5' },
  { name: 'Slate Modern', primary: '#0F172A', status: '#F8FAFC' },
  { name: 'Royal Violet', primary: '#7C3AED', status: '#F5F3FF' },
  { name: 'Amber Warmth', primary: '#D97706', status: '#FFFBEB' },
  { name: 'Cyan Tech', primary: '#0891B2', status: '#ECFEFF' },
];

export const ConfigPanel: React.FC<ConfigPanelProps> = ({
  config,
  onChange,
  onDownloadZip,
  isDownloadingZip,
  onDownloadGitHubRepo,
  downloadingGitHubRepo,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isApplyingRepoLogo, setIsApplyingRepoLogo] = useState(false);
  const [repoSyncStatus, setRepoSyncStatus] = useState<string | null>(null);
  const [isDownloadingApk, setIsDownloadingApk] = useState(false);
  const [apkError, setApkError] = useState<string | null>(null);

  const handleDownloadApkVerified = async () => {
    try {
      setApkError(null);
      setIsDownloadingApk(true);
      await downloadPrebuiltApk('sitefocus-webwrapper.apk');
    } catch (err) {
      setApkError(err instanceof Error ? err.message : 'APK download failed');
    } finally {
      setIsDownloadingApk(false);
    }
  };

  const update = <K extends keyof AppConfig>(key: K, value: AppConfig[K]) => {
    onChange({ ...config, [key]: value });
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await readFileAsDataUrl(file);
      setRepoSyncStatus(null);
      onChange({
        ...config,
        logoDataUrl: dataUrl,
        logoFileName: file.name,
        logoBgColor: config.logoBgColor || '#FFFFFF',
      });
    } catch (err) {
      console.error('Failed to read logo file:', err);
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleApplyLogoToRepo = async () => {
    if (!config.logoDataUrl) return;
    try {
      setIsApplyingRepoLogo(true);
      setRepoSyncStatus(null);
      const icons = await generatePlatformIcons(
        'all',
        config.logoDataUrl,
        config.logoBgColor || '#FFFFFF'
      );

      const payload = icons.map((asset) => {
        let binary = '';
        const chunk = 0x8000;
        for (let i = 0; i < asset.bytes.length; i += chunk) {
          binary += String.fromCharCode(...asset.bytes.subarray(i, i + chunk));
        }
        return {
          path: asset.path,
          base64: btoa(binary),
        };
      });

      const targetScope = config.appArchitecture === 'rebuilt_standalone' ? 'rebuilt_standalone' : 'webwrapper';
      let savedCount = 0;
      const batchSize = 5;

      for (let i = 0; i < payload.length; i += batchSize) {
        const batch = payload.slice(i, i + batchSize);
        const res = await fetch('/api/apply-logo', {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            assets: batch,
            logoBgColor: config.logoBgColor || '#FFFFFF',
            targetScope,
          }),
        });

        const rawText = await res.text();
        let data: { count?: number; error?: string } | null = null;
        try {
          data = rawText ? JSON.parse(rawText) : null;
        } catch {
          data = null;
        }

        if (!data) {
          throw new Error(
            res.status === 413
              ? 'Logo payload too large for server proxy.'
              : `Server returned non-JSON response (HTTP ${res.status}). Reload the preview and try again.`
          );
        }
        if (!res.ok) throw new Error(data.error || `Failed to save icons (HTTP ${res.status})`);
        savedCount += data.count || 0;
      }

      setRepoSyncStatus(
        targetScope === 'rebuilt_standalone'
          ? `Saved ${savedCount} resized PNG icons into sitefocus-standalone-rebuilt/ (ios, android, web-procore, web-aps)`
          : `Saved ${savedCount} resized PNG icons across ios/, android/, procore/, and aps/`
      );
    } catch (err: any) {
      setRepoSyncStatus(`Error: ${err.message || 'Could not save icons'}`);
    } finally {
      setIsApplyingRepoLogo(false);
    }
  };

  const resetToSiteFocus = () => {
    onChange({
      platform: config.platform || 'android',
      appName: 'SiteFocus',
      packageName: 'app.sitefocus',
      webUrl: 'https://sitefocus.app',
      themeColor: '#4F46E5',
      statusBarColor: '#F8FAFC',
      enablePullToRefresh: true,
      enableFileUpload: true,
      enableDownloads: true,
      enableJsBridge: true,
      enableOfflineScreen: true,
      enableGeolocation: false,
      openExternalLinksInBrowser: true,
      keepScreenOn: false,
      enableZoomControls: false,
      cacheMode: 'LOAD_DEFAULT',
      logoDataUrl: '/sitefocus-icon.png',
      logoFileName: 'sitefocus-icon.png',
      logoBgColor: '#111111',
      enableHaptics: true,
      enableSwipeGestures: true,
      procoreEmbedLevel: 'both',
      procoreCategory: 'Field Productivity',
      apsHubType: 'both',
      apsCategory: 'Construction Management',
      apsOAuthScopes: ['data:read', 'data:write', 'bucket:read', 'account:read', 'viewables:read'],
    });
  };

  return (
    <div className="space-y-6">
      {/* Top Banner & Quick Reset */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-200">
        <div>
          <h2 className="text-base font-semibold text-slate-900 flex items-center gap-2">
            <Layers className="w-4 h-4 text-indigo-600" />
            App Project Settings
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {config.appArchitecture === 'rebuilt_standalone'
              ? `Standalone Native Rebuilt Edition (No WeWeb) for ${
                  config.platform === 'aps'
                    ? 'Autodesk APS'
                    : config.platform === 'procore'
                    ? 'Procore Marketplace'
                    : config.platform === 'ios'
                    ? 'Apple iOS (SwiftUI)'
                    : 'Android (Jetpack Compose)'
                }.`
              : `Configure WebWrapper parameters compiled into your ${
                  config.platform === 'aps'
                    ? 'Autodesk Platform Services (APS) package'
                    : config.platform === 'procore'
                    ? 'Procore Marketplace package'
                    : config.platform === 'ios'
                    ? 'Apple iOS (Xcode / Swift) project'
                    : 'Android Studio (Kotlin) project'
                }.`}
          </p>
        </div>

        <button
          onClick={resetToSiteFocus}
          className="text-xs font-medium text-indigo-600 hover:text-indigo-800 transition-colors flex items-center gap-1"
        >
          <RefreshCw className="w-3 h-3" />
          Default SiteFocus
        </button>
      </div>

      {/* App Architecture Choice: Keep WebWrapper vs New Rebuilt Standalone */}
      <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
        <label className="block text-xs font-bold text-slate-800 flex items-center justify-between">
          <span>App Edition & Architecture:</span>
          <span className="text-[10px] font-semibold uppercase tracking-wider text-teal-700">
            {config.appArchitecture === 'rebuilt_standalone'
              ? 'Independent from WeWeb'
              : 'Uses Live WeWeb URL'}
          </span>
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => update('appArchitecture', 'webwrapper')}
            className={`p-3 rounded-lg border text-left transition-all ${
              (config.appArchitecture || 'webwrapper') === 'webwrapper'
                ? 'border-indigo-600 bg-white shadow-xs ring-1 ring-indigo-500'
                : 'border-slate-200 bg-white/70 hover:bg-white text-slate-600'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-900">1. WebWrapper (WeWeb)</span>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                Existing
              </span>
            </div>
            <p className="text-[11px] text-slate-500 mt-1 leading-snug">
              Loads live WeWeb web app inside WebView / WKWebView / iframe containers.
            </p>
          </button>

          <button
            type="button"
            onClick={() => update('appArchitecture', 'rebuilt_standalone')}
            className={`p-3 rounded-lg border text-left transition-all ${
              config.appArchitecture === 'rebuilt_standalone'
                ? 'border-teal-600 bg-white shadow-xs ring-1 ring-teal-500'
                : 'border-slate-200 bg-white/70 hover:bg-white text-slate-600'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-900">2. Rebuilt Standalone App</span>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-teal-50 text-teal-700 border border-teal-200 font-semibold">
                No WeWeb
              </span>
            </div>
            <p className="text-[11px] text-slate-500 mt-1 leading-snug">
              Full native UI screens (Projects, Overview, Trends, Workers + Badge MAC, Locator, Orgs, Group Message, Monitors).
            </p>
          </button>
        </div>
      </div>

      {/* Target Platform Selector (Android vs Apple iOS vs Procore vs Autodesk APS) */}
      <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
        <label className="block text-xs font-bold text-slate-800 flex items-center justify-between">
          <span>Target Platform & Ecosystem:</span>
          <span className="text-[10px] text-indigo-600 font-semibold uppercase tracking-wider">
            {config.platform === 'aps'
              ? 'Autodesk Platform Services (APS)'
              : config.platform === 'procore'
              ? 'Procore App Marketplace'
              : config.platform === 'ios'
              ? 'Apple App Store / TestFlight'
              : 'Android / Google Play'}
          </span>
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
          <button
            type="button"
            onClick={() => update('platform', 'android')}
            className={`p-2.5 rounded-lg border text-left flex items-start gap-2.5 transition-all ${
              config.platform === 'android'
                ? 'border-indigo-600 bg-white shadow-xs ring-1 ring-indigo-500'
                : 'border-slate-200 bg-white/60 hover:bg-white text-slate-600'
            }`}
          >
            <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
              config.platform === 'android' ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-400'
            }`}>
              <Smartphone className="w-3.5 h-3.5" />
            </div>
            <div>
              <div className="flex items-center gap-1">
                <span className="text-xs font-bold text-slate-900">Android</span>
                <span className="text-[9px] font-mono px-1 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">APK</span>
              </div>
              <p className="text-[10px] text-slate-500 mt-0.5 leading-snug">
                Kotlin DSL, APK Sideload & Play Store
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => update('platform', 'ios')}
            className={`p-2.5 rounded-lg border text-left flex items-start gap-2.5 transition-all ${
              config.platform === 'ios'
                ? 'border-indigo-600 bg-white shadow-xs ring-1 ring-indigo-500'
                : 'border-slate-200 bg-white/60 hover:bg-white text-slate-600'
            }`}
          >
            <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
              config.platform === 'ios' ? 'bg-indigo-50 text-indigo-600' : 'bg-slate-100 text-slate-400'
            }`}>
              <Smartphone className="w-3.5 h-3.5" />
            </div>
            <div>
              <div className="flex items-center gap-1">
                <span className="text-xs font-bold text-slate-900">Apple iOS</span>
                <span className="text-[9px] font-mono px-1 rounded bg-indigo-50 text-indigo-700 border border-indigo-200">Swift</span>
              </div>
              <p className="text-[10px] text-slate-500 mt-0.5 leading-snug">
                WKWebView, TestFlight & App Store
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => update('platform', 'procore')}
            className={`p-2.5 rounded-lg border text-left flex items-start gap-2.5 transition-all ${
              config.platform === 'procore'
                ? 'border-orange-500 bg-white shadow-xs ring-1 ring-orange-500'
                : 'border-slate-200 bg-white/60 hover:bg-white text-slate-600'
            }`}
          >
            <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
              config.platform === 'procore' ? 'bg-orange-50 text-orange-600' : 'bg-slate-100 text-slate-400'
            }`}>
              <Building2 className="w-3.5 h-3.5" />
            </div>
            <div>
              <div className="flex items-center gap-1">
                <span className="text-xs font-bold text-slate-900">Procore</span>
                <span className="text-[9px] font-mono px-1 rounded bg-orange-50 text-orange-700 border border-orange-200 font-semibold">SDK</span>
              </div>
              <p className="text-[10px] text-slate-500 mt-0.5 leading-snug">
                Embedded Tool & App Marketplace
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => update('platform', 'aps')}
            className={`p-2.5 rounded-lg border text-left flex items-start gap-2.5 transition-all ${
              config.platform === 'aps'
                ? 'border-cyan-500 bg-white shadow-xs ring-1 ring-cyan-500'
                : 'border-slate-200 bg-white/60 hover:bg-white text-slate-600'
            }`}
          >
            <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
              config.platform === 'aps' ? 'bg-cyan-50 text-cyan-600' : 'bg-slate-100 text-slate-400'
            }`}>
              <Box className="w-3.5 h-3.5" />
            </div>
            <div>
              <div className="flex items-center gap-1">
                <span className="text-xs font-bold text-slate-900">Autodesk APS</span>
                <span className="text-[9px] font-mono px-1 rounded bg-cyan-50 text-cyan-700 border border-cyan-200 font-semibold">ACC</span>
              </div>
              <p className="text-[10px] text-slate-500 mt-0.5 leading-snug">
                ACC & BIM 360 App Marketplace
              </p>
            </div>
          </button>
        </div>
      </div>

      {/* Procore Specific Marketplace Configuration */}
      {config.platform === 'procore' && (
        <div className="p-3.5 rounded-xl bg-orange-50/70 border border-orange-200 space-y-3 animate-fade-in">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-orange-950 flex items-center gap-1.5">
              <Building2 className="w-4 h-4 text-orange-600" />
              Procore Embedded App & Marketplace Settings
            </span>
            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-orange-100 text-orange-800 font-semibold border border-orange-200">
              SDK Ready
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Embedded Tool Location:
              </label>
              <select
                value={config.procoreEmbedLevel || 'both'}
                onChange={(e) => update('procoreEmbedLevel', e.target.value as any)}
                className="w-full text-xs bg-white border border-slate-300 rounded-lg p-2 text-slate-800 focus:ring-2 focus:ring-orange-500"
              >
                <option value="both">Project Tools & Company Tools (Recommended)</option>
                <option value="project">Project Tool Only (per construction site)</option>
                <option value="company">Company Tool Only (organization-wide)</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Marketplace Category:
              </label>
              <select
                value={config.procoreCategory || 'Field Productivity'}
                onChange={(e) => update('procoreCategory', e.target.value)}
                className="w-full text-xs bg-white border border-slate-300 rounded-lg p-2 text-slate-800 focus:ring-2 focus:ring-orange-500"
              >
                <option value="Field Productivity">Field Productivity</option>
                <option value="Project Management">Project Management</option>
                <option value="Quality & Safety">Quality & Safety</option>
                <option value="Analytics & Reporting">Analytics & Reporting</option>
                <option value="Collaboration">Collaboration</option>
              </select>
            </div>
          </div>

          <p className="text-[11px] text-orange-900/80 leading-relaxed">
            Automatically packages <code className="bg-orange-100/80 px-1 py-0.5 rounded font-mono text-[10px]">procore-manifest.json</code>, the Embedded App SDK bridge, and OAuth 2.0 PKCE authentication for developers.procore.com.
          </p>
        </div>
      )}

      {/* Autodesk Platform Services (APS) Specific Marketplace Configuration */}
      {config.platform === 'aps' && (
        <div className="p-3.5 rounded-xl bg-cyan-50/70 border border-cyan-200 space-y-3 animate-fade-in">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-cyan-950 flex items-center gap-1.5">
              <Box className="w-4 h-4 text-cyan-600" />
              Autodesk Platform Services (APS) & ACC Integration Settings
            </span>
            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-cyan-100 text-cyan-800 font-semibold border border-cyan-200">
              ACC & BIM 360 Ready
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Target Autodesk Environment / Hub:
              </label>
              <select
                value={config.apsHubType || 'both'}
                onChange={(e) => update('apsHubType', e.target.value as any)}
                className="w-full text-xs bg-white border border-slate-300 rounded-lg p-2 text-slate-800 focus:ring-2 focus:ring-cyan-500"
              >
                <option value="both">ACC & BIM 360 (Universal Support)</option>
                <option value="acc">Autodesk Construction Cloud (ACC) Only</option>
                <option value="bim360">BIM 360 Docs Only</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Marketplace Category:
              </label>
              <select
                value={config.apsCategory || 'Construction Management'}
                onChange={(e) => update('apsCategory', e.target.value)}
                className="w-full text-xs bg-white border border-slate-300 rounded-lg p-2 text-slate-800 focus:ring-2 focus:ring-cyan-500"
              >
                <option value="Construction Management">Construction Management</option>
                <option value="Field Productivity">Field Productivity</option>
                <option value="Document & Model Management">Document & Model Management</option>
                <option value="Safety & Quality">Safety & Quality</option>
                <option value="Project Management">Project Management</option>
                <option value="Facility Management">Facility Management</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-700 mb-1">
              APS Client ID (from aps.autodesk.com):
            </label>
            <input
              type="text"
              value={config.apsClientId || ''}
              onChange={(e) => update('apsClientId', e.target.value)}
              placeholder="e.g. 7qX8N4j9K0L1... (obtained when registering app on aps.autodesk.com)"
              className="w-full text-xs bg-white border border-slate-300 rounded-lg p-2 font-mono text-slate-800 placeholder-slate-400 focus:ring-2 focus:ring-cyan-500"
            />
          </div>

          <p className="text-[11px] text-cyan-900/80 leading-relaxed">
            Automatically packages <code className="bg-cyan-100/80 px-1 py-0.5 rounded font-mono text-[10px]">aps-manifest.json</code>, the Autodesk Client Bridge (<code className="bg-cyan-100/80 px-1 py-0.5 rounded font-mono text-[10px]">ApsEmbedBridge.ts</code>), OAuth 2.0 PKCE authentication server, and Autodesk App Store listing metadata.
          </p>
        </div>
      )}

      {/* Target URL & App Meta */}
      <div className="space-y-3.5">
        {(config.appArchitecture || 'webwrapper') === 'webwrapper' ? (
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1 flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5 text-indigo-500" />
              Target Web App URL (WeWeb link)
            </label>
            <div className="relative">
              <input
                type="url"
                value={config.webUrl}
                onChange={(e) => update('webUrl', e.target.value)}
                placeholder="https://sitefocus.app"
                className="w-full text-xs font-mono px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white"
              />
            </div>
            <p className="text-[11px] text-slate-500 mt-1">
              This URL will load immediately inside the native container when the WebWrapper app launches.
            </p>
          </div>
        ) : (
          <div className="p-3 rounded-xl bg-teal-50/70 border border-teal-200 space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-teal-950 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-teal-600" />
                Standalone Native Visual Structure (WeWeb-Free)
              </span>
              <span className="text-[10px] font-mono text-teal-800 font-medium">
                Phase 1: UI Complete
              </span>
            </div>
            <p className="text-[11px] text-teal-900/80 leading-relaxed">
              Renders 100% native UI across all screens without connecting to WeWeb. Backend API endpoints can be connected in Phase 2 without UI redesign.
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1 flex items-center gap-1.5">
              <Smartphone className="w-3.5 h-3.5 text-slate-500" />
              App Name
            </label>
            <input
              type="text"
              value={config.appName}
              onChange={(e) => update('appName', e.target.value)}
              className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1 flex items-center gap-1.5">
              <Package className="w-3.5 h-3.5 text-slate-500" />
              Package Name (Application ID)
            </label>
            <input
              type="text"
              value={config.packageName}
              onChange={(e) => update('packageName', e.target.value)}
              className="w-full text-xs font-mono px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white"
            />
          </div>
        </div>
      </div>

      {/* Colors & Visual Theme */}
      <div className="space-y-3 pt-3 border-t border-slate-200">
        <label className="block text-xs font-medium text-slate-700 flex items-center gap-1.5">
          <Palette className="w-3.5 h-3.5 text-indigo-500" />
          Brand Theme Colors
        </label>

        {/* Color Presets */}
        <div className="grid grid-cols-3 gap-2">
          {COLOR_PRESETS.map((preset) => {
            const isActive = config.themeColor.toLowerCase() === preset.primary.toLowerCase();
            return (
              <button
                key={preset.name}
                onClick={() => {
                  onChange({
                    ...config,
                    themeColor: preset.primary,
                    statusBarColor: preset.status,
                  });
                }}
                className={`p-2 rounded-lg border text-left flex items-center gap-2 transition-all ${
                  isActive
                    ? 'border-indigo-600 bg-indigo-50/50 shadow-xs'
                    : 'border-slate-200 hover:border-slate-300 bg-white'
                }`}
              >
                <div
                  className="w-4 h-4 rounded-full shadow-inner shrink-0"
                  style={{ backgroundColor: preset.primary }}
                />
                <span className="text-[11px] font-medium text-slate-800 truncate">
                  {preset.name}
                </span>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-2 gap-3 pt-1">
          <div>
            <span className="block text-[11px] text-slate-500 mb-1">Theme / Brand Accent</span>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={config.themeColor}
                onChange={(e) => update('themeColor', e.target.value)}
                className="w-7 h-7 rounded border border-slate-300 cursor-pointer"
              />
              <input
                type="text"
                value={config.themeColor}
                onChange={(e) => update('themeColor', e.target.value)}
                className="w-full text-xs font-mono px-2 py-1 border border-slate-300 rounded"
              />
            </div>
          </div>

          <div>
            <span className="block text-[11px] text-slate-500 mb-1">Status Bar Background</span>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={config.statusBarColor}
                onChange={(e) => update('statusBarColor', e.target.value)}
                className="w-7 h-7 rounded border border-slate-300 cursor-pointer"
              />
              <input
                type="text"
                value={config.statusBarColor}
                onChange={(e) => update('statusBarColor', e.target.value)}
                className="w-full text-xs font-mono px-2 py-1 border border-slate-300 rounded"
              />
            </div>
          </div>
        </div>
      </div>

      {/* App Logo & Multi-Platform Icon Generator */}
      <div className="space-y-3 pt-3 border-t border-slate-200">
        <div className="flex items-center justify-between">
          <label className="text-xs font-medium text-slate-700 flex items-center gap-1.5">
            <ImageIcon className="w-3.5 h-3.5 text-indigo-500" />
            App Logo & Multi-Platform Icons
          </label>
          <span className="text-[10px] font-mono text-slate-500">
            PNG · JPG · SVG
          </span>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/svg+xml"
          onChange={handleLogoUpload}
          className="hidden"
        />

        <div className="p-3 rounded-xl border border-slate-200 bg-slate-50/70 space-y-3">
          <div className="flex items-center gap-3">
            <div
              className="w-14 h-14 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-center overflow-hidden shrink-0"
              style={{ backgroundColor: config.logoBgColor || '#FFFFFF' }}
            >
              {config.logoDataUrl ? (
                <img
                  src={config.logoDataUrl}
                  alt="App Logo Preview"
                  className="w-full h-full object-contain p-1.5"
                />
              ) : (
                <ImageIcon className="w-6 h-6 text-slate-300" />
              )}
            </div>

            <div className="flex-1 min-w-0">
              <div className="text-xs font-semibold text-slate-800 truncate">
                {config.logoFileName || 'No custom logo uploaded'}
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                Auto-resizes to 18 iOS AppIcons (24-bit RGB, no alpha), Android mipmaps, and Procore/APS icons.
              </p>
              <div className="flex items-center gap-2 mt-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-2.5 py-1 rounded-lg bg-white border border-slate-300 hover:border-indigo-500 hover:text-indigo-700 text-[11px] font-semibold text-slate-700 flex items-center gap-1.5 shadow-2xs transition-colors"
                >
                  <Upload className="w-3 h-3" />
                  {config.logoDataUrl ? 'Replace Logo' : 'Upload Logo File'}
                </button>

                {config.logoDataUrl && (
                  <button
                    type="button"
                    onClick={() => {
                      setRepoSyncStatus(null);
                      onChange({
                        ...config,
                        logoDataUrl: undefined,
                        logoFileName: undefined,
                      });
                    }}
                    className="px-2 py-1 rounded-lg bg-white border border-slate-200 hover:border-rose-300 hover:text-rose-600 text-[11px] font-medium text-slate-500 flex items-center gap-1 transition-colors"
                  >
                    <Trash2 className="w-3 h-3" />
                    Remove
                  </button>
                )}
              </div>
            </div>
          </div>

          {config.logoDataUrl && (
            <div className="pt-2.5 border-t border-slate-200/80 space-y-2.5">
              <div className="flex items-center justify-between gap-3">
                <span className="text-[11px] text-slate-600 font-medium">
                  iOS / Android Icon Backdrop:
                </span>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={config.logoBgColor || '#FFFFFF'}
                    onChange={(e) => update('logoBgColor', e.target.value)}
                    className="w-6 h-6 rounded border border-slate-300 cursor-pointer"
                  />
                  <input
                    type="text"
                    value={config.logoBgColor || '#FFFFFF'}
                    onChange={(e) => update('logoBgColor', e.target.value)}
                    className="w-20 text-[11px] font-mono px-1.5 py-0.5 border border-slate-300 rounded bg-white"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={handleApplyLogoToRepo}
                disabled={isApplyingRepoLogo}
                className="w-full py-1.5 px-3 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-semibold flex items-center justify-center gap-1.5 shadow-2xs disabled:opacity-50 transition-colors"
              >
                {isApplyingRepoLogo ? (
                  <>
                    <RefreshCw className="w-3 h-3 animate-spin" />
                    Generating & Saving Icons to Workspace...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Apply Logo Directly to Workspace Folders (iOS / Android / Procore / APS)
                  </>
                )}
              </button>

              {repoSyncStatus && (
                <p className={`text-[11px] font-medium ${repoSyncStatus.startsWith('Error:') ? 'text-rose-600' : 'text-emerald-700'}`}>
                  {repoSyncStatus}
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Production Features Toggle Matrix */}
      <div className="space-y-3 pt-3 border-t border-slate-200">
        <label className="block text-xs font-medium text-slate-700 flex items-center justify-between">
          <span className="flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
            Native WebView Capabilities
          </span>
          <span className="text-[11px] text-slate-400 font-normal">All configured for Android 15</span>
        </label>

        <div className="space-y-2.5">
          {/* Universal Screen Optimization (Auto Screen-Fit) */}
          <label className="flex items-start gap-3 p-3 rounded-xl border border-indigo-200 bg-indigo-50/60 hover:bg-indigo-50 transition-colors cursor-pointer">
            <input
              type="checkbox"
              checked={config.enableAutoScreenOptimization !== false}
              onChange={(e) => update('enableAutoScreenOptimization', e.target.checked)}
              className="mt-0.5 rounded text-indigo-600 focus:ring-indigo-500 w-4 h-4"
            />
            <div className="flex-1">
              <span className="text-xs font-semibold text-indigo-950 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                Universal Screen Optimization (Auto Screen-Fit)
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-indigo-200/80 text-indigo-800">
                  Android & iOS
                </span>
              </span>
              <p className="text-[11px] text-indigo-900/80 mt-1 leading-relaxed">
                Automatically fits content across all phone, foldable, and tablet screen sizes without manual adjustments. Enforces responsive viewport, prevents horizontal cutoffs, and respects safe-area insets (notches & Dynamic Island).
              </p>
            </div>
          </label>

          {/* Pull to refresh */}
          <label className="flex items-start gap-3 p-2.5 rounded-lg border border-slate-200 bg-white hover:border-slate-300 transition-colors cursor-pointer">
            <input
              type="checkbox"
              checked={config.enablePullToRefresh}
              onChange={(e) => update('enablePullToRefresh', e.target.checked)}
              className="mt-0.5 rounded text-indigo-600 focus:ring-indigo-500 w-4 h-4"
            />
            <div className="flex-1">
              <span className="text-xs font-medium text-slate-900 flex items-center gap-1.5">
                <RefreshCw className="w-3.5 h-3.5 text-slate-600" />
                Pull-To-Refresh (SwipeRefreshLayout)
              </span>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Allows users to swipe down on WeWeb views to reload the current page.
              </p>
            </div>
          </label>

          {/* File Upload / Camera */}
          <label className="flex items-start gap-3 p-2.5 rounded-lg border border-slate-200 bg-white hover:border-slate-300 transition-colors cursor-pointer">
            <input
              type="checkbox"
              checked={config.enableFileUpload}
              onChange={(e) => update('enableFileUpload', e.target.checked)}
              className="mt-0.5 rounded text-indigo-600 focus:ring-indigo-500 w-4 h-4"
            />
            <div className="flex-1">
              <span className="text-xs font-medium text-slate-900 flex items-center gap-1.5">
                <Upload className="w-3.5 h-3.5 text-slate-600" />
                Native File & Photo Chooser (`WebChromeClient`)
              </span>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Enables HTML5 `&lt;input type="file"&gt;` so users can upload photos, documents, and camera captures.
              </p>
            </div>
          </label>

          {/* Offline Screen */}
          <label className="flex items-start gap-3 p-2.5 rounded-lg border border-slate-200 bg-white hover:border-slate-300 transition-colors cursor-pointer">
            <input
              type="checkbox"
              checked={config.enableOfflineScreen}
              onChange={(e) => update('enableOfflineScreen', e.target.checked)}
              className="mt-0.5 rounded text-indigo-600 focus:ring-indigo-500 w-4 h-4"
            />
            <div className="flex-1">
              <span className="text-xs font-medium text-slate-900 flex items-center gap-1.5">
                <WifiOff className="w-3.5 h-3.5 text-slate-600" />
                Custom Offline Recovery Screen
              </span>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Replaces ugly browser network error codes with a friendly branded retry interface.
              </p>
            </div>
          </label>

          {/* Download Listener */}
          <label className="flex items-start gap-3 p-2.5 rounded-lg border border-slate-200 bg-white hover:border-slate-300 transition-colors cursor-pointer">
            <input
              type="checkbox"
              checked={config.enableDownloads}
              onChange={(e) => update('enableDownloads', e.target.checked)}
              className="mt-0.5 rounded text-indigo-600 focus:ring-indigo-500 w-4 h-4"
            />
            <div className="flex-1">
              <span className="text-xs font-medium text-slate-900 flex items-center gap-1.5">
                <Download className="w-3.5 h-3.5 text-slate-600" />
                DownloadManager Support
              </span>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Intercepts PDF, invoice, and file downloads and saves them to the device Downloads folder.
              </p>
            </div>
          </label>

          {/* JavaScript Bridge */}
          <label className="flex items-start gap-3 p-2.5 rounded-lg border border-slate-200 bg-white hover:border-slate-300 transition-colors cursor-pointer">
            <input
              type="checkbox"
              checked={config.enableJsBridge}
              onChange={(e) => update('enableJsBridge', e.target.checked)}
              className="mt-0.5 rounded text-indigo-600 focus:ring-indigo-500 w-4 h-4"
            />
            <div className="flex-1">
              <span className="text-xs font-medium text-slate-900 flex items-center gap-1.5">
                <Terminal className="w-3.5 h-3.5 text-slate-600" />
                JavaScript Native Bridge (`window.AndroidBridge`)
              </span>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Allows WeWeb custom workflows to trigger native toasts, haptic feedback, and sharing sheets.
              </p>
            </div>
          </label>

          {/* External Links */}
          <label className="flex items-start gap-3 p-2.5 rounded-lg border border-slate-200 bg-white hover:border-slate-300 transition-colors cursor-pointer">
            <input
              type="checkbox"
              checked={config.openExternalLinksInBrowser}
              onChange={(e) => update('openExternalLinksInBrowser', e.target.checked)}
              className="mt-0.5 rounded text-indigo-600 focus:ring-indigo-500 w-4 h-4"
            />
            <div className="flex-1">
              <span className="text-xs font-medium text-slate-900 flex items-center gap-1.5">
                <ExternalLink className="w-3.5 h-3.5 text-slate-600" />
                Open External Links in Browser / Custom Tabs
              </span>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Keeps users from getting trapped if they click an external link, privacy policy, or social profile.
              </p>
            </div>
          </label>

          {/* Geolocation */}
          <label className="flex items-start gap-3 p-2.5 rounded-lg border border-slate-200 bg-white hover:border-slate-300 transition-colors cursor-pointer">
            <input
              type="checkbox"
              checked={config.enableGeolocation}
              onChange={(e) => update('enableGeolocation', e.target.checked)}
              className="mt-0.5 rounded text-indigo-600 focus:ring-indigo-500 w-4 h-4"
            />
            <div className="flex-1">
              <span className="text-xs font-medium text-slate-900 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-slate-600" />
                HTML5 Geolocation Permissions
              </span>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Allows WeWeb map or location elements to request user GPS coordinates.
              </p>
            </div>
          </label>
        </div>
      </div>

      {/* Main Download CTA Buttons */}
      <div className="pt-2 space-y-2.5">
        {config.platform === 'android' && config.appArchitecture !== 'rebuilt_standalone' && (
          <div className="space-y-1.5">
            <button
              type="button"
              onClick={handleDownloadApkVerified}
              disabled={isDownloadingApk}
              className="w-full py-3 px-4 rounded-xl text-white font-semibold text-xs flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-all active:scale-[0.99] bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50"
            >
              <Zap className="w-4 h-4 text-emerald-200 fill-emerald-200" />
              <span>
                {isDownloadingApk
                  ? 'Downloading Verified APK...'
                  : 'Download WebWrapper APK (.apk — 4.9 MB — Screen-Optimized)'}
              </span>
            </button>
            {apkError && (
              <p className="text-[11px] text-rose-600 font-medium text-center">{apkError}</p>
            )}
          </div>
        )}

        {config.platform === 'android' && config.appArchitecture === 'rebuilt_standalone' && (
          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-[11px] text-amber-950 space-y-1">
            <div className="font-bold">Standalone Android APK Compilation</div>
            <p className="leading-snug text-amber-900">
              Because Android SDK/Gradle is not installed in this cloud web server, the new Standalone Jetpack Compose APK (wired to live Xano endpoints) is compiled by downloading the <strong>Android Studio Project (.ZIP)</strong> or <strong>Sitefocus Standalone Rebuilt (.ZIP)</strong> below and building via Android Studio or GitHub Actions (<code className="bg-amber-100 px-1 rounded">.github/workflows/android-build.yml</code>).
            </p>
          </div>
        )}

        <button
          onClick={onDownloadZip}
          disabled={isDownloadingZip}
          className={`w-full py-2.5 px-4 rounded-xl font-semibold text-xs flex items-center justify-center gap-2 shadow-sm hover:shadow transition-all active:scale-[0.99] disabled:opacity-50 ${
            config.platform === 'procore'
              ? 'bg-orange-600 hover:bg-orange-700 text-white shadow-md hover:shadow-lg'
              : config.platform === 'ios'
              ? 'text-white shadow-md hover:shadow-lg'
              : 'bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300'
          }`}
          style={config.platform === 'ios' ? { backgroundColor: config.themeColor } : undefined}
        >
          {isDownloadingZip ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              Packing Project Zip...
            </>
          ) : (
            <>
              <Download className="w-4 h-4" />
              {config.platform === 'procore'
                ? 'Download Procore Marketplace Package (.ZIP)'
                : config.platform === 'ios'
                ? 'Download Ready-To-Open Xcode Project (.ZIP)'
                : 'Download Full Android Studio Project Source (.ZIP)'}
            </>
          )}
        </button>

        <p className="text-[11px] text-slate-500 text-center">
          {config.platform === 'procore'
            ? 'Includes Procore manifest.json, ProcoreEmbedBridge.ts, ProcoreOAuth.ts, CSP server, marketplace listing specs, and submission guide.'
            : config.platform === 'ios'
            ? 'Contains complete SwiftUI files, WKWebView wrappers, assets, and project configurations ready for Xcode.'
            : 'Use the APK to install directly on your phone without Android Studio. Use the ZIP if you want to inspect or edit the Kotlin source code.'}
        </p>

        {onDownloadGitHubRepo && (
          <div className="mt-4 p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-900">
                GitHub Repositories (Upload &amp; Sync Ready)
              </span>
              <span className="text-[10px] font-medium px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-600">
                2 Independent Repos
              </span>
            </div>
            <p className="text-[11px] text-slate-500 leading-snug">
              Download <strong>Sitefocus Standalone Rebuilt</strong> (<code className="text-slate-700">sitefocus-standalone-rebuilt.zip</code>) or the separate WebWrapper repo with <code className="text-slate-700">.github/workflows/</code>, icons, and README push commands:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onDownloadGitHubRepo('standalone')}
                disabled={downloadingGitHubRepo !== null && downloadingGitHubRepo !== undefined}
                className="py-2 px-3 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-[11px] font-semibold flex items-center justify-center gap-1.5 shadow-xs disabled:opacity-50"
              >
                <Download className="w-3.5 h-3.5" />
                {downloadingGitHubRepo === 'standalone'
                  ? 'Packing Standalone Rebuilt...'
                  : 'Sitefocus Standalone Rebuilt (.ZIP)'}
              </button>
              <button
                type="button"
                onClick={() => onDownloadGitHubRepo('webwrapper')}
                disabled={downloadingGitHubRepo !== null && downloadingGitHubRepo !== undefined}
                className="py-2 px-3 rounded-lg bg-slate-800 hover:bg-slate-900 text-white text-[11px] font-semibold flex items-center justify-center gap-1.5 shadow-xs disabled:opacity-50"
              >
                <Download className="w-3.5 h-3.5" />
                {downloadingGitHubRepo === 'webwrapper'
                  ? 'Packing WebWrapper Repo...'
                  : 'WebWrapper GitHub Repo (.ZIP)'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
