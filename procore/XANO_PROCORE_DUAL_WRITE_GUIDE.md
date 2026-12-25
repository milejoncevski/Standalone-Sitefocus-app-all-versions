# Step-by-Step Guide: Storing Data in Both SiteFocus & Procore

This guide explains how to implement the **Dual-Write Architecture** so that records submitted in SiteFocus are automatically stored in **both your SiteFocus (Xano) database AND Procore's project database**.

---

## 1. How It Works (The 3-Tier Architecture)

1. **In Procore (WeWeb UI):**
   * The client loads `procore-js-sdk-bridge.js`.
   * Procore injects the active **`project_id`** (e.g., `884120`) and **`company_id`**.
2. **On Submit (WeWeb Workflow):**
   * Instead of sending data to only one place, WeWeb calls the dual-write bridge.
3. **Dual Persistence (Both Databases):**
   * **Database 1 (SiteFocus Xano):** Saves the record with your proprietary custom fields and stores the `procore_project_id`.
   * **Database 2 (Procore Project):** Calls Procore REST API (`https://api.procore.com/rest/v1.0/projects/{projectId}/...`) to write the official record inside Procore.
4. **ID Linking:**
   * Procore returns the created `procore_id`. SiteFocus stores this ID as a foreign key so the two systems are permanently synced!

---

## 2. WeWeb Implementation Steps

### Step 2.1: Add the Bridge Script
1. Open **WeWeb** ➔ **Project Settings** ➔ **Custom Code**.
2. In the **Header Script** box, paste the contents of `src/procore/procore-js-sdk-bridge.js`.
3. Click **Save** and **Publish**.

### Step 2.2: Create WeWeb Variables
In WeWeb's left panel, create these variables:
* `procore_project_id` (Type: Number) — *Auto-populated by the bridge*
* `procore_company_id` (Type: Number) — *Auto-populated by the bridge*
* `procore_access_token` (Type: Text) — *Stores user's OAuth access token*

### Step 2.3: Wire the Submit Button Workflow
1. Select your form's **Submit** button in WeWeb.
2. In the right panel, open **Workflows** ➔ **On Click**.
3. Add an action: **Execute Custom JavaScript**:
```javascript
const result = await window.ProcoreSDK.persistDual({
  // Procore tool to write to: 'daily_logs', 'punch_items', 'observations/items'
  endpoint: 'daily_logs',
  procorePayload: {
    daily_log: {
      date: new Date().toISOString().split('T')[0],
      notes: variables['field_notes'],
      status: 'completed'
    }
  },
  procoreToken: variables['procore_access_token'],

  // SiteFocus Xano endpoint
  xanoEndpoint: 'https://x8ki-letl-twmt.xano.io/api:sitefocus/daily_log',
  xanoPayload: {
    notes: variables['field_notes'],
    site_location: variables['location_field']
  },
  xanoToken: variables['user_auth_token']
});

console.log('Record stored in both databases:', result);
```

---

## 3. Server-Side Bridge Setup (Optional for Enterprise Resiliency)

If you prefer your backend to handle the dual-write (recommended for harsh network conditions on construction sites):

1. Deploy `server/procoreServer.js` to your hosting provider (Render, Cloud Run, Vercel, or Railway).
2. Set these environment variables:
   * `PROCORE_CLIENT_ID`: *(from developers.procore.com)*
   * `PROCORE_CLIENT_SECRET`: *(from developers.procore.com)*
   * `XANO_API_BASE`: `https://x8ki-letl-twmt.xano.io/api:sitefocus`
3. In WeWeb, post directly to your server:
   `POST https://your-server.com/api/procore/dual-write`
   The server will write to both databases and link the records atomically!

---

## 4. Verification in Procore Sandbox

1. Open your Procore Sandbox at [app.procore.com](https://app.procore.com).
2. Navigate to your test project (e.g., *Grand Central Tower*).
3. Open **Tools ➔ SiteFocus**.
4. Fill out the form and submit.
5. **Verify Database 1:** Open your Xano database table ➔ Check that the row was created with `procore_project_id: 884120`.
6. **Verify Database 2:** In Procore, click the project's **Daily Log** or **Punch List** tool ➔ Verify that the record appeared inside Procore!
