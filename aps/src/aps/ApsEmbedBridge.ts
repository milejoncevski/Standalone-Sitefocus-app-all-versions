/**
 * Autodesk Platform Services (APS / Forge) Client Bridge
 * Synchronizes Autodesk Construction Cloud (ACC) & BIM 360 project context with SiteFocus (https://sitefocus.app).
 */

export interface ApsContext {
  hub: {
    id: string; // e.g. "b.1a2b3c4d-..."
    name: string;
    type: 'acc' | 'bim360';
  };
  project?: {
    id: string; // e.g. "b.98765432-..."
    name: string;
    project_number?: string;
  };
  user: {
    id: string;
    name: string;
    email: string;
  };
  modelUrn?: string; // Optional 3D BIM model URN
  locale: string;
}

export type ApsEventListener = (context: ApsContext) => void;

class ApsBridgeManager {
  private isInitialized = false;
  private currentContext: ApsContext | null = null;
  private listeners: ApsEventListener[] = [];

  constructor() {
    if (typeof window !== 'undefined') {
      window.addEventListener('message', this.handleIncomingMessage.bind(this));
    }
  }

  /**
   * Initializes handshake with Autodesk Construction Cloud (ACC) or BIM 360 host frame
   */
  public initialize(): Promise<ApsContext> {
    return new Promise((resolve, reject) => {
      if (typeof window === 'undefined') {
        return reject(new Error('Window environment required'));
      }

      // Check if running inside an iframe (ACC / BIM 360 embedded tab)
      const isEmbedded = window.self !== window.top;
      if (!isEmbedded) {
        console.warn('[ApsBridge] Running in standalone browser mode. Initializing with mock ACC project context.');
        const mockContext: ApsContext = {
          hub: { id: 'b.acc-hub-7749', name: 'Skanska Global Construction Hub', type: 'acc' },
          project: { id: 'b.proj-99201', name: 'Metropolitan Commercial Tower', project_number: 'BIM-2026-X' },
          user: { id: 'usr-1049', name: 'BIM Coordinator', email: 'bim@sitefocus.app' },
          modelUrn: 'urn:adsk.viewing:fs.file:dXJuOmFkc2sub2JqZWN0czpvcy5vYmplY3Q6ZXhhbXBsZS1idWNrZXQvTW9kZWwucnZ0',
          locale: 'en-US',
        };
        this.currentContext = mockContext;
        return resolve(mockContext);
      }

      // Timeout fallback if parent doesn't respond in 5 seconds
      const timeout = setTimeout(() => {
        if (!this.isInitialized) {
          console.warn('[ApsBridge] Handshake timed out, proceeding with default context.');
          resolve(this.currentContext || this.getDefaultContext());
        }
      }, 5000);

      this.listeners.push((context) => {
        clearTimeout(timeout);
        this.isInitialized = true;
        resolve(context);
      });

      // Notify Autodesk Construction Cloud host that embedded app is ready
      this.sendToAutodesk({
        action: 'aps:ready',
        app: 'SiteFocus',
        version: '1.0.0',
      });
    });
  }

  public sendToAutodesk(payload: Record<string, unknown>): void {
    if (window.parent && window.parent !== window) {
      window.parent.postMessage(
        {
          source: 'aps:embedded-tool',
          ...payload,
        },
        '*'
      );
    }
  }

  private handleIncomingMessage(event: MessageEvent): void {
    const data = event.data;
    if (!data || typeof data !== 'object') return;

    if (data.action === 'aps:context' || data.type === 'AUTODESK_CONTEXT') {
      const context: ApsContext = {
        hub: {
          id: data.hub?.id || data.hubId || 'b.acc-hub-1',
          name: data.hub?.name || 'Autodesk Construction Hub',
          type: data.hub?.type || 'acc',
        },
        project: data.project
          ? {
              id: data.project.id || data.projectId,
              name: data.project.name || 'ACC Project',
              project_number: data.project.project_number,
            }
          : undefined,
        user: {
          id: data.user?.id || 'usr-1',
          name: data.user?.name || 'Autodesk User',
          email: data.user?.email || 'user@autodesk.com',
        },
        modelUrn: data.modelUrn || data.urn,
        locale: data.locale || 'en-US',
      };

      this.currentContext = context;
      this.notifyListeners(context);

      this.sendToAutodesk({
        action: 'aps:context_acknowledged',
        hubId: context.hub.id,
        projectId: context.project?.id,
      });
    }
  }

  private notifyListeners(context: ApsContext): void {
    this.listeners.forEach((fn) => {
      try {
        fn(context);
      } catch (e) {
        console.error('[ApsBridge] Error in listener:', e);
      }
    });
  }

  public onContextChange(fn: ApsEventListener): () => void {
    this.listeners.push(fn);
    if (this.currentContext) {
      fn(this.currentContext);
    }
    return () => {
      this.listeners = this.listeners.filter((l) => l !== fn);
    };
  }

  public getContext(): ApsContext | null {
    return this.currentContext;
  }

  private getDefaultContext(): ApsContext {
    return {
      hub: { id: 'b.acc-hub-7749', name: 'Autodesk Construction Cloud', type: 'acc' },
      project: { id: 'b.proj-99201', name: 'Metropolitan Commercial Tower', project_number: 'BIM-2026-X' },
      user: { id: 'usr-1049', name: 'Site Lead', email: 'lead@sitefocus.app' },
      locale: 'en-US',
    };
  }
}

export const apsBridge = new ApsBridgeManager();
