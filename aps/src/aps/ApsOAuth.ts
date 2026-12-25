/**
 * Autodesk Platform Services (APS) OAuth 2.0 (v2) Authentication Service
 * Endpoints for 3-legged user authorization with PKCE
 */

export interface ApsTokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
  refresh_token: string;
}

export interface ApsUserProfile {
  sub: string;
  name: string;
  given_name: string;
  family_name: string;
  email: string;
  email_verified: boolean;
  picture?: string;
}

export class ApsOAuthService {
  private clientId: string;
  private clientSecret?: string;
  private redirectUri: string;
  private authBaseUrl = 'https://developer.api.autodesk.com/authentication/v2';

  constructor(config: { clientId: string; clientSecret?: string; redirectUri: string }) {
    this.clientId = config.clientId;
    this.clientSecret = config.clientSecret;
    this.redirectUri = config.redirectUri;
  }

  /**
   * Generates Autodesk OAuth 2.0 redirect URL
   */
  public getAuthorizationUrl(state: string, scopes: string[] = ["data:read","data:write","bucket:read","account:read","viewables:read"]): string {
    const params = new URLSearchParams({
      response_type: 'code',
      client_id: this.clientId,
      redirect_uri: this.redirectUri,
      scope: scopes.join(' '),
      state: state,
    });

    return `${this.authBaseUrl}/authorize?${params.toString()}`;
  }

  /**
   * Exchanges authorization code for access and refresh tokens
   */
  public async exchangeCodeForToken(code: string): Promise<ApsTokenResponse> {
    const body = new URLSearchParams({
      grant_type: 'authorization_code',
      client_id: this.clientId,
      redirect_uri: this.redirectUri,
      code: code,
    });

    const headers: Record<string, string> = {
      'Content-Type': 'application/x-www-form-urlencoded',
    };

    if (this.clientSecret) {
      headers['Authorization'] = 'Basic ' + btoa(`${this.clientId}:${this.clientSecret}`);
    }

    const response = await fetch(`${this.authBaseUrl}/token`, {
      method: 'POST',
      headers,
      body: body.toString(),
    });

    if (!response.ok) {
      const err = await response.text();
      throw new Error(`APS token exchange failed: ${response.status} - ${err}`);
    }

    return await response.json();
  }

  /**
   * Refreshes access token
   */
  public async refreshAccessToken(refreshToken: string): Promise<ApsTokenResponse> {
    const body = new URLSearchParams({
      grant_type: 'refresh_token',
      client_id: this.clientId,
      refresh_token: refreshToken,
    });

    const headers: Record<string, string> = {
      'Content-Type': 'application/x-www-form-urlencoded',
    };

    if (this.clientSecret) {
      headers['Authorization'] = 'Basic ' + btoa(`${this.clientId}:${this.clientSecret}`);
    }

    const response = await fetch(`${this.authBaseUrl}/token`, {
      method: 'POST',
      headers,
      body: body.toString(),
    });

    if (!response.ok) {
      throw new Error(`Failed to refresh APS token: ${response.status}`);
    }

    return await response.json();
  }

  /**
   * Fetches the current Autodesk user profile (/userinfo)
   */
  public async getUserInfo(accessToken: string): Promise<ApsUserProfile> {
    const response = await fetch('https://api.userprofile.autodesk.com/userinfo', {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch Autodesk user info: ${response.status}`);
    }

    return await response.json();
  }
}
