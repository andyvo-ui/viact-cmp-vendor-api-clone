# How to Get User Bearer Token for Authorization Code Flow

## Overview

To use the `/oauth/authorize` endpoint, you need a **user Bearer token**. This is different from the client credentials token. Here's the complete flow:

## Complete Flow Diagram

```
1. User Login → Get user credentials
2. Create API Key for user → Get client_id & client_secret  
3. Use client credentials → Get OAuth Bearer Token
4. Use Bearer Token → Call /oauth/authorize
```

## Step-by-Step Guide

### Method 1: Using Existing User Account

If the user already has an account and API keys set up:

#### Step 1: Login to Get User Info

```bash
curl -X POST http://localhost:3000/api/v1/users/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "YourPassword123!"
  }'
```

**Response:**
```json
{
  "code": 10000,
  "msg": "success",
  "data": {
    "userId": "550e8400-e29b-41d4-a716-446655440000",
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe"
  }
}
```

#### Step 2: Get or Create API Keys for the User

You need to have `client_id` and `client_secret` for this user. These can be:
- Created during registration (if automatic key creation is enabled)
- Created via the Third Party Key Pairs API endpoint

**Creating API Keys via API:**

```bash
# You would need admin access or implement an endpoint to create keys for users
# Currently, you may need to use the database directly or create an admin endpoint
```

**Example using the existing Third Party Key Pairs endpoint (requires authentication):**

```bash
# First, get a Bearer token using any existing client credentials
curl -X POST http://localhost:3000/api/v1/oauth/token \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "grant_type=client_credentials&client_id=EXISTING_CLIENT_ID&client_secret=EXISTING_CLIENT_SECRET"

# Then create new key pair for the user
curl -X POST http://localhost:3000/api/v1/third-party-key-pairs \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -d '{
    "name": "User Authorization Keys",
    "description": "Keys for authorization code flow",
    "permissions": [
      "smartwatch:read",
      "smartwatch:create",
      "smartwatch:update",
      "smartwatch:delete"
    ]
  }'
```

#### Step 3: Get User Bearer Token Using Client Credentials

```bash
curl -X POST http://localhost:3000/api/v1/oauth/token \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "grant_type=client_credentials&\
client_id=client_abc123def456&\
client_secret=secret_xyz789uvw012"
```

**Response:**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "Bearer",
  "expires_in": 3600,
  "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "scope": "smartwatch:read smartwatch:create smartwatch:update smartwatch:delete"
}
```

#### Step 4: Use Bearer Token for Authorization Code Flow

```bash
# Now use the access_token from Step 3
curl -X GET "http://localhost:3000/api/v1/oauth/authorize?\
client_id=client_abc123def456&\
response_type=code&\
redirect_uri=https://your-app.com/callback&\
state=random_state_123" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

---

## Method 2: Complete Flow from Registration

If you're starting from scratch:

### JavaScript Example

```javascript
// Step 1: Register new user
const registerResponse = await fetch('http://localhost:3000/api/v1/users/register', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'newuser@example.com',
    password: 'SecurePassword123!',
    firstName: 'Jane',
    lastName: 'Doe',
    // Organization details
    organizationName: 'My Company',
    organizationFullName: 'My Company Inc.',
    cicSiteId: 'SITE-001'
  })
});

const registerData = await registerResponse.json();
console.log('Registration:', registerData);

// Step 2: Verify email
await fetch('http://localhost:3000/api/v1/users/verify', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    token: registerData.data.verificationToken
  })
});

// Step 3: Login
const loginResponse = await fetch('http://localhost:3000/api/v1/users/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'newuser@example.com',
    password: 'SecurePassword123!'
  })
});

const loginData = await loginResponse.json();
const userId = loginData.data.userId;

// Step 4: Create API keys for this user
// NOTE: You'll need to implement this endpoint or use database directly
// For now, assume you have client_id and client_secret from database

const clientId = 'client_xxx'; // From database or API endpoint
const clientSecret = 'secret_xxx'; // From database or API endpoint

// Step 5: Get user's Bearer token
const tokenResponse = await fetch('http://localhost:3000/api/v1/oauth/token', {
  method: 'POST',
  headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  body: new URLSearchParams({
    grant_type: 'client_credentials',
    client_id: clientId,
    client_secret: clientSecret
  })
});

const tokenData = await tokenResponse.json();
const userBearerToken = tokenData.access_token;

// Step 6: Use Bearer token for authorization code flow
const authorizeResponse = await fetch(
  'http://localhost:3000/api/v1/oauth/authorize?' + new URLSearchParams({
    client_id: clientId,
    response_type: 'code',
    redirect_uri: 'https://your-app.com/callback',
    scope: 'smartwatch:read smartwatch:create',
    state: 'random_csrf_state'
  }),
  {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${userBearerToken}`
    }
  }
);

const authorizeData = await authorizeResponse.json();
console.log('Authorization redirect URL:', authorizeData.redirect_url);
// Example: https://your-app.com/callback?code=abc123xyz&state=random_csrf_state
```

---

## Important Notes

### Understanding Token Types

**Client Credentials Flow Token (Bearer Token):**
- Obtained via `/oauth/token` with `grant_type=client_credentials`
- Tied to a specific user (via their client_id/client_secret)
- Used to authenticate the user for the authorization flow
- This is what you use in the `Authorization: Bearer` header

**Authorization Code:**
- Obtained via `/oauth/authorize` endpoint
- Short-lived (10 minutes default)
- Used once to get an access token via `/oauth/token` with `grant_type=authorization_code`

### Security Considerations

1. **Keep client_secret secure**: Never expose it in frontend code
2. **Use HTTPS**: Always use HTTPS in production
3. **Use state parameter**: Protects against CSRF attacks
4. **Use PKCE**: Recommended for enhanced security
5. **Token expiration**: Bearer tokens expire after 1 hour by default

### Common Issues

**"Unauthorized" Error:**
- Make sure the Bearer token hasn't expired
- Verify the token is in the correct format: `Authorization: Bearer YOUR_TOKEN`
- Ensure the user account is active and verified

**"Invalid client_id" Error:**
- The client_id doesn't exist or is inactive
- The client_id isn't associated with the authenticated user

**Missing Bearer Token:**
```
Error: Unauthorized
```
Solution: Include the `Authorization: Bearer` header with your request

---

## Quick Test Script

Here's a quick bash script to test the flow:

```bash
#!/bin/bash

# Configuration
API_BASE="http://localhost:3000/api/v1"
EMAIL="test@example.com"
PASSWORD="TestPassword123!"

# Assuming you have client credentials
CLIENT_ID="your_client_id"
CLIENT_SECRET="your_client_secret"

echo "=== Getting User Bearer Token ==="

# Get Bearer token
TOKEN_RESPONSE=$(curl -s -X POST "$API_BASE/oauth/token" \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "grant_type=client_credentials&client_id=$CLIENT_ID&client_secret=$CLIENT_SECRET")

ACCESS_TOKEN=$(echo $TOKEN_RESPONSE | jq -r '.access_token')

echo "Bearer Token obtained: $ACCESS_TOKEN"

# Use Bearer token for authorization
echo -e "\n=== Requesting Authorization Code ==="

AUTH_RESPONSE=$(curl -s -X GET "$API_BASE/oauth/authorize?\
client_id=$CLIENT_ID&\
response_type=code&\
redirect_uri=https://example.com/callback&\
state=test123" \
  -H "Authorization: Bearer $ACCESS_TOKEN")

echo "Authorization response: $AUTH_RESPONSE"
```

---

## Summary

To get the user Bearer token needed for Step 1 (Get Authorization Code):

1. ✅ User must be registered and verified
2. ✅ User must have API keys (client_id & client_secret) created
3. ✅ Call `/oauth/token` with `grant_type=client_credentials` using their keys
4. ✅ Use the returned `access_token` as the Bearer token
5. ✅ Call `/oauth/authorize` with the Bearer token in the header

The Bearer token represents the authenticated user and allows them to authorize third-party applications to access their resources.

