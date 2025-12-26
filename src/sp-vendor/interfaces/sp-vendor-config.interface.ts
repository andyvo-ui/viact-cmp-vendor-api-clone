/**
 * Configuration interface for SP Vendor
 */
export interface SpVendorConfig {
  baseUrl: string;
  oauth2Url: string;
  clientId: string;
  clientSecret: string;
  siteId: string;
}

/**
 * OAuth2 token response interface
 * Supports both camelCase and snake_case formats
 */
export interface SpVendorTokenResponse {
  access_token?: string;
  token_type?: string;
  expires_in?: number;
  refresh_token?: string;
  scope?: string;
}