# API Examples

This document provides practical examples for using the Viact CMP Provider API.

## Table of Contents

1. [Authentication Flow](#authentication-flow)
2. [User Management](#user-management)
3. [Error Handling](#error-handling)
4. [Rate Limiting](#rate-limiting)
5. [Payload Size](#payload-size)

## Authentication Flow

### Complete Authentication Example

```javascript
// 1. Register a new user
const registerResponse = await fetch('http://localhost:3000/api/v1/users/register', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'user@example.com',
    password: 'SecurePass123!',
    firstName: 'John',
    lastName: 'Doe'
  })
});

const registerData = await registerResponse.json();
console.log('Registration:', registerData);
// {
//   "code": 10000,
//   "msg": "success",
//   "data": {
//     "userId": "...",
//     "email": "user@example.com",
//     "verificationToken": "...",
//     "message": "User registered successfully. Please verify your email."
//   }
// }

// 2. Verify email
const verifyResponse = await fetch('http://localhost:3000/api/v1/users/verify', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    token: registerData.data.verificationToken
  })
});

const verifyData = await verifyResponse.json();
console.log('Verification:', verifyData);
// {
//   "code": 10000,
//   "msg": "success"
// }

// 3. Login to get API credentials
const loginResponse = await fetch('http://localhost:3000/api/v1/users/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'user@example.com',
    password: 'SecurePass123!'
  })
});

const loginData = await loginResponse.json();
const { clientId, clientSecret } = loginData.data.apiKeys[0];
console.log('Login:', loginData);

// 4. Get OAuth2 access token
const tokenParams = new URLSearchParams({
  grant_type: 'client_credentials',
  client_id: clientId,
  client_secret: clientSecret
});

const tokenResponse = await fetch('http://localhost:3000/api/v1/oauth/token', {
  method: 'POST',
  headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  body: tokenParams
});

const tokenData = await tokenResponse.json();
const { access_token, refresh_token, scope } = tokenData;
console.log('Token:', tokenData);
// {
//   "access_token": "access_xxx",
//   "token_type": "Bearer",
//   "expires_in": 3600,
//   "refresh_token": "refresh_xxx",
//   "scope": "smartwatch:read smartwatch:create smartwatch:update smartwatch:delete"
// }

// 5. Make authenticated request
const profileResponse = await fetch('http://localhost:3000/api/v1/users/me', {
  headers: {
    'Authorization': `Bearer ${access_token}`
  }
});

const profileData = await profileResponse.json();
console.log('Profile:', profileData);

// 6. Refresh access token when expired
const refreshParams = new URLSearchParams({
  grant_type: 'refresh_token',
  client_id: clientId,
  client_secret: clientSecret,
  refresh_token: refresh_token
});

const refreshResponse = await fetch('http://localhost:3000/api/v1/oauth/token', {
  method: 'POST',
  headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  body: refreshParams
});

const newTokenData = await refreshResponse.json();
console.log('Refreshed Token:', newTokenData);
```

### OAuth 2.0 Authorization Code Flow

The Authorization Code flow is used when you want to access resources on behalf of a specific user. This is a three-legged OAuth flow.

#### Prerequisites: Getting the User Bearer Token

Before you can call `/oauth/authorize`, you need a user Bearer token. Here's how:

```javascript
// Pre-step 1: User has registered and verified their account
// Pre-step 2: User has API keys (client_id, client_secret) associated with their account

// Pre-step 3: Get the user's Bearer token using their API credentials
const userClientId = 'client_xxx'; // User's client_id
const userClientSecret = 'secret_xxx'; // User's client_secret

const userTokenResponse = await fetch('http://localhost:3000/api/v1/oauth/token', {
  method: 'POST',
  headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  body: new URLSearchParams({
    grant_type: 'client_credentials',
    client_id: userClientId,
    client_secret: userClientSecret
  })
});

const userTokenData = await userTokenResponse.json();
const userAccessToken = userTokenData.access_token;
// This is the Bearer token you'll use for the authorization flow
```

**Note:** For a complete guide on obtaining user Bearer tokens, see [HOW_TO_GET_USER_BEARER_TOKEN.md](./HOW_TO_GET_USER_BEARER_TOKEN.md)

#### Authorization Code Flow Steps

```javascript
// Step 1: User is authenticated and has a Bearer token (from above)

// Step 2: Request authorization code
// The user must be authenticated (provide Bearer token from login)
const authParams = new URLSearchParams({
  client_id: clientId,
  response_type: 'code',
  redirect_uri: 'https://your-app.com/callback',
  scope: 'smartwatch:read smartwatch:create',
  state: 'random_csrf_state_value', // For CSRF protection
  // Optional: PKCE parameters for enhanced security
  code_challenge: 'E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM',
  code_challenge_method: 'S256'
});

const authorizeResponse = await fetch(
  `http://localhost:3000/api/v1/oauth/authorize?${authParams}`,
  {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${userAccessToken}`
    }
  }
);

const authorizeData = await authorizeResponse.json();
console.log('Authorization:', authorizeData);
// {
//   "redirect_url": "https://your-app.com/callback?code=abc123xyz789&state=random_csrf_state_value"
// }

// Step 3: Extract the authorization code from the redirect URL
const redirectUrl = new URL(authorizeData.redirect_url);
const authCode = redirectUrl.searchParams.get('code');
const returnedState = redirectUrl.searchParams.get('state');

// Verify state matches to prevent CSRF attacks
if (returnedState !== 'random_csrf_state_value') {
  throw new Error('State mismatch - possible CSRF attack');
}

// Step 4: Exchange authorization code for access token
const codeExchangeParams = new URLSearchParams({
  grant_type: 'authorization_code',
  client_id: clientId,
  client_secret: clientSecret,
  code: authCode,
  redirect_uri: 'https://your-app.com/callback',
  // If PKCE was used, provide the code verifier
  code_verifier: 'original_code_verifier_before_hashing'
});

const codeTokenResponse = await fetch('http://localhost:3000/api/v1/oauth/token', {
  method: 'POST',
  headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  body: codeExchangeParams
});

const codeTokenData = await codeTokenResponse.json();
console.log('Token from auth code:', codeTokenData);
// {
//   "access_token": "access_xxx",
//   "token_type": "Bearer",
//   "expires_in": 3600,
//   "refresh_token": "refresh_xxx",
//   "scope": "smartwatch:read smartwatch:create"
// }

// Step 5: Use the access token to make API calls
const apiResponse = await fetch('http://localhost:3000/api/v1/users/me', {
  headers: {
    'Authorization': `Bearer ${codeTokenData.access_token}`
  }
});
```

#### Authorization Code Flow with PKCE (Recommended)

PKCE (Proof Key for Code Exchange) adds an extra layer of security to the authorization code flow. Here's how to generate the code challenge:

```javascript
// Generate code verifier (random string)
function generateCodeVerifier() {
  const array = new Uint8Array(32);
  crypto.getRandomValues(array);
  return base64URLEncode(array);
}

// Generate code challenge from verifier
async function generateCodeChallenge(verifier) {
  const encoder = new TextEncoder();
  const data = encoder.encode(verifier);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return base64URLEncode(new Uint8Array(digest));
}

function base64URLEncode(buffer) {
  return btoa(String.fromCharCode(...buffer))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=/g, '');
}

// Usage
const codeVerifier = generateCodeVerifier();
const codeChallenge = await generateCodeChallenge(codeVerifier);

// Store codeVerifier securely for later use
// Use codeChallenge in the authorization request
```

#### cURL Examples for Authorization Code Flow

**0. Get User Bearer Token First:**

```bash
# Get the user's Bearer token using their client credentials
curl -X POST http://localhost:3000/api/v1/oauth/token \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "grant_type=client_credentials&\
client_id=client_abc123def456&\
client_secret=secret_xyz789uvw012"

# Response includes access_token - this is your USER_BEARER_TOKEN
# {"access_token": "eyJhbGc...", "token_type": "Bearer", "expires_in": 3600, ...}
```

**1. Request Authorization Code:**

```bash
# Replace YOUR_USER_BEARER_TOKEN with the access_token from step 0
curl -X GET "http://localhost:3000/api/v1/oauth/authorize?\
client_id=client_abc123def456&\
response_type=code&\
redirect_uri=https://your-app.com/callback&\
scope=smartwatch:read%20smartwatch:create&\
state=random_state_123" \
  -H "Authorization: Bearer YOUR_USER_BEARER_TOKEN"
```

**Response:**
```json
{
  "redirect_url": "https://your-app.com/callback?code=abc123xyz789&state=random_state_123"
}
```

**2. Exchange Authorization Code for Token:**

```bash
curl -X POST http://localhost:3000/api/v1/oauth/token \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "grant_type=authorization_code&\
client_id=client_abc123def456&\
client_secret=secret_xyz789uvw012&\
code=abc123xyz789&\
redirect_uri=https://your-app.com/callback"
```

**Response:**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "Bearer",
  "expires_in": 3600,
  "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "scope": "smartwatch:read smartwatch:create"
}
```

**3. Authorization Code Flow with PKCE:**

```bash
# Step 0: Get user Bearer token (same as above)
# Step 1: Generate code_challenge locally (see JavaScript examples above)
# Step 2: Request authorization with code_challenge
curl -X GET "http://localhost:3000/api/v1/oauth/authorize?\
client_id=client_abc123def456&\
response_type=code&\
redirect_uri=https://your-app.com/callback&\
code_challenge=E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM&\
code_challenge_method=S256&\
state=random_state_123" \
  -H "Authorization: Bearer YOUR_USER_BEARER_TOKEN"

# Step 3: Exchange code with code_verifier
curl -X POST http://localhost:3000/api/v1/oauth/token \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "grant_type=authorization_code&\
client_id=client_abc123def456&\
client_secret=secret_xyz789uvw012&\
code=abc123xyz789&\
redirect_uri=https://your-app.com/callback&\
code_verifier=original_random_verifier_string"
```

## User Management

### Register User

```bash
curl -X POST http://localhost:3000/api/v1/users/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "newuser@example.com",
    "password": "StrongPassword123!",
    "firstName": "Jane",
    "lastName": "Smith"
  }'
```

**Success Response (200):**
```json
{
  "code": 10000,
  "msg": "success",
  "data": {
    "userId": "550e8400-e29b-41d4-a716-446655440000",
    "email": "newuser@example.com",
    "verificationToken": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    "message": "User registered successfully. Please verify your email."
  }
}
```

**Error Response - User Exists (400):**
```json
{
  "code": 10300,
  "msg": "user already exists"
}
```

### Verify Email

```bash
curl -X POST http://localhost:3000/api/v1/users/verify \
  -H "Content-Type: application/json" \
  -d '{
    "token": "a1b2c3d4-e5f6-7890-abcd-ef1234567890"
  }'
```

**Success Response (200):**
```json
{
  "code": 10000,
  "msg": "success",
  "data": {
    "message": "Email verified successfully"
  }
}
```

**Error Response - Invalid Token (400):**
```json
{
  "code": 10303,
  "msg": "invalid verification token"
}
```

### Login

```bash
curl -X POST http://localhost:3000/api/v1/users/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "newuser@example.com",
    "password": "StrongPassword123!"
  }'
```

**Success Response (200):**
```json
{
  "code": 10000,
  "msg": "success",
  "data": {
    "userId": "550e8400-e29b-41d4-a716-446655440000",
    "email": "newuser@example.com",
    "firstName": "Jane",
    "lastName": "Smith",
    "apiKeys": [
      {
        "clientId": "client_abc123def456",
        "clientSecret": "secret_xyz789uvw012",
        "name": "Default API Key",
        "permissions": [
          "smartwatch:read",
          "smartwatch:create",
          "smartwatch:update",
          "smartwatch:delete"
        ]
      }
    ]
  }
}
```

**Error Response - Invalid Credentials (401):**
```json
{
  "code": 10200,
  "msg": "invalid credentials"
}
```

**Error Response - Not Verified (401):**
```json
{
  "code": 10302,
  "msg": "user not verified"
}
```

### Get User Profile

```bash
curl -X GET http://localhost:3000/api/v1/users/me \
  -H "Authorization: Bearer access_token_here"
```

**Success Response (200):**
```json
{
  "code": 10000,
  "msg": "success",
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "email": "newuser@example.com",
    "firstName": "Jane",
    "lastName": "Smith",
    "isVerified": true,
    "isActive": true,
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  }
}
```

## Error Handling

### Missing Parameters

```bash
curl -X POST http://localhost:3000/api/v1/users/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com"
  }'
```

**Response (400):**
```json
{
  "code": 10003,
  "msg": "password should not be empty, password must be longer than or equal to 8 characters"
}
```

### Invalid Parameters

```bash
curl -X POST http://localhost:3000/api/v1/users/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "invalid-email",
    "password": "short"
  }'
```

**Response (400):**
```json
{
  "code": 10003,
  "msg": "email must be an email, password must be longer than or equal to 8 characters"
}
```

### Unauthorized Access

```bash
curl -X GET http://localhost:3000/api/v1/users/me
```

**Response (401):**
```json
{
  "code": 10004,
  "msg": "unauthorized"
}
```

### Invalid Token

```bash
curl -X GET http://localhost:3000/api/v1/users/me \
  -H "Authorization: Bearer invalid_token"
```

**Response (401):**
```json
{
  "code": 10202,
  "msg": "token invalid"
}
```

## Rate Limiting

### Exceeding Rate Limit

When you make more than 500 requests per second:

**Response (429):**
```json
{
  "code": 10100,
  "msg": "rate limit exceeded"
}
```

**Response Headers:**
```
HTTP/1.1 429 Too Many Requests
Retry-After: 100
x-ratelimit-limit: 500
x-ratelimit-remaining: 0
x-ratelimit-reset: 1641298126
```

### Handling Rate Limits (JavaScript)

```javascript
async function makeRequestWithRetry(url, options, maxRetries = 3) {
  for (let i = 0; i < maxRetries; i++) {
    const response = await fetch(url, options);
    
    if (response.status === 429) {
      const retryAfter = response.headers.get('Retry-After');
      const waitTime = retryAfter ? parseInt(retryAfter) * 1000 : Math.pow(2, i) * 1000;
      
      console.log(`Rate limited. Waiting ${waitTime}ms before retry...`);
      await new Promise(resolve => setTimeout(resolve, waitTime));
      continue;
    }
    
    return response;
  }
  
  throw new Error('Max retries exceeded');
}

// Usage
try {
  const response = await makeRequestWithRetry('http://localhost:3000/api/v1/users/me', {
    headers: { 'Authorization': 'Bearer token' }
  });
  const data = await response.json();
  console.log(data);
} catch (error) {
  console.error('Request failed:', error);
}
```

## Payload Size

### Exceeding Payload Limit

When sending more than 10MB:

```bash
curl -X POST http://localhost:3000/api/v1/some-endpoint \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer token" \
  -d @large-file.json  # > 10MB
```

**Response (413):**
```json
{
  "code": 10101,
  "msg": "Maximum allowed payload size: 10485760 bytes per request"
}
```

### Checking Payload Size (JavaScript)

```javascript
function validatePayloadSize(data, maxSize = 10485760) {
  const jsonString = JSON.stringify(data);
  const sizeInBytes = new Blob([jsonString]).size;
  
  if (sizeInBytes > maxSize) {
    throw new Error(`Payload size ${sizeInBytes} bytes exceeds maximum ${maxSize} bytes`);
  }
  
  return true;
}

// Usage
const largeData = { /* your data */ };

try {
  validatePayloadSize(largeData);
  
  const response = await fetch('http://localhost:3000/api/v1/some-endpoint', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer token'
    },
    body: JSON.stringify(largeData)
  });
  
  const result = await response.json();
  console.log(result);
} catch (error) {
  console.error('Payload validation failed:', error);
}
```

## Python Examples

### Complete Flow in Python

```python
import requests
from urllib.parse import urlencode

BASE_URL = 'http://localhost:3000/api/v1'

# 1. Register
register_data = {
    'email': 'python@example.com',
    'password': 'PythonPass123!',
    'firstName': 'Python',
    'lastName': 'User'
}
response = requests.post(f'{BASE_URL}/users/register', json=register_data)
register_result = response.json()
print('Register:', register_result)

# 2. Verify
verify_data = {'token': register_result['data']['verificationToken']}
response = requests.post(f'{BASE_URL}/users/verify', json=verify_data)
print('Verify:', response.json())

# 3. Login
login_data = {
    'email': 'python@example.com',
    'password': 'PythonPass123!'
}
response = requests.post(f'{BASE_URL}/users/login', json=login_data)
login_result = response.json()
client_id = login_result['data']['apiKeys'][0]['clientId']
client_secret = login_result['data']['apiKeys'][0]['clientSecret']
print('Login:', login_result)

# 4. Get OAuth2 token
token_data = {
    'grant_type': 'client_credentials',
    'client_id': client_id,
    'client_secret': client_secret
}
response = requests.post(
    f'{BASE_URL}/oauth/token',
    data=token_data,
    headers={'Content-Type': 'application/x-www-form-urlencoded'}
)
token_result = response.json()
access_token = token_result['access_token']
print('Token:', token_result)

# 5. Make authenticated request
headers = {'Authorization': f'Bearer {access_token}'}
response = requests.get(f'{BASE_URL}/users/me', headers=headers)
print('Profile:', response.json())
```

## Health Check

```bash
curl -X GET http://localhost:3000/api/v1/health
```

**Response (200):**
```json
{
  "code": 10000,
  "msg": "success",
  "data": {
    "status": "ok",
    "timestamp": "2024-01-01T00:00:00.000Z"
  }
}
```


