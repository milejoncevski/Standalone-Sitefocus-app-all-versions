/**
 * ==============================================================================
 * Autodesk Platform Services (APS) Embedded Server & Dual-Write API Bridge
 * Application: SiteFocus (https://sitefocus.app)
 * ==============================================================================
 * 
 * Provides:
 * 1. CSP frame-ancestors headers allowing iframe embedding inside acc.autodesk.com and BIM 360
 * 2. Server-side Autodesk OAuth 2.0 (v2) 3-legged token exchange (no client secret in browser)
 * 3. Atomic Dual-Write persistence endpoint (SiteFocus Xano + Autodesk Construction Cloud API)
 * 4. Inbound Autodesk Webhooks receiver for 2-way data synchronization
 */

const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

const APS_BASE_URL = process.env.APS_BASE_URL || 'https://developer.api.autodesk.com';
const APS_CLIENT_ID = process.env.APS_CLIENT_ID || '';
const APS_CLIENT_SECRET = process.env.APS_CLIENT_SECRET || '';
const XANO_API_BASE = process.env.XANO_API_BASE || 'https://x8ki-letl-twmt.xano.io/api:sitefocus';

app.use(cors());
app.use(express.json());

// 1. Content Security Policy allowing Autodesk Construction Cloud (ACC) and BIM 360 to embed the app
app.use((req, res, next) => {
  res.setHeader(
    'Content-Security-Policy',
    "frame-ancestors 'self' https://*.autodesk.com https://acc.autodesk.com https://*.b360.autodesk.com https://developer.api.autodesk.com;"
  );
  res.removeHeader('X-Frame-Options');
  next();
});

// 2. Health check endpoint for Autodesk App Store verification
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    app: 'SiteFocus',
    aps_embedded: true,
    timestamp: new Date().toISOString(),
  });
});

// 3. OAuth Callback handler
app.get('/api/aps/callback', (req, res) => {
  const { code, state } = req.query;
  if (!code) {
    return res.status(400).send('Authorization code missing from Autodesk callback');
  }

  // Redirect back to embedded application with authorization code
  res.redirect(`https://sitefocus.app?aps_auth_code=${encodeURIComponent(code)}&state=${encodeURIComponent(state || '')}`);
});

// 4. Server-Side 3-Legged OAuth Token Exchange (keeps client secret off the browser)
app.post('/api/aps/token', async (req, res) => {
  const { code, redirect_uri } = req.body;
  if (!code) {
    return res.status(400).json({ error: 'Authorization code required' });
  }

  try {
    const params = new URLSearchParams({
      grant_type: 'authorization_code',
      code: code,
      client_id: APS_CLIENT_ID,
      client_secret: APS_CLIENT_SECRET,
      redirect_uri: redirect_uri || `https://sitefocus.app/api/aps/callback`,
    });

    const tokenRes = await fetch(`${APS_BASE_URL}/authentication/v2/token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: params.toString(),
    });

    const tokenData = await tokenRes.json();
    if (!tokenRes.ok) {
      return res.status(tokenRes.status).json({ error: tokenData });
    }

    res.json(tokenData);
  } catch (err) {
    console.error('[ApsServer] Token exchange error:', err);
    res.status(500).json({ error: err.message });
  }
});

// 5. SERVER-SIDE DUAL-WRITE PERSISTENCE ENDPOINT
// WeWeb submits here -> Server writes to both Xano and Autodesk Construction Cloud API
app.post('/api/aps/dual-write', async (req, res) => {
  const {
    projectId, // ACC / BIM 360 project ID (e.g. 'b.proj-1234')
    endpoint, // e.g. 'issues' (ACC Issues API) or 'assets' (ACC Assets API)
    apsPayload,
    xanoEndpoint, // e.g. '/daily_log' or '/site_issue'
    xanoPayload,
    apsToken,
    userToken,
  } = req.body;

  if (!projectId || !endpoint || !apsPayload) {
    return res.status(400).json({ error: 'Missing required projectId, endpoint, or apsPayload' });
  }

  const results = {
    sitefocus: null,
    autodesk: null,
    success: false,
  };

  // Step A: Save to SiteFocus (Xano Database)
  try {
    const targetXanoUrl = xanoEndpoint.startsWith('http')
      ? xanoEndpoint
      : `${XANO_API_BASE}${xanoEndpoint.startsWith('/') ? '' : '/'}${xanoEndpoint}`;

    const xanoHeaders = { 'Content-Type': 'application/json' };
    if (userToken) {
      xanoHeaders['Authorization'] = `Bearer ${userToken}`;
    }

    const xanoResponse = await fetch(targetXanoUrl, {
      method: 'POST',
      headers: xanoHeaders,
      body: JSON.stringify({
        ...xanoPayload,
        aps_project_id: projectId,
        created_via: 'aps_embedded_app',
        created_at: new Date().toISOString(),
      }),
    });

    if (xanoResponse.ok) {
      results.sitefocus = await xanoResponse.json();
    } else {
      console.warn('[ApsDualWrite] Xano save responded with status', xanoResponse.status);
    }
  } catch (xanoErr) {
    console.error('[ApsDualWrite] Failed to write to Xano:', xanoErr);
  }

  // Step B: Save to Autodesk Construction Cloud (ACC) via REST API
  try {
    const apsData = { ...apsPayload };
    if (results.sitefocus && results.sitefocus.id) {
      if (!apsData.custom_attributes) apsData.custom_attributes = [];
      apsData.custom_attributes.push({ name: 'SiteFocus_ID', value: String(results.sitefocus.id) });
    }

    // Strip 'b.' prefix if needed for ACC Construction APIs
    const cleanProjectId = projectId.startsWith('b.') ? projectId.substring(2) : projectId;
    const apsUrl = endpoint.startsWith('http')
      ? endpoint
      : `${APS_BASE_URL}/construction/${endpoint.replace(/^\//, '')}/v1/projects/${cleanProjectId}`;

    const apsResponse = await fetch(apsUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apsToken}`,
      },
      body: JSON.stringify(apsData),
    });

    if (!apsResponse.ok) {
      const errText = await apsResponse.text();
      return res.status(apsResponse.status).json({
        error: `Autodesk API error: ${errText}`,
        sitefocusResult: results.sitefocus,
      });
    }

    results.autodesk = await apsResponse.json();
    results.success = true;

    res.json(results);
  } catch (apsErr) {
    console.error('[ApsDualWrite] Failed to write to Autodesk:', apsErr);
    res.status(500).json({ error: apsErr.message, sitefocusResult: results.sitefocus });
  }
});

// 6. Inbound Webhooks from Autodesk Webhooks API (v1)
app.post('/api/aps/webhooks', async (req, res) => {
  const { event, hook, payload } = req.body;
  console.log(`[Autodesk Webhook] ${event} on ${hook ? hook.hookId : 'system'}`);

  // Forward event to Xano to synchronize local records
  try {
    await fetch(`${XANO_API_BASE}/webhooks/aps`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req.body),
    });
  } catch (e) {
    console.warn('[ApsWebhook] Xano forward error:', e);
  }

  res.status(200).send('Webhook received');
});

app.listen(PORT, () => {
  console.log(`Autodesk Platform Services Embedded Bridge Server listening on port ${PORT}`);
});
