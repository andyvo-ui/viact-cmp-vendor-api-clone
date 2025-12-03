# OAuth 2.0 Authorization Code Flow Implementation

## Overview

This document describes the implementation of the OAuth 2.0 Authorization Code flow endpoint (`/oauth/authorize`) in the Viact CMP Provider API.

## Endpoint Details

### GET /api/v1/oauth/authorize

Initiates the OAuth 2.0 authorization code flow. This endpoint requires the user to be authenticated via a Bearer token.

#### Authentication Required

- **Type**: Bearer Token
- **Source**: User must be logged in and provide their access token

#### Query Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `client_id` | string | Yes | OAuth 2.0 client ID |
| `response_type` | string | Yes | Must be "code" |
| `redirect_uri` | string | Yes | Redirect URI where the authorization code will be sent |
| `scope` | string | No | Space-delimited list of requested permissions |
| `state` | string | No | State parameter for CSRF protection (recommended) |
| `code_challenge` | string | No | PKCE code challenge |
| `code_challenge_method` | string | No | PKCE code challenge method ("S256" or "plain") |

#### Response

**Success (200 OK):**

```json
{
  "redirect_url": "https://your-app.com/callback?code=abc123xyz789&state=random_state"
}
```

**Error Responses:**

- **400 Bad Request**: Invalid parameters (client_id, redirect_uri, scope, response_type)
- **401 Unauthorized**: User not authenticated (missing or invalid Bearer token)
- **500 Internal Server Error**: Server error during authorization

## Implementation Details

### Files Modified

1. **src/auth/dto/authorize-request.dto.ts** (NEW)
   - Created DTO for authorization request validation
   - Validates all query parameters
   - Includes validation for PKCE parameters

2. **src/auth/auth.service.ts**
   - Added `validateClientForAuthorization()` method to validate client_id without requiring client_secret
   - Added `authorize()` method to handle the authorization logic
   - Generates authorization code and returns redirect URL

3. **src/auth/auth.controller.ts**
   - Added GET `/oauth/authorize` endpoint
   - Uses `@UseGuards(AuthGuard('bearer'))` to require user authentication
   - Validates parameters and returns redirect URL with authorization code

4. **API_EXAMPLES.md**
   - Added comprehensive examples for the authorization code flow
   - Included JavaScript and cURL examples
   - Documented PKCE implementation

## Flow Diagram

```
1. User authenticates and gets Bearer token (via /users/login)
2. Application redirects user to /oauth/authorize with parameters
3. API validates client_id, user authentication, and generates authorization code
4. API returns redirect_url with authorization code
5. Application extracts code from redirect_url
6. Application exchanges code for access token at /oauth/token (grant_type=authorization_code)
7. Application uses access token to make API requests
```

## Security Features

### User Authentication

The endpoint requires user authentication via Bearer token, ensuring that:
- Only authenticated users can authorize applications
- The authorization code is tied to the authenticated user
- Prevents unauthorized access to user resources

### CSRF Protection

The `state` parameter provides CSRF protection:
- Client generates a random state value
- State is returned in the redirect URL
- Client validates that the returned state matches the original

### PKCE Support

PKCE (Proof Key for Code Exchange) adds extra security:
- Client generates a random `code_verifier`
- Client creates a `code_challenge` by hashing the verifier
- Authorization code is tied to the code_challenge
- Token exchange requires the original code_verifier

### Scope Validation

The endpoint validates requested scopes against client permissions:
- If scope is provided, it must be a subset of client's granted permissions
- Prevents scope escalation attacks
- Ensures principle of least privilege

### One-Time Use Codes

Authorization codes are:
- Single-use only (marked as used after exchange)
- Short-lived (10 minutes by default, configurable via `OAUTH_AUTHORIZATION_CODE_LIFETIME`)
- Tied to specific client and user

## Usage Examples

### Basic Authorization Code Flow

```bash
# Step 1: Get user access token (from login)
USER_TOKEN="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."

# Step 2: Request authorization code
curl -X GET "http://localhost:3000/api/v1/oauth/authorize?\
client_id=client_abc123&\
response_type=code&\
redirect_uri=https://app.example.com/callback&\
state=xyz789" \
  -H "Authorization: Bearer $USER_TOKEN"

# Response: {"redirect_url": "https://app.example.com/callback?code=authcode123&state=xyz789"}

# Step 3: Exchange code for token
curl -X POST http://localhost:3000/api/v1/oauth/token \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "grant_type=authorization_code&\
client_id=client_abc123&\
client_secret=secret_xyz789&\
code=authcode123&\
redirect_uri=https://app.example.com/callback"
```

### With PKCE

```javascript
// Generate PKCE parameters
const codeVerifier = generateRandomString(43); // base64url, 43-128 chars
const codeChallenge = base64url(sha256(codeVerifier));

// Request authorization with PKCE
const authUrl = new URL('http://localhost:3000/api/v1/oauth/authorize');
authUrl.searchParams.append('client_id', 'client_abc123');
authUrl.searchParams.append('response_type', 'code');
authUrl.searchParams.append('redirect_uri', 'https://app.example.com/callback');
authUrl.searchParams.append('code_challenge', codeChallenge);
authUrl.searchParams.append('code_challenge_method', 'S256');
authUrl.searchParams.append('state', 'random_state');

// Fetch with user token
const response = await fetch(authUrl, {
  headers: { 'Authorization': `Bearer ${userToken}` }
});

// Exchange code with verifier
const tokenResponse = await fetch('http://localhost:3000/api/v1/oauth/token', {
  method: 'POST',
  headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  body: new URLSearchParams({
    grant_type: 'authorization_code',
    client_id: 'client_abc123',
    client_secret: 'secret_xyz789',
    code: extractedCode,
    redirect_uri: 'https://app.example.com/callback',
    code_verifier: codeVerifier
  })
});
```

## Configuration

Environment variables that affect this feature:

- `OAUTH_AUTHORIZATION_CODE_LIFETIME`: Authorization code expiration time in seconds (default: 600 = 10 minutes)
- `OAUTH_ACCESS_TOKEN_LIFETIME`: Access token expiration time in seconds (default: 3600 = 1 hour)
- `OAUTH_REFRESH_TOKEN_LIFETIME`: Refresh token expiration time in seconds (default: 86400 = 24 hours)

## Testing

To test the implementation:

1. **Build the project:**
   ```bash
   npm run build
   ```

2. **Start the server:**
   ```bash
   npm run start:dev
   ```

3. **Test the authorization flow:**
   - Register and login a user to get their Bearer token
   - Get client credentials from the login response
   - Call `/oauth/authorize` with user's Bearer token
   - Extract authorization code from redirect URL
   - Exchange code for access token at `/oauth/token`

## References

- [OAuth 2.0 RFC 6749](https://datatracker.ietf.org/doc/html/rfc6749)
- [OAuth 2.0 Authorization Code Flow](https://datatracker.ietf.org/doc/html/rfc6749#section-4.1)
- [PKCE RFC 7636](https://datatracker.ietf.org/doc/html/rfc7636)

