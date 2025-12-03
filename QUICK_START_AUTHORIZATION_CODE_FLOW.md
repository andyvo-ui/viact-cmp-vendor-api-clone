# Quick Start: Authorization Code Flow

## TL;DR - What You Need

To call `/oauth/authorize`, you need:
1. A registered and verified user account
2. API keys (client_id + client_secret) for that user
3. A Bearer token obtained using those API keys

## 3-Step Quick Start

### Step 1: Get Your Bearer Token

```bash
# Use your user's client credentials
curl -X POST http://localhost:3000/api/v1/oauth/token \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "grant_type=client_credentials&\
client_id=YOUR_CLIENT_ID&\
client_secret=YOUR_CLIENT_SECRET"
```

**Copy the `access_token` from the response - this is your Bearer token!**

### Step 2: Get Authorization Code

```bash
# Replace YOUR_BEARER_TOKEN with the access_token from Step 1
curl -X GET "http://localhost:3000/api/v1/oauth/authorize?\
client_id=YOUR_CLIENT_ID&\
response_type=code&\
redirect_uri=https://your-app.com/callback&\
state=random123" \
  -H "Authorization: Bearer YOUR_BEARER_TOKEN"
```

**Copy the `code` parameter from the redirect_url!**

### Step 3: Exchange Code for Token

```bash
# Use the code from Step 2
curl -X POST http://localhost:3000/api/v1/oauth/token \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "grant_type=authorization_code&\
client_id=YOUR_CLIENT_ID&\
client_secret=YOUR_CLIENT_SECRET&\
code=CODE_FROM_STEP_2&\
redirect_uri=https://your-app.com/callback"
```

**You now have an access token for the user! 🎉**

---

## Visual Flow

```
┌─────────────────────────────────────────────────────────────┐
│ Step 1: Get Bearer Token                                    │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  POST /oauth/token                                          │
│  ├─ grant_type: client_credentials                          │
│  ├─ client_id: YOUR_CLIENT_ID                               │
│  └─ client_secret: YOUR_CLIENT_SECRET                       │
│                                                              │
│  ✓ Response: { access_token: "eyJhbG..." }                  │
│                                                              │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│ Step 2: Get Authorization Code                              │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  GET /oauth/authorize?                                      │
│  ├─ client_id=YOUR_CLIENT_ID                                │
│  ├─ response_type=code                                      │
│  ├─ redirect_uri=https://your-app.com/callback             │
│  └─ state=random123                                         │
│                                                              │
│  Header: Authorization: Bearer {access_token from Step 1}   │
│                                                              │
│  ✓ Response: {                                              │
│      redirect_url: "https://your-app.com/callback?         │
│                     code=abc123&state=random123"            │
│    }                                                         │
│                                                              │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│ Step 3: Exchange Code for Token                             │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  POST /oauth/token                                          │
│  ├─ grant_type: authorization_code                          │
│  ├─ client_id: YOUR_CLIENT_ID                               │
│  ├─ client_secret: YOUR_CLIENT_SECRET                       │
│  ├─ code: abc123 (from Step 2)                              │
│  └─ redirect_uri: https://your-app.com/callback            │
│                                                              │
│  ✓ Response: {                                              │
│      access_token: "new_token",                             │
│      token_type: "Bearer",                                  │
│      expires_in: 3600,                                      │
│      refresh_token: "refresh_token"                         │
│    }                                                         │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

---

## Common Questions

### Q: Where do I get client_id and client_secret?

**A:** They are created for your user account. You need to:
1. Register a user account
2. Create API keys for that user (via Third Party Key Pairs API or database)
3. Use those keys in the flow above

See [HOW_TO_GET_USER_BEARER_TOKEN.md](./HOW_TO_GET_USER_BEARER_TOKEN.md) for details.

### Q: What's the difference between the two Bearer tokens?

**A:** 
- **Bearer Token in Step 1-2**: Authenticates the USER who is granting authorization
- **Access Token in Step 3**: Token for the APPLICATION to access user's resources

### Q: Why do I need Step 2? Can't I just use the token from Step 1?

**A:** The Authorization Code flow is designed for scenarios where:
- A third-party app needs to access user resources
- The user needs to explicitly authorize the app
- The authorization code can be passed via browser redirect (secure for web apps)

### Q: Can the same client_id be used for both steps?

**A:** Yes! But in a real-world scenario:
- Step 1-2: Uses the USER's client_id (to authenticate the user)
- Step 3: Could use a DIFFERENT client_id (the third-party app's credentials)

For testing, you can use the same client_id throughout.

---

## Testing Script

Save this as `test-auth-flow.sh`:

```bash
#!/bin/bash

# Configuration
API_BASE="http://localhost:3000/api/v1"
CLIENT_ID="your_client_id_here"
CLIENT_SECRET="your_client_secret_here"
REDIRECT_URI="https://example.com/callback"

echo "========================================="
echo "OAuth 2.0 Authorization Code Flow Test"
echo "========================================="

# Step 1: Get Bearer Token
echo -e "\n[Step 1] Getting Bearer Token..."
TOKEN_RESPONSE=$(curl -s -X POST "$API_BASE/oauth/token" \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "grant_type=client_credentials&client_id=$CLIENT_ID&client_secret=$CLIENT_SECRET")

BEARER_TOKEN=$(echo $TOKEN_RESPONSE | jq -r '.access_token')
echo "✓ Bearer Token: ${BEARER_TOKEN:0:50}..."

# Step 2: Get Authorization Code
echo -e "\n[Step 2] Getting Authorization Code..."
AUTH_RESPONSE=$(curl -s -X GET "$API_BASE/oauth/authorize?\
client_id=$CLIENT_ID&\
response_type=code&\
redirect_uri=$REDIRECT_URI&\
state=test123" \
  -H "Authorization: Bearer $BEARER_TOKEN")

REDIRECT_URL=$(echo $AUTH_RESPONSE | jq -r '.redirect_url')
echo "✓ Redirect URL: $REDIRECT_URL"

# Extract code from redirect URL
CODE=$(echo $REDIRECT_URL | grep -oP 'code=\K[^&]+')
echo "✓ Authorization Code: $CODE"

# Step 3: Exchange Code for Token
echo -e "\n[Step 3] Exchanging Code for Access Token..."
FINAL_TOKEN_RESPONSE=$(curl -s -X POST "$API_BASE/oauth/token" \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "grant_type=authorization_code&\
client_id=$CLIENT_ID&\
client_secret=$CLIENT_SECRET&\
code=$CODE&\
redirect_uri=$REDIRECT_URI")

FINAL_ACCESS_TOKEN=$(echo $FINAL_TOKEN_RESPONSE | jq -r '.access_token')
echo "✓ Final Access Token: ${FINAL_ACCESS_TOKEN:0:50}..."

echo -e "\n========================================="
echo "✓ Authorization Code Flow Complete!"
echo "========================================="
echo -e "\nFull Response:"
echo $FINAL_TOKEN_RESPONSE | jq '.'
```

Make it executable and run:

```bash
chmod +x test-auth-flow.sh
./test-auth-flow.sh
```

---

## Next Steps

- ✅ Test the flow with Postman or cURL
- ✅ Implement PKCE for enhanced security
- ✅ Add proper state validation for CSRF protection
- ✅ Handle token expiration and refresh
- ✅ Read the full documentation: [OAUTH_AUTHORIZATION_CODE_FLOW.md](./OAUTH_AUTHORIZATION_CODE_FLOW.md)

