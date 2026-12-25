import JSZip from 'jszip';
import { AppConfig } from '../types';
import { generateAllFiles } from './codeGenerators';
import { generateAllIosFiles } from './iosCodeGenerators';
import { generateAllProcoreFiles } from './procoreCodeGenerators';
import { generateAllApsFiles } from './apsCodeGenerators';
import { generateRebuiltIosFiles } from './rebuiltIosGenerators';
import { generateRebuiltAndroidFiles } from './rebuiltAndroidGenerators';
import { generateRebuiltEmbeddedFiles } from './rebuiltWebGenerators';
import { generatePlatformIcons } from './iconGenerator';

async function fetchPublicBannerBytes(): Promise<Uint8Array | null> {
  try {
    const res = await fetch('/sitefocus-banner.png');
    if (!res.ok) return null;
    const buf = await res.arrayBuffer();
    return new Uint8Array(buf);
  } catch {
    return null;
  }
}

export async function generateProjectZip(config: AppConfig): Promise<Blob> {
  const zip = new JSZip();
  const logoBg = config.logoBgColor || '#FFFFFF';

  if (config.appArchitecture === 'rebuilt_standalone') {
    const rebuiltFiles =
      config.platform === 'ios'
        ? generateRebuiltIosFiles(config)
        : config.platform === 'procore' || config.platform === 'aps'
        ? generateRebuiltEmbeddedFiles(config)
        : generateRebuiltAndroidFiles(config);

    for (const file of rebuiltFiles) {
      zip.file(file.path, file.content);
    }

    if (config.logoDataUrl) {
      const icons = await generatePlatformIcons(config.platform, config.logoDataUrl, logoBg);
      for (const icon of icons) {
        zip.file(icon.path, icon.bytes);
      }
      if (config.platform === 'android') {
        zip.file(
          'app/src/main/res/drawable/ic_launcher_background.xml',
          `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <path
        android:fillColor="${logoBg}"
        android:pathData="M0,0h108v108h-108z"/>
</vector>
`
        );
        zip.file(
          'app/src/main/res/mipmap-anydpi-v26/ic_launcher.xml',
          `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@drawable/ic_launcher_background"/>
    <foreground android:drawable="@drawable/ic_launcher_foreground_img"/>
</adaptive-icon>
`
        );
        zip.file(
          'app/src/main/res/mipmap-anydpi-v26/ic_launcher_round.xml',
          `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@drawable/ic_launcher_background"/>
    <foreground android:drawable="@drawable/ic_launcher_foreground_img"/>
</adaptive-icon>
`
        );
      }
    }

    return await zip.generateAsync({ type: 'blob' });
  }

  if (config.platform === 'aps') {
    // Generate Autodesk Platform Services (APS) Integration Package
    const files = generateAllApsFiles(config);
    for (const file of files) {
      zip.file(file.path, file.content);
    }

    if (config.logoDataUrl) {
      const icons = await generatePlatformIcons('aps', config.logoDataUrl, logoBg);
      for (const icon of icons) {
        zip.file(icon.path, icon.bytes);
      }
      const bannerBytes = await fetchPublicBannerBytes();
      if (bannerBytes) {
        zip.file('assets/sitefocus-banner.png', bannerBytes);
      }
    }

    return await zip.generateAsync({ type: 'blob' });
  }

  if (config.platform === 'procore') {
    // Generate Procore Marketplace Integration Package
    const files = generateAllProcoreFiles(config);
    for (const file of files) {
      zip.file(file.path, file.content);
    }

    if (config.logoDataUrl) {
      const icons = await generatePlatformIcons('procore', config.logoDataUrl, logoBg);
      for (const icon of icons) {
        zip.file(icon.path, icon.bytes);
      }
      const bannerBytes = await fetchPublicBannerBytes();
      if (bannerBytes) {
        zip.file('assets/sitefocus-banner.png', bannerBytes);
      }
    }

    return await zip.generateAsync({ type: 'blob' });
  }

  if (config.platform === 'ios') {
    // Generate iOS Xcode Project Files
    const files = generateAllIosFiles(config);
    for (const file of files) {
      zip.file(file.path, file.content);
    }

    if (config.logoDataUrl) {
      const icons = await generatePlatformIcons('ios', config.logoDataUrl, logoBg);
      for (const icon of icons) {
        zip.file(icon.path, icon.bytes);
      }
    }

    // Add .gitignore for Xcode
    zip.file(
      '.gitignore',
      `# Xcode
build/
*.pbxuser
!default.pbxuser
*.mode1v3
!default.mode1v3
*.mode2v3
!default.mode2v3
*.perspectivev3
!default.perspectivev3
xcuserdata/
*.xccheckout
*.moved-aside
DerivedData/
*.hmap
*.ipa
*.xcuserstate
.DS_Store
`
    );

    return await zip.generateAsync({ type: 'blob' });
  }

  // Android project generation
  const files = generateAllFiles(config);

  // Add all generated code files
  for (const file of files) {
    zip.file(file.path, file.content);
  }

  // Add gradle/libs.versions.toml for modern Android Gradle Plugin 8.7+ and Kotlin 2.0+
  zip.file(
    'gradle/libs.versions.toml',
    `[versions]
agp = "8.7.2"
kotlin = "2.0.21"
coreKtx = "1.15.0"
junit = "4.13.2"
junitVersion = "1.2.1"
espressoCore = "3.6.1"
appcompat = "1.7.0"
material = "1.12.0"
activityKtx = "1.9.3"
swiperefreshlayout = "1.1.0"
browser = "1.8.0"

[libraries]
androidx-core-ktx = { group = "androidx.core", name = "core-ktx", version.ref = "coreKtx" }
junit = { group = "junit", name = "junit", version.ref = "junit" }
androidx-junit = { group = "androidx.test.ext", name = "junit", version.ref = "junitVersion" }
androidx-espresso-core = { group = "androidx.test.espresso", name = "espresso-core", version.ref = "espressoCore" }
androidx-appcompat = { group = "androidx.appcompat", name = "appcompat", version.ref = "appcompat" }
material = { group = "com.google.android.material", name = "material", version.ref = "material" }
androidx-activity-ktx = { group = "androidx.activity", name = "activity-ktx", version.ref = "activityKtx" }
androidx-swiperefreshlayout = { group = "androidx.swiperefreshlayout", name = "swiperefreshlayout", version.ref = "swiperefreshlayout" }
androidx-browser = { group = "androidx.browser", name = "browser", version.ref = "browser" }

[plugins]
android-application = { id = "com.android.application", version.ref = "agp" }
kotlin-android = { id = "org.jetbrains.kotlin.android", version.ref = "kotlin" }
`
  );

  // Gradle wrapper properties
  zip.file(
    'gradle/wrapper/gradle-wrapper.properties',
    `distributionBase=GRADLE_USER_HOME
distributionPath=wrapper/dists
distributionUrl=https\\://services.gradle.org/distributions/gradle-8.9-bin.zip
networkTimeout=10000
validateDistributionUrl=true
zipStoreBase=GRADLE_USER_HOME
zipStorePath=wrapper/dists
`
  );

  // Gradle execution scripts
  zip.file(
    'gradlew',
    `#!/bin/sh
DIR="$(cd "$(dirname "$0")" && pwd)"
if [ -f "$DIR/gradle/wrapper/gradle-wrapper.jar" ]; then
  exec java -jar "$DIR/gradle/wrapper/gradle-wrapper.jar" "$@"
fi
if command -v gradle >/dev/null 2>&1; then
  exec gradle "$@"
fi
echo "Error: gradle/wrapper/gradle-wrapper.jar not found and 'gradle' is not installed on PATH." >&2
exit 1
`
  );

  zip.file(
    'gradlew.bat',
    `@rem Gradle execution script for Windows
@echo off
`
  );

  // XML Resource: progress_bar_custom.xml
  zip.file(
    'app/src/main/res/drawable/progress_bar_custom.xml',
    `<?xml version="1.0" encoding="utf-8"?>
<layer-list xmlns:android="http://schemas.android.com/apk/res/android">
    <item android:id="@android:id/background">
        <shape>
            <solid android:color="#E2E8F0" />
        </shape>
    </item>
    <item android:id="@android:id/progress">
        <clip>
            <shape>
                <solid android:color="${config.themeColor}" />
            </shape>
        </clip>
    </item>
</layer-list>
`
  );

  // App Icons (Custom Uploaded Logo or Default Adaptive Vector Icons)
  if (config.logoDataUrl) {
    const androidIcons = await generatePlatformIcons('android', config.logoDataUrl, logoBg);
    for (const icon of androidIcons) {
      zip.file(icon.path, icon.bytes);
    }

    zip.file(
      'app/src/main/res/drawable/ic_launcher_background.xml',
      `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <path
        android:fillColor="${logoBg}"
        android:pathData="M0,0h108v108h-108z"/>
</vector>
`
    );

    zip.file(
      'app/src/main/res/mipmap-anydpi-v26/ic_launcher.xml',
      `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@drawable/ic_launcher_background"/>
    <foreground android:drawable="@drawable/ic_launcher_foreground_img"/>
</adaptive-icon>
`
    );

    zip.file(
      'app/src/main/res/mipmap-anydpi-v26/ic_launcher_round.xml',
      `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@drawable/ic_launcher_background"/>
    <foreground android:drawable="@drawable/ic_launcher_foreground_img"/>
</adaptive-icon>
`
    );
  } else {
    zip.file(
      'app/src/main/res/drawable/ic_launcher_background.xml',
      `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <path
        android:fillColor="${config.themeColor}"
        android:pathData="M0,0h108v108h-108z"/>
</vector>
`
    );

    zip.file(
      'app/src/main/res/drawable/ic_launcher_foreground.xml',
      `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <path
        android:fillColor="#FFFFFF"
        android:pathData="M31,31h46v46h-46z M38,38v32h32v-32h-32z M45,45h18v18h-18z"/>
</vector>
`
    );

    zip.file(
      'app/src/main/res/mipmap-anydpi-v26/ic_launcher.xml',
      `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@drawable/ic_launcher_background"/>
    <foreground android:drawable="@drawable/ic_launcher_foreground"/>
</adaptive-icon>
`
    );

    zip.file(
      'app/src/main/res/mipmap-anydpi-v26/ic_launcher_round.xml',
      `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@drawable/ic_launcher_background"/>
    <foreground android:drawable="@drawable/ic_launcher_foreground"/>
</adaptive-icon>
`
    );
  }

  // Backup rules and data extraction
  zip.file(
    'app/src/main/res/xml/backup_rules.xml',
    `<?xml version="1.0" encoding="utf-8"?>
<full-backup-content>
    <include domain="sharedpref" path="."/>
</full-backup-content>
`
  );

  zip.file(
    'app/src/main/res/xml/data_extraction_rules.xml',
    `<?xml version="1.0" encoding="utf-8"?>
<data-extraction-rules>
    <cloud-backup>
        <include domain="sharedpref" path="."/>
    </cloud-backup>
    <device-transfer>
        <include domain="sharedpref" path="."/>
    </device-transfer>
</data-extraction-rules>
`
  );

  // .gitignore for the Android project
  zip.file(
    '.gitignore',
    `*.iml
.gradle
/local.properties
/.idea/caches
/.idea/libraries
/.idea/modules.xml
/.idea/workspace.xml
/.idea/navEditor.xml
/.idea/assetWizardSettings.xml
.DS_Store
/build
/captures
.externalNativeBuild
.cxx
local.properties
app/build
`
  );

  return await zip.generateAsync({ type: 'blob' });
}
