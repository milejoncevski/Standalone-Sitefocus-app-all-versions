import React, { useState, useEffect, useRef } from 'react';
import { AppConfig } from '../types';
import { SiteFocusStandalonePreview } from './SiteFocusStandalonePreview';
import {
  RotateCcw,
  Wifi,
  WifiOff,
  Share2,
  Bell,
  Smartphone,
  ChevronLeft,
  RefreshCw,
  ExternalLink,
  ShieldCheck,
  Check,
  Building2,
  Box,
  Maximize2,
  X
} from 'lucide-react';

interface PhoneSimulatorProps {
  config: AppConfig;
  onLogEvent?: (log: string) => void;
}

export const PhoneSimulator: React.FC<PhoneSimulatorProps> = ({ config, onLogEvent }) => {
  const [isOnline, setIsOnline] = useState<boolean>(true);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [progress, setProgress] = useState<number>(0);
  const [canGoBack, setCanGoBack] = useState<boolean>(false);
  const [historyCount, setHistoryCount] = useState<number>(1);
  const [activeToast, setActiveToast] = useState<string | null>(null);
  const [currentUrl, setCurrentUrl] = useState<string>(config.webUrl);
  const [iframeError, setIframeError] = useState<boolean>(false);
  const [screenPreset, setScreenPreset] = useState<'compact' | 'standard' | 'large' | 'tablet'>('standard');
  const [expandedDesktopView, setExpandedDesktopView] = useState<boolean>(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const toastTimeoutRef = useRef<any>(null);

  // Sync with config URL changes
  useEffect(() => {
    setCurrentUrl(config.webUrl);
    setIframeError(false);
    triggerLoadSimulation();
  }, [config.webUrl]);

  const triggerToast = (message: string) => {
    if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
    setActiveToast(message);
    toastTimeoutRef.current = setTimeout(() => {
      setActiveToast(null);
    }, 3000);
    onLogEvent?.(`[Native Toast] ${message}`);
  };

  const triggerLoadSimulation = () => {
    if (!isOnline) return;
    setIsLoading(true);
    setProgress(15);
    onLogEvent?.(`[WebView] Loading URL: ${currentUrl}`);

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 95) {
          clearInterval(interval);
          setTimeout(() => {
            setIsLoading(false);
            setProgress(100);
            onLogEvent?.(`[WebView] onPageFinished: 100% loaded`);
          }, 300);
          return 95;
        }
        return prev + Math.floor(Math.random() * 25) + 15;
      });
    }, 180);
  };

  const handleReload = () => {
    if (!isOnline) {
      triggerToast('Cannot reload: Device is offline');
      return;
    }
    triggerLoadSimulation();
    if (iframeRef.current) {
      iframeRef.current.src = currentUrl;
    }
  };

  const handleBack = () => {
    if (canGoBack && historyCount > 1) {
      setHistoryCount((prev) => prev - 1);
      if (historyCount - 1 <= 1) setCanGoBack(false);
      triggerToast('Navigated back in WebView history');
      onLogEvent?.(`[WebView] Back navigation executed: history index ${historyCount - 1}`);
    } else {
      triggerToast('Back pressed: Already at root page');
      onLogEvent?.(`[BackDispatcher] Root reached. App would minimize.`);
    }
  };

  const toggleNetwork = () => {
    setIsOnline((prev) => {
      const next = !prev;
      onLogEvent?.(`[ConnectivityManager] Network changed: ${next ? 'CONNECTED' : 'DISCONNECTED'}`);
      if (!next) {
        setIsLoading(false);
      } else {
        triggerLoadSimulation();
      }
      return next;
    });
  };

  const handleTestBridge = () => {
    triggerToast(`Native toast triggered from ${config.appName}!`);
  };

  const handleTestShare = () => {
    triggerToast(`Shared: "${config.appName}" -> ${config.webUrl}`);
    onLogEvent?.(`[Intent.ACTION_SEND] Native Share Sheet opened for: ${config.webUrl}`);
  };

  // Current simulated time
  const [timeStr, setTimeStr] = useState('09:41');
  useEffect(() => {
    const updateTime = () => {
      const d = new Date();
      const h = d.getHours().toString().padStart(2, '0');
      const m = d.getMinutes().toString().padStart(2, '0');
      setTimeStr(`${h}:${m}`);
    };
    updateTime();
    const interval = setInterval(updateTime, 60000);
    return () => clearInterval(interval);
  }, []);

  const SCREEN_STYLES = {
    compact: { width: 'w-[330px]', height: 'h-[660px]', label: 'Compact (360px)' },
    standard: { width: 'w-[360px]', height: 'h-[720px]', label: 'Standard (390px)' },
    large: { width: 'w-[410px]', height: 'h-[750px]', label: 'Large (430px)' },
    tablet: { width: 'w-[480px]', height: 'h-[700px]', label: 'Foldable / Tablet' },
  };

  return (
    <div className="flex flex-col items-center">
      {/* Screen Size Switcher (To test auto-optimization on all screens) */}
      <div className="w-full max-w-[480px] mb-2 px-2 flex items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-1 bg-white border border-slate-200 p-1 rounded-xl shadow-2xs">
          {(['compact', 'standard', 'large', 'tablet'] as const).map((preset) => (
            <button
              key={preset}
              onClick={() => {
                setScreenPreset(preset);
                onLogEvent?.(`[DisplayManager] Switched simulator viewport to ${SCREEN_STYLES[preset].label}`);
              }}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all ${
                screenPreset === preset
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              {SCREEN_STYLES[preset].label}
            </button>
          ))}
        </div>

        {/* Optimization Active Status & Expand Toggle */}
        <div className="flex items-center gap-1.5">
          {config.appArchitecture === 'rebuilt_standalone' && (
            <button
              type="button"
              onClick={() => setExpandedDesktopView(true)}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-[11px] font-semibold shadow-2xs transition-colors"
              title="Open 13-inch iPad / Wide Desktop responsive preview"
            >
              <Maximize2 className="w-3 h-3" />
              <span>13" iPad / Full View</span>
            </button>
          )}
          <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>Auto Screen-Fit</span>
          </div>
        </div>
      </div>

      {/* Device Toolbar / Simulator Actions */}
      <div className="w-full max-w-[480px] mb-3 flex items-center justify-between text-xs text-slate-600 bg-white/80 backdrop-blur border border-slate-200 rounded-xl p-2 px-3 shadow-xs">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-slate-800 flex items-center gap-1.5">
            {config.platform === 'aps' ? (
              <>
                <Box className="w-3.5 h-3.5 text-cyan-600" />
                <span>Autodesk ACC / BIM 360 Embedded View</span>
              </>
            ) : config.platform === 'procore' ? (
              <>
                <Building2 className="w-3.5 h-3.5 text-orange-600" />
                <span>Procore Embedded Tool Preview</span>
              </>
            ) : config.platform === 'ios' ? (
              <>
                <Smartphone className="w-3.5 h-3.5 text-indigo-600" />
                <span>iPhone / iPad Preview</span>
              </>
            ) : (
              <>
                <Smartphone className="w-3.5 h-3.5 text-emerald-600" />
                <span>Android Preview</span>
              </>
            )}
          </span>
          <span className="text-slate-300">|</span>
          <button
            onClick={toggleNetwork}
            className={`flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium transition-colors ${
              isOnline
                ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                : 'bg-rose-50 text-rose-700 hover:bg-rose-100'
            }`}
            title="Click to toggle simulated Wi-Fi connection"
          >
            {isOnline ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
            {isOnline ? 'Online' : 'Offline'}
          </button>
        </div>

        <div className="flex items-center gap-1">
          {config.enablePullToRefresh && (
            <button
              onClick={handleReload}
              className="p-1 text-slate-500 hover:text-slate-900 rounded hover:bg-slate-100 transition-colors"
              title="Pull-to-refresh simulation"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-indigo-600' : ''}`} />
            </button>
          )}

          {config.enableJsBridge && (
            <button
              onClick={handleTestBridge}
              className="p-1 text-slate-500 hover:text-slate-900 rounded hover:bg-slate-100 transition-colors"
              title="Test JS Bridge Toast"
            >
              <Bell className="w-3.5 h-3.5" />
            </button>
          )}

          <button
            onClick={handleTestShare}
            className="p-1 text-slate-500 hover:text-slate-900 rounded hover:bg-slate-100 transition-colors"
            title="Test Native Share"
          >
            <Share2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Simulated Device Shell with Adaptive Width */}
      <div
        className={`relative ${SCREEN_STYLES[screenPreset].width} ${SCREEN_STYLES[screenPreset].height} transition-all duration-300 bg-slate-900 rounded-[44px] p-[10px] shadow-2xl ring-1 ring-slate-800/60`}
      >
        {/* Outer Phone Border Accent */}
        <div className="absolute inset-0 rounded-[44px] border-4 border-slate-700/40 pointer-events-none" />

        {/* Inner Phone Screen Container */}
        <div className="relative w-full h-full bg-white rounded-[34px] overflow-hidden flex flex-col border border-slate-200">
          {/* Top Status Bar / Procore or Autodesk ACC Portal Navigation Bar */}
          {config.platform === 'aps' ? (
            <div className="w-full bg-[#0696D7] text-white z-30 shrink-0">
              <div className="h-7 px-3 flex items-center justify-between text-[10px] font-semibold border-b border-cyan-700/50">
                <div className="flex items-center gap-1.5">
                  <span className="font-black tracking-wider uppercase text-[9px] bg-slate-900 text-cyan-300 px-1.5 py-0.5 rounded">
                    AUTODESK ACC
                  </span>
                  <span className="text-cyan-200">/</span>
                  <span className="truncate max-w-[130px] font-medium text-white">Metropolitan Tower</span>
                </div>
                <div className="flex items-center gap-1 text-cyan-100 text-[9px] font-mono">
                  <span>BIM-2026-X</span>
                </div>
              </div>
              <div className="h-5 px-3 bg-[#057CA6] flex items-center justify-between text-[9px] font-medium">
                <div className="flex items-center gap-1 text-cyan-100">
                  <span>Sheets & Docs</span>
                  <span>&rsaquo;</span>
                  <span className="text-white font-bold bg-[#046385] px-1 rounded">{config.appName}</span>
                </div>
                <span className="text-emerald-300 font-mono text-[8px] flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  APS Bridge Active
                </span>
              </div>
            </div>
          ) : config.platform === 'procore' ? (
            <div className="w-full bg-[#F15D22] text-white z-30 shrink-0">
              <div className="h-7 px-3 flex items-center justify-between text-[10px] font-semibold border-b border-orange-600/40">
                <div className="flex items-center gap-1.5">
                  <span className="font-black tracking-wider uppercase text-[11px] bg-white text-[#F15D22] px-1 rounded-sm">
                    PROCORE
                  </span>
                  <span className="text-orange-200">/</span>
                  <span className="truncate max-w-[130px] font-medium text-white">Grand Central Tower</span>
                </div>
                <div className="flex items-center gap-1 text-orange-100 text-[9px] font-mono">
                  <span>Project #2026-44</span>
                </div>
              </div>
              <div className="h-5 px-3 bg-orange-700/80 flex items-center justify-between text-[9px] font-medium">
                <div className="flex items-center gap-1 text-orange-100">
                  <span>Project Tools</span>
                  <span>&rsaquo;</span>
                  <span className="text-white font-bold bg-orange-800/90 px-1 rounded">{config.appName}</span>
                </div>
                <span className="text-emerald-300 font-mono text-[8px] flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  SDK Connected
                </span>
              </div>
            </div>
          ) : (
            <div
              className="w-full h-8 px-5 flex items-center justify-between text-[11px] font-semibold tracking-tight transition-colors z-30 shrink-0"
              style={{
                backgroundColor: config.statusBarColor,
                color: '#0F172A',
              }}
            >
              {/* Clock */}
              <span>{timeStr}</span>

              {/* Dynamic Island for iOS vs Camera Punch for Android */}
              {config.platform === 'ios' ? (
                <div className="w-20 h-4.5 rounded-full bg-slate-900 mx-auto flex items-center justify-end px-1.5 shadow-xs">
                  <div className="w-2 h-2 rounded-full bg-slate-800 ring-1 ring-slate-700" />
                </div>
              ) : (
                <div className="w-3.5 h-3.5 rounded-full bg-slate-900 ring-2 ring-slate-800 mx-auto" />
              )}

              {/* Status Icons */}
              <div className="flex items-center gap-1.5 text-slate-700">
                {isOnline ? (
                  <Wifi className="w-3.5 h-3.5 text-slate-800" />
                ) : (
                  <WifiOff className="w-3.5 h-3.5 text-rose-600" />
                )}
                <span className="text-[10px] font-bold">5G</span>
                <div className="w-4 h-2 border border-slate-700 rounded-[2px] p-[1px] flex items-center">
                  <div className="h-full w-3/4 bg-slate-800 rounded-[1px]" />
                </div>
              </div>
            </div>
          )}

          {/* Top Custom Progress Bar */}
          <div className="w-full h-1 bg-slate-100 relative overflow-hidden z-20">
            {isLoading && (
              <div
                className="h-full transition-all duration-200 ease-out"
                style={{
                  width: `${progress}%`,
                  backgroundColor: config.themeColor,
                }}
              />
            )}
          </div>

          {/* Main Content Area */}
          <div className="relative flex-1 bg-slate-50 flex flex-col min-h-0 overflow-hidden">
            {/* If Offline: Render Native Offline Layout */}
            {!isOnline ? (
              <div className="flex-1 flex flex-col items-center justify-center p-6 text-center bg-white">
                <div className="w-16 h-16 rounded-2xl bg-rose-50 flex items-center justify-center text-rose-600 mb-4 shadow-xs">
                  <WifiOff className="w-8 h-8" />
                </div>
                <h3 className="text-lg font-bold text-slate-900">Unable to connect</h3>
                <p className="text-xs text-slate-500 mt-2 max-w-[240px] leading-relaxed">
                  Please check your internet connection and tap retry to reload {config.appName}.
                </p>
                <button
                  onClick={() => {
                    setIsOnline(true);
                    triggerToast('Reconnected to internet!');
                    triggerLoadSimulation();
                  }}
                  className="mt-6 px-5 py-2.5 rounded-xl text-xs font-semibold text-white shadow-sm transition-transform active:scale-95"
                  style={{ backgroundColor: config.themeColor }}
                >
                  Retry Connection
                </button>
              </div>
            ) : config.appArchitecture === 'rebuilt_standalone' ? (
              /* Rebuilt Standalone App Visual Structure (No WeWeb) */
              <div className="relative w-full h-full flex flex-col min-h-0">
                <SiteFocusStandalonePreview
                  appName={config.appName}
                  platform={config.platform}
                  isCompactViewport={screenPreset === 'compact'}
                  isTabletOrWide={screenPreset === 'tablet'}
                  onLogEvent={onLogEvent}
                />
              </div>
            ) : (
              /* Online WebView Frame */
              <div className="relative w-full h-full flex flex-col min-h-0">
                {/* Fallback & Info Banner if Frame is Restricted or Previewing */}
                <div className="bg-slate-100/90 border-b border-slate-200 px-3 py-1.5 flex items-center justify-between text-[11px] text-slate-600">
                  <div className="flex items-center gap-1.5 truncate max-w-[230px]">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span className="truncate font-mono">{currentUrl}</span>
                  </div>
                  <a
                    href={config.webUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-indigo-600 hover:text-indigo-800 p-0.5"
                    title="Open target URL in new tab"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>

                {/* Simulated WeWeb Web App Container with full up/down and left/right scrolling */}
                <div className="relative flex-1 w-full bg-white min-h-0 overflow-auto overscroll-auto">
                  <iframe
                    ref={iframeRef}
                    src={currentUrl}
                    title="WeWeb Native App Preview"
                    className="w-full h-full border-none block"
                    style={{
                      width: '100%',
                      height: '100%',
                      minHeight: '100%',
                      overflow: 'auto',
                    }}
                    scrolling="yes"
                    sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
                    onError={() => setIframeError(true)}
                  />

                  {/* Fallback Card if target website blocks iframe via X-Frame-Options */}
                  {iframeError && (
                    <div className="absolute inset-0 bg-white flex flex-col items-center justify-center p-6 text-center">
                      <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-3">
                        <Smartphone className="w-6 h-6" />
                      </div>
                      <h4 className="font-semibold text-slate-900 text-sm">{config.appName}</h4>
                      <p className="text-xs text-slate-500 mt-1.5 mb-4 max-w-[240px]">
                        The target URL <span className="font-mono text-slate-700">{config.webUrl}</span> will render natively inside Android Studio's WebView without web iframe restrictions.
                      </p>
                      <a
                        href={config.webUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 px-4 py-2 bg-slate-900 text-white rounded-lg text-xs font-medium"
                      >
                        Open Live Site <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Native Android Toast Simulation */}
            {activeToast && (
              <div className="absolute bottom-12 left-1/2 -translate-x-1/2 max-w-[85%] bg-slate-900/90 text-white text-[11px] px-3.5 py-1.5 rounded-full shadow-lg backdrop-blur pointer-events-none transition-all duration-200 z-50 text-center animate-fade-in">
                {activeToast}
              </div>
            )}
          </div>

          {/* Android 3-Button or iOS Home Indicator Bar */}
          {config.platform === 'ios' ? (
            <div className="w-full h-7 bg-white flex items-center justify-center pb-1 z-30">
              <div className="w-32 h-1 rounded-full bg-slate-300 hover:bg-slate-400 transition-colors" />
            </div>
          ) : (
            <div className="w-full h-10 bg-slate-900/95 flex items-center justify-around px-8 z-30">
              {/* Back button */}
              <button
                onClick={handleBack}
                className="p-2 text-slate-400 hover:text-white transition-colors"
                title="Native Back Button (OnBackPressedCallback)"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              {/* Home button */}
              <button
                onClick={() => {
                  setCurrentUrl(config.webUrl);
                  triggerToast('Home: returned to initial route');
                  triggerLoadSimulation();
                }}
                className="w-3 h-3 rounded-full border-2 border-slate-400 hover:border-white transition-colors"
                title="Home"
              />
              {/* Recents button */}
              <button
                onClick={() => triggerToast('Android App Switching / Recents')}
                className="w-3 h-3 rounded-[2px] border-2 border-slate-400 hover:border-white transition-colors"
                title="Overview / Recents"
              />
            </div>
          )}
        </div>
      </div>

      {/* Simulator Quick Action Tips */}
      <div className="mt-3 flex items-center gap-3 text-xs text-slate-500">
        {config.platform === 'procore' ? (
          <>
            <span className="flex items-center gap-1">
              <Check className="w-3 h-3 text-emerald-500" /> Procore SDK Bridge Active
            </span>
            <span className="text-slate-300">·</span>
            <span className="flex items-center gap-1">
              <Check className="w-3 h-3 text-emerald-500" /> Project Context Sync (Grand Central Tower)
            </span>
            <span className="text-slate-300">·</span>
            <span className="flex items-center gap-1">
              <Check className="w-3 h-3 text-emerald-500" /> CSP Frame-Ancestors Ready
            </span>
          </>
        ) : config.platform === 'ios' ? (
          <>
            <span className="flex items-center gap-1">
              <Check className="w-3 h-3 text-emerald-500" /> WKWebsiteDataStore
            </span>
            <span className="text-slate-300">·</span>
            <span className="flex items-center gap-1">
              <Check className="w-3 h-3 text-emerald-500" /> Persistent Cookies
            </span>
            <span className="text-slate-300">·</span>
            <span className="flex items-center gap-1">
              <Check className="w-3 h-3 text-emerald-500" /> Interactive Swipe Gestures
            </span>
          </>
        ) : (
          <>
            <span className="flex items-center gap-1">
              <Check className="w-3 h-3 text-emerald-500" /> DomStorage Enabled
            </span>
            <span className="text-slate-300">·</span>
            <span className="flex items-center gap-1">
              <Check className="w-3 h-3 text-emerald-500" /> Cookie Sync
            </span>
            <span className="text-slate-300">·</span>
            <span className="flex items-center gap-1">
              <Check className="w-3 h-3 text-emerald-500" /> Predictive Back
            </span>
          </>
        )}
      </div>
      {/* Full-Screen Tablet / 13-inch iPad / Desktop Responsive Preview Modal */}
      {expandedDesktopView && config.appArchitecture === 'rebuilt_standalone' && (
        <div className="fixed inset-0 z-50 bg-slate-900/75 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6">
          <div className="w-full max-w-6xl h-[88vh] bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col border border-slate-700">
            <div className="h-11 bg-slate-900 text-white px-4 flex items-center justify-between text-xs shrink-0">
              <div className="flex items-center gap-2 font-semibold">
                <Smartphone className="w-4 h-4 text-[#14B8A6]" />
                <span>{config.appName} — 13&quot; iPad / Wide Tablet / Embedded Marketplace Responsive Preview ({config.platform.toUpperCase()})</span>
              </div>
              <button
                type="button"
                onClick={() => setExpandedDesktopView(false)}
                className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-300 hover:text-white flex items-center gap-1"
              >
                <X className="w-4 h-4" />
                <span>Close</span>
              </button>
            </div>
            <div className="flex-1 min-h-0 overflow-hidden">
              <SiteFocusStandalonePreview
                appName={config.appName}
                platform={config.platform}
                isCompactViewport={false}
                isTabletOrWide={true}
                onLogEvent={onLogEvent}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
