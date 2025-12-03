# Getting Started with Viact CMP Provider

Welcome! This guide will help you get up and running with the Viact CMP Provider API in minutes.

## 🎯 What You'll Build

By following this guide, you'll:
1. Set up a complete NestJS API server
2. Configure MySQL database
3. Create your first user account
4. Get OAuth2 credentials
5. Make authenticated API requests

## ⚡ Quick Start (5 minutes)

### Option 1: Automated Setup (Recommended)

```bash
# Run the quick start script
./scripts/quick-start.sh
```

This script will:
- Install dependencies
- Set up environment files
- Start Docker containers (MySQL & Redis)
- Launch the application

### Option 2: Manual Setup

#### Step 1: Install Dependencies

```bash
# Enable pnpm if not already installed
corepack enable
corepack prepare pnpm@latest --activate

# Install dependencies
pnpm install
```

#### Step 2: Configure Environment

```bash
cp .development.env.example .development.env
```

Edit `.development.env` and update database credentials:

```env
DB_HOST=localhost
DB_USERNAME=root
DB_PASSWORD=your-password
DB_DATABASE=viact_cmp
```

#### Step 3: Start Database

**Using Docker (Recommended):**

```bash
docker-compose up -d mysql redis
```

**Or install MySQL manually:**
- Install MySQL 8.0
- Create database: `CREATE DATABASE viact_cmp;`

#### Step 4: Start Application

```bash
pnpm run start:dev
```

## 🎉 You're Ready!

The application is now running at:
- **API:** http://localhost:3000/api/v1
- **Swagger Docs:** http://localhost:3000/api/v1/swagger-docs
- **Health Check:** http://localhost:3000/api/v1/health

## 📱 Your First API Request

### 1. Register a User

Open your terminal and run:

```bash
curl -X POST http://localhost:3000/api/v1/users/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "demo@example.com",
    "password": "Demo123456!",
    "firstName": "Demo",
    "lastName": "User"
  }'
```

**Response:**
```json
{
  "code": 10000,
  "msg": "success",
  "data": {
    "userId": "...",
    "email": "demo@example.com",
    "verificationToken": "abc-123-xyz",
    "message": "User registered successfully. Please verify your email."
  }
}
```

💡 **Save the `verificationToken`** - you'll need it in the next step!

### 2. Verify Your Email

```bash
curl -X POST http://localhost:3000/api/v1/users/verify \
  -H "Content-Type: application/json" \
  -d '{
    "token": "YOUR_VERIFICATION_TOKEN_HERE"
  }'
```

**Response:**
```json
{
  "code": 10000,
  "msg": "success"
}
```

### 3. Login to Get API Credentials

```bash
curl -X POST http://localhost:3000/api/v1/users/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "demo@example.com",
    "password": "Demo123456!"
  }'
```

**Response:**
```json
{
  "code": 10000,
  "msg": "success",
  "data": {
    "userId": "...",
    "email": "demo@example.com",
    "apiKeys": [
      {
        "clientId": "client_abc123...",
        "clientSecret": "secret_xyz789...",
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

💡 **Save your `clientId` and `clientSecret`** - these are your API credentials!

### 4. Get an OAuth2 Access Token

```bash
curl -X POST http://localhost:3000/api/v1/oauth/token \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "grant_type=client_credentials&client_id=YOUR_CLIENT_ID&client_secret=YOUR_CLIENT_SECRET"
```

**Response:**
```json
{
  "access_token": "access_abc123xyz789...",
  "token_type": "Bearer",
  "expires_in": 3600,
  "refresh_token": "refresh_abc123xyz789..."
}
```

💡 **Save your `access_token`** - use it to authenticate API requests!

### 5. Make an Authenticated Request

```bash
curl -X GET http://localhost:3000/api/v1/users/me \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

**Response:**
```json
{
  "code": 10000,
  "msg": "success",
  "data": {
    "id": "...",
    "email": "demo@example.com",
    "firstName": "Demo",
    "lastName": "User",
    "isVerified": true,
    "isActive": true
  }
}
```

## 🎊 Congratulations!

You've successfully:
- ✅ Set up the Viact CMP Provider
- ✅ Created a user account
- ✅ Obtained OAuth2 credentials
- ✅ Made authenticated API requests

## 🚀 Next Steps

### Explore the API

Visit the interactive Swagger documentation:
```
http://localhost:3000/api/v1/swagger-docs
```

Here you can:
- Browse all available endpoints
- Try API requests directly in your browser
- View request/response schemas
- Test authentication flows

### Use Postman or Insomnia

1. Import the API from Swagger: `http://localhost:3000/api/v1/swagger-docs-json`
2. Set up environment variables:
   - `BASE_URL`: `http://localhost:3000/api/v1`
   - `ACCESS_TOKEN`: Your access token
3. Start making requests!

### Build Your Application

Now you can integrate the API into your application:

**JavaScript/Node.js:**
```javascript
const response = await fetch('http://localhost:3000/api/v1/users/me', {
  headers: {
    'Authorization': `Bearer ${accessToken}`
  }
});
const data = await response.json();
console.log(data);
```

**Python:**
```python
import requests

headers = {'Authorization': f'Bearer {access_token}'}
response = requests.get('http://localhost:3000/api/v1/users/me', headers=headers)
print(response.json())
```

**cURL:**
```bash
curl -H "Authorization: Bearer $ACCESS_TOKEN" \
  http://localhost:3000/api/v1/users/me
```

## 📚 Learn More

### Documentation

- **[README.md](README.md)** - Project overview and features
- **[SETUP.md](SETUP.md)** - Detailed setup instructions
- **[API_EXAMPLES.md](API_EXAMPLES.md)** - Complete API examples
- **[FEATURES.md](FEATURES.md)** - Feature checklist
- **[CONTRIBUTING.md](CONTRIBUTING.md)** - How to contribute

### Key Concepts

#### OAuth2 Authentication Flow

1. Register user → Get verification token
2. Verify email → Activate account
3. Login → Get client credentials
4. Exchange credentials for access token
5. Use access token for API requests
6. Refresh token when expired

#### Rate Limiting

- **Limit:** 500 requests per second
- **Response:** HTTP 429 when exceeded
- **Headers:** `Retry-After`, `x-ratelimit-*`

#### Permissions

Default permissions granted to all users:
- `smartwatch:read` - Read smartwatch data
- `smartwatch:create` - Create smartwatch data
- `smartwatch:update` - Update smartwatch data
- `smartwatch:delete` - Delete smartwatch data

#### Response Format

**Success:**
```json
{
  "code": 10000,
  "msg": "success",
  "data": { ... }
}
```

**Error:**
```json
{
  "code": 10002,
  "msg": "missing parameters: email"
}
```

## 🐛 Troubleshooting

### Application won't start

**Problem:** Port 3000 is already in use

**Solution:** Change the port in `.development.env`:
```env
PORT=3001
```

### Database connection error

**Problem:** Can't connect to MySQL

**Solutions:**
1. Check MySQL is running: `docker ps | grep mysql`
2. Verify credentials in `.development.env`
3. Create database: `CREATE DATABASE viact_cmp;`

### Rate limit errors

**Problem:** Getting HTTP 429 errors

**Solution:** Increase rate limit in `.development.env`:
```env
RATE_LIMIT_LIMIT=10000
```

### Token expired

**Problem:** Getting "token expired" error

**Solution:** Use refresh token to get a new access token:
```bash
curl -X POST http://localhost:3000/api/v1/oauth/token \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "grant_type=refresh_token&client_id=YOUR_CLIENT_ID&client_secret=YOUR_CLIENT_SECRET&refresh_token=YOUR_REFRESH_TOKEN"
```

## 💡 Tips & Best Practices

### Development

1. **Use environment variables** - Never hardcode credentials
2. **Check Swagger docs** - Always refer to latest API documentation
3. **Handle errors** - Implement proper error handling in your code
4. **Use refresh tokens** - Refresh access tokens before they expire
5. **Monitor rate limits** - Check response headers for rate limit info

### Security

1. **Keep secrets safe** - Never commit `.env` files
2. **Use HTTPS in production** - Always use SSL/TLS
3. **Rotate tokens** - Regularly refresh access tokens
4. **Validate inputs** - Always validate user inputs
5. **Monitor errors** - Set up Sentry for production

### Performance

1. **Enable Redis** - Use caching for better performance
2. **Connection pooling** - Database connections are pooled automatically
3. **Rate limiting** - Respect rate limits in your application
4. **Batch requests** - Combine multiple operations when possible

## 🆘 Need Help?

- **Documentation:** Check the docs in this repository
- **Swagger:** http://localhost:3000/api/v1/swagger-docs
- **Issues:** Open an issue on GitHub
- **Examples:** See [API_EXAMPLES.md](API_EXAMPLES.md)

## 🎯 What's Next?

Now that you're up and running, you can:

1. **Explore all endpoints** in Swagger
2. **Add custom business logic** to the API
3. **Integrate with your frontend** application
4. **Deploy to production** using Docker
5. **Set up monitoring** with Sentry
6. **Add more features** as needed

Happy coding! 🚀

---

**Quick Links:**
- [API Documentation](http://localhost:3000/api/v1/swagger-docs)
- [Health Check](http://localhost:3000/api/v1/health)
- [Project README](README.md)
- [Setup Guide](SETUP.md)
- [API Examples](API_EXAMPLES.md)


