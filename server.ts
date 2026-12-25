import express from 'express';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { exec } from 'child_process';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '20mb' }));

// Initialize Gemini client on the server side
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const SYSTEM_INSTRUCTION = `You are the SiteFocus Mobile App Specialist AI Assistant (Dual Android & Apple iOS).
Your mission is to help developers and creators seamlessly wrap web applications (especially WeWeb, Vue, React, Bubble, or standard SPAs with Xano databases) into native Android Studio and Apple Xcode projects using WebView / WKWebView.

You have deep technical expertise in:
1. Apple iOS & Xcode Architecture:
   - SwiftUI with UIViewRepresentable wrapping WKWebView.
   - WKWebsiteDataStore.default() for persistent cookies and localStorage (ensures Xano JWT auth tokens persist across app launches).
   - Apple App Store Review Guideline 4.2 ("Minimum Functionality"): how to pass app review by providing native offline recovery screens, native pull-to-refresh (UIRefreshControl), haptics, and native file upload handlers.
   - TestFlight distribution (up to 10,000 testers with zero App Store review) and App Store Connect release workflow.
   - Info.plist privacy descriptions (NSCameraUsageDescription, NSPhotoLibraryUsageDescription).
   - Safe-area insets (env(safe-area-inset-top), env(safe-area-inset-bottom)) for iPhone Dynamic Island and home indicator.
2. Android Studio (Ladybug, Koala, Jellyfish, Iguana) Gradle configuration:
   - Kotlin DSL (build.gradle.kts), AndroidX dependencies, Target SDK 35 (Android 15), Min SDK 24.
   - DOM Storage (settings.domStorageEnabled = true) and cookie management (CookieManager.setAcceptThirdPartyCookies) for Xano auth.
   - Modern Back navigation (OnBackPressedCallback with webView.canGoBack()).
   - File & Camera upload integration (WebChromeClient.onShowFileChooser).
   - Direct APK Sideloading vs. Google Play Store publishing.
3. WeWeb & Xano Specific Nuances:
   - Single Page App routing (history.pushState).
   - Xano JWT Bearer token storage in localStorage / cookies.
   - CORS and external database communication.
   - Disabling default browser tap highlights (* { -webkit-tap-highlight-color: transparent; }).

Tone & Style:
- Direct, friendly, authoritative, and practical.
- When answering issues, explain the root cause in 1-2 sentences, then provide the exact code or steps to fix it.
- Format code snippets cleanly with file path headers (e.g. \`WebViewWrapper.swift\`, \`Info.plist\`, \`MainActivity.kt\`, or \`build.gradle.kts\`).
- If an issue is related to WeWeb settings, mention both the WeWeb editor step and the mobile project code.`;

// API endpoint for multi-turn chat
app.post('/api/chat', async (req, res) => {
  try {
    const { messages, model = 'gemini-3.5-flash' } = req.body;

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: 'Messages array is required.' });
    }

    // Map messages to Gemini API contents structure
    const contents = messages.map((m: { role: string; content: string }) => ({
      role: m.role === 'assistant' || m.role === 'model' ? 'model' : 'user',
      parts: [{ text: m.content }],
    }));

    // Selected model from allowed models (gemini-3.5-flash for general, gemini-3.1-flash-lite for fast)
    const validModels = ['gemini-3.5-flash', 'gemini-3.1-flash-lite'];
    const selectedModel = validModels.includes(model) ? model : 'gemini-3.5-flash';

    const response = await ai.models.generateContent({
      model: selectedModel,
      contents,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.7,
      },
    });

    const reply = response.text || 'I could not generate a response. Please try again.';
    return res.json({ reply });
  } catch (error: any) {
    console.error('Gemini API Error:', error);
    return res.status(500).json({
      error: error.message || 'An error occurred while contacting the AI assistant.',
    });
  }
});

// Route to download precompiled APK directly
app.get(['/sitefocus.apk', '/download/sitefocus.apk', '/api/download-apk', '/api/apk-binary'], (req, res) => {
  const possiblePaths = [
    path.resolve('public/sitefocus.apk'),
    '/tmp/sitefocus-apk-build/app/build/outputs/apk/debug/app-debug.apk',
    '/tmp/test-project/app/build/outputs/apk/debug/app-debug.apk',
  ];

  for (const apkPath of possiblePaths) {
    if (fs.existsSync(apkPath)) {
      const stat = fs.statSync(apkPath);
      const isBinaryApi = req.path === '/api/apk-binary';
      res.setHeader(
        'Content-Type',
        isBinaryApi ? 'application/octet-stream' : 'application/vnd.android.package-archive'
      );
      res.setHeader('Content-Length', String(stat.size));
      res.setHeader('Cache-Control', 'no-store');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Content-Disposition', 'attachment; filename="sitefocus.apk"');
      return res.sendFile(apkPath);
    }
  }

  return res.status(404).json({ error: 'APK is not compiled on this server.' });
});

// Route to check status of the compiled APK
app.get('/api/apk-status', (req, res) => {
  const possiblePaths = [
    path.resolve('public/sitefocus.apk'),
    '/tmp/sitefocus-apk-build/app/build/outputs/apk/debug/app-debug.apk',
    '/tmp/test-project/app/build/outputs/apk/debug/app-debug.apk',
  ];

  for (const p of possiblePaths) {
    if (fs.existsSync(p)) {
      const stats = fs.statSync(p);
      return res.json({
        available: true,
        sizeBytes: stats.size,
        sizeMb: (stats.size / (1024 * 1024)).toFixed(2),
        downloadUrl: '/sitefocus.apk',
        filename: 'sitefocus.apk',
        targetPackage: 'com.sitefocus.app',
        sdkVersion: 34,
      });
    }
  }

  return res.json({ available: false });
});

// Route to persist uploaded & resized app icons directly into workspace repo folders
app.post('/api/apply-logo', (req, res) => {
  try {
    const { assets, logoBgColor = '#FFFFFF', targetScope = 'webwrapper' } = req.body as {
      assets?: Array<{ path: string; base64: string }>;
      logoBgColor?: string;
      targetScope?: 'webwrapper' | 'rebuilt_standalone';
    };

    if (!Array.isArray(assets) || assets.length === 0 || assets.length > 60) {
      return res.status(400).json({ error: 'Invalid assets payload.' });
    }

    const basePrefix = targetScope === 'rebuilt_standalone' ? 'sitefocus-standalone-rebuilt' : '.';
    const allowedRoots =
      targetScope === 'rebuilt_standalone'
        ? [
            path.resolve(basePrefix, 'ios/Assets.xcassets'),
            path.resolve(basePrefix, 'android/app/src/main/res'),
            path.resolve(basePrefix, 'web-procore/assets'),
            path.resolve(basePrefix, 'web-aps/assets'),
          ]
        : [
            path.resolve('ios/Assets.xcassets'),
            path.resolve('android/app/src/main/res'),
            path.resolve('procore/assets'),
            path.resolve('aps/assets'),
          ];

    const writtenPaths: string[] = [];
    for (const asset of assets) {
      if (!asset.path || !asset.base64 || typeof asset.path !== 'string' || typeof asset.base64 !== 'string') {
        continue;
      }
      // Strictly allow .png filenames only and resolve inside allowedRoots
      let normalizedRel = path.normalize(asset.path).replace(/^(\.\.(\/|\\|$))+/, '');
      if (!normalizedRel.endsWith('.png')) continue;

      if (targetScope === 'rebuilt_standalone') {
        if (normalizedRel.startsWith('procore/')) {
          normalizedRel = `web-${normalizedRel}`;
        } else if (normalizedRel.startsWith('aps/')) {
          normalizedRel = `web-${normalizedRel}`;
        }
      }

      const resolvedTarget = path.resolve(basePrefix, normalizedRel);
      const isAllowed = allowedRoots.some(
        (root) => resolvedTarget.startsWith(root + path.sep) || resolvedTarget === root
      );
      if (!isAllowed) {
        return res.status(403).json({ error: `Disallowed target path: ${asset.path}` });
      }

      fs.mkdirSync(path.dirname(resolvedTarget), { recursive: true });
      fs.writeFileSync(resolvedTarget, Buffer.from(asset.base64, 'base64'));
      writtenPaths.push(normalizedRel);
    }

    // Update Android adaptive icon XMLs to point to the foreground PNG
    const hasAndroidAdaptive = writtenPaths.some((p) => p.includes('ic_launcher_foreground_img.png'));
    if (hasAndroidAdaptive) {
      const safeColor = /^#[0-9A-Fa-f]{6}$/.test(logoBgColor) ? logoBgColor : '#FFFFFF';
      const resDir = path.resolve(basePrefix, 'android/app/src/main/res');
      fs.mkdirSync(path.join(resDir, 'drawable'), { recursive: true });
      fs.mkdirSync(path.join(resDir, 'mipmap-anydpi-v26'), { recursive: true });

      fs.writeFileSync(
        path.join(resDir, 'drawable/ic_launcher_background.xml'),
        `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <path
        android:fillColor="${safeColor}"
        android:pathData="M0,0h108v108h-108z"/>
</vector>
`
      );

      const adaptiveXml = `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@drawable/ic_launcher_background"/>
    <foreground android:drawable="@drawable/ic_launcher_foreground_img"/>
</adaptive-icon>
`;
      fs.writeFileSync(path.join(resDir, 'mipmap-anydpi-v26/ic_launcher.xml'), adaptiveXml);
      fs.writeFileSync(path.join(resDir, 'mipmap-anydpi-v26/ic_launcher_round.xml'), adaptiveXml);
    }

    return res.json({ success: true, count: writtenPaths.length, files: writtenPaths });
  } catch (error: any) {
    console.error('Apply logo error:', error);
    return res.status(500).json({ error: error.message || 'Failed to apply logo files.' });
  }
});

async function startServer() {
  if (process.env.NODE_ENV === 'production') {
    app.use(express.static('dist'));
    app.get('*', (req, res) => {
      res.sendFile(path.resolve('dist/index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
