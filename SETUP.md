# Setup Guide

## Quick Start

### 1. Install Dependencies

First, ensure pnpm is installed:

```bash
# Install pnpm via corepack (recommended)
corepack enable
corepack prepare pnpm@latest --activate

# Or install globally
npm install -g pnpm
```

Then install dependencies:

```bash
pnpm install
```

### 2. Configure Environment

Copy the example environment file:

```bash
cp .env.example .development.env
```

Edit `.development.env` and update the following variables:

```env
DB_HOST=localhost
DB_PORT=3306
DB_USERNAME=root
DB_PASSWORD=your-mysql-password
DB_DATABASE=viact_cmp
```

### 3. Setup MySQL Database

Create the database:

```sql
CREATE DATABASE viact_cmp CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

Or use Docker:

```bash
docker run -d \
  --name viact-mysql \
  -e MYSQL_ROOT_PASSWORD=root \
  -e MYSQL_DATABASE=viact_cmp \
  -p 3306:3306 \
  mysql:8.0
```

### 4. (Optional) Setup Redis

If you want to enable caching, set `REDIS_ENABLED=true` in your `.development.env` and start Redis:

```bash
docker run -d \
  --name viact-redis \
  -p 6379:6379 \
  redis:7-alpine
```

### 5. Start the Application

Development mode with hot reload:

```bash
pnpm run start:dev
```

The application will be available at:
- API: http://localhost:3000/api/v1
- Swagger Docs: http://localhost:3000/api/v1/swagger-docs

## Testing the API

### 1. Register a User

```bash
curl -X POST http://localhost:3000/api/v1/users/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "Password123!",
    "firstName": "Test",
    "lastName": "User"
  }'
```

Response:
```json
{
  "code": 10000,
  "msg": "success",
  "data": {
    "userId": "uuid-here",
    "email": "test@example.com",
    "verificationToken": "token-here",
    "message": "User registered successfully. Please verify your email."
  }
}
```

### 2. Verify Email

```bash
curl -X POST http://localhost:3000/api/v1/users/verify \
  -H "Content-Type: application/json" \
  -d '{
    "token": "verification-token-from-registration"
  }'
```

### 3. Login

```bash
curl -X POST http://localhost:3000/api/v1/users/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "Password123!"
  }'
```

Response includes your `clientId` and `clientSecret`:
```json
{
  "code": 10000,
  "msg": "success",
  "data": {
    "userId": "uuid-here",
    "email": "test@example.com",
    "apiKeys": [
      {
        "clientId": "client_xxx",
        "clientSecret": "secret_xxx",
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

### 4. Get OAuth2 Access Token

```bash
curl -X POST http://localhost:3000/api/v1/oauth/token \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "grant_type=client_credentials&client_id=YOUR_CLIENT_ID&client_secret=YOUR_CLIENT_SECRET"
```

Response:
```json
{
  "access_token": "access_xxx",
  "token_type": "Bearer",
  "expires_in": 3600,
  "refresh_token": "refresh_xxx"
}
```

### 5. Make Authenticated Request

```bash
curl -X GET http://localhost:3000/api/v1/users/me \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### 6. Refresh Access Token

```bash
curl -X POST http://localhost:3000/api/v1/oauth/token \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "grant_type=refresh_token&client_id=YOUR_CLIENT_ID&client_secret=YOUR_CLIENT_SECRET&refresh_token=YOUR_REFRESH_TOKEN"
```

## Docker Deployment

### Development with Docker

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f app

# Stop services
docker-compose down
```

### Production Deployment

1. Update `.production.env` with production settings:

```env
NODE_ENV=production
DB_PASSWORD=strong-production-password
JWT_SECRET=strong-random-secret-key
SENTRY_DSN=your-sentry-dsn
SENTRY_ENABLED=true
REDIS_ENABLED=true
```

2. Deploy:

```bash
docker-compose -f docker-compose.yml up -d
```

## Troubleshooting

### Database Connection Issues

1. Check MySQL is running:
```bash
docker ps | grep mysql
```

2. Test connection:
```bash
mysql -h localhost -u root -p -e "SHOW DATABASES;"
```

3. Check environment variables in `.development.env`

### Port Already in Use

If port 3000 is already in use, change the `PORT` in your `.development.env`:

```env
PORT=3001
```

### Redis Connection Issues

If Redis is enabled but not running:

1. Disable Redis temporarily:
```env
REDIS_ENABLED=false
```

2. Or start Redis:
```bash
docker run -d --name viact-redis -p 6379:6379 redis:7-alpine
```

### Rate Limiting Issues

If you're hitting rate limits during development, increase the limit in `.development.env`:

```env
RATE_LIMIT_LIMIT=10000
```

## Next Steps

1. **Configure Sentry** - Set up error tracking for production
2. **Add Custom Endpoints** - Extend the API with your business logic
3. **Setup CI/CD** - Automate testing and deployment
4. **Configure Monitoring** - Set up application monitoring
5. **SSL/TLS** - Configure HTTPS for production

## Additional Resources

- [NestJS Documentation](https://docs.nestjs.com/)
- [Sequelize Documentation](https://sequelize.org/)
- [Swagger/OpenAPI](https://swagger.io/)
- [OAuth2 Specification](https://oauth.net/2/)


