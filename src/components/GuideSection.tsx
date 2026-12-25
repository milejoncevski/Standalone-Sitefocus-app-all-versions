import React, { useState } from 'react';
import {
  CheckCircle2,
  Circle,
  HelpCircle,
  Code2,
  Terminal,
  ShieldCheck,
  Smartphone,
  UploadCloud,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
  Lightbulb,
  ArrowRight,
  ExternalLink,
  Laptop,
  Building2,
  Box
} from 'lucide-react';
import { AppConfig } from '../types';

interface GuideSectionProps {
  config: AppConfig;
}

export const GuideSection: React.FC<GuideSectionProps> = ({ config }) => {
  const isIos = config.platform === 'ios';
  const [completedSteps, setCompletedSteps] = useState<Record<number, boolean>>({});
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const toggleStep = (stepNumber: number) => {
    setCompletedSteps((prev) => ({
      ...prev,
      [stepNumber]: !prev[stepNumber],
    }));
  };

  const androidSteps = [
    {
      id: 1,
      title: 'Prerequisites & Android Studio Installation',
      description: 'Download and install the official Android Studio IDE (Ladybug, Koala, or Hedgehog).',
      details: (
        <div className="space-y-2 text-xs text-slate-600">
          <p>
            1. Download <strong>Android Studio</strong> from{' '}
            <a href="https://developer.android.com/studio" target="_blank" rel="noreferrer" className="text-indigo-600 underline font-medium">
              developer.android.com/studio
            </a>.
          </p>
          <p>2. Ensure <strong>Android SDK 35 (Android 15)</strong> and <strong>Android Virtual Device (AVD)</strong> are installed.</p>
          <p>3. Verify that your Gradle JDK is configured to <strong>Java 17</strong>.</p>
        </div>
      ),
    },
    {
      id: 2,
      title: 'Open the Generated Project in Android Studio',
      description: 'Import the extracted project ZIP directly into Android Studio.',
      details: (
        <div className="space-y-2 text-xs text-slate-600">
          <p>1. Extract the downloaded <code className="bg-slate-100 text-indigo-700 px-1 py-0.5 rounded font-mono font-medium">{config.appName.toLowerCase()}_android_studio_project.zip</code>.</p>
          <p>2. In Android Studio, click <strong>File &rarr; Open...</strong> and choose the root folder.</p>
          <p>3. Let Gradle download dependencies (~1 minute on first sync).</p>
        </div>
      ),
    },
    {
      id: 3,
      title: 'Run on Emulator or Physical Phone',
      description: 'Test the app with live WeWeb loading and Xano database operations.',
      details: (
        <div className="space-y-2 text-xs text-slate-600">
          <p>1. Select an emulator or connect your phone via USB with USB debugging enabled.</p>
          <p>2. Click the green <strong>Run (▶)</strong> button.</p>
          <p>3. Test login, pull-to-refresh, and verify Xano session cookies persist across app restarts.</p>
        </div>
      ),
    },
    {
      id: 4,
      title: 'Direct APK Sideloading (Pre-Compiled or Custom Build)',
      description: 'Install directly on any phone without publishing to Google Play.',
      details: (
        <div className="space-y-2 text-xs text-slate-600">
          <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-900 font-medium">
            ⚡ <strong>Instant Option:</strong> We have compiled and signed <code className="font-mono bg-emerald-100 px-1 rounded">sitefocus.apk (4.9 MB)</code> with universal auto screen-fitting for all screen sizes! You can download it immediately from the header or the <strong>Install on Device & Sideload</strong> tab.
          </div>
          <p>If you prefer to rebuild it yourself inside Android Studio:</p>
          <p>1. Go to <strong>Build &rarr; Build Bundle(s) / APK(s) &rarr; Build APK(s)</strong>.</p>
          <p>2. Click the blue <strong>locate</strong> link to find <code className="bg-slate-100 px-1 rounded font-mono">app-debug.apk</code>.</p>
        </div>
      ),
    },
    {
      id: 5,
      title: 'Google Play Store Release (Signed App Bundle .AAB)',
      description: 'Create a production signed release bundle for Google Play Console.',
      details: (
        <div className="space-y-2 text-xs text-slate-600">
          <p>1. Click <strong>Build &rarr; Generate Signed Bundle / APK...</strong> ➔ select <strong>Android App Bundle</strong>.</p>
          <p>2. Create a Keystore file and save your password securely.</p>
          <p>3. Upload the resulting <code className="bg-slate-100 px-1 rounded font-mono">.aab</code> to Google Play Console.</p>
        </div>
      ),
    },
  ];

  const iosSteps = [
    {
      id: 1,
      title: 'Prerequisites & Xcode Installation (Mac)',
      description: 'Download Xcode from the Mac App Store and prepare your Apple Developer environment.',
      details: (
        <div className="space-y-2 text-xs text-slate-600">
          <p>
            1. Install <strong>Xcode 15 or 16</strong> from the Mac App Store (macOS Sonoma or Sequoia required).
          </p>
          <p>
            2. If you plan to publish to the App Store or TestFlight, enroll in the{' '}
            <a href="https://developer.apple.com/programs/" target="_blank" rel="noreferrer" className="text-indigo-600 underline font-medium">
              Apple Developer Program ($99/year)
            </a>.
          </p>
          <p>
            3. Open Xcode ➔ <strong>Settings ➔ Accounts</strong> and add your Apple ID.
          </p>
        </div>
      ),
    },
    {
      id: 2,
      title: 'Create an iOS App in Xcode & Import Swift Files',
      description: 'Set up a SwiftUI project and drop in the generated files.',
      details: (
        <div className="space-y-2 text-xs text-slate-600">
          <p>1. In Xcode, select <strong>Create New Project</strong> ➔ <strong>iOS</strong> ➔ <strong>App</strong> ➔ Next.</p>
          <p>
            2. Set <strong>Product Name</strong>: <code className="bg-slate-100 text-indigo-700 px-1 py-0.5 rounded font-mono">{config.appName}</code>,{' '}
            <strong>Bundle Identifier</strong>: <code className="bg-slate-100 text-indigo-700 px-1 py-0.5 rounded font-mono">{config.packageName}</code>,{' '}
            <strong>Interface</strong>: <span className="font-semibold text-slate-800">SwiftUI</span>,{' '}
            <strong>Language</strong>: <span className="font-semibold text-slate-800">Swift</span>.
          </p>
          <p>
            3. Drag the downloaded files into Xcode's Project Navigator:
            <br />
            <span className="font-mono text-[11px] text-slate-800 bg-slate-100 px-1.5 py-0.5 rounded mt-1 inline-block">
              {config.appName}App.swift, ContentView.swift, WebViewWrapper.swift, OfflineView.swift, NetworkMonitor.swift, Info.plist
            </span>
          </p>
        </div>
      ),
    },
    {
      id: 3,
      title: 'Run on iPhone Simulator or Physical Device',
      description: 'Verify WeWeb rendering, Xano auth persistence, and safe-area margins.',
      details: (
        <div className="space-y-2 text-xs text-slate-600">
          <p>1. Select <strong>iPhone 16 Pro</strong> or your connected iPhone from the top device target bar in Xcode.</p>
          <p>2. Press <strong>⌘ + R</strong> (or click the Play button) to build and run.</p>
          <p>3. Test pull-to-refresh, swipe back gestures, and verify Xano JWT login tokens persist when closing and reopening the app.</p>
        </div>
      ),
    },
    {
      id: 4,
      title: 'Test with TestFlight (Before Public App Store)',
      description: 'Distribute instantly to up to 10,000 testers via Apple TestFlight without full store review.',
      details: (
        <div className="space-y-2 text-xs text-slate-600">
          <p>1. In Xcode, set target to <strong>Any iOS Device (arm64)</strong>.</p>
          <p>2. Go to <strong>Product ➔ Archive</strong>.</p>
          <p>3. In the Organizer window, click <strong>Distribute App ➔ TestFlight & App Store</strong>.</p>
          <p>4. Once processed in App Store Connect, invite testers by email. They install directly through Apple\'s official <strong>TestFlight app</strong>!</p>
        </div>
      ),
    },
    {
      id: 5,
      title: 'Submit for Apple App Store Review (Guideline 4.2 Tips)',
      description: 'How to guarantee approval under Apple\'s strict "Minimum Functionality" rule.',
      details: (
        <div className="space-y-2 text-xs text-slate-600">
          <p><strong>Guideline 4.2 Compliance:</strong> Apple rejects raw website frames that lack native behavior. Our generated solution includes:</p>
          <ul className="list-disc pl-4 space-y-1 text-slate-600">
            <li><strong>Native Offline Recovery Screen</strong> (no generic Safari "cannot load page" errors).</li>
            <li><strong>Native Progress Bar & Haptic Feedback</strong> via the included Swift delegates.</li>
            <li><strong>Persistent Auth</strong> via <code className="bg-slate-100 px-1 rounded font-mono">WKWebsiteDataStore.default()</code>.</li>
            <li><strong>Native Pull-to-Refresh</strong> with UIRefreshControl.</li>
          </ul>
          <p className="mt-1">In App Store Connect, fill in your app description, privacy policy link, demo account credentials for the reviewer, and submit!</p>
        </div>
      ),
    },
    {
      id: 6,
      title: 'Set Up with GitHub & Automated Cloud Builds (CI/CD)',
      description: 'Push your iOS project to GitHub and automatically build or deploy via GitHub Actions.',
      details: (
        <div className="space-y-2.5 text-xs text-slate-600">
          <p>You can host your Xcode project on GitHub to collaborate with developers or build automatically in the cloud:</p>
          <div className="bg-slate-900 text-slate-200 p-2.5 rounded-lg font-mono text-[11px] space-y-1">
            <p className="text-slate-400"># 1. Initialize and push your project to GitHub</p>
            <p>git init</p>
            <p>git add .</p>
            <p>git commit -m "Initial commit: SiteFocus Apple iOS App"</p>
            <p>git branch -M main</p>
            <p>git remote add origin https://github.com/&lt;YOUR-USERNAME&gt;/sitefocus-ios.git</p>
            <p>git push -u origin main</p>
          </div>
          <p>
            With GitHub Actions, GitHub provides hosted macOS runners (<code className="bg-slate-100 px-1 rounded font-mono text-indigo-700">macos-latest</code>) with Xcode preinstalled, allowing you to compile and deploy to TestFlight without keeping a Mac running locally.
          </p>
        </div>
      ),
    },
  ];

  const procoreSteps = [
    {
      id: 1,
      title: 'Register in Procore Developer Portal & Request Sandbox',
      description: 'Create your developer account at developers.procore.com and get a free development sandbox.',
      details: (
        <div className="space-y-2 text-xs text-slate-600">
          <p>
            1. Go to{' '}
            <a href="https://developers.procore.com" target="_blank" rel="noreferrer" className="text-orange-600 underline font-medium">
              developers.procore.com
            </a>{' '}
            and click <strong>Log In / Sign Up</strong>.
          </p>
          <p>2. Request a <strong>Developer Sandbox Company</strong>. Procore provisions a full test environment with mock projects and directory users within 24 hours.</p>
          <p>3. Click <strong>My Apps ➔ Create New App</strong>.</p>
        </div>
      ),
    },
    {
      id: 2,
      title: 'Configure the Embedded Experience (Project Tool / Company Tool)',
      description: 'Set your WeWeb target URL as a native embedded experience inside Procore.',
      details: (
        <div className="space-y-2 text-xs text-slate-600">
          <p>1. Under App Settings, select <strong>App Type: Embedded Experience</strong>.</p>
          <p>
            2. Set <strong>App URL</strong>: <code className="bg-slate-100 text-orange-700 px-1 py-0.5 rounded font-mono font-medium">{config.webUrl}</code>.
          </p>
          <p>
            3. Set <strong>Location</strong>: <strong>Project Tools</strong> (to appear inside construction projects like Grand Central Tower) or <strong>Company Tools</strong>.
          </p>
          <p>4. Set <strong>Navigation Label</strong>: <span className="font-semibold text-slate-800">{config.appName}</span>.</p>
        </div>
      ),
    },
    {
      id: 3,
      title: 'Configure Content-Security-Policy (CSP) & Frame-Ancestors',
      description: 'Ensure Procore can safely frame your WeWeb app without X-Frame-Options errors.',
      details: (
        <div className="space-y-2 text-xs text-slate-600">
          <p>Procore loads your app inside an iframe. Your server or WeWeb hosting must return this header:</p>
          <pre className="p-2 bg-slate-900 text-slate-200 rounded text-[11px] font-mono overflow-x-auto">
            Content-Security-Policy: frame-ancestors 'self' https://*.procore.com https://app.procore.com;
          </pre>
          <p className="text-[11px] text-slate-500">
            A production-ready Express proxy server handling this header is included in <code className="bg-slate-100 px-1 font-mono">server/procoreServer.js</code> in your downloaded package.
          </p>
        </div>
      ),
    },
    {
      id: 4,
      title: 'Set Up Procore OAuth 2.0 PKCE & Scopes',
      description: 'Configure Single Sign-On so Procore users authenticate automatically.',
      details: (
        <div className="space-y-2 text-xs text-slate-600">
          <p>1. In Procore Developer Portal ➔ <strong>OAuth Settings</strong>, add Redirect URI:</p>
          <code className="bg-slate-100 text-slate-800 px-1.5 py-0.5 rounded font-mono block">
            {config.webUrl}/api/procore/callback
          </code>
          <p className="mt-1">
            2. Enable scopes: <code className="bg-slate-100 px-1 font-mono">read:projects</code>, <code className="bg-slate-100 px-1 font-mono">read:users</code>, <code className="bg-slate-100 px-1 font-mono">read:daily_logs</code>.
          </p>
          <p>3. Save your <strong>Client ID</strong> and <strong>Client Secret</strong> into your backend environment.</p>
        </div>
      ),
    },
    {
      id: 5,
      title: 'Install to Sandbox & Test Live Project Context',
      description: 'Verify context synchronization (Project ID, Company ID, User ID) inside Procore.',
      details: (
        <div className="space-y-2 text-xs text-slate-600">
          <p>1. In the portal, click <strong>Install App ➔ Select Sandbox Company</strong>.</p>
          <p>2. Open your Procore Sandbox ➔ navigate to any active project.</p>
          <p>3. Open the <strong>Tools</strong> menu and select <strong>{config.appName}</strong>.</p>
          <p>
            4. Verify that <code className="bg-slate-100 px-1 font-mono text-orange-700">ProcoreEmbedBridge.ts</code> receives <code className="font-mono">project_id</code> and synchronizes with your Xano database!
          </p>
        </div>
      ),
    },
    {
      id: 6,
      title: 'Submit for Procore App Marketplace Review',
      description: 'Publish on the public Procore App Marketplace for all enterprise contractors.',
      details: (
        <div className="space-y-2 text-xs text-slate-600">
          <p>1. Under <strong>Marketplace Listing</strong>, paste the metadata from <code className="bg-slate-100 px-1 font-mono">marketplace-listing.json</code>.</p>
          <p>2. Upload screenshots (1280x720 minimum) and your application logo.</p>
          <p>3. Complete Procore's security review questionnaire (TLS 1.3, AES-256 data at rest, OAuth 2.0).</p>
          <p>4. Click <strong>Submit for Certification</strong>. Procore's marketplace team tests and certifies the integration within 3–5 business days.</p>
        </div>
      ),
    },
  ];

  const apsSteps = [
    {
      id: 1,
      title: 'Register in Autodesk Platform Services (APS) Developer Portal',
      description: 'Create your developer account at aps.autodesk.com and register a new application.',
      details: (
        <div className="space-y-2 text-xs text-slate-600">
          <p>
            1. Visit{' '}
            <a href="https://aps.autodesk.com" target="_blank" rel="noreferrer" className="text-cyan-600 underline font-medium">
              aps.autodesk.com
            </a>{' '}
            and click <strong>My Apps ➔ Create App</strong>.
          </p>
          <p>2. Select APIs: <strong>Data Management API</strong>, <strong>Model Derivative API</strong>, <strong>ACC Issues / RFIs API</strong>, and <strong>Viewer SDK</strong>.</p>
          <p>3. Copy your generated <strong>Client ID</strong> and <strong>Client Secret</strong> into your backend configuration.</p>
        </div>
      ),
    },
    {
      id: 2,
      title: 'Configure Content-Security-Policy (CSP) & Frame-Ancestors',
      description: 'Permit Autodesk Construction Cloud (ACC) and BIM 360 to embed your WeWeb app inside their iframe.',
      details: (
        <div className="space-y-2 text-xs text-slate-600">
          <p>Autodesk loads custom integrations inside secure enterprise frames. Your hosting server must provide this header:</p>
          <pre className="p-2 bg-slate-900 text-slate-200 rounded text-[11px] font-mono overflow-x-auto">
            Content-Security-Policy: frame-ancestors 'self' https://*.autodesk.com https://acc.autodesk.com https://*.b360.autodesk.com;
          </pre>
          <p className="text-[11px] text-slate-500">
            A production reverse proxy pre-configured with these headers and webhook listeners is included in <code className="bg-slate-100 px-1 font-mono">server/apsServer.js</code> in your download package.
          </p>
        </div>
      ),
    },
    {
      id: 3,
      title: 'Set Up Autodesk 3-Legged OAuth 2.0 PKCE',
      description: 'Configure Single Sign-On so ACC users authenticate automatically with their Autodesk ID.',
      details: (
        <div className="space-y-2 text-xs text-slate-600">
          <p>1. In the APS portal app settings, set the <strong>Callback URL</strong>:</p>
          <code className="bg-slate-100 text-slate-800 px-1.5 py-0.5 rounded font-mono block">
            {config.webUrl}/api/aps/callback
          </code>
          <p className="mt-1">
            2. Grant scopes: <code className="bg-slate-100 px-1 font-mono text-cyan-700">data:read</code>, <code className="bg-slate-100 px-1 font-mono text-cyan-700">data:write</code>, <code className="bg-slate-100 px-1 font-mono text-cyan-700">account:read</code>, <code className="bg-slate-100 px-1 font-mono text-cyan-700">viewables:read</code>.
          </p>
          <p>3. With OAuth 2.0 PKCE, AEC team members log in via corporate SSO (Okta, Azure AD, or Autodesk ID).</p>
        </div>
      ),
    },
    {
      id: 4,
      title: 'Enable Custom Integration in ACC Account Administration',
      description: 'Authorize your application inside your target Autodesk Construction Cloud or BIM 360 hub.',
      details: (
        <div className="space-y-2 text-xs text-slate-600">
          <p>1. Log into <strong>Autodesk Construction Cloud</strong> ➔ navigate to <strong>Account Admin ➔ Custom Integrations</strong>.</p>
          <p>2. Click <strong>Add Custom Integration</strong> ➔ paste your APS <strong>Client ID</strong> and specify app name <code className="bg-slate-100 px-1 font-mono">{config.appName}</code>.</p>
          <p>3. Confirm permissions. The integration is now authorized to interact with project documents, models, and sheets across your hub!</p>
        </div>
      ),
    },
    {
      id: 5,
      title: 'Test Live Project Context & Xano Database Sync',
      description: 'Verify project ID, user identity, and 3D BIM model signals bridge cleanly to your database.',
      details: (
        <div className="space-y-2 text-xs text-slate-600">
          <p>1. Open an active ACC project (e.g. Metropolitan Tower) and open your embedded tool tab.</p>
          <p>
            2. <code className="bg-slate-100 px-1 font-mono text-cyan-700">src/aps/ApsEmbedBridge.ts</code> receives the <code className="font-mono">aps:context</code> event containing <code className="font-mono">hubId</code>, <code className="font-mono">projectId</code>, and user profile.
          </p>
          <p>3. All field data, checklist responses, and punch items synchronize with your Xano database keyed by the active ACC project ID.</p>
        </div>
      ),
    },
    {
      id: 6,
      title: 'Submit for Autodesk App Store Certification & Listing',
      description: 'Publish your app on the worldwide Autodesk App Store for global contractors and engineering firms.',
      details: (
        <div className="space-y-2 text-xs text-slate-600">
          <p>1. Open <a href="https://apps.autodesk.com" target="_blank" rel="noreferrer" className="text-cyan-600 underline font-medium">apps.autodesk.com</a> ➔ <strong>Developer Center ➔ Submit App</strong>.</p>
          <p>2. Fill in listing details from the generated <code className="bg-slate-100 px-1 font-mono">marketplace-listing.json</code> and <code className="bg-slate-100 px-1 font-mono">aps-manifest.json</code>.</p>
          <p>3. Submit required security assurances and documentation.</p>
          <p>4. Autodesk tests the integration and lists it publicly on the global Autodesk App Store!</p>
        </div>
      ),
    },
  ];

  const isAps = config.platform === 'aps';
  const isProcore = config.platform === 'procore';
  const steps = isAps ? apsSteps : isProcore ? procoreSteps : isIos ? iosSteps : androidSteps;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="pb-3 border-b border-slate-200 flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-slate-900 flex items-center gap-2">
            {isAps ? (
              <Box className="w-4 h-4 text-cyan-600" />
            ) : isProcore ? (
              <Building2 className="w-4 h-4 text-orange-600" />
            ) : (
              <Smartphone className="w-4 h-4 text-indigo-600" />
            )}
            {isAps
              ? 'Autodesk Platform Services (APS) & ACC Guide'
              : isProcore
              ? 'Procore App Marketplace & Embedded Tool Guide'
              : isIos
              ? 'Apple iOS (Xcode & App Store) Guide'
              : 'Android Studio & Google Play Guide'}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {isAps
              ? `Step-by-step instructions to embed, authenticate, test, and certify ${config.appName} on the Autodesk App Store and ACC.`
              : isProcore
              ? `Step-by-step instructions to embed, authenticate, test, and certify ${config.appName} on the Procore Marketplace.`
              : `Step-by-step instructions to compile, run on device, and distribute ${config.appName} (${config.webUrl}).`}
          </p>
        </div>

        <span className={`text-xs font-mono px-2 py-1 rounded border ${
          isAps
            ? 'bg-cyan-50 text-cyan-800 border-cyan-200 font-semibold'
            : isProcore
            ? 'bg-orange-50 text-orange-800 border-orange-200 font-semibold'
            : 'bg-slate-100 text-slate-700 border-slate-200'
        }`}>
          {isAps
            ? 'APS SDK • ACC & BIM 360 • OAuth 2.0'
            : isProcore
            ? 'Procore Embedded SDK • OAuth 2.0'
            : isIos
            ? 'Xcode 15/16 • iOS 16+'
            : 'SDK 35 • Android Studio'}
        </span>
      </div>

      {/* Step checklist */}
      <div className="space-y-3">
        {steps.map((step) => {
          const isDone = !!completedSteps[step.id];
          return (
            <div
              key={step.id}
              className={`p-4 rounded-xl border transition-all ${
                isDone
                  ? 'bg-emerald-50/40 border-emerald-200'
                  : 'bg-white border-slate-200 shadow-xs'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <button
                    type="button"
                    onClick={() => toggleStep(step.id)}
                    className="mt-0.5 text-slate-400 hover:text-emerald-600 transition-colors"
                  >
                    {isDone ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                    ) : (
                      <Circle className="w-5 h-5 text-slate-300" />
                    )}
                  </button>

                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold font-mono px-1.5 py-0.5 rounded bg-slate-100 text-indigo-700">
                        STEP {step.id}
                      </span>
                      <h3 className={`text-xs font-bold ${isDone ? 'line-through text-slate-500' : 'text-slate-900'}`}>
                        {step.title}
                      </h3>
                    </div>
                    <p className="text-xs text-slate-600">{step.description}</p>
                    <div className="pt-2">{step.details}</div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Xano Database Note */}
      <div className="p-4 rounded-xl bg-indigo-50/70 border border-indigo-200/80 flex items-start gap-3 text-xs text-indigo-950">
        <Lightbulb className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <span className="font-semibold text-indigo-900">
            Seamless Xano Database Operations
          </span>
          <p className="text-indigo-900/90 leading-relaxed">
            Both our Android and iOS wrappers use native persistent storage engines ({isIos ? 'WKWebsiteDataStore.default()' : 'settings.domStorageEnabled = true'}). This guarantees that your user’s Xano JWT authentication tokens, login cookies, and local database caches persist across app restarts on all iPhones and Android devices.
          </p>
        </div>
      </div>
    </div>
  );
};
