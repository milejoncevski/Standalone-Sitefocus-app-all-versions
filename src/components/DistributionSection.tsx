import React, { useState, useEffect, useRef } from 'react';
import QRCode from 'qrcode';
import {
  Smartphone,
  ShieldCheck,
  Download,
  Share2,
  CheckCircle2,
  XCircle,
  HelpCircle,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Zap,
  Cpu,
  Layers,
  ArrowRight,
  QrCode,
  Copy,
  Check,
  Link,
  FileDown,
  Building2,
  Image as ImageIcon,
  Monitor,
  Tablet
} from 'lucide-react';
import { AppConfig } from '../types';
import {
  APP_STORE_ASSETS,
  STANDALONE_APP_STORE_ASSETS,
  downloadAppStoreAssetsZip,
} from '../utils/appStoreAssets';
import { downloadPrebuiltApk } from '../utils/apkDownload';

interface DistributionSectionProps {
  config: AppConfig;
}

export const DistributionSection: React.FC<DistributionSectionProps> = ({ config }) => {
  const [selectedBrand, setSelectedBrand] = useState<'samsung' | 'pixel' | 'xiaomi'>('samsung');

  // QR Code Generation State
  const defaultApkUrl = typeof window !== 'undefined'
    ? `${window.location.origin}/sitefocus.apk`
    : `${config.webUrl.replace(/\/$/, '')}/download/${config.appName.toLowerCase().replace(/\s+/g, '_')}.apk`;
  const defaultIosUrl = `https://testflight.apple.com/join/sitefocus`;
  const [qrMode, setQrMode] = useState<'apk' | 'testing' | 'custom'>('apk');
  const [customUrl, setCustomUrl] = useState<string>('');
  const [qrColorStyle, setQrColorStyle] = useState<'brand' | 'dark'>('brand');
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [isExportingMediaZip, setIsExportingMediaZip] = useState<boolean>(false);
  const [isDownloadingApk, setIsDownloadingApk] = useState<boolean>(false);
  const [apkError, setApkError] = useState<string | null>(null);
  const [mediaFilter, setMediaFilter] = useState<'all' | 'iphone' | 'ipad' | 'header'>('all');
  const [mediaEdition, setMediaEdition] = useState<'standalone' | 'webwrapper'>(
    config.appArchitecture === 'rebuilt_standalone' ? 'standalone' : 'webwrapper'
  );

  useEffect(() => {
    setMediaEdition(config.appArchitecture === 'rebuilt_standalone' ? 'standalone' : 'webwrapper');
  }, [config.appArchitecture]);

  const isIos = config.platform === 'ios';
  const isProcore = config.platform === 'procore';

  const defaultProcoreUrl = 'https://marketplace.procore.com';

  // Active URL to encode in the QR code
  const activeQrUrl = qrMode === 'apk'
    ? (isProcore ? config.webUrl : isIos ? defaultIosUrl : defaultApkUrl)
    : qrMode === 'testing'
    ? config.webUrl
    : customUrl || (isProcore ? config.webUrl : isIos ? defaultIosUrl : defaultApkUrl);

  useEffect(() => {
    const generateQr = async () => {
      try {
        const darkColor = qrColorStyle === 'brand' ? (isProcore ? '#F15D22' : config.themeColor) : '#0F172A';
        const url = await QRCode.toDataURL(activeQrUrl, {
          width: 320,
          margin: 2,
          color: {
            dark: darkColor,
            light: '#FFFFFF',
          },
          errorCorrectionLevel: 'M',
        });
        setQrDataUrl(url);
      } catch (err) {
        console.error('Error generating QR code:', err);
      }
    };
    generateQr();
  }, [activeQrUrl, qrColorStyle, config.themeColor, isProcore]);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(activeQrUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleDownloadQrPng = () => {
    if (!qrDataUrl) return;
    const a = document.createElement('a');
    a.href = qrDataUrl;
    a.download = `${config.appName.toLowerCase().replace(/\s+/g, '_')}_install_qr.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleDownloadMediaKitZip = async () => {
    try {
      setIsExportingMediaZip(true);
      await downloadAppStoreAssetsZip(mediaEdition);
    } catch (err) {
      console.error('Failed to bundle App Store media ZIP:', err);
    } finally {
      setIsExportingMediaZip(false);
    }
  };

  const activeMediaKit = mediaEdition === 'standalone' ? STANDALONE_APP_STORE_ASSETS : APP_STORE_ASSETS;
  const filteredAppStoreAssets = mediaFilter === 'all'
    ? activeMediaKit
    : activeMediaKit.filter((item) => item.category === mediaFilter);

  return (
    <div className="space-y-6">
      {/* Hero Overview */}
      <div className="pb-3 border-b border-slate-200">
        <h2 className="text-base font-semibold text-slate-900 flex items-center gap-2">
          {isProcore ? (
            <Building2 className="w-4 h-4 text-orange-600" />
          ) : (
            <Smartphone className="w-4 h-4 text-indigo-600" />
          )}
          {isProcore
            ? 'Procore App Marketplace Distribution & Deployment'
            : isIos
            ? 'Apple iOS Distribution: TestFlight & App Store'
            : 'Device Compatibility & Sideloading (No Play Store Required)'}
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          {isProcore
            ? 'How Procore Company Administrators install SiteFocus across enterprise construction projects with one-click approval.'
            : isIos
            ? 'How to install SiteFocus on any iPhone or iPad via TestFlight (no full store review) or publish to the Apple App Store.'
            : 'Answers to whether this app can run on any device and how to install it without publishing to Google Play.'}
        </p>
      </div>

      {/* Procore Distribution Highlight Card */}
      {isProcore && (
        <div className="p-4 rounded-2xl bg-gradient-to-r from-orange-50 via-amber-50 to-orange-50 border border-orange-300 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-orange-600 text-white flex items-center justify-center shrink-0 shadow-sm">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-orange-950 uppercase tracking-wide">
                  Zero End-User Installation Required
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-orange-600 text-white">
                  Enterprise Cloud Distribution
                </span>
              </div>
              <p className="text-xs text-slate-700 mt-1 leading-relaxed">
                Unlike mobile app stores where every user must download an app, Procore Marketplace apps are enabled once by a General Contractor or Company Admin. It immediately appears in the <strong>Project Tools</strong> dropdown for all project engineers, superintendents, and subcontractors on both Procore Web and Procore Mobile!
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Prebuilt WebWrapper APK Banner (Android WebWrapper Only) */}
      {config.platform === 'android' && config.appArchitecture !== 'rebuilt_standalone' && (
        <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-50 via-teal-50 to-indigo-50 border border-emerald-300 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-sm">
              <Zap className="w-5 h-5 fill-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-emerald-950 uppercase tracking-wide">
                  Verified WebWrapper APK Package Available
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-600 text-white">
                  v1.1.0 Screen-Optimized
                </span>
              </div>
              <p className="text-xs text-slate-700 mt-1 leading-relaxed">
                Includes automatic universal screen-fitting engine: forces responsive viewport, auto-scales layouts to any aspect ratio (compact phones, flagships, foldables, tablets), and handles safe-area punch-holes/gesture pills without requiring manual layout adjustments.
              </p>
              {apkError && <p className="text-xs text-rose-600 font-semibold mt-1">{apkError}</p>}
            </div>
          </div>

          <button
            type="button"
            disabled={isDownloadingApk}
            onClick={async () => {
              try {
                setApkError(null);
                setIsDownloadingApk(true);
                await downloadPrebuiltApk('sitefocus-webwrapper.apk');
              } catch (err) {
                setApkError(err instanceof Error ? err.message : 'APK download failed');
              } finally {
                setIsDownloadingApk(false);
              }
            }}
            className="shrink-0 px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 shadow-sm hover:shadow transition-all text-center flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            {isDownloadingApk ? 'Downloading APK...' : 'Download WebWrapper APK (4.9 MB)'}
          </button>
        </div>
      )}

      {/* Apple App Store Screenshots & Marketing Media Kit */}
      <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-slate-900 text-teal-400 flex items-center justify-center">
                <ImageIcon className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  {mediaEdition === 'standalone'
                    ? 'Standalone Apple App Store Screenshots, Header & Search Assets'
                    : 'Apple App Store Screenshots, Header & Search Assets (WebWrapper)'}
                </h3>
                <p className="text-[11px] text-slate-500">
                  24-bit RGB PNGs (no alpha channel) saved in <code className="text-slate-700">{mediaEdition === 'standalone' ? 'public/downloads/standalone-ios/' : 'public/appstore-assets/'}</code> for iPhone Dynamic Island, 13-inch iPad &amp; Search.
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div className="inline-flex rounded-lg bg-slate-100 p-0.5 border border-slate-200">
              <button
                type="button"
                onClick={() => setMediaEdition('standalone')}
                className={`px-2.5 py-1.5 rounded-md text-[11px] font-semibold transition-colors ${
                  mediaEdition === 'standalone'
                    ? 'bg-teal-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Standalone Apple (10)
              </button>
              <button
                type="button"
                onClick={() => setMediaEdition('webwrapper')}
                className={`px-2.5 py-1.5 rounded-md text-[11px] font-semibold transition-colors ${
                  mediaEdition === 'webwrapper'
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                WebWrapper (10)
              </button>
            </div>

            <button
              type="button"
              onClick={handleDownloadMediaKitZip}
              disabled={isExportingMediaZip}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 shadow-xs transition-all disabled:opacity-50"
            >
              <Download className="w-3.5 h-3.5 text-teal-400" />
              {isExportingMediaZip
                ? 'Packing Media Kit...'
                : mediaEdition === 'standalone'
                ? 'Download Standalone Assets (.ZIP)'
                : 'Download All 10 Assets (.ZIP)'}
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {([
            { id: 'all', label: 'All Assets (10)' },
            { id: 'iphone', label: 'iPhone Dynamic Island (1206×2622 / 1179×2556)' },
            { id: 'ipad', label: '13-inch iPad (2064×2752 / 2752×2064 / 2048×2732)' },
            { id: 'header', label: 'Header & Search (5244×2950 / 3840×1646 / 3840×2560)' },
          ] as const).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setMediaFilter(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-colors ${
                mediaFilter === tab.id
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredAppStoreAssets.map((asset) => (
            <div
              key={asset.id}
              className="rounded-xl border border-slate-200 bg-slate-50/70 overflow-hidden flex flex-col justify-between"
            >
              <div className="aspect-[16/10] bg-slate-950 flex items-center justify-center p-2 overflow-hidden">
                <img
                  src={asset.url}
                  alt={asset.title}
                  loading="lazy"
                  className="max-h-full max-w-full object-contain rounded shadow-sm"
                />
              </div>
              <div className="p-3 space-y-2 bg-white border-t border-slate-100">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-900 truncate">
                      {asset.title}
                    </span>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 shrink-0">
                      {asset.dimensions}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5 flex items-center gap-1">
                    {asset.category === 'iphone' ? (
                      <Smartphone className="w-3 h-3 text-indigo-500" />
                    ) : asset.category === 'ipad' ? (
                      <Tablet className="w-3 h-3 text-teal-600" />
                    ) : (
                      <Monitor className="w-3 h-3 text-slate-600" />
                    )}
                    <span>{asset.slotLabel}</span>
                  </p>
                </div>

                <a
                  href={asset.url}
                  download={asset.fileName}
                  className="w-full py-1.5 px-3 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-[11px] font-semibold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Download className="w-3 h-3" />
                  Download PNG
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* QR Code Sideloading Generator Card */}
      <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <QrCode className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-bold text-slate-900">
                {isIos ? 'iPhone Instant Install / Preview QR Code' : 'Quick Install QR Code Generator'}
              </h3>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              {isIos
                ? 'Point your iPhone camera at this QR code to join via TestFlight or open the testing link in mobile Safari.'
                : 'Point any Android camera at this QR code to download the APK or open the testing link directly on your phone.'}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleDownloadQrPng}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              Download QR (.PNG)
            </button>
            <button
              onClick={handleCopyLink}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-white transition-all shadow-xs"
              style={{ backgroundColor: config.themeColor }}
            >
              {copiedLink ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  Copied Link!
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  Copy Link
                </>
              )}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          {/* Left Column: QR Code Display Frame */}
          <div className="md:col-span-5 flex flex-col items-center justify-center p-4 bg-slate-50/80 rounded-xl border border-slate-200/80">
            <div className="relative p-3 bg-white rounded-xl shadow-xs border border-slate-200 flex flex-col items-center">
              {qrDataUrl ? (
                <img
                  src={qrDataUrl}
                  alt={`Scan QR code for ${config.appName}`}
                  className="w-52 h-52 object-contain"
                />
              ) : (
                <div className="w-52 h-52 flex items-center justify-center text-xs text-slate-400">
                  Generating QR...
                </div>
              )}
              <div className="mt-2 text-center">
                <span className="text-xs font-bold text-slate-900 block truncate max-w-[200px]">
                  {config.appName}
                </span>
                <span className="text-[10px] text-slate-500 font-mono">
                  {qrMode === 'apk' ? 'APK Direct Download' : qrMode === 'testing' ? 'Web Testing Link' : 'Custom Sideload Link'}
                </span>
              </div>
            </div>

            {config.platform === 'android' && config.appArchitecture !== 'rebuilt_standalone' && (
              <a
                href="/sitefocus.apk"
                download="sitefocus.apk"
                className="mt-3 inline-flex items-center justify-center gap-1.5 w-full py-2 px-3 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-lg shadow-xs transition-colors"
              >
                <FileDown className="w-3.5 h-3.5" />
                <span>Download Built APK (5.2 MB)</span>
              </a>
            )}

            <p className="text-[11px] text-slate-500 mt-2 text-center max-w-[240px]">
              {isIos
                ? 'Scan with iPhone camera to open TestFlight beta invitation.'
                : 'Scan with camera on Samsung, Pixel, Xiaomi, or tap button above to install directly.'}
            </p>
          </div>

          {/* Right Column: Configuration & Controls */}
          <div className="md:col-span-7 space-y-4">
            {/* Mode Selector */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-2">
                QR Code Target Link:
              </label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setQrMode('apk')}
                  className={`px-3 py-2 rounded-lg text-xs font-medium text-left border transition-all ${
                    qrMode === 'apk'
                      ? 'border-indigo-600 bg-indigo-50/50 text-indigo-900 shadow-xs'
                      : 'border-slate-200 text-slate-600 hover:border-slate-300 bg-white'
                  }`}
                >
                  <span className="block font-semibold">{isIos ? 'TestFlight Link' : 'Pre-Compiled APK'}</span>
                  <span className="text-[10px] text-slate-500 block truncate">{isIos ? 'Instant iOS testing' : 'Live sitefocus.apk (5.2M)'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setQrMode('testing')}
                  className={`px-3 py-2 rounded-lg text-xs font-medium text-left border transition-all ${
                    qrMode === 'testing'
                      ? 'border-indigo-600 bg-indigo-50/50 text-indigo-900 shadow-xs'
                      : 'border-slate-200 text-slate-600 hover:border-slate-300 bg-white'
                  }`}
                >
                  <span className="block font-semibold">Live Web App</span>
                  <span className="text-[10px] text-slate-500 block truncate">Mobile responsive</span>
                </button>

                <button
                  type="button"
                  onClick={() => setQrMode('custom')}
                  className={`px-3 py-2 rounded-lg text-xs font-medium text-left border transition-all ${
                    qrMode === 'custom'
                      ? 'border-indigo-600 bg-indigo-50/50 text-indigo-900 shadow-xs'
                      : 'border-slate-200 text-slate-600 hover:border-slate-300 bg-white'
                  }`}
                >
                  <span className="block font-semibold">Custom URL</span>
                  <span className="text-[10px] text-slate-500 block truncate">Drive / Cloud</span>
                </button>
              </div>
            </div>

            {/* Link Preview / Custom Input */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center justify-between">
                <span>Encoded Destination URL:</span>
                <a
                  href={activeQrUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[11px] text-indigo-600 hover:underline flex items-center gap-1 font-normal"
                >
                  Test Link <ExternalLink className="w-3 h-3" />
                </a>
              </label>

              {qrMode === 'custom' ? (
                <input
                  type="url"
                  value={customUrl}
                  onChange={(e) => setCustomUrl(e.target.value)}
                  placeholder="https://drive.google.com/... or https://your-domain.com/app.apk"
                  className="w-full text-xs font-mono px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 bg-white"
                />
              ) : (
                <div className="flex items-center gap-2 p-2.5 bg-slate-50 rounded-lg border border-slate-200">
                  <Link className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="text-xs font-mono text-slate-700 truncate select-all">
                    {activeQrUrl}
                  </span>
                </div>
              )}
              <p className="text-[11px] text-slate-500 mt-1">
                {qrMode === 'apk'
                  ? 'Host your built APK at this URL path so users downloading via QR get the file instantly.'
                  : qrMode === 'testing'
                  ? 'Tests the live WeWeb responsive site on your mobile phone before installing.'
                  : 'Paste any Google Drive, Dropbox, Firebase App Distribution, or private server link.'}
              </p>
            </div>

            {/* Style Customizer */}
            <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
              <span className="text-xs text-slate-600">QR Code Color:</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setQrColorStyle('brand')}
                  className={`px-2.5 py-1 rounded text-xs font-medium flex items-center gap-1.5 transition-colors ${
                    qrColorStyle === 'brand'
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: config.themeColor }} />
                  Brand Color
                </button>
                <button
                  type="button"
                  onClick={() => setQrColorStyle('dark')}
                  className={`px-2.5 py-1 rounded text-xs font-medium flex items-center gap-1.5 transition-colors ${
                    qrColorStyle === 'dark'
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-900" />
                  Classic Black
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Direct Answers Highlight Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Card 1: Any Device? */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                {isIos ? 'Can it run on any Apple device?' : 'Can it run on any Android device?'}
              </h3>
              <span className="text-xs text-emerald-600 font-semibold">
                {isIos ? 'Yes — iPhone & iPad (iOS 16, 17, 18)' : 'Yes — 99.5%+ of all devices'}
              </span>
            </div>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            {isIos
              ? 'The project is built using standard SwiftUI and WKWebView targeting iOS 16.0+, compatible with all modern iPhones and iPads.'
              : 'The project is configured with minSdk = 24 (Android 7.0 Nougat) up to targetSdk = 35 (Android 15).'}
          </p>
          <ul className="text-xs text-slate-600 space-y-1.5 pl-1">
            {isIos ? (
              <>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  <span><strong>Supported Devices:</strong> iPhone 11 through iPhone 16 Pro Max, iPad Air, iPad Pro, and iPad mini.</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  <span><strong>Mac Support:</strong> Can run seamlessly on Apple Silicon Macs (M1/M2/M3/M4) as an iPad app.</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  <span><strong>Screen Adapters:</strong> Adapts automatically to Dynamic Island, home swipe indicator, and notch.</span>
                </li>
              </>
            ) : (
              <>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  <span><strong>Phones & Tablets:</strong> Samsung Galaxy, Google Pixel, Xiaomi, Motorola, OnePlus, Sony, Oppo, etc.</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  <span><strong>Form Factors:</strong> Standard screens, foldables (Galaxy Z Fold/Flip), tablets, and landscape displays.</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  <span><strong>Architectures:</strong> Supports ARM (arm64-v8a, armeabi-v7a) and x86_64 emulators out of the box.</span>
                </li>
              </>
            )}
          </ul>
        </div>

        {/* Card 2: Store Required? */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Zap className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                {isIos ? 'Is the Apple App Store required?' : 'Is Google Play Store required?'}
              </h3>
              <span className="text-xs text-indigo-600 font-semibold">
                {isIos ? 'No for Testing (TestFlight gives 10k users)' : 'No — Direct APK Sideloading'}
              </span>
            </div>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            {isIos
              ? 'Apple does not allow raw APK-style file sideloading from browsers, but offers flexible non-store distribution methods:'
              : 'Unlike iOS where installation outside the App Store is heavily restricted, Android allows direct APK installation (sideloading) on every single phone.'}
          </p>
          <ul className="text-xs text-slate-600 space-y-1.5 pl-1">
            {isIos ? (
              <>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                  <span><strong>TestFlight:</strong> Share an invite link with up to 10,000 testers. No full App Store review needed.</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                  <span><strong>Direct Cable (Xcode):</strong> Connect your iPhone to Mac with USB and run the app for free with personal Apple ID.</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                  <span><strong>App Store Public Release:</strong> Requires $99/year Apple Developer account and 24-48h review.</span>
                </li>
              </>
            ) : (
              <>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                  <span>No Google Play Developer account ($25 fee) required.</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                  <span>No 14-day app review or approval waiting period.</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                  <span>Host the APK directly on your website, Google Drive, or send via WhatsApp/Email.</span>
                </li>
              </>
            )}
          </ul>
        </div>
      </div>

      {/* Comparison: Sideloading (APK) vs Google Play Store */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="px-5 py-4 bg-slate-50/80 border-b border-slate-200">
          <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
            Comparison: Direct APK Distribution vs. Google Play Store
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Feature</th>
                <th className="py-3 px-4 text-indigo-700 bg-indigo-50/30">Direct APK (Sideloading)</th>
                <th className="py-3 px-4">Google Play Store</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              <tr>
                <td className="py-3 px-4 font-medium text-slate-900">Cost</td>
                <td className="py-3 px-4 text-emerald-700 font-semibold bg-indigo-50/10">100% Free forever</td>
                <td className="py-3 px-4">$25 one-time registration fee</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-medium text-slate-900">Approval Delay</td>
                <td className="py-3 px-4 text-emerald-700 font-semibold bg-indigo-50/10">Instant (immediate install)</td>
                <td className="py-3 px-4">1 to 7 days review time</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-medium text-slate-900">How Users Install</td>
                <td className="py-3 px-4 bg-indigo-50/10">Tap link &rarr; Download &rarr; Tap &quot;Install&quot;</td>
                <td className="py-3 px-4">Search Play Store &rarr; Tap &quot;Install&quot;</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-medium text-slate-900">Security Warning Prompt</td>
                <td className="py-3 px-4 bg-indigo-50/10">Prompts &quot;Allow installation from this source&quot; once</td>
                <td className="py-3 px-4">Clean one-tap install via Google Play Protect</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-medium text-slate-900">Automatic Updates</td>
                <td className="py-3 px-4 bg-indigo-50/10">
                  <span className="text-emerald-700 font-medium">Automatic for Web UI!</span> Because it is a WebView, any change you publish in WeWeb appears instantly without reinstalling the APK.
                </td>
                <td className="py-3 px-4">Automatic background updates for native changes via Google Play</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-medium text-slate-900">Target Audience</td>
                <td className="py-3 px-4 bg-indigo-50/10">Internal teams, clients, beta testers, direct website visitors</td>
                <td className="py-3 px-4">Global public audience discovering via search</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Step-by-Step Guide: How to Generate Standalone APK in Android Studio */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 shadow-xs">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div>
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Download className="w-4 h-4 text-indigo-600" />
              How to Build an Installable APK in 30 Seconds (Android Studio)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              You do not need to sign certificates or configure Google Play to test or distribute your app.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <span className="text-[11px] font-mono font-bold text-indigo-600">STEP 1</span>
            <h4 className="text-xs font-semibold text-slate-900">Open Build Menu</h4>
            <p className="text-xs text-slate-600">
              In Android Studio top menu bar, click on:
              <br />
              <code className="text-indigo-700 font-medium bg-white px-1.5 py-0.5 rounded border border-slate-200 mt-1 inline-block">
                Build &rarr; Build Bundle(s) / APK(s) &rarr; Build APK(s)
              </code>
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <span className="text-[11px] font-mono font-bold text-indigo-600">STEP 2</span>
            <h4 className="text-xs font-semibold text-slate-900">Wait for Build (15s)</h4>
            <p className="text-xs text-slate-600">
              Gradle will compile the APK. When completed, a notification appears at the bottom-right:
              <br />
              <span className="text-emerald-700 font-medium bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200 mt-1 inline-block">
                &quot;APK(s) generated successfully&quot;
              </span>
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <span className="text-[11px] font-mono font-bold text-indigo-600">STEP 3</span>
            <h4 className="text-xs font-semibold text-slate-900">Locate & Share File</h4>
            <p className="text-xs text-slate-600">
              Click the blue <strong>locate</strong> link. Your ready-to-install APK file is located in:
              <br />
              <code className="text-slate-800 text-[11px] bg-white px-1.5 py-0.5 rounded border border-slate-200 mt-1 inline-block truncate max-w-full">
                app/build/outputs/apk/debug/app-debug.apk
              </code>
            </p>
          </div>
        </div>
      </div>

      {/* Brand Specific Installation Instructions */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 shadow-xs">
        <h3 className="text-sm font-bold text-slate-900">
          How End Users Install Your APK on Their Phones (By Brand)
        </h3>
        <p className="text-xs text-slate-500">
          When a user opens your APK file, Android shows a security safety prompt asking for one-time permission. Here is what they see:
        </p>

        {/* Brand Tabs */}
        <div className="flex gap-2 border-b border-slate-100 pb-2">
          <button
            onClick={() => setSelectedBrand('samsung')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              selectedBrand === 'samsung'
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-600 hover:text-slate-900'
            }`}
          >
            Samsung Galaxy (OneUI)
          </button>
          <button
            onClick={() => setSelectedBrand('pixel')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              selectedBrand === 'pixel'
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-600 hover:text-slate-900'
            }`}
          >
            Google Pixel / Motorola / Sony (Clean Android)
          </button>
          <button
            onClick={() => setSelectedBrand('xiaomi')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              selectedBrand === 'xiaomi'
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-600 hover:text-slate-900'
            }`}
          >
            Xiaomi / Redmi (MIUI / HyperOS)
          </button>
        </div>

        {selectedBrand === 'samsung' && (
          <div className="text-xs text-slate-600 space-y-2 p-3 bg-slate-50 rounded-xl">
            <p><strong>1. Download:</strong> The user taps your APK link in Chrome or My Files.</p>
            <p><strong>2. Prompt:</strong> Samsung displays <em>&quot;For your security, your phone is not allowed to install unknown apps from this source.&quot;</em></p>
            <p><strong>3. Action:</strong> The user taps <strong>Settings</strong> &rarr; flips the toggle switch <strong>&quot;Allow from this source&quot;</strong> to ON &rarr; taps <strong>Install</strong>.</p>
            <p><strong>4. Done:</strong> The SiteFocus app icon appears on their home screen!</p>
          </div>
        )}

        {selectedBrand === 'pixel' && (
          <div className="text-xs text-slate-600 space-y-2 p-3 bg-slate-50 rounded-xl">
            <p><strong>1. Download:</strong> The user downloads the APK in Chrome or receives it in WhatsApp/Telegram.</p>
            <p><strong>2. Prompt:</strong> Pixel displays a dialog asking <em>&quot;Do you want to install this app?&quot;</em> or <em>&quot;File might be harmful. Do you want to download anyway?&quot;</em></p>
            <p><strong>3. Action:</strong> User taps <strong>Download anyway</strong> &rarr; taps <strong>Open</strong> &rarr; taps <strong>Install</strong>.</p>
            <p><strong>4. Done:</strong> The app opens immediately with full native capabilities.</p>
          </div>
        )}

        {selectedBrand === 'xiaomi' && (
          <div className="text-xs text-slate-600 space-y-2 p-3 bg-slate-50 rounded-xl">
            <p><strong>1. Download:</strong> User taps the APK file in Downloads or File Manager.</p>
            <p><strong>2. Prompt:</strong> HyperOS shows a security verification countdown screen.</p>
            <p><strong>3. Action:</strong> User checks <em>&quot;I am aware of the possible risks&quot;</em> &rarr; taps <strong>OK</strong> &rarr; taps <strong>Install</strong>.</p>
            <p><strong>4. Done:</strong> Ready to use.</p>
          </div>
        )}
      </div>

      {/* Massive Advantage of WeWeb in a WebView Wrapper */}
      <div className="p-4 rounded-xl bg-indigo-50/70 border border-indigo-200/80 flex items-start gap-3 text-xs text-indigo-950">
        <Sparkles className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <span className="font-semibold text-indigo-900">
            Huge Advantage: Instant Over-The-Air (OTA) Updates
          </span>
          <p className="text-indigo-900/90 leading-relaxed">
            Because this Android app wraps your live WeWeb application (<code className="bg-indigo-100/80 px-1 rounded">{config.webUrl}</code>), whenever you publish changes, fix bugs, or add features in WeWeb, **every user who has the APK installed automatically sees the updates the next time they open the app**! You do not need to rebuild the APK or ask users to download an update unless you want to modify native Android permissions.
          </p>
        </div>
      </div>
    </div>
  );
};
