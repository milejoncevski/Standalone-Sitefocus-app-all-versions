/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { AppConfig } from './types';
import { generateAllFiles } from './utils/codeGenerators';
import { generateAllIosFiles } from './utils/iosCodeGenerators';
import { generateAllProcoreFiles } from './utils/procoreCodeGenerators';
import { generateAllApsFiles } from './utils/apsCodeGenerators';
import { generateRebuiltIosFiles } from './utils/rebuiltIosGenerators';
import { generateRebuiltAndroidFiles } from './utils/rebuiltAndroidGenerators';
import { generateRebuiltEmbeddedFiles } from './utils/rebuiltWebGenerators';
import { generateProjectZip } from './utils/zipGenerator';
import { generateStandaloneGitHubRepoZip, generateWebWrapperGitHubRepoZip } from './utils/githubRepoExport';
import { downloadPrebuiltApk } from './utils/apkDownload';
import { PhoneSimulator } from './components/PhoneSimulator';
import { ConfigPanel } from './components/ConfigPanel';
import { CodeViewer } from './components/CodeViewer';
import { GuideSection } from './components/GuideSection';
import { WeWebTipsSection } from './components/WeWebTipsSection';
import { DistributionSection } from './components/DistributionSection';
import { ChatAssistant } from './components/ChatAssistant';
import {
  Download,
  Smartphone,
  Code2,
  BookOpen,
  Sparkles,
  ExternalLink,
  Layers,
  Terminal,
  CheckCircle2,
  AlertCircle,
  Share2,
  Bot,
  MessageSquare,
  Apple,
  Zap,
  Building2,
  Box
} from 'lucide-react';

export default function App() {
  const [config, setConfig] = useState<AppConfig>({
    platform: 'android',
    appArchitecture: 'webwrapper',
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
    enableAutoScreenOptimization: true,
    logoDataUrl: '/sitefocus-icon.png',
    logoFileName: 'sitefocus-icon.png',
    logoBgColor: '#111111',
    cacheMode: 'LOAD_DEFAULT',
    enableHaptics: true,
    enableSwipeGestures: true,
  });

  const [activeTab, setActiveTab] = useState<'preview' | 'code' | 'distribution' | 'guide' | 'weweb' | 'chat'>('preview');
  const [isDownloading, setIsDownloading] = useState<boolean>(false);
  const [isDownloadingApk, setIsDownloadingApk] = useState<boolean>(false);
  const [apkError, setApkError] = useState<string | null>(null);
  const [downloadingGitHubRepo, setDownloadingGitHubRepo] = useState<'standalone' | 'webwrapper' | null>(null);
  const [downloadSuccess, setDownloadSuccess] = useState<boolean>(false);
  const [simulatorLogs, setSimulatorLogs] = useState<string[]>([
    'System ready. WebView initialized for https://sitefocus.app',
    'Hardware acceleration enabled: true',
    'DOMStorage & Third-Party Cookies enabled',
  ]);
  const [showLogs, setShowLogs] = useState<boolean>(false);

  // Generate all files dynamically from config (WebWrapper vs Standalone Rebuilt)
  const generatedFiles = useMemo(() => {
    if (config.appArchitecture === 'rebuilt_standalone') {
      if (config.platform === 'ios') return generateRebuiltIosFiles(config);
      if (config.platform === 'procore' || config.platform === 'aps') return generateRebuiltEmbeddedFiles(config);
      return generateRebuiltAndroidFiles(config);
    }
    if (config.platform === 'aps') {
      return generateAllApsFiles(config);
    }
    if (config.platform === 'procore') {
      return generateAllProcoreFiles(config);
    }
    return config.platform === 'ios' ? generateAllIosFiles(config) : generateAllFiles(config);
  }, [config]);

  const handleLogEvent = (log: string) => {
    const timestamp = new Date().toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
    setSimulatorLogs((prev) => [`[${timestamp}] ${log}`, ...prev.slice(0, 30)]);
  };

  const handleDownloadZip = async () => {
    try {
      setIsDownloading(true);
      const blob = await generateProjectZip(config);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const archSuffix = config.appArchitecture === 'rebuilt_standalone' ? '_standalone_native' : '';
      const fileName = `${config.appName.toLowerCase().replace(/\s+/g, '_')}${archSuffix}_${
        config.platform === 'aps'
          ? 'autodesk_aps_marketplace_package'
          : config.platform === 'procore'
          ? 'procore_marketplace_package'
          : config.platform === 'ios'
          ? 'ios_xcode_project'
          : 'android_studio_project'
      }.zip`;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setDownloadSuccess(true);
      setTimeout(() => setDownloadSuccess(false), 4000);
      handleLogEvent(`Generated and downloaded ${fileName}`);
    } catch (err) {
      console.error('Failed to generate ZIP:', err);
    } finally {
      setIsDownloading(false);
    }
  };

  const handleDownloadGitHubRepo = async (edition: 'standalone' | 'webwrapper') => {
    try {
      setDownloadingGitHubRepo(edition);
      const blob =
        edition === 'standalone'
          ? await generateStandaloneGitHubRepoZip(config)
          : await generateWebWrapperGitHubRepoZip(config);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const baseSlug = config.appName.toLowerCase().replace(/\s+/g, '-');
      const fileName =
        edition === 'standalone'
          ? `${baseSlug === 'sitefocus' ? 'sitefocus' : baseSlug}-standalone-rebuilt.zip`
          : `${baseSlug}_webwrapper_github_repo.zip`;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setDownloadSuccess(true);
      setTimeout(() => setDownloadSuccess(false), 4000);
      handleLogEvent(`Exported ${edition === 'standalone' ? 'Sitefocus Standalone Rebuilt' : 'WebWrapper'} repository: ${fileName}`);
    } catch (err) {
      console.error('Failed to export separated GitHub repository:', err);
    } finally {
      setDownloadingGitHubRepo(null);
    }
  };

  const handleDownloadApk = async () => {
    try {
      setApkError(null);
      setIsDownloadingApk(true);
      await downloadPrebuiltApk('sitefocus-webwrapper.apk');
      handleLogEvent('Downloaded verified sitefocus-webwrapper.apk (4.88 MB)');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'APK download failed';
      setApkError(msg);
      handleLogEvent(`APK download failed: ${msg}`);
    } finally {
      setIsDownloadingApk(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 flex flex-col font-sans">
      {/* Top Application Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Brand & Target App info */}
          <div className="flex items-center gap-3">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center text-white shadow-xs overflow-hidden ${
                config.logoDataUrl
                  ? 'border border-slate-200'
                  : config.platform === 'aps'
                  ? 'bg-slate-900 ring-1 ring-cyan-500'
                  : config.platform === 'procore'
                  ? 'bg-orange-600'
                  : 'bg-indigo-600'
              }`}
              style={config.logoDataUrl ? { backgroundColor: config.logoBgColor || '#FFFFFF' } : undefined}
            >
              {config.logoDataUrl ? (
                <img src={config.logoDataUrl} alt={config.appName} className="w-full h-full object-contain p-1" />
              ) : config.platform === 'aps' ? (
                <Box className="w-5 h-5 text-cyan-400" />
              ) : config.platform === 'procore' ? (
                <Building2 className="w-5 h-5" />
              ) : (
                <Smartphone className="w-5 h-5" />
              )}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm font-bold text-slate-900 tracking-tight">
                  {config.appArchitecture === 'rebuilt_standalone'
                    ? 'SiteFocus Standalone Builder'
                    : 'SiteFocus Native Wrapper'}
                </h1>
                <span className="text-slate-300">·</span>
                <span className="text-xs text-slate-500 font-medium">
                  {config.appArchitecture === 'rebuilt_standalone' ? 'Native UI (No WeWeb)' : 'WeWeb'} &rarr; {
                    config.platform === 'aps'
                      ? 'Autodesk Platform Services (APS)'
                      : config.platform === 'procore'
                      ? 'Procore App Marketplace'
                      : config.platform === 'ios'
                      ? 'Apple iOS (Xcode)'
                      : 'Android Studio'
                  }
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-500">
                {config.appArchitecture === 'rebuilt_standalone' ? (
                  <span className="text-teal-700 font-medium">Standalone UI Architecture · Zero WeWeb Dependency</span>
                ) : (
                  <>
                    <span>Target:</span>
                    <a
                      href={config.webUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="font-mono text-indigo-600 hover:text-indigo-800 flex items-center gap-0.5 hover:underline"
                    >
                      {config.webUrl}
                      <ExternalLink className="w-3 h-3 inline" />
                    </a>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Action CTAs */}
          <div className="flex items-center gap-2.5">
            {config.platform === 'android' && config.appArchitecture !== 'rebuilt_standalone' && (
              <button
                type="button"
                onClick={handleDownloadApk}
                disabled={isDownloadingApk}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-300 hover:bg-emerald-100 transition-all shadow-xs active:scale-95 disabled:opacity-50"
                title="Download verified WebWrapper APK (4.9 MB)"
              >
                <Zap className="w-3.5 h-3.5 text-emerald-600 fill-emerald-600" />
                <span>{isDownloadingApk ? 'Downloading APK...' : 'Download WebWrapper APK (4.9 MB)'}</span>
              </button>
            )}

            <button
              onClick={handleDownloadZip}
              disabled={isDownloading}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold text-white shadow-xs hover:shadow transition-all active:scale-95 disabled:opacity-50 ${
                config.platform === 'aps'
                  ? 'bg-slate-900 hover:bg-slate-800 border border-cyan-500/50 shadow-md'
                  : config.platform === 'procore'
                  ? 'bg-orange-600 hover:bg-orange-700'
                  : 'bg-indigo-600 hover:bg-indigo-700'
              }`}
              style={config.platform === 'ios' ? { backgroundColor: config.themeColor } : undefined}
            >
              {isDownloading ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Generating ZIP...
                </>
              ) : (
                <>
                  <Download className="w-3.5 h-3.5" />
                  Download {
                    config.platform === 'aps'
                      ? 'APS Package (.ZIP)'
                      : config.platform === 'procore'
                      ? 'Procore Package (.ZIP)'
                      : config.platform === 'ios'
                      ? 'iOS Project (.ZIP)'
                      : 'Android Project (.ZIP)'
                  }
                </>
              )}
            </button>
          </div>
        </div>

        {/* Global Navigation Tabs (Clean segmented control) */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between border-t border-slate-100">
          <nav className="flex space-x-1 py-1">
            <button
              onClick={() => setActiveTab('preview')}
              className={`px-3 py-2 text-xs font-medium rounded-md transition-colors flex items-center gap-1.5 ${
                activeTab === 'preview'
                  ? 'bg-slate-100 text-indigo-700 font-semibold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              Preview & Configurator
            </button>

            <button
              onClick={() => setActiveTab('code')}
              className={`px-3 py-2 text-xs font-medium rounded-md transition-colors flex items-center gap-1.5 ${
                activeTab === 'code'
                  ? 'bg-slate-100 text-indigo-700 font-semibold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <Code2 className="w-3.5 h-3.5" />
              Source Code ({generatedFiles.length} files)
            </button>

            <button
              onClick={() => setActiveTab('distribution')}
              className={`px-3 py-2 text-xs font-medium rounded-md transition-colors flex items-center gap-1.5 ${
                activeTab === 'distribution'
                  ? 'bg-slate-100 text-indigo-700 font-semibold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <Share2 className="w-3.5 h-3.5" />
              Install on Device & Sideload
            </button>

            <button
              onClick={() => setActiveTab('guide')}
              className={`px-3 py-2 text-xs font-medium rounded-md transition-colors flex items-center gap-1.5 ${
                activeTab === 'guide'
                  ? 'bg-slate-100 text-indigo-700 font-semibold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              {config.platform === 'aps'
                ? 'Autodesk APS Guide'
                : config.platform === 'procore'
                ? 'Procore Marketplace Guide'
                : config.platform === 'ios'
                ? 'Xcode & App Store Guide'
                : 'Android Studio Guide'}
            </button>

            <button
              onClick={() => setActiveTab('weweb')}
              className={`px-3 py-2 text-xs font-medium rounded-md transition-colors flex items-center gap-1.5 ${
                activeTab === 'weweb'
                  ? 'bg-slate-100 text-indigo-700 font-semibold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              WeWeb Integration Tips
            </button>

            <button
              onClick={() => setActiveTab('chat')}
              className={`px-3 py-2 text-xs font-medium rounded-md transition-colors flex items-center gap-1.5 ${
                activeTab === 'chat'
                  ? 'bg-indigo-50 text-indigo-700 font-semibold border border-indigo-200/60 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <Bot className="w-3.5 h-3.5 text-indigo-600" />
              <span>AI Issue Assistant</span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            </button>
          </nav>

          {/* Quick status indicators */}
          <div className="hidden md:flex items-center gap-3 text-xs text-slate-500">
            {config.platform === 'aps' ? (
              <>
                <span className="text-cyan-700 font-semibold flex items-center gap-1">
                  <Box className="w-3.5 h-3.5 text-cyan-600" /> Autodesk Platform Services (APS)
                </span>
                <span className="text-slate-300">·</span>
                <span>ACC & BIM 360 Custom Integration</span>
                <span className="text-slate-300">·</span>
                <span className="text-emerald-600 font-medium">OAuth 2.0 PKCE</span>
              </>
            ) : config.platform === 'procore' ? (
              <>
                <span className="text-orange-600 font-semibold flex items-center gap-1">
                  <Building2 className="w-3.5 h-3.5" /> Procore Marketplace
                </span>
                <span className="text-slate-300">·</span>
                <span>Embedded Experience SDK</span>
                <span className="text-slate-300">·</span>
                <span className="text-emerald-600 font-medium">OAuth 2.0 PKCE Ready</span>
              </>
            ) : config.platform === 'ios' ? (
              <>
                <span>iOS 16+ / 17 / 18</span>
                <span className="text-slate-300">·</span>
                <span>SwiftUI & WKWebView</span>
                <span className="text-slate-300">·</span>
                <span className="text-indigo-600 font-medium">Ready for Xcode & TestFlight</span>
              </>
            ) : (
              <>
                <span>SDK 35 (Android 15)</span>
                <span className="text-slate-300">·</span>
                <span>Kotlin 2.0</span>
                <span className="text-slate-300">·</span>
                <span className="text-emerald-600 font-medium">Ready for Android Studio</span>
              </>
            )}
          </div>
        </div>
      </header>

      {/* APK Error Banner */}
      {apkError && (
        <div className="bg-rose-600 text-white px-4 py-2 text-xs flex items-center justify-center gap-2 font-medium shadow-xs">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{apkError}</span>
        </div>
      )}

      {/* Download Success Banner */}
      {downloadSuccess && (
        <div className="bg-emerald-600 text-white px-4 py-2 text-xs flex items-center justify-center gap-2 font-medium animate-fade-in shadow-xs">
          <CheckCircle2 className="w-4 h-4" />
          <span>
            Archive downloaded successfully! Extract the ZIP to push to GitHub or open in your target IDE.
          </span>
        </div>
      )}

      {/* Main Content Viewport */}
      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 flex-1">
        {/* Tab 1: Preview & Configurator */}
        {activeTab === 'preview' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Column: Configurator Panel */}
            <div className="lg:col-span-6 bg-white rounded-2xl p-6 border border-slate-200 shadow-xs">
              <ConfigPanel
                config={config}
                onChange={setConfig}
                onDownloadZip={handleDownloadZip}
                isDownloadingZip={isDownloading}
                onDownloadGitHubRepo={handleDownloadGitHubRepo}
                downloadingGitHubRepo={downloadingGitHubRepo}
              />
            </div>

            {/* Right Column: Phone Simulator & Runtime Console */}
            <div className="lg:col-span-6 flex flex-col items-center">
              <PhoneSimulator config={config} onLogEvent={handleLogEvent} />

              {/* Collapsible Simulator Event Logs */}
              <div className="w-full max-w-[390px] mt-4">
                <button
                  onClick={() => setShowLogs(!showLogs)}
                  className="w-full flex items-center justify-between text-xs text-slate-500 hover:text-slate-800 bg-white/60 hover:bg-white p-2.5 rounded-lg border border-slate-200 transition-colors"
                >
                  <span className="flex items-center gap-1.5 font-mono">
                    <Terminal className="w-3.5 h-3.5 text-indigo-600" />
                    Android Logcat / Simulator Activity
                  </span>
                  <span className="text-[11px] font-medium text-slate-400">
                    {showLogs ? 'Hide' : `Show (${simulatorLogs.length})`}
                  </span>
                </button>

                {showLogs && (
                  <div className="mt-2 bg-slate-950 text-slate-300 font-mono text-[11px] p-3 rounded-lg max-h-48 overflow-y-auto space-y-1 scrollbar-thin">
                    {simulatorLogs.map((log, index) => (
                      <div key={index} className="leading-tight text-slate-300">
                        {log}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Code Explorer */}
        {activeTab === 'code' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Android Studio Project Files
                </h2>
                <p className="text-xs text-slate-500">
                  These files are generated in real-time based on your settings. You can copy individual files or download the full project.
                </p>
              </div>
              <button
                onClick={handleDownloadZip}
                disabled={isDownloading}
                className="px-3 py-1.5 rounded-md text-xs font-medium text-white flex items-center gap-1.5 shadow-xs"
                style={{ backgroundColor: config.themeColor }}
              >
                <Download className="w-3.5 h-3.5" />
                Download All Files (.ZIP)
              </button>
            </div>

            <CodeViewer files={generatedFiles} />
          </div>
        )}

        {/* Tab: Distribution & Sideloading (No Play Store) */}
        {activeTab === 'distribution' && (
          <div className="max-w-4xl mx-auto">
            <DistributionSection config={config} />
          </div>
        )}

        {/* Tab 3: Detailed Step-by-Step Guide */}
        {activeTab === 'guide' && (
          <div className="max-w-4xl mx-auto">
            <GuideSection config={config} />
          </div>
        )}

        {/* Tab 4: WeWeb Optimization Tips */}
        {activeTab === 'weweb' && (
          <div className="max-w-4xl mx-auto">
            <WeWebTipsSection config={config} />
          </div>
        )}

        {/* Tab 5: Multi-Turn AI Troubleshooting Assistant */}
        {activeTab === 'chat' && (
          <div className="max-w-4xl mx-auto">
            <ChatAssistant config={config} />
          </div>
        )}
      </main>

      {/* Floating Quick Action AI Help Button (shown when not on chat tab) */}
      {activeTab !== 'chat' && (
        <aside aria-label="AI Assistant Quick Access" className="fixed bottom-6 right-6 z-40">
          <button
            onClick={() => setActiveTab('chat')}
            className="flex items-center gap-2.5 px-4 py-3 rounded-full bg-slate-900 hover:bg-slate-800 text-white shadow-lg border border-slate-700/80 transition-all hover:scale-105 active:scale-95 group"
          >
            <div className="relative">
              <Bot className="w-4 h-4 text-indigo-400 group-hover:rotate-12 transition-transform" />
              <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
              <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-emerald-500" />
            </div>
            <span className="text-xs font-semibold">Troubleshoot Issues</span>
          </button>
        </aside>
      )}

      {/* Clean Footer */}
      <footer className="bg-white border-t border-slate-200 mt-12 py-6 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-800">SiteFocus Android Wrapper</span>
            <span aria-hidden="true">·</span>
            <span>Targeting {config.webUrl}</span>
            <span aria-hidden="true">·</span>
            <span>Android SDK 35 (Android 15) Ready</span>
          </div>
          <div>
            <span>Built for Android Studio with Kotlin DSL and Jetpack</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
