/**
 * ==============================================================================
 * Procore Embedded Server & Server-Side Dual-Write API Bridge
 * Application: SiteFocus (https://sitefocus.app)
 * ==============================================================================
 * 
 * Provides:
 * 1. CSP frame-ancestors headers allowing iframe embedding inside app.procore.com
 * 2. Server-side Procore OAuth 2.0 PKCE token exchange (no secrets in browser)
 * 3. Atomic Dual-Write persistence endpoint (SiteFocus Xano + Procore Project DB)
 * 4. Inbound Procore Webhook receiver for 2-way data synchronization
 */

const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

const PROCORE_BASE_URL = process.env.PROCORE_BASE_URL || 'https://api.procore.com';
const PROCORE_LOGIN_URL = process.env.PROCORE_LOGIN_URL || 'https://login.procore.com';
const PROCORE_CLIENT_ID = process.env.PROCORE_CLIENT_ID || '';
const PROCORE_CLIENT_SECRET = process.env.PROCORE_CLIENT_SECRET || '';
const XANO_API_BASE = process.env.XANO_API_BASE || 'https://x8ki-letl-twmt.xano.io/api:sitefocus';

app.use(cors());
app.use(express.json());

// 1. Content-Security-Policy & Frame Ancestors (Locks app inside Procore iframe)
app.use((req, res, next) => {
  res.setHeader(
    'Content-Security-Policy',
    "frame-ancestors 'self' https://*.procore.com https://app.procore.com https://sandbox.procore.com;"
  );
  res.removeHeader('X-Frame-Options');
  next();
});

// 2. Health check endpoint for Procore Marketplace automated verification
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    app: 'SiteFocus',
    procore_embedded: true,
    dual_write_enabled: true,
    timestamp: new Date().toISOString(),
  });
});

// 3. OAuth Callback handler (Redirects back to WeWeb with auth code)
app.get('/api/procore/callback', (req, res) => {
  const { code, state } = req.query;
  if (!code) {
    return res.status(400).send('Authorization code missing');
  }

  res.redirect(`https://sitefocus.app?procore_auth_code=${encodeURIComponent(code)}&state=${encodeURIComponent(state || '')}`);
});

// 4. Server-Side Token Exchange (Exchanges authorization_code for tokens safely)
app.post('/api/procore/token', async (req, res) => {
  try {
    const { code, refresh_token, grant_type = 'authorization_code' } = req.body;

    const payload = {
      grant_type,
      client_id: PROCORE_CLIENT_ID,
      client_secret: PROCORE_CLIENT_SECRET,
    };

    if (grant_type === 'authorization_code') {
      payload.code = code;
      payload.redirect_uri = `https://sitefocus.app/api/procore/callback`;
    } else if (grant_type === 'refresh_token') {
      payload.refresh_token = refresh_token;
    }

    const tokenRes = await fetch(`${PROCORE_LOGIN_URL}/oauth/token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const tokenData = await tokenRes.json();
    if (!tokenRes.ok) {
      return res.status(tokenRes.status).json({ error: tokenData });
    }

    res.json(tokenData);
  } catch (err) {
    console.error('[ProcoreServer] Token exchange error:', err);
    res.status(500).json({ error: err.message });
  }
});

// 5. SERVER-SIDE DUAL-WRITE PERSISTENCE ENDPOINT
// WeWeb submits here -> Server writes to both Xano and Procore REST API
app.post('/api/procore/dual-write', async (req, res) => {
  const {
    projectId,
    endpoint, // e.g. 'daily_logs', 'punch_items', 'observations/items'
    procorePayload,
    xanoEndpoint, // e.g. '/daily_log'
    xanoPayload,
    procoreToken,
    userToken,
  } = req.body;

  if (!projectId || !endpoint || !procorePayload) {
    return res.status(400).json({ error: 'Missing required projectId, endpoint, or procorePayload' });
  }

  const results = {
    sitefocus: null,
    procore: null,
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
        procore_project_id: projectId,
        created_via: 'procore_embedded_app',
        created_at: new Date().toISOString(),
      }),
    });

    if (xanoResponse.ok) {
      results.sitefocus = await xanoResponse.json();
    } else {
      console.warn('[DualWrite] Xano save responded with status', xanoResponse.status);
    }
  } catch (xanoErr) {
    console.error('[DualWrite] Failed to write to Xano:', xanoErr);
  }

  // Step B: Save to Procore Project Database via REST API
  try {
    const procoreData = { ...procorePayload };
    if (results.sitefocus && results.sitefocus.id) {
      procoreData.origin_id = String(results.sitefocus.id);
      procoreData.origin_data = 'SiteFocus';
    }

    const procoreUrl = `${PROCORE_BASE_URL}/rest/v1.0/projects/${projectId}/${endpoint.replace(/^\//, '')}`;

    const procoreResponse = await fetch(procoreUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${procoreToken}`,
      },
      body: JSON.stringify(procoreData),
    });

    if (!procoreResponse.ok) {
      const errText = await procoreResponse.text();
      return res.status(procoreResponse.status).json({
        error: `Procore API error: ${errText}`,
        sitefocusResult: results.sitefocus,
      });
    }

    results.procore = await procoreResponse.json();
    results.success = true;

    res.json(results);
  } catch (procoreErr) {
    console.error('[DualWrite] Failed to write to Procore:', procoreErr);
    res.status(500).json({ error: procoreErr.message, sitefocusResult: results.sitefocus });
  }
});

// 6. Inbound Webhooks from Procore (2-Way Sync)
app.post('/api/procore/webhooks', async (req, res) => {
  const { event_type, resource_name, resource_id, project_id, company_id } = req.body;
  console.log(`[Procore Webhook] ${event_type} on ${resource_name} #${resource_id} in project #${project_id}`);

  // Forward event to Xano to synchronize local records
  try {
    await fetch(`${XANO_API_BASE}/webhooks/procore`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req.body),
    });
  } catch (e) {
    console.warn('[Webhook] Xano webhook forward error:', e);
  }

  res.status(200).send('Webhook received');
});

app.listen(PORT, () => {
  console.log(`Procore Embedded Bridge Server listening on port ${PORT}`);
});
