/**
 * Procore Embedded Experience SDK Client Bridge
 * Synchronizes context (Company ID, Project ID, Current User) between Procore and SiteFocus (https://sitefocus.app).
 */

export interface ProcoreContext {
  company: {
    id: number;
    name: string;
  };
  project?: {
    id: number;
    name: string;
    project_number?: string;
  };
  user: {
    id: number;
    name: string;
    email: string;
    login: string;
  };
  locale: string;
  theme?: 'light' | 'dark';
}

export type ProcoreEventListener = (context: ProcoreContext) => void;

class ProcoreBridgeManager {
  private isInitialized = false;
  private currentContext: ProcoreContext | null = null;
  private listeners: ProcoreEventListener[] = [];
  private allowedOrigins = [
    'https://app.procore.com',
    'https://login.procore.com',
    'https://sandbox.procore.com',
  ];

  constructor() {
    if (typeof window !== 'undefined') {
      window.addEventListener('message', this.handleIncomingMessage.bind(this));
    }
  }

  /**
   * Initializes the handshake with Procore host container
   */
  public initialize(): Promise<ProcoreContext> {
    return new Promise((resolve, reject) => {
      if (typeof window === 'undefined') {
        return reject(new Error('Window environment required'));
      }

      // Check if running inside Procore iframe
      const isEmbedded = window.self !== window.top;
      if (!isEmbedded) {
        console.warn('[ProcoreBridge] Not running inside an iframe. Using standalone fallback mode.');
        const mockContext: ProcoreContext = {
          company: { id: 1092, name: 'Acme Construction Group' },
          project: { id: 482910, name: 'Grand Central Tower', project_number: '2026-44' },
          user: { id: 9812, name: 'Project Superintendent', email: 'super@sitefocus.app', login: 'super' },
          locale: 'en-US',
          theme: 'light',
        };
        this.currentContext = mockContext;
        return resolve(mockContext);
      }

      // Timeout fallback if Procore parent does not respond in 5 seconds
      const timeout = setTimeout(() => {
        if (!this.isInitialized) {
          console.warn('[ProcoreBridge] Handshake timed out, proceeding with default context.');
          resolve(this.currentContext || this.getDefaultContext());
        }
      }, 5000);

      this.listeners.push((context) => {
        clearTimeout(timeout);
        this.isInitialized = true;
        resolve(context);
      });

      // Signal Procore parent that embedded app is ready to receive context
      this.sendToProcore({
        type: 'procore:ready',
        version: '1.0.0',
        app: 'SiteFocus',
      });
    });
  }

  /**
   * Dispatches messages to Procore host frame
   */
  public sendToProcore(payload: Record<string, unknown>): void {
    if (window.parent && window.parent !== window) {
      window.parent.postMessage(
        {
          source: 'procore:embedded-app',
          ...payload,
        },
        '*'
      );
    }
  }

  /**
   * Handles incoming postMessage from Procore
   */
  private handleIncomingMessage(event: MessageEvent): void {
    const data = event.data;
    if (!data || typeof data !== 'object') return;

    if (data.type === 'procore:context' || data.action === 'INITIALIZE_CONTEXT') {
      const context: ProcoreContext = {
        company: {
          id: data.company?.id || Number(data.company_id) || 1092,
          name: data.company?.name || 'Procore Company',
        },
        project: data.project
          ? {
              id: data.project.id || Number(data.project_id),
              name: data.project.name || 'Procore Project',
              project_number: data.project.project_number || '',
            }
          : undefined,
        user: {
          id: data.user?.id || 1,
          name: data.user?.name || 'Procore User',
          email: data.user?.email || 'user@procore.com',
          login: data.user?.login || 'user',
        },
        locale: data.locale || 'en-US',
        theme: data.theme || 'light',
      };

      this.currentContext = context;
      this.notifyListeners(context);

      // Acknowledge receipt back to Procore parent
      this.sendToProcore({
        type: 'procore:context_acknowledged',
        projectId: context.project?.id,
        companyId: context.company.id,
      });
    }

    if (data.type === 'procore:theme_change') {
      if (this.currentContext) {
        this.currentContext.theme = data.theme;
        this.notifyListeners(this.currentContext);
      }
    }
  }

  private notifyListeners(context: ProcoreContext): void {
    this.listeners.forEach((fn) => {
      try {
        fn(context);
      } catch (e) {
        console.error('[ProcoreBridge] Listener error:', e);
      }
    });
  }

  public onContextChange(fn: ProcoreEventListener): () => void {
    this.listeners.push(fn);
    if (this.currentContext) {
      fn(this.currentContext);
    }
    return () => {
      this.listeners = this.listeners.filter((l) => l !== fn);
    };
  }

  public getContext(): ProcoreContext | null {
    return this.currentContext;
  }

  /**
   * Trigger native Procore modal dialog
   */
  public openProcoreModal(options: { title: string; url: string; size?: 'sm' | 'md' | 'lg' | 'xl' }): void {
    this.sendToProcore({
      type: 'procore:open_modal',
      ...options,
    });
  }

  /**
   * Show notification toast inside Procore interface
   */
  public showToast(message: string, variant: 'success' | 'info' | 'warning' | 'error' = 'info'): void {
    this.sendToProcore({
      type: 'procore:show_toast',
      message,
      variant,
    });
  }

  private getDefaultContext(): ProcoreContext {
    return {
      company: { id: 1092, name: 'Acme Construction' },
      project: { id: 482910, name: 'Grand Central Tower', project_number: '2026-44' },
      user: { id: 100, name: 'Field Lead', email: 'field@sitefocus.app', login: 'field' },
      locale: 'en-US',
      theme: 'light',
    };
  }
}

export const procoreBridge = new ProcoreBridgeManager();
