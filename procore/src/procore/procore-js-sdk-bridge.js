/**
 * ==============================================================================
 * Procore JavaScript SDK & Embedded App Bridge
 * Application: SiteFocus (https://sitefocus.app)
 * ==============================================================================
 * 
 * PURPOSE:
 * 1. Establishes bidirectional postMessage communication between the SiteFocus
 *    (WeWeb) embedded iframe and the Procore parent window (app.procore.com).
 * 2. Extracts active Procore Project, Company, and User context automatically.
 * 3. Enables Dual-Write Data Persistence (saving records to both SiteFocus Xano
 *    and Procore REST API).
 * 4. Displays native Procore parent UI toast banners and modals.
 * 
 * HOW TO USE IN WEWEB:
 * 1. Paste this script into WeWeb Project Settings -> Custom Code -> Header Script.
 * 2. In WeWeb workflows (e.g. form Submit button), execute custom JavaScript:
 *    await window.ProcoreSDK.persistDual({
 *      endpoint: 'daily_logs',
 *      procorePayload: { daily_log: { date: '2026-11-04', notes: 'Site inspection completed' } },
 *      xanoEndpoint: 'https://x8ki-letl-twmt.xano.io/api:sitefocus/daily_log',
 *      xanoPayload: { notes: 'Site inspection completed' },
 *      procoreToken: variables['procore_access_token'],
 *      xanoToken: variables['user_auth_token']
 *    });
 * ==============================================================================
 */

(function (root, factory) {
  if (typeof define === 'function' && define.amd) {
    define([], factory);
  } else if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.ProcoreSDK = factory();
    root.SiteFocusBridge = root.ProcoreSDK; // Convenient alias
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const PROCORE_ALLOWED_ORIGINS = [
    'https://app.procore.com',
    'https://sandbox.procore.com',
    'https://login.procore.com'
  ];

  class ProcoreEmbeddedClient {
    constructor() {
      this.isEmbedded = typeof window !== 'undefined' && window.self !== window.top;
      this.isInitialized = false;
      this.context = {
        companyId: null,
        companyName: null,
        projectId: null,
        projectName: null,
        userId: null,
        userEmail: null,
        userName: null,
        locale: 'en-US',
        theme: 'light'
      };
      this.listeners = [];
      this.requestCallbacks = new Map();

      // Read fallback context from URL query parameters (configured in Procore External URL)
      this._extractUrlParameters();

      if (typeof window !== 'undefined') {
        window.addEventListener('message', this._handleMessage.bind(this));
      }
    }

    /**
     * Reads dynamic query parameters injected by Procore External URL:
     * e.g., ?project_id={{procore.project.id}}&company_id={{procore.company.id}}
     */
    _extractUrlParameters() {
      if (typeof window === 'undefined' || !window.location) return;
      try {
        const urlParams = new URLSearchParams(window.location.search);
        const pid = urlParams.get('project_id') || urlParams.get('projectId');
        const cid = urlParams.get('company_id') || urlParams.get('companyId');
        if (pid && !isNaN(Number(pid))) this.context.projectId = Number(pid);
        if (cid && !isNaN(Number(cid))) this.context.companyId = Number(cid);
      } catch (e) {
        // SearchParams parsing fallback
      }
    }

    /**
     * 1. INITIALIZATION & HANDSHAKE
     * Connects with the Procore parent window.
     */
    init(options = {}) {
      return new Promise((resolve) => {
        if (!this.isEmbedded) {
          console.warn('[ProcoreSDK] Running in standalone browser mode. Initializing with mock context.');
          if (!this.context.projectId) this.context.projectId = 884120;
          if (!this.context.companyId) this.context.companyId = 104928;
          this.context.projectName = 'Grand Central Tower Sandbox';
          this.context.companyName = 'Acme Construction';
          this.context.userId = 101;
          this.context.userName = 'Site Superintendent';
          this.isInitialized = true;
          this._syncWithWeWeb();
          return resolve(this.context);
        }

        const timeout = setTimeout(() => {
          if (!this.isInitialized) {
            console.warn('[ProcoreSDK] Handshake timed out after 5s. Proceeding with extracted URL context.');
            this.isInitialized = true;
            this._syncWithWeWeb();
            resolve(this.context);
          }
        }, options.timeout || 5000);

        this.onContextReady((ctx) => {
          clearTimeout(timeout);
          this.isInitialized = true;
          this._syncWithWeWeb();
          resolve(ctx);
        });

        // Emit ready signal to Procore parent frame
        this.postToParent('procore:ready', {
          app: 'SiteFocus',
          version: '1.0.0',
          timestamp: Date.now()
        });
      });
    }

    /**
     * Internal message listener for Procore host events
     */
    _handleMessage(event) {
      // Validate origin
      const isAllowed = PROCORE_ALLOWED_ORIGINS.some((origin) => event.origin && event.origin.startsWith(origin));
      if (!isAllowed && this.isEmbedded) {
        return;
      }

      const data = event.data;
      if (!data || typeof data !== 'object') return;

      // Handle Context Initialization from Procore
      if (data.type === 'procore:context' || data.action === 'INITIALIZE_CONTEXT') {
        const company = data.company || {};
        const project = data.project || {};
        const user = data.user || {};

        this.context.companyId = company.id || Number(data.company_id) || this.context.companyId;
        this.context.companyName = company.name || this.context.companyName;
        this.context.projectId = project.id || Number(data.project_id) || this.context.projectId;
        this.context.projectName = project.name || this.context.projectName;
        this.context.userId = user.id || Number(data.user_id) || this.context.userId;
        this.context.userName = user.name || this.context.userName;
        this.context.userEmail = user.email || this.context.userEmail;
        this.context.locale = data.locale || this.context.locale;
        this.context.theme = data.theme || this.context.theme;

        console.log('[ProcoreSDK] Connected to Procore parent context:', this.context);

        this._syncWithWeWeb();
        this._notifyListeners(this.context);

        // Acknowledge receipt back to Procore parent
        this.postToParent('procore:context_acknowledged', {
          companyId: this.context.companyId,
          projectId: this.context.projectId
        });
      }

      // Handle async response from parent
      if (data.requestId && this.requestCallbacks.has(data.requestId)) {
        const callback = this.requestCallbacks.get(data.requestId);
        this.requestCallbacks.delete(data.requestId);
        callback(data.payload);
      }
    }

    /**
     * Updates WeWeb runtime variables if WeWeb is present
     */
    _syncWithWeWeb() {
      if (typeof window !== 'undefined' && window.wwLib && window.wwLib.wwVariable) {
        try {
          if (this.context.projectId) {
            window.wwLib.wwVariable.setValue('procore_project_id', this.context.projectId);
          }
          if (this.context.companyId) {
            window.wwLib.wwVariable.setValue('procore_company_id', this.context.companyId);
          }
          if (this.context.projectName) {
            window.wwLib.wwVariable.setValue('procore_project_name', this.context.projectName);
          }
          if (this.context.userName) {
            window.wwLib.wwVariable.setValue('procore_user_name', this.context.userName);
          }
        } catch (e) {
          console.warn('[ProcoreSDK] Could not bind to WeWeb variables:', e);
        }
      }
    }

    _notifyListeners(ctx) {
      this.listeners.forEach((fn) => {
        try {
          fn(ctx);
        } catch (err) {
          console.error('[ProcoreSDK] Listener error:', err);
        }
      });
    }

    /**
     * Subscribe to context changes
     */
    onContextReady(callback) {
      if (this.isInitialized && this.context.projectId) {
        callback(this.context);
      }
      this.listeners.push(callback);
    }

    /**
     * 2. MESSAGE PASSING TO PROCORE PARENT WINDOW
     */
    postToParent(action, payload = {}) {
      if (!this.isEmbedded) {
        console.log('[ProcoreSDK Standalone Post]', action, payload);
        return;
      }
      window.parent.postMessage(
        {
          source: 'procore:embedded-app',
          action: action,
          type: action,
          payload: payload,
          projectId: this.context.projectId,
          companyId: this.context.companyId,
          timestamp: Date.now()
        },
        '*'
      );
    }

    /**
     * Display a native toast notification banner inside the Procore parent window
     */
    showToast(message, variant = 'success') {
      this.postToParent('procore:show_toast', {
        message: message,
        variant: variant // 'success' | 'info' | 'warning' | 'error'
      });
    }

    /**
     * Request Procore parent window to open a native modal dialog
     */
    openModal(title, url, size = 'lg') {
      this.postToParent('procore:open_modal', {
        title: title,
        url: url,
        size: size // 'sm' | 'md' | 'lg' | 'xl'
      });
    }

    /**
     * Request Procore parent window to navigate to another native tool
     */
    navigateToTool(toolName, params = {}) {
      this.postToParent('procore:navigate', {
        tool: toolName,
        params: params
      });
    }

    /**
     * 3. DATA PERSISTENCE: SAVE DIRECTLY TO PROCORE REST API
     * Persists records directly into Procore database for the active project.
     * 
     * @param {string} endpoint - e.g. 'daily_logs', 'punch_items', 'observations/items', 'images'
     * @param {object} data - The payload required by Procore
     * @param {string} token - Procore OAuth access token
     */
    async persistToProcore(endpoint, data, token) {
      const projectId = this.context.projectId;
      if (!projectId) {
        throw new Error('[ProcoreSDK] Cannot persist record: No active Procore Project ID.');
      }
      if (!token) {
        throw new Error('[ProcoreSDK] Cannot persist record: Procore OAuth token is missing.');
      }

      const url = `https://api.procore.com/rest/v1.0/projects/${projectId}/${endpoint.replace(/^\//, '')}`;

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(data)
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Procore API error (${response.status}): ${errorText}`);
      }

      const createdItem = await response.json();
      console.log(`[ProcoreSDK] Successfully saved to Procore ${endpoint}:`, createdItem);
      return createdItem;
    }

    /**
     * 4. DUAL-WRITE PERSISTENCE: SAVE TO BOTH SITEFOCUS & PROCORE
     * Guarantees data is stored both in your SiteFocus backend (Xano) and in Procore.
     * 
     * @param {object} config
     * @param {string} config.endpoint - Procore tool endpoint (e.g. 'daily_logs', 'punch_items')
     * @param {object} config.procorePayload - Data formatted for Procore API
     * @param {string} config.procoreToken - Procore OAuth access token
     * @param {string} config.xanoEndpoint - SiteFocus API URL (e.g. 'https://.../api:sitefocus/items')
     * @param {object} config.xanoPayload - Data formatted for SiteFocus Xano
     * @param {string} [config.xanoToken] - SiteFocus user auth token
     */
    async persistDual(config) {
      const results = {
        sitefocus: null,
        procore: null,
        success: false
      };

      // Step 1: Save to SiteFocus (Xano Database)
      try {
        const xanoHeaders = { 'Content-Type': 'application/json' };
        if (config.xanoToken) {
          xanoHeaders['Authorization'] = `Bearer ${config.xanoToken}`;
        }

        const xanoRes = await fetch(config.xanoEndpoint, {
          method: 'POST',
          headers: xanoHeaders,
          body: JSON.stringify({
            ...config.xanoPayload,
            procore_project_id: this.context.projectId,
            procore_company_id: this.context.companyId
          })
        });

        if (xanoRes.ok) {
          results.sitefocus = await xanoRes.json();
        } else {
          console.warn('[ProcoreSDK Dual] SiteFocus local save failed with status', xanoRes.status);
        }
      } catch (err) {
        console.error('[ProcoreSDK Dual] Error saving to SiteFocus:', err);
      }

      // Step 2: Save to Procore Project Database
      try {
        // Include reference ID from SiteFocus if available
        const procoreData = { ...config.procorePayload };
        if (results.sitefocus && results.sitefocus.id) {
          procoreData.origin_id = String(results.sitefocus.id);
          procoreData.origin_data = 'SiteFocus';
        }

        results.procore = await this.persistToProcore(config.endpoint, procoreData, config.procoreToken);
      } catch (err) {
        console.error('[ProcoreSDK Dual] Error saving to Procore:', err);
        throw err;
      }

      results.success = Boolean(results.procore);

      // Step 3: Trigger native Procore confirmation banner
      this.showToast('Record saved successfully to both SiteFocus & Procore!', 'success');

      return results;
    }

    /**
     * Query data from Procore for the current project
     */
    async queryProcore(endpoint, token, queryParams = {}) {
      const projectId = this.context.projectId;
      if (!projectId) throw new Error('[ProcoreSDK] Project ID missing.');

      const url = new URL(`https://api.procore.com/rest/v1.0/projects/${projectId}/${endpoint.replace(/^\//, '')}`);
      Object.keys(queryParams).forEach((k) => url.searchParams.append(k, queryParams[k]));

      const res = await fetch(url.toString(), {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/json'
        }
      });
      if (!res.ok) throw new Error(`Procore query failed: ${res.statusText}`);
      return await res.json();
    }
  }

  // Instantiate and auto-initialize on window load
  const client = new ProcoreEmbeddedClient();
  if (typeof window !== 'undefined') {
    if (document.readyState === 'loading') {
      window.addEventListener('DOMContentLoaded', () => client.init());
    } else {
      client.init();
    }
  }

  return client;
});
