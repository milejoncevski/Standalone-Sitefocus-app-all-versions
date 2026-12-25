# Autodesk Platform Services (APS) App Marketplace Guide

This guide covers everything needed to configure, test, and publish **SiteFocus** for **Autodesk Construction Cloud (ACC)**, **BIM 360**, and the **Autodesk App Store / APS Marketplace** (aps.autodesk.com).

---

## 1. Prerequisites
1. **Autodesk Account**: Sign up at [aps.autodesk.com](https://aps.autodesk.com).
2. **ACC / BIM 360 Hub**: You need access to an Autodesk Construction Cloud (ACC) Account Admin portal or test sandbox hub.
3. **Hosted Web App**: Your live web app URL: `https://sitefocus.app`.

---

## 2. Register Your App on the APS Developer Portal

1. Go to [aps.autodesk.com](https://aps.autodesk.com) ➔ Log In.
2. In the top-right menu, select **My Apps ➔ Create App**.
3. Fill in the App Details:
   - **App Name**: `SiteFocus`
   - **App Description**: Construction workflow automation and site intelligence.
4. Select APIs:
   - ✅ **Authentication (OAuth 2.0)**
   - ✅ **Data Management API**
   - ✅ **Model Derivative API**
   - ✅ **ACC Construction Cloud API**
5. Callback URL: `https://sitefocus.app/api/aps/callback`
6. Save your **Client ID** and **Client Secret**.

---

## 3. Authorize Custom Integration in ACC / BIM 360 Account Admin

For an app to interact with an organization's projects and BIM files:
1. Log in to [acc.autodesk.com](https://acc.autodesk.com) as an **Account Administrator**.
2. Navigate to **Account Admin ➔ Custom Integrations**.
3. Click **Add Custom Integration**.
4. Enter your APS **Client ID** and your App Name (`SiteFocus`).
5. Select access level: **BIM 360 & Autodesk Construction Cloud**.
6. Save. The app is now authorized for all projects in that enterprise hub!

---

## 4. Embed SiteFocus as an ACC Project Navigation Tool

1. Under ACC Project Admin, navigate to **Settings ➔ Navigation Tabs** (or use an embedded **Partner Card** in Project Home/Dashboard).
2. Add a new tab named **SiteFocus**.
3. Set the target URL: `https://sitefocus.app`.
4. The application will render seamlessly inside ACC, and `ApsEmbedBridge.ts` will automatically receive:
   - `hub.id`
   - `project.id`
   - `user.id`
   - `modelUrn` (if attached to a 3D model)

---

## 5. Test in ACC Sandbox Project

1. Open your test project in ACC (e.g. *Metropolitan Commercial Tower*).
2. Click the **SiteFocus** tool.
3. Verify that the iframe loads cleanly with no CSP frame errors.
4. Confirm user login via Autodesk OAuth 2.0 Single Sign-On.

---

## 6. Submit for Autodesk App Store / APS Marketplace Publishing

1. Visit the **Autodesk App Store Developer Center** ([apps.autodesk.com](https://apps.autodesk.com)).
2. Fill in the listing details using `aps-marketplace-listing.json` (provided in this package).
3. Upload application screenshots (minimum 1280x720px) showing the tool running inside ACC.
4. Provide a sample demo video or test account credentials for the Autodesk review team.
5. Submit for certification. The Autodesk review team typically tests and certifies apps within 5–7 business days!
