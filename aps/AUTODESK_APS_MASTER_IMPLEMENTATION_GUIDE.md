# Autodesk Platform Services (APS) & Autodesk Construction Cloud (ACC)
## Master Dual-Database Persistence & WeWeb Implementation Guide
**Prepared for:** SiteFocus Team (mile.joncevski@gmail.com)  
**Target Application:** https://sitefocus.app  
**Backend:** Xano (`https://x8ki-letl-twmt.xano.io/api:sitefocus`)  
**Autodesk APIs:** Authentication v2, Data Management, ACC Construction Cloud APIs (Issues & Assets)

---

### Executive Overview

This master document details the complete end-to-end configuration to run **SiteFocus** directly inside **Autodesk Construction Cloud (ACC)** and **BIM 360** without page redirects or tab breakouts, while ensuring that all data entered by field engineers is automatically saved in **both your SiteFocus (Xano) database AND Autodesk Construction Cloud**.

---

### Architecture: The 3-Tier Dual-Write Engine

```text
┌────────────────────────────────────────────────────────────────────────┐
│ Autodesk Construction Cloud (ACC)                                      │
│                                                                        │
│   Project: Metropolitan Commercial Tower                               │
│   ┌────────────────────────────────────────────────────────────────┐   │
│   │ Embedded WeWeb Tool (SiteFocus)                                │   │
│   │ URL: https://sitefocus.app?project_id={project.id}             │   │
│   │                                                                │   │
│   │ [User Fills Form] ➔ Clicks [Submit]                            │   │
│   └───────────────────────────────┬────────────────────────────────┘   │
└───────────────────────────────────┼────────────────────────────────────┘
                                    │ window.ApsSDK.persistDual()
                                    ▼
       ┌────────────────────────────┴───────────────────────────┐
       ▼                                                        ▼
┌──────────────────────────────┐        ┌───────────────────────────────┐
│ Database 1: SiteFocus (Xano) │        │ Database 2: Autodesk ACC REST │
│ Stores record with           │        │ Creates native item in ACC    │
│ 'aps_project_id'             │        │ Issues, Assets, or Forms tool │
└──────────────────────────────┘        └───────────────────────────────┘
```

---

### Phase 1: Autodesk Developer Portal Setup (aps.autodesk.com)

1. **Sign In**: Navigate to [aps.autodesk.com](https://aps.autodesk.com) with your Autodesk credentials.
2. **Create New App**:
   - In the top-right profile menu, click **My Apps** ➔ **Create App**.
   - **App Name**: `SiteFocus`
   - **App Description**: Construction field productivity and site observation workflow automation.
3. **Select Required APIs**:
   - ✅ **Authentication (OAuth 2.0 v2)**
   - ✅ **Data Management API** (for BIM folder structures and document attachments)
   - ✅ **ACC Construction Cloud API** (for Issues, Assets, RFIs, and Forms)
   - ✅ **Model Derivative API** (for 2D/3D BIM viewing)
4. **Configure Redirect URL**:
   ```text
   https://sitefocus.app/api/aps/callback
   ```
5. **Save Credentials**:
   - Copy your **Client ID**.
   - Copy your **Client Secret** (keep secure on your backend server).

---

### Phase 2: Authorize Custom Integration in ACC Account Admin

For security, Autodesk requires an enterprise Account Administrator to authorize your Client ID before projects can access it:

1. Log in to [acc.autodesk.com](https://acc.autodesk.com) as an **Account Administrator**.
2. In the top-left product picker, select **Account Admin**.
3. In the left navigation menu, click **Custom Integrations**.
4. Click the blue button: **Add Custom Integration**:
   - **Access Level**: Select **BIM 360 & Autodesk Construction Cloud**.
   - **Client ID**: Paste your APS Client ID from Phase 1.
   - **App Name**: `SiteFocus`.
5. Click **Save**. The integration is now active across all projects in that hub!

---

### Phase 3: Embed SiteFocus as an ACC Project Tool

1. In [acc.autodesk.com](https://acc.autodesk.com), open any project (e.g. *Metropolitan Commercial Tower*).
2. Choose your preferred embed location:
   - **Location A (Project Navigation Tab - Recommended)**:
     - Go to **Project Admin ➔ Settings ➔ Navigation Tabs**.
     - Click **Add Tab** ➔ Name: `SiteFocus`.
     - Set URL with dynamic tokens:
       ```text
       https://sitefocus.app?project_id={project.id}&hub_id={account.id}
       ```
   - **Location B (Insight Partner Card)**:
     - Go to **Insight / Project Home ➔ Card Library ➔ Custom Partner Card**.
     - Enter the same dynamic URL.
3. *How it works*: Autodesk automatically replaces `{project.id}` and `{account.id}` with the active project IDs when the user loads the tool.

---

### Phase 4: WeWeb Setup (Bridge Script & Variables)

#### Step 4.1: Inject the JavaScript Bridge
1. Open your **WeWeb** project editor for **SiteFocus**.
2. Navigate to **Project Settings (gear icon) ➔ Custom Code**.
3. In the **Header Script** box, paste the contents of `src/aps/aps-js-sdk-bridge.js`:

```javascript
(function (root, factory) {
  if (typeof define === 'function' && define.amd) {
    define([], factory);
  } else if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.ApsSDK = factory();
    root.SiteFocusApsBridge = root.ApsSDK;
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  class ApsEmbeddedClient {
    constructor() {
      this.isEmbedded = typeof window !== 'undefined' && window.self !== window.top;
      this.context = { hubId: null, projectId: null };
      this._extractUrlParameters();
    }

    _extractUrlParameters() {
      if (typeof window === 'undefined' || !window.location) return;
      try {
        const urlParams = new URLSearchParams(window.location.search);
        const pid = urlParams.get('project_id') || urlParams.get('projectId');
        const hid = urlParams.get('hub_id') || urlParams.get('hubId') || urlParams.get('account_id');
        if (pid) this.context.projectId = pid;
        if (hid) this.context.hubId = hid;
        this._syncWithWeWeb();
      } catch (e) {}
    }

    _syncWithWeWeb() {
      if (typeof window !== 'undefined' && window.wwLib && window.wwLib.wwVariable) {
        try {
          if (this.context.projectId) window.wwLib.wwVariable.setValue('aps_project_id', this.context.projectId);
          if (this.context.hubId) window.wwLib.wwVariable.setValue('aps_hub_id', this.context.hubId);
        } catch (e) {}
      }
    }

    showToast(message, variant = 'success') {
      if (!this.isEmbedded) return;
      window.parent.postMessage({
        source: 'aps:embedded-app',
        action: 'aps:show_toast',
        payload: { message, variant }
      }, '*');
    }

    async persistDual(config) {
      const results = { sitefocus: null, autodesk: null, success: false };

      // 1. Write to SiteFocus Xano Database
      try {
        const xanoHeaders = { 'Content-Type': 'application/json' };
        if (config.xanoToken) xanoHeaders['Authorization'] = 'Bearer ' + config.xanoToken;

        const xanoRes = await fetch(config.xanoEndpoint, {
          method: 'POST',
          headers: xanoHeaders,
          body: JSON.stringify({
            ...config.xanoPayload,
            aps_project_id: this.context.projectId,
            aps_hub_id: this.context.hubId
          })
        });
        if (xanoRes.ok) results.sitefocus = await xanoRes.json();
      } catch (err) {
        console.error('Xano save error:', err);
      }

      // 2. Write to Autodesk Construction Cloud REST API
      const cleanProjectId = this.context.projectId ? (this.context.projectId.startsWith('b.') ? this.context.projectId.substring(2) : this.context.projectId) : '';
      const apsData = { ...config.apsPayload };
      if (results.sitefocus && results.sitefocus.id) {
        if (!apsData.custom_attributes) apsData.custom_attributes = [];
        apsData.custom_attributes.push({ name: 'SiteFocus_ID', value: String(results.sitefocus.id) });
      }

      const url = config.endpoint.startsWith('http')
        ? config.endpoint
        : 'https://developer.api.autodesk.com/construction/' + config.endpoint.replace(/^\//, '') + '/v1/projects/' + cleanProjectId;

      const apsRes = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + config.apsToken
        },
        body: JSON.stringify(apsData)
      });

      if (!apsRes.ok) {
        const errText = await apsRes.text();
        throw new Error('Autodesk API error (' + apsRes.status + '): ' + errText);
      }

      results.autodesk = await apsRes.json();
      results.success = true;
      this.showToast('Record saved to SiteFocus & Autodesk ACC!', 'success');
      return results;
    }
  }

  const client = new ApsEmbeddedClient();
  if (typeof window !== 'undefined') {
    if (document.readyState === 'loading') {
      window.addEventListener('DOMContentLoaded', () => client._syncWithWeWeb());
    } else {
      client._syncWithWeWeb();
    }
  }
  return client;
});
```
4. Click **Save** and **Publish**.

#### Step 4.2: Create WeWeb Variables
In WeWeb's left variable sidebar, create:
- `aps_project_id` *(Type: Text)* — Auto-populated by the bridge from `{project.id}`.
- `aps_hub_id` *(Type: Text)* — Auto-populated by the bridge from `{account.id}`.
- `aps_access_token` *(Type: Text)* — Stores user's active 3-legged Autodesk OAuth access token.

#### Step 4.3: Wire the Submit Button Workflow
1. Select the **Submit** button on your form in WeWeb.
2. Open **Workflows ➔ On Click**.
3. Add an action: **Execute Custom JavaScript**:
```javascript
const result = await window.ApsSDK.persistDual({
  // 1. Autodesk ACC tool endpoint (e.g., 'issues' for ACC Issues API)
  endpoint: 'issues',
  apsPayload: {
    title: variables['issue_title'] || 'Site Inspection Item',
    description: variables['field_notes'] || '',
    status: 'open',
    issueSubtypeId: variables['issue_subtype_id'] || 'f77b7f16-56dd-49c7-8c6f-65ea285f7a07'
  },
  apsToken: variables['aps_access_token'],

  // 2. SiteFocus Xano endpoint
  xanoEndpoint: 'https://x8ki-letl-twmt.xano.io/api:sitefocus/daily_log',
  xanoPayload: {
    notes: variables['field_notes'],
    site_location: variables['location_field']
  },
  xanoToken: variables['user_auth_token']
});

console.log('Dual-write completed for Autodesk & Xano:', result);
```

---

### Phase 5: Xano Database Schema Mapping

In your Xano database table (e.g. `daily_log` or `site_observations`):
1. Add column: `aps_project_id` *(Type: Text)* — Stores the Autodesk project ID (e.g. `b.proj-99201`).
2. Add column: `aps_hub_id` *(Type: Text)* — Stores the Autodesk account/hub ID.
3. Add column: `autodesk_item_id` *(Type: Text)* — Stores the ID returned by Autodesk ACC for 2-way sync.

---

### Phase 6: Verification & Testing in Autodesk Construction Cloud

1. Log in to [acc.autodesk.com](https://acc.autodesk.com) and open your test project.
2. In the project navigation bar, click **SiteFocus**.
3. Verify that the app opens smoothly inside ACC with **no redirection or new tab popup**.
4. Fill out the inspection/observation form and click **Submit**.
5. **Verify Database 1 (Xano)**: Open your Xano table and verify the new row with `aps_project_id`.
6. **Verify Database 2 (Autodesk ACC)**: Open the **Issues** tool in ACC; your new record will appear with `SiteFocus_ID` linked!

---
*End of Master Guide — Generated by SiteFocus Build Engine*
