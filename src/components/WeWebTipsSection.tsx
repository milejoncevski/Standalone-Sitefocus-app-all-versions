import React, { useState } from 'react';
import { Copy, Check, Terminal, Sparkles, Sliders, Smartphone, Lock, BellRing } from 'lucide-react';
import { AppConfig } from '../types';

interface WeWebTipsSectionProps {
  config: AppConfig;
}

export const WeWebTipsSection: React.FC<WeWebTipsSectionProps> = ({ config }) => {
  const [copiedSnippet, setCopiedSnippet] = useState<string | null>(null);

  const copyCode = (key: string, code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedSnippet(key);
    setTimeout(() => setCopiedSnippet(null), 2000);
  };

  const jsBridgeDetectSnippet = `// Inside WeWeb Custom Code / Global On-Load Workflow:
const isAndroidApp = typeof window.AndroidBridge !== 'undefined';

if (isAndroidApp) {
  // 1. Hide web-only banners or "Get the App" banners
  document.body.classList.add('is-native-android');

  // 2. You can send native toasts or trigger native share
  console.log("Running inside native Android wrapper!");
}`;

  const jsBridgeToastSnippet = `// Inside a WeWeb workflow button action (Execute JS code):
if (window.AndroidBridge && window.AndroidBridge.showToast) {
  window.AndroidBridge.showToast("Saved changes successfully!");
} else {
  // Web fallback toast
  alert("Saved changes successfully!");
}`;

  const jsBridgeShareSnippet = `// Native Android share sheet trigger from WeWeb:
if (window.AndroidBridge && window.AndroidBridge.share) {
  window.AndroidBridge.share("${config.appName}", window.location.href);
} else if (navigator.share) {
  navigator.share({ title: "${config.appName}", url: window.location.href });
}`;

  const safeAreaCssSnippet = `/* Add to WeWeb Global Custom CSS */
:root {
  /* Adapts to modern edge-to-edge Android displays */
  --safe-top: env(safe-area-inset-top, 0px);
  --safe-bottom: env(safe-area-inset-bottom, 0px);
}

.app-navbar {
  padding-top: max(12px, var(--safe-top));
}

.bottom-nav {
  padding-bottom: max(12px, var(--safe-bottom));
}`;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="pb-3 border-b border-slate-200">
        <h2 className="text-base font-semibold text-slate-900 flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-indigo-600" />
          WeWeb Specific Optimization Guide
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Pro-tips to make your WeWeb responsive site feel 100% like a native Android app.
        </p>
      </div>

      {/* Tip 1: Detect Native App in WeWeb */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-3 shadow-xs">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Smartphone className="w-4 h-4 text-indigo-600" />
            <h3 className="text-xs font-semibold text-slate-900">
              1. Detect if User is Inside the Android App
            </h3>
          </div>
          <button
            onClick={() => copyCode('detect', jsBridgeDetectSnippet)}
            className="text-xs text-slate-600 hover:text-indigo-600 flex items-center gap-1 font-medium"
          >
            {copiedSnippet === 'detect' ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span className="text-emerald-700">Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy Code</span>
              </>
            )}
          </button>
        </div>
        <p className="text-xs text-slate-600 leading-relaxed">
          In WeWeb, you can create a custom JavaScript workflow on page load to detect if <code className="bg-slate-100 text-indigo-700 px-1 rounded">window.AndroidBridge</code> is present. If true, hide &quot;Download our mobile app&quot; banners or adapt your layout.
        </p>
        <pre className="bg-slate-950 text-slate-100 text-[11px] font-mono p-3 rounded-lg overflow-x-auto leading-relaxed">
          {jsBridgeDetectSnippet}
        </pre>
      </div>

      {/* Tip 2: Native Android Toasts & Share Sheet */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-3 shadow-xs">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Terminal className="w-4 h-4 text-indigo-600" />
            <h3 className="text-xs font-semibold text-slate-900">
              2. Trigger Native Android Toasts & Share Sheets
            </h3>
          </div>
          <button
            onClick={() => copyCode('toast', jsBridgeToastSnippet)}
            className="text-xs text-slate-600 hover:text-indigo-600 flex items-center gap-1 font-medium"
          >
            {copiedSnippet === 'toast' ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span className="text-emerald-700">Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy Code</span>
              </>
            )}
          </button>
        </div>
        <p className="text-xs text-slate-600 leading-relaxed">
          Replace web browser alerts with native Android Toast messages that look polished and professional:
        </p>
        <pre className="bg-slate-950 text-slate-100 text-[11px] font-mono p-3 rounded-lg overflow-x-auto leading-relaxed">
          {jsBridgeToastSnippet}
        </pre>
        <div className="pt-2">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-medium text-slate-700">Trigger Native Share Dialog:</span>
            <button
              onClick={() => copyCode('share', jsBridgeShareSnippet)}
              className="text-xs text-slate-600 hover:text-indigo-600 flex items-center gap-1"
            >
              {copiedSnippet === 'share' ? (
                <Check className="w-3 h-3 text-emerald-600" />
              ) : (
                <Copy className="w-3 h-3" />
              )}
            </button>
          </div>
          <pre className="bg-slate-950 text-slate-100 text-[11px] font-mono p-3 rounded-lg overflow-x-auto leading-relaxed">
            {jsBridgeShareSnippet}
          </pre>
        </div>
      </div>

      {/* Tip 3: Safe Area and Notch Padding */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-3 shadow-xs">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-indigo-600" />
            <h3 className="text-xs font-semibold text-slate-900">
              3. Handling Mobile Notches & Safe Areas
            </h3>
          </div>
          <button
            onClick={() => copyCode('css', safeAreaCssSnippet)}
            className="text-xs text-slate-600 hover:text-indigo-600 flex items-center gap-1 font-medium"
          >
            {copiedSnippet === 'css' ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span className="text-emerald-700">Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy CSS</span>
              </>
            )}
          </button>
        </div>
        <p className="text-xs text-slate-600 leading-relaxed">
          When Android renders edge-to-edge, the phone notch or camera punch hole can overlap your WeWeb top navigation. Add this custom CSS in WeWeb project settings:
        </p>
        <pre className="bg-slate-950 text-slate-100 text-[11px] font-mono p-3 rounded-lg overflow-x-auto leading-relaxed">
          {safeAreaCssSnippet}
        </pre>
      </div>

      {/* Tip 4: Touch Response & Tap Highlights */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-2 shadow-xs">
        <div className="flex items-center gap-2">
          <Lock className="w-4 h-4 text-indigo-600" />
          <h3 className="text-xs font-semibold text-slate-900">
            4. Remove Browser Tap Highlight & Text Selection
          </h3>
        </div>
        <p className="text-xs text-slate-600 leading-relaxed">
          Web browsers on mobile by default display an ugly grey or blue tap highlight box when buttons are clicked. In WeWeb Custom CSS, disable it to give your buttons a native app feel:
        </p>
        <pre className="bg-slate-950 text-slate-100 text-[11px] font-mono p-3 rounded-lg overflow-x-auto leading-relaxed">
          {`* {
  -webkit-tap-highlight-color: transparent;
}
button, a {
  user-select: none;
  -webkit-user-select: none;
}`}
        </pre>
      </div>

      {/* Tip 5: Universal Screen Optimization Without Adjustments */}
      <div className="bg-gradient-to-br from-indigo-50/80 via-white to-purple-50/50 rounded-xl border border-indigo-200 p-5 space-y-3 shadow-xs">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-indigo-600" />
            <h3 className="text-xs font-bold text-slate-900">
              5. Universal Screen Optimization (Zero Manual Adjustments)
            </h3>
          </div>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-indigo-100 text-indigo-800">
            Built Into Rebuilt APK & iOS Wrapper
          </span>
        </div>
        <p className="text-xs text-slate-700 leading-relaxed">
          Both the rebuilt Android APK and the Apple iOS wrapper include our <strong>Universal Viewport &amp; Responsive Engine</strong>. On every screen size (compact phones, modern tall phones, foldables, and tablets), the native wrapper automatically injects:
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-slate-700">
          <div className="p-3 bg-white rounded-lg border border-indigo-100 shadow-2xs">
            <h4 className="font-semibold text-indigo-900 mb-1">Android Implementation</h4>
            <p className="text-[11px] text-slate-600">
              Configured with <code className="bg-slate-100 px-1 rounded text-indigo-700">TEXT_AUTOSIZING</code>, overview mode, wide viewport, and dynamic script injection in <code className="bg-slate-100 px-1 rounded text-indigo-700">onPageFinished</code> that locks viewport-fit and applies safe-area padding.
            </p>
          </div>
          <div className="p-3 bg-white rounded-lg border border-indigo-100 shadow-2xs">
            <h4 className="font-semibold text-indigo-900 mb-1">Apple iOS Implementation</h4>
            <p className="text-[11px] text-slate-600">
              Uses <code className="bg-slate-100 px-1 rounded text-indigo-700">WKUserScript</code> injected at document start/end with automatic scroll view insets. Adapts seamlessly to Dynamic Island, home swipe bar, and iPad multitasking.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
