export type Platform = 'android' | 'ios' | 'procore' | 'aps';
export type AppArchitecture = 'webwrapper' | 'rebuilt_standalone';

export interface AppConfig {
  platform: Platform;
  appArchitecture?: AppArchitecture;
  appName: string;
  packageName: string; // Used as Application ID in Android, Bundle ID in iOS, App Slug in Procore/APS
  webUrl: string;
  themeColor: string;
  statusBarColor: string;
  enablePullToRefresh: boolean;
  enableFileUpload: boolean;
  enableDownloads: boolean;
  enableJsBridge: boolean;
  enableOfflineScreen: boolean;
  enableGeolocation: boolean;
  openExternalLinksInBrowser: boolean;
  keepScreenOn: boolean;
  enableZoomControls: boolean;
  cacheMode: 'LOAD_DEFAULT' | 'LOAD_CACHE_ELSE_NETWORK';
  enableAutoScreenOptimization?: boolean;
  // Custom App Logo (uploaded by user)
  logoDataUrl?: string;
  logoFileName?: string;
  logoBgColor?: string;
  // iOS Specific settings
  enableHaptics?: boolean;
  enableSwipeGestures?: boolean;
  // Procore Specific settings
  procoreEmbedLevel?: 'project' | 'company' | 'both';
  procoreCategory?: string;
  procoreOAuthScopes?: string[];
  procoreClientId?: string;
  // APS (Autodesk Platform Services) Specific settings
  apsHubType?: 'acc' | 'bim360' | 'both';
  apsCategory?: string;
  apsOAuthScopes?: string[];
  apsClientId?: string;
}

export interface GeneratedFile {
  path: string;
  name: string;
  language: string;
  content: string;
  category: 'kotlin' | 'swift' | 'xml' | 'plist' | 'gradle' | 'config' | 'doc' | 'json' | 'javascript' | 'typescript' | 'markdown';
  description: string;
}

