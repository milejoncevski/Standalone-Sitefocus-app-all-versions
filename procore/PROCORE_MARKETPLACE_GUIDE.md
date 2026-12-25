# Procore App Marketplace Setup & Submission Guide

This guide covers everything needed to configure, test, and publish **SiteFocus** on the official **Procore App Marketplace** (developers.procore.com).

---

## 1. Prerequisites
1. **Procore Developer Account**: Sign up for free at [developers.procore.com](https://developers.procore.com).
2. **Procore Sandbox Company**: Request a free development sandbox to test the embedded app within live projects.
3. **Hosted Web App**: Your live web app URL: `https://sitefocus.app`.

---

## 2. Create Your App in the Procore Developer Portal

1. Log in to [developers.procore.com](https://developers.procore.com) and click **My Apps ➔ Create New App**.
2. Fill in the App Identity:
   - **App Name**: `SiteFocus`
   - **App Category**: `Field Productivity`
   - **App Type**: Choose **Embedded Experience** (Client-side iFrame).
3. Save your generated:
   - **Client ID**
   - **Client Secret**

---

## 3. Configure the Embedded Experience (Project / Company Tool)

1. Under your app settings in the developer portal, navigate to **Embedded Experience**.
2. Configure the following values:
   - **App URL**: `https://sitefocus.app`
   - **Location**: `Project Tools & Company Tools`
   - **Title / Navigation Label**: `SiteFocus`
3. Content Security Policy (CSP):
   Ensure your web server sets:
   ```http
   Content-Security-Policy: frame-ancestors 'self' https://*.procore.com https://app.procore.com;
   ```
   *(See `server/procoreServer.js` included in this package).*

---

## 4. Configure OAuth 2.0 Permissions & Scopes

Under **OAuth Configuration**:
- **Redirect URI**: `https://sitefocus.app/api/procore/callback`
- **Grant Types**: `authorization_code`, `refresh_token`
- **Select Scopes**:
  - `read:projects`
  - `read:users`
  - `read:daily_logs`
  - `write:daily_logs`
  - `read:drawings`
  - `read:punch_items`

---

## 5. Test Inside Your Procore Sandbox

1. In the Procore Developer Portal, click **Install to Sandbox**.
2. Select your test company (e.g., *Acme Construction*).
3. Open a test project (e.g., *Grand Central Tower*).
4. Click the **Tools** dropdown menu in Procore and select **SiteFocus**.
5. Your application will load smoothly inside Procore, automatically receiving:
   - `company_id`
   - `project_id`
   - `user_id`
   via the included `ProcoreEmbedBridge.ts` and `procore-js-sdk-bridge.js`.

---

## 6. Submit for Procore Marketplace Certification

When you are ready to make the app publicly available to all Procore customers:
1. Navigate to **Marketplace Listing** in the portal.
2. Fill in your listing details using `marketplace-listing.json` (provided in this package).
3. Upload screenshots (1280x720px minimum) showing the tool in action.
4. Complete the Procore Security Questionnaire (TLS encryption, OAuth compliance, data handling).
5. Click **Submit for Review**. Procore's App Marketplace team typically tests and certifies apps within 3–5 business days!
