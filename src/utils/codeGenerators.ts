import { AppConfig, GeneratedFile } from '../types';

export function generateAllFiles(config: AppConfig): GeneratedFile[] {
  const packagePath = config.packageName.replace(/\./g, '/');

  const files: GeneratedFile[] = [
    {
      path: `app/src/main/java/${packagePath}/MainActivity.kt`,
      name: 'MainActivity.kt',
      language: 'kotlin',
      category: 'kotlin',
      description: 'Main activity handling WebView lifecycle, navigation, file uploads, and offline detection.',
      content: generateMainActivity(config),
    },
  ];

  if (config.enableJsBridge) {
    files.push({
      path: `app/src/main/java/${packagePath}/WebAppInterface.kt`,
      name: 'WebAppInterface.kt',
      language: 'kotlin',
      category: 'kotlin',
      description: 'JavaScript bridge enabling WeWeb to invoke native Android dialogs, toasts, and sharing.',
      content: generateWebAppInterface(config),
    });
  }

  files.push(
    {
      path: 'app/src/main/AndroidManifest.xml',
      name: 'AndroidManifest.xml',
      language: 'xml',
      category: 'xml',
      description: 'App manifest specifying Internet permissions, network states, and hardware acceleration.',
      content: generateAndroidManifest(config),
    },
    {
      path: 'app/src/main/res/layout/activity_main.xml',
      name: 'activity_main.xml',
      language: 'xml',
      category: 'xml',
      description: 'User interface layout with SwipeRefreshLayout, WebView, progress indicator, and error view.',
      content: generateActivityLayout(config),
    },
    {
      path: 'app/build.gradle.kts',
      name: 'app/build.gradle.kts',
      language: 'kotlin',
      category: 'gradle',
      description: 'Module-level build file configuring Android SDK 35, dependencies (SwipeRefreshLayout, Material).',
      content: generateAppBuildGradle(config),
    },
    {
      path: 'build.gradle.kts',
      name: 'build.gradle.kts',
      language: 'kotlin',
      category: 'gradle',
      description: 'Project-level Gradle build configuration with latest Android Gradle Plugin (AGP).',
      content: generateRootBuildGradle(),
    },
    {
      path: 'settings.gradle.kts',
      name: 'settings.gradle.kts',
      language: 'kotlin',
      category: 'gradle',
      description: 'Gradle repository configuration and project name definition.',
      content: generateSettingsGradle(config),
    },
    {
      path: 'app/src/main/res/values/strings.xml',
      name: 'strings.xml',
      language: 'xml',
      category: 'xml',
      description: 'App title and UI localized strings.',
      content: generateStringsXml(config),
    },
    {
      path: 'app/src/main/res/values/colors.xml',
      name: 'colors.xml',
      language: 'xml',
      category: 'xml',
      description: 'Color definitions matching your brand palette.',
      content: generateColorsXml(config),
    },
    {
      path: 'app/src/main/res/values/themes.xml',
      name: 'themes.xml',
      language: 'xml',
      category: 'xml',
      description: 'Android Material3 theme with status bar color styling.',
      content: generateThemesXml(config),
    },
    {
      path: 'app/proguard-rules.pro',
      name: 'proguard-rules.pro',
      language: 'pro',
      category: 'config',
      description: 'R8/ProGuard rules ensuring JavascriptInterface and WebView methods are not stripped.',
      content: generateProguardRules(config),
    },
    {
      path: 'gradle.properties',
      name: 'gradle.properties',
      language: 'properties',
      category: 'config',
      description: 'Gradle JVM daemon and AndroidX feature flags.',
      content: generateGradleProperties(),
    },
    {
      path: 'README.md',
      name: 'README.md',
      language: 'markdown',
      category: 'doc',
      description: 'Comprehensive step-by-step setup guide for Android Studio.',
      content: generateReadme(config),
    }
  );

  return files;
}

function generateMainActivity(config: AppConfig): string {
  return `package ${config.packageName}

import android.annotation.SuppressLint
import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.net.ConnectivityManager
import android.net.NetworkCapabilities
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.view.View
import android.webkit.*
import android.widget.Button
import android.widget.LinearLayout
import android.widget.ProgressBar
import android.widget.Toast
import androidx.activity.OnBackPressedCallback
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.app.AppCompatActivity
import androidx.core.view.ViewCompat
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
${config.enablePullToRefresh ? 'import androidx.swiperefreshlayout.widget.SwipeRefreshLayout\n' : ''}
${config.enableDownloads ? 'import android.app.DownloadManager\nimport android.os.Environment\n' : ''}

class MainActivity : AppCompatActivity() {

    private lateinit var webView: WebView
    private lateinit var progressBar: ProgressBar
    private lateinit var offlineLayout: View
    private lateinit var retryButton: Button
    ${config.enablePullToRefresh ? 'private lateinit var swipeRefreshLayout: SwipeRefreshLayout\n' : ''}

    ${
      config.enableFileUpload
        ? `// File chooser callback for <input type="file">
    private var filePathCallback: ValueCallback<Array<Uri>>? = null
    private val fileChooserLauncher = registerForActivityResult(
        ActivityResultContracts.StartActivityForResult()
    ) { result ->
        if (filePathCallback != null) {
            val dataUris: Array<Uri>? = when {
                result.resultCode == RESULT_OK && result.data?.data != null -> arrayOf(result.data!!.data!!)
                result.resultCode == RESULT_OK && result.data?.clipData != null -> {
                    val clipData = result.data!!.clipData!!
                    Array(clipData.itemCount) { i -> clipData.getItemAt(i).uri }
                }
                else -> null
            }
            filePathCallback?.onReceiveValue(dataUris)
            filePathCallback = null
        }
    }`
        : ''
    }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        ${config.keepScreenOn ? 'window.addFlags(android.view.WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)\n        ' : ''}
        // Edge-to-edge display with safe insets for cutouts, foldables, navigation bars, and IME keyboard
        WindowCompat.setDecorFitsSystemWindows(window, false)
        setContentView(R.layout.activity_main)

        val mainRoot = findViewById<View>(R.id.mainRoot)
        ViewCompat.setOnApplyWindowInsetsListener(mainRoot) { view, windowInsets ->
            val insets = windowInsets.getInsets(
                WindowInsetsCompat.Type.systemBars() or
                    WindowInsetsCompat.Type.displayCutout() or
                    WindowInsetsCompat.Type.ime()
            )
            view.setPadding(insets.left, insets.top, insets.right, insets.bottom)
            WindowInsetsCompat.CONSUMED
        }

        // Initialize UI components
        webView = findViewById(R.id.webView)
        progressBar = findViewById(R.id.progressBar)
        offlineLayout = findViewById(R.id.offlineLayout)
        retryButton = findViewById(R.id.retryButton)
        ${config.enablePullToRefresh ? 'swipeRefreshLayout = findViewById(R.id.swipeRefreshLayout)\n' : ''}

        setupWebViewSettings()
        setupClients()
        setupNavigationBackPress()

        ${
          config.enablePullToRefresh
            ? `// Setup pull to refresh
        swipeRefreshLayout.setColorSchemeResources(R.color.primary_brand)
        swipeRefreshLayout.setOnRefreshListener {
            if (isNetworkAvailable()) {
                webView.reload()
            } else {
                swipeRefreshLayout.isRefreshing = false
                showOfflineScreen()
            }
        }`
            : ''
        }

        retryButton.setOnClickListener {
            if (isNetworkAvailable()) {
                offlineLayout.visibility = View.GONE
                webView.visibility = View.VISIBLE
                webView.reload()
            } else {
                Toast.makeText(this, R.string.no_internet_toast, Toast.LENGTH_SHORT).show()
            }
        }

        ${
          config.enableDownloads
            ? `// Handle web file downloads natively
        webView.setDownloadListener { url, userAgent, contentDisposition, mimetype, _ ->
            try {
                val request = DownloadManager.Request(Uri.parse(url)).apply {
                    setMimeType(mimetype)
                    addRequestHeader("User-Agent", userAgent)
                    setDescription("Downloading file...")
                    setTitle(URLUtil.guessFileName(url, contentDisposition, mimetype))
                    setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED)
                    setDestinationInExternalPublicDir(
                        Environment.DIRECTORY_DOWNLOADS,
                        URLUtil.guessFileName(url, contentDisposition, mimetype)
                    )
                }
                val dm = getSystemService(Context.DOWNLOAD_SERVICE) as DownloadManager
                dm.enqueue(request)
                Toast.makeText(this, "Downloading file...", Toast.LENGTH_SHORT).show()
            } catch (e: Exception) {
                // Fallback to external browser if native download fails
                val intent = Intent(Intent.ACTION_VIEW, Uri.parse(url))
                startActivity(intent)
            }
        }`
            : ''
        }

        // Initial page load
        if (isNetworkAvailable()) {
            webView.loadUrl(getString(R.string.target_web_url))
        } else {
            showOfflineScreen()
        }
    }

    @SuppressLint("SetJavaScriptEnabled")
    private fun setupWebViewSettings() {
        val settings = webView.settings

        // Crucial for modern WeWeb (Vue/SPA) apps:
        settings.javaScriptEnabled = true
        settings.domStorageEnabled = true       // Enables localStorage and sessionStorage
        settings.databaseEnabled = true         // Enables IndexedDB
        settings.cacheMode = WebSettings.${config.cacheMode}

        // Viewport and responsiveness (Optimized for all screen sizes)
        settings.useWideViewPort = true
        settings.loadWithOverviewMode = true
        settings.layoutAlgorithm = WebSettings.LayoutAlgorithm.TEXT_AUTOSIZING
        settings.textZoom = 100
        settings.defaultTextEncodingName = "utf-8"
        settings.setSupportZoom(true)
        settings.builtInZoomControls = true
        settings.displayZoomControls = false

        // Media and popup handling
        settings.mediaPlaybackRequiresUserGesture = false
        settings.allowFileAccess = true
        settings.allowContentAccess = true

        // Enable third-party cookies (essential for WeWeb auth, Supabase, OAuth, embedded resources)
        val cookieManager = CookieManager.getInstance()
        cookieManager.setAcceptCookie(true)
        cookieManager.setAcceptThirdPartyCookies(webView, true)

        ${
          config.enableJsBridge
            ? `// Register JavaScript Interface
        webView.addJavascriptInterface(WebAppInterface(this), "AndroidBridge")`
            : ''
        }
    }

    private fun setupClients() {
        // Handles page loads, internal vs external navigation, and network errors
        webView.webViewClient = object : WebViewClient() {

            override fun onPageStarted(view: WebView?, url: String?, favicon: Bitmap?) {
                super.onPageStarted(view, url, favicon)
                progressBar.visibility = View.VISIBLE
            }

            override fun onPageFinished(view: WebView?, url: String?) {
                super.onPageFinished(view, url)
                progressBar.visibility = View.GONE
                ${config.enablePullToRefresh ? 'swipeRefreshLayout.isRefreshing = false\n' : ''}
                ${
                  config.enableAutoScreenOptimization !== false
                    ? `// Universal screen optimization: auto-scales layout to fit every display size without manual tweaks
                val screenOptScript = """
                    (function() {
                        try {
                            var vp = document.querySelector('meta[name=viewport]');
                            if (!vp) {
                                vp = document.createElement('meta');
                                vp.name = 'viewport';
                                document.head.appendChild(vp);
                            }
                            vp.content = 'width=device-width, initial-scale=1.0, minimum-scale=1.0, maximum-scale=5.0, user-scalable=yes, viewport-fit=cover';

                            var sid = 'sitefocus-screen-optimizer';
                            if (!document.getElementById(sid)) {
                                var st = document.createElement('style');
                                st.id = sid;
                                st.textContent = ':root{--safe-area-top:env(safe-area-inset-top,0px);--safe-area-bottom:env(safe-area-inset-bottom,0px);--safe-area-left:env(safe-area-inset-left,0px);--safe-area-right:env(safe-area-inset-right,0px)}html,body{max-width:100%;overflow-x:hidden;-webkit-text-size-adjust:100%;text-size-adjust:100%;margin:0;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px);padding-left:env(safe-area-inset-left,0px);padding-right:env(safe-area-inset-right,0px);-webkit-overflow-scrolling:touch;overflow-wrap:anywhere;word-wrap:break-word}*,*::before,*::after{box-sizing:border-box}img,video,canvas,svg{max-width:100%;height:auto}table,pre{max-width:100%;overflow-x:auto;display:block}';
                                (document.head || document.documentElement).appendChild(st);
                            }
                        } catch(e) {}
                    })();
                """.trimIndent()
                view?.evaluateJavascript(screenOptScript, null)
                `
                    : ''
                }
            }

            override fun shouldOverrideUrlLoading(view: WebView?, request: WebResourceRequest?): Boolean {
                val url = request?.url?.toString() ?: return false
                val targetHost = Uri.parse(getString(R.string.target_web_url)).host

                // Handle special URL schemes (mailto, tel, sms, whatsapp)
                if (url.startsWith("mailto:") || url.startsWith("tel:") || url.startsWith("sms:") || url.startsWith("whatsapp:")) {
                    try {
                        val intent = Intent(Intent.ACTION_VIEW, Uri.parse(url))
                        startActivity(intent)
                        return true
                    } catch (e: Exception) {
                        return false
                    }
                }

                // If URL belongs to the target domain, load in WebView
                val requestHost = Uri.parse(url).host
                if (targetHost != null && requestHost != null && requestHost.contains(targetHost)) {
                    return false
                }

                ${
                  config.openExternalLinksInBrowser
                    ? `// Open external websites in device browser / Custom Tabs
                try {
                    val browserIntent = Intent(Intent.ACTION_VIEW, Uri.parse(url))
                    startActivity(browserIntent)
                    return true
                } catch (e: Exception) {
                    return false
                }`
                    : 'return false'
                }
            }

            override fun onReceivedError(view: WebView?, request: WebResourceRequest?, error: WebResourceError?) {
                super.onReceivedError(view, request, error)
                // Only trigger error screen for main frame failure
                if (request?.isForMainFrame == true) {
                    ${config.enableOfflineScreen ? 'showOfflineScreen()' : ''}
                }
            }
        }

        // Handles progress bar, file chooser, and title changes
        webView.webChromeClient = object : WebChromeClient() {
            override fun onProgressChanged(view: WebView?, newProgress: Int) {
                progressBar.progress = newProgress
                if (newProgress == 100) {
                    progressBar.visibility = View.GONE
                } else {
                    progressBar.visibility = View.VISIBLE
                }
            }

            ${
              config.enableFileUpload
                ? `// Native File Chooser handler for WeWeb file inputs
            override fun onShowFileChooser(
                webView: WebView?,
                filePathCallback: ValueCallback<Array<Uri>>?,
                fileChooserParams: FileChooserParams?
            ): Boolean {
                this@MainActivity.filePathCallback?.onReceiveValue(null)
                this@MainActivity.filePathCallback = filePathCallback

                val intent = fileChooserParams?.createIntent() ?: Intent(Intent.ACTION_GET_CONTENT).apply {
                    type = "*/*"
                    addCategory(Intent.CATEGORY_OPENABLE)
                }
                return try {
                    fileChooserLauncher.launch(intent)
                    true
                } catch (e: Exception) {
                    this@MainActivity.filePathCallback = null
                    false
                }
            }`
                : ''
            }

            ${
              config.enableGeolocation
                ? `override fun onGeolocationPermissionsShowPrompt(
                origin: String?,
                callback: GeolocationPermissions.Callback?
            ) {
                callback?.invoke(origin, true, false)
            }`
                : ''
            }
        }
    }

    private fun setupNavigationBackPress() {
        // Modern predictive back callback
        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                if (webView.canGoBack()) {
                    webView.goBack()
                } else {
                    isEnabled = false
                    onBackPressedDispatcher.onBackPressed()
                }
            }
        })
    }

    private fun showOfflineScreen() {
        webView.visibility = View.GONE
        offlineLayout.visibility = View.VISIBLE
        progressBar.visibility = View.GONE
        ${config.enablePullToRefresh ? 'swipeRefreshLayout.isRefreshing = false\n' : ''}
    }

    private fun isNetworkAvailable(): Boolean {
        val connectivityManager = getSystemService(Context.CONNECTIVITY_SERVICE) as ConnectivityManager
        val network = connectivityManager.activeNetwork ?: return false
        val capabilities = connectivityManager.getNetworkCapabilities(network) ?: return false
        return capabilities.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET)
    }

    override fun onDestroy() {
        webView.destroy()
        super.onDestroy()
    }
}
`;
}

function generateWebAppInterface(config: AppConfig): string {
  return `package ${config.packageName}

import android.content.Context
import android.content.Intent
import android.webkit.JavascriptInterface
import android.widget.Toast

/**
 * Native bridge callable from JavaScript inside WeWeb:
 * Example JavaScript usage inside your WeWeb custom script:
 *   if (window.AndroidBridge) {
 *       window.AndroidBridge.showToast("Saved successfully!");
 *       window.AndroidBridge.share("Check out SiteFocus!", "https://sitefocus.app");
 *   }
 */
class WebAppInterface(private val context: Context) {

    @JavascriptInterface
    fun showToast(message: String) {
        Toast.makeText(context, message, Toast.LENGTH_SHORT).show()
    }

    @JavascriptInterface
    fun share(title: String, textOrUrl: String) {
        val sendIntent = Intent().apply {
            action = Intent.ACTION_SEND
            putExtra(Intent.EXTRA_TEXT, textOrUrl)
            putExtra(Intent.EXTRA_TITLE, title)
            type = "text/plain"
        }
        val shareIntent = Intent.createChooser(sendIntent, title)
        shareIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        context.startActivity(shareIntent)
    }

    @JavascriptInterface
    fun isNativeApp(): Boolean {
        return true
    }
}
`;
}

function generateAndroidManifest(config: AppConfig): string {
  return `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <!-- Essential Internet & Network permissions -->
    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
    ${config.enableDownloads ? '<uses-permission android:name="android.permission.DOWNLOAD_WITHOUT_NOTIFICATION" />\n' : ''}
    ${config.enableGeolocation ? '<uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />\n    <uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />\n' : ''}
    ${config.enableFileUpload ? '<uses-permission android:name="android.permission.READ_MEDIA_IMAGES" />\n    <uses-permission android:name="android.permission.CAMERA" />\n' : ''}

    <supports-screens
        android:smallScreens="true"
        android:normalScreens="true"
        android:largeScreens="true"
        android:xlargeScreens="true"
        android:anyDensity="true" />

    <application
        android:allowBackup="true"
        android:dataExtractionRules="@xml/data_extraction_rules"
        android:fullBackupContent="@xml/backup_rules"
        android:icon="@mipmap/ic_launcher"
        android:label="@string/app_name"
        android:roundIcon="@mipmap/ic_launcher_round"
        android:supportsRtl="true"
        android:resizeableActivity="true"
        android:theme="@style/Theme.SiteFocus"
        android:hardwareAccelerated="true"
        android:usesCleartextTraffic="false">

        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:resizeableActivity="true"
            android:configChanges="orientation|screenSize|screenLayout|smallestScreenSize|keyboardHidden|keyboard|density"
            android:windowSoftInputMode="adjustResize">
            
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>

            <!-- Deep link support for your domain -->
            <intent-filter android:autoVerify="true">
                <action android:name="android.intent.action.VIEW" />
                <category android:name="android.intent.category.DEFAULT" />
                <category android:name="android.intent.category.BROWSABLE" />
                <data android:scheme="https" android:host="${new URL(config.webUrl).host}" />
            </intent-filter>
        </activity>

    </application>
</manifest>
`;
}

function generateActivityLayout(config: AppConfig): string {
  return `<?xml version="1.0" encoding="utf-8"?>
<androidx.coordinatorlayout.widget.CoordinatorLayout
    xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:app="http://schemas.android.com/apk/res-auto"
    xmlns:tools="http://schemas.android.com/tools"
    android:id="@+id/mainRoot"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="@color/window_background"
    tools:context=".MainActivity">

    <!-- Top loading progress bar -->
    <ProgressBar
        android:id="@+id/progressBar"
        style="?android:attr/progressBarStyleHorizontal"
        android:layout_width="match_parent"
        android:layout_height="3dp"
        android:progressDrawable="@drawable/progress_bar_custom"
        android:indeterminate="false"
        android:max="100"
        android:elevation="10dp"
        android:visibility="gone" />

    ${
      config.enablePullToRefresh
        ? `<androidx.swiperefreshlayout.widget.SwipeRefreshLayout
        android:id="@+id/swipeRefreshLayout"
        android:layout_width="match_parent"
        android:layout_height="match_parent">

        <WebView
            android:id="@+id/webView"
            android:layout_width="match_parent"
            android:layout_height="match_parent" />

    </androidx.swiperefreshlayout.widget.SwipeRefreshLayout>`
        : `<WebView
        android:id="@+id/webView"
        android:layout_width="match_parent"
        android:layout_height="match_parent" />`
    }

    <!-- Clean Offline / Connection Error View (Scrollable for small/landscape viewports) -->
    <ScrollView
        android:id="@+id/offlineLayout"
        android:layout_width="match_parent"
        android:layout_height="match_parent"
        android:fillViewport="true"
        android:visibility="gone">

        <LinearLayout
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:gravity="center"
            android:orientation="vertical"
            android:padding="24dp">

            <ImageView
                android:layout_width="72dp"
                android:layout_height="72dp"
                android:src="@android:drawable/stat_notify_error"
                app:tint="@color/primary_brand"
                android:contentDescription="@string/no_connection" />

            <TextView
                android:layout_width="wrap_content"
                android:layout_height="wrap_content"
                android:layout_marginTop="20dp"
                android:text="@string/no_internet_title"
                android:textColor="@color/text_primary"
                android:textSize="20sp"
                android:textStyle="bold"
                android:gravity="center" />

            <TextView
                android:layout_width="wrap_content"
                android:layout_height="wrap_content"
                android:layout_marginTop="8dp"
                android:text="@string/no_internet_desc"
                android:textColor="@color/text_secondary"
                android:textSize="14sp"
                android:gravity="center" />

            <com.google.android.material.button.MaterialButton
                android:id="@+id/retryButton"
                android:layout_width="wrap_content"
                android:layout_height="wrap_content"
                android:layout_marginTop="24dp"
                android:backgroundTint="@color/primary_brand"
                android:text="@string/retry_connection"
                android:textColor="@android:color/white"
                app:cornerRadius="8dp" />

        </LinearLayout>

    </ScrollView>

</androidx.coordinatorlayout.widget.CoordinatorLayout>
`;
}

function generateAppBuildGradle(config: AppConfig): string {
  return `plugins {
    alias(libs.plugins.android.application)
    alias(libs.plugins.kotlin.android)
}

android {
    namespace = "${config.packageName}"
    compileSdk = 35

    defaultConfig {
        applicationId = "${config.packageName}"
        minSdk = 24
        targetSdk = 35
        versionCode = 1
        versionName = "1.0.0"

        testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
        debug {
            isMinifyEnabled = false
            applicationIdSuffix = ".debug"
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }

    buildFeatures {
        viewBinding = false
    }
}

dependencies {
    implementation(libs.androidx.core.ktx)
    implementation(libs.androidx.appcompat)
    implementation(libs.material)
    implementation(libs.androidx.activity.ktx)
    ${config.enablePullToRefresh ? 'implementation(libs.androidx.swiperefreshlayout)\n' : ''}
    ${config.openExternalLinksInBrowser ? 'implementation(libs.androidx.browser)\n' : ''}

    testImplementation(libs.junit)
    androidTestImplementation(libs.androidx.junit)
    androidTestImplementation(libs.androidx.espresso.core)
}
`;
}

function generateRootBuildGradle(): string {
  return `// Top-level build file where you can add configuration options common to all sub-projects/modules.
plugins {
    alias(libs.plugins.android.application) apply false
    alias(libs.plugins.kotlin.android) apply false
}
`;
}

function generateSettingsGradle(config: AppConfig): string {
  return `pluginManagement {
    repositories {
        google {
            content {
                includeGroupByRegex("com\\\\.android.*")
                includeGroupByRegex("com\\\\.google.*")
                includeGroupByRegex("androidx.*")
            }
        }
        mavenCentral()
        gradlePluginPortal()
    }
}
dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}

rootProject.name = "${config.appName}"
include(":app")
`;
}

function generateStringsXml(config: AppConfig): string {
  return `<resources>
    <string name="app_name">${config.appName}</string>
    <string name="target_web_url">${config.webUrl}</string>
    <string name="no_connection">No Connection</string>
    <string name="no_internet_title">Unable to connect</string>
    <string name="no_internet_desc">Please check your internet connection and tap retry to reload ${config.appName}.</string>
    <string name="no_internet_toast">Still offline. Please check Wi-Fi or cellular data.</string>
    <string name="retry_connection">Retry Connection</string>
</resources>
`;
}

function generateColorsXml(config: AppConfig): string {
  return `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="primary_brand">${config.themeColor}</color>
    <color name="status_bar_color">${config.statusBarColor}</color>
    <color name="window_background">#FFFFFF</color>
    <color name="text_primary">#0F172A</color>
    <color name="text_secondary">#64748B</color>
</resources>
`;
}

function generateThemesXml(config: AppConfig): string {
  return `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <style name="Theme.SiteFocus" parent="Theme.Material3.DayNight.NoActionBar">
        <!-- Brand Status Bar -->
        <item name="android:statusBarColor">${config.statusBarColor}</item>
        <item name="android:windowLightStatusBar">true</item>
        <item name="colorPrimary">${config.themeColor}</item>
        <item name="android:windowBackground">@color/window_background</item>
    </style>
</resources>
`;
}

function generateProguardRules(config: AppConfig): string {
  return `# Keep JavaScript bridge interfaces
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}

# Preserve WebView client and Chrome client
-keepclassmembers class * extends android.webkit.WebViewClient {
    public void *(android.webkit.WebView, java.lang.String);
    public void *(android.webkit.WebView, java.lang.String, android.graphics.Bitmap);
}

-keepclassmembers class * extends android.webkit.WebChromeClient {
    public void *(android.webkit.WebView, int);
}

-keepattributes JavascriptInterface
-keepclassmembers class ${config.packageName}.WebAppInterface {
    public *;
}
`;
}

function generateGradleProperties(): string {
  return `org.gradle.jvmargs=-Xmx2048m -Dfile.encoding=UTF-8
android.useAndroidX=true
android.enableJetifier=false
kotlin.code.style=official
`;
}

function generateReadme(config: AppConfig): string {
  return `# ${config.appName} - Android Studio WebView Wrapper

Production-ready native Android wrapper for **[${config.webUrl}](${config.webUrl})** built for Android Studio (Giraffe, Hedgehog, Iguana, Jellyfish, Koala, Ladybug+).

## 🚀 Quick Start (Opening in Android Studio)

1. **Extract ZIP**: Extract this project folder to your local drive (e.g., \`~/AndroidStudioProjects/${config.appName}\`).
2. **Open in Android Studio**:
   - Launch Android Studio.
   - Click **File** -> **Open...**
   - Select this project's root folder (containing \`settings.gradle.kts\`).
3. **Gradle Sync**:
   - Wait for Android Studio to index and download Gradle dependencies automatically.
   - If prompted to upgrade AGP or Gradle wrapper, accept or stay on the recommended version.
4. **Run on Device or Emulator**:
   - Connect an Android device (with **USB Debugging** enabled in Developer Options) or start an Android Emulator (API 30+ recommended).
   - Click the green **Run (▶)** button in the top toolbar.

---

## ⚙️ Configured Features

- **Target URL**: \`${config.webUrl}\`
- **Application ID / Package**: \`${config.packageName}\`
- **Minimum SDK**: Android 7.0 (API 24)
- **Target SDK**: Android 15 (API 35)
- **HTML5 Storage**: \`domStorageEnabled = true\` (enables WeWeb localStorage/sessionStorage)
- **Third-Party Cookies**: \`CookieManager.setAcceptThirdPartyCookies(true)\` (vital for auth tokens & APIs)
- **Pull-To-Refresh**: ${config.enablePullToRefresh ? 'Enabled via `SwipeRefreshLayout`' : 'Disabled'}
- **Native File Chooser**: ${config.enableFileUpload ? 'Enabled (`<input type="file">` opens camera & file picker)' : 'Disabled'}
- **Offline Fallback Screen**: ${config.enableOfflineScreen ? 'Enabled with retry button' : 'Disabled'}
- **External URL Handling**: ${config.openExternalLinksInBrowser ? 'External links open in system browser / Custom Tabs' : 'Inside WebView'}
- **JavaScript Bridge**: ${config.enableJsBridge ? 'Available as `window.AndroidBridge`' : 'Disabled'}

---

## 📱 JavaScript Bridge Usage (Inside WeWeb)

You can invoke native Android behaviors directly from your WeWeb workflow scripts:

\`\`\`javascript
// Check if running inside the native Android app
if (window.AndroidBridge) {
  // Show a native Android Toast popup
  window.AndroidBridge.showToast("Item saved to collection!");

  // Trigger the native Android Share sheet
  window.AndroidBridge.share("SiteFocus", "https://sitefocus.app");
}
\`\`\`

---

## 📦 Generating a Release APK or AAB for Google Play

1. In Android Studio, go to:
   \`Build\` -> \`Generate Signed Bundle / APK...\`
2. Select **Android App Bundle (.aab)** for Google Play Store, or **APK** for direct testing.
3. Choose or create a new Keystore (\`.jks\` file).
4. Choose **release** build variant.
5. Click **Finish**. Your signed bundle will be generated in \`app/release/\`.
`;
}
