/**
 * Procore OAuth 2.0 Authentication Service
 * Endpoints and token lifecycle for Procore App Marketplace
 */

export interface ProcoreTokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
  refresh_token: string;
  created_at: number;
}

export interface ProcoreUserProfile {
  id: number;
  login: string;
  name: string;
  email_address: string;
  is_active: boolean;
}

export class ProcoreOAuthService {
  private clientId: string;
  private clientSecret?: string;
  private redirectUri: string;
  private authBaseUrl = 'https://login.procore.com';
  private apiBaseUrl = 'https://api.procore.com';

  constructor(config: { clientId: string; clientSecret?: string; redirectUri: string }) {
    this.clientId = config.clientId;
    this.clientSecret = config.clientSecret;
    this.redirectUri = config.redirectUri;
  }

  /**
   * Generates the Procore OAuth authorization redirect URL
   */
  public getAuthorizationUrl(state: string, scopes: string[] = ["read:projects","read:users","read:daily_logs","write:daily_logs","read:drawings","read:punch_items"]): string {
    const params = new URLSearchParams({
      response_type: 'code',
      client_id: this.clientId,
      redirect_uri: this.redirectUri,
      scope: scopes.join(' '),
      state: state,
    });

    return `${this.authBaseUrl}/oauth/authorize?${params.toString()}`;
  }

  /**
   * Exchanges authorization code for access and refresh tokens
   */
  public async exchangeCodeForToken(code: string): Promise<ProcoreTokenResponse> {
    const body = new URLSearchParams({
      grant_type: 'authorization_code',
      client_id: this.clientId,
      redirect_uri: this.redirectUri,
      code: code,
    });

    if (this.clientSecret) {
      body.append('client_secret', this.clientSecret);
    }

    const response = await fetch(`${this.authBaseUrl}/oauth/token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: body.toString(),
    });

    if (!response.ok) {
      const err = await response.text();
      throw new Error(`Procore token exchange failed: ${response.status} - ${err}`);
    }

    return await response.json();
  }

  /**
   * Refreshes an expired access token using refresh_token
   */
  public async refreshAccessToken(refreshToken: string): Promise<ProcoreTokenResponse> {
    const body = new URLSearchParams({
      grant_type: 'refresh_token',
      client_id: this.clientId,
      refresh_token: refreshToken,
    });

    if (this.clientSecret) {
      body.append('client_secret', this.clientSecret);
    }

    const response = await fetch(`${this.authBaseUrl}/oauth/token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: body.toString(),
    });

    if (!response.ok) {
      throw new Error(`Failed to refresh Procore token: ${response.status}`);
    }

    return await response.json();
  }

  /**
   * Retrieves the current Procore user profile (/rest/v1.0/me)
   */
  public async getCurrentUser(accessToken: string): Promise<ProcoreUserProfile> {
    const response = await fetch(`${this.apiBaseUrl}/rest/v1.0/me`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Procore-Company-Id': '1', // Handled per-request in context
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch Procore user profile: ${response.status}`);
    }

    return await response.json();
  }
}
