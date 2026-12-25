# Step-by-Step Guide: Storing Data in Both SiteFocus & Autodesk Construction Cloud (ACC)

This guide explains how to implement the **Dual-Write Architecture** so that records created in SiteFocus are automatically stored in **both your SiteFocus (Xano) database AND Autodesk Construction Cloud (ACC) / BIM 360**.

---

## 1. How It Works (The 3-Tier Architecture)

1. **Inside Autodesk Construction Cloud (WeWeb UI):**
   * The client loads `aps-js-sdk-bridge.js` via WeWeb's Header Script.
   * Autodesk passes the active **`project_id`** (e.g., `b.proj-99201`) and **`account_id` / `hub_id`** into the iframe.
2. **On Submit (WeWeb Workflow):**
   * Instead of sending data to only one place, WeWeb invokes `window.ApsSDK.persistDual(...)`.
3. **Dual Persistence (Both Databases):**
   * **Database 1 (SiteFocus Xano):** Saves the full record with your custom fields and stores the `aps_project_id`.
   * **Database 2 (Autodesk ACC):** Calls Autodesk Construction Cloud REST API (e.g. Issues API, Assets API, or Forms API) to create the official record in Autodesk.
4. **Permanent ID Linking:**
   * Autodesk returns the created item ID. SiteFocus stores this ID as a foreign key so the two systems are permanently synced!

---

## 2. WeWeb Implementation Steps

### Step 2.1: Add the Bridge Script
1. Open **WeWeb** ➔ **Project Settings** ➔ **Custom Code**.
2. In the **Header Script** box, paste the contents of `src/aps/aps-js-sdk-bridge.js`.
3. Click **Save** and **Publish**.

### Step 2.2: Create WeWeb Variables
In WeWeb's left variable sidebar, create:
* `aps_project_id` (Type: Text) — *Auto-populated by the bridge from Autodesk*
* `aps_hub_id` (Type: Text) — *Auto-populated by the bridge*
* `aps_access_token` (Type: Text) — *Stores user's 3-legged Autodesk OAuth access token*

### Step 2.3: Wire the Submit Button Workflow
1. Select your form's **Submit** button in WeWeb.
2. In the right panel, open **Workflows** ➔ **On Click**.
3. Add an action: **Execute Custom JavaScript**:
```javascript
const result = await window.ApsSDK.persistDual({
  // 1. Autodesk ACC tool endpoint (e.g. 'issues' or 'assets')
  endpoint: 'issues',
  apsPayload: {
    title: variables['issue_title'] || 'Site Observation',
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

console.log('Record stored in both SiteFocus & Autodesk ACC:', result);
```

---

## 3. Autodesk Construction Cloud (ACC) Setup Steps

### Step 3.1: Embed as an ACC Project Navigation Tab or Partner Card
1. In Autodesk Construction Cloud, open your project.
2. Go to **Settings ➔ Navigation Tabs** (or **Project Home ➔ Card Library ➔ Custom Partner Card**).
3. Set the Embedded URL with dynamic parameters:
   `https://sitefocus.app?project_id={project.id}&hub_id={account.id}`
4. The bridge automatically extracts these parameters and injects them into WeWeb runtime variables.

---

## 4. Verification in Autodesk Construction Cloud

1. Open a test project in ACC (e.g. *Metropolitan Commercial Tower*).
2. Click **SiteFocus** from the navigation bar.
3. Fill out the form and submit.
4. **Verify Database 1 (Xano):** Check your Xano database table to confirm the record was created with `aps_project_id`.
5. **Verify Database 2 (Autodesk):** In ACC, open the **Issues** or **Assets** tool. Your record will appear with `SiteFocus_ID` linked!
