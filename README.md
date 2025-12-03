# Viact CMP Provider API

A comprehensive NestJS-based API provider with OAuth2 authentication, rate limiting, and MySQL database integration.

## Features

- ✅ **NestJS Framework** - Modern, scalable Node.js framework
- ✅ **MySQL + Sequelize** - Robust database integration with ORM
- ✅ **OAuth2 Authentication** - Client credentials and refresh token flows
- ✅ **Rate Limiting** - 500 requests per second with proper headers
- ✅ **Payload Size Limiting** - Maximum 10MB per request
- ✅ **Swagger Documentation** - Interactive API documentation at `/api/v1/swagger-docs`
- ✅ **Sentry Integration** - Error tracking and monitoring
- ✅ **Redis Caching** - Optional caching layer
- ✅ **Docker Support** - Complete containerization with docker-compose
- ✅ **User Management** - Registration, verification, and login
- ✅ **Permission System** - Fine-grained access control
- ✅ **Standardized Responses** - Consistent error and success formats

## Prerequisites

- Node.js >= 18.0.0 (supports up to Node 22)
- pnpm >= 8.0.0
- MySQL 8.0
- Redis (optional, for caching)
- Docker & Docker Compose (for containerized deployment)

## Technology Stack

- **NestJS 11** - Latest version with enhanced performance
- **TypeScript 5.7** - Latest TypeScript features
- **Node.js 22** - Latest LTS support
- **pnpm 9** - Fast, disk space efficient package manager
- **MySQL 8.0** - Relational database
- **Sequelize 6.37** - Modern ORM
- **Redis 7** - Caching layer
- **Swagger 8** - API documentation
- **Sentry 8** - Error tracking

## 📦 Package Manager

This project uses **pnpm** for faster and more efficient package management. If you don't have pnpm installed:

```bash
# Enable pnpm via Corepack (recommended)
corepack enable
corepack prepare pnpm@latest --activate
```

See [PNPM_MIGRATION.md](PNPM_MIGRATION.md) for detailed migration guide and benefits.

## Installation

### Local Development

1. Clone the repository:
```bash
git clone <repository-url>
cd viact-cmp-provider
```

2. Install dependencies:
```bash
pnpm install
```

3. Configure environment variables:
```bash
cp .development.env.example .development.env
# Edit .development.env with your configuration
```

4. Start the application:
```bash
npm run start:dev
```

### Docker Deployment

1. Configure production environment:
```bash
cp .production.env.example .production.env
# Edit .production.env with your production settings
```

2. Start all services:
```bash
docker-compose up -d
```

3. Check logs:
```bash
docker-compose logs -f app
```

## API Documentation

Once the application is running, access the Swagger documentation at:

```
http://localhost:3000/api/v1/swagger-docs
```

## Authentication Flow

### 1. Register a User

```bash
POST /api/v1/users/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "Password123!",
  "firstName": "John",
  "lastName": "Doe"
}
```

Response includes a verification token and automatically generated API credentials.

### 2. Verify Email

```bash
POST /api/v1/users/verify
Content-Type: application/json

{
  "token": "verification-token-from-registration"
}
```

### 3. Login

```bash
POST /api/v1/users/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "Password123!"
}
```

Response includes `clientId` and `clientSecret` for OAuth2 authentication.

### 4. Get OAuth2 Access Token

```bash
POST /api/v1/oauth/token
Content-Type: application/x-www-form-urlencoded

grant_type=client_credentials&client_id=<your-client-id>&client_secret=<your-client-secret>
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

### 5. Use Access Token

```bash
GET /api/v1/users/me
Authorization: Bearer <access-token>
```

### 6. Refresh Token

```bash
POST /api/v1/oauth/token
Content-Type: application/x-www-form-urlencoded

grant_type=refresh_token&client_id=<your-client-id>&client_secret=<your-client-secret>&refresh_token=<refresh-token>
```

## Response Formats

### Success Response (POST/PUT/DELETE)

```json
{
  "code": 10000,
  "msg": "success"
}
```

### Success Response with Data (GET)

```json
{
  "code": 10000,
  "msg": "success",
  "data": {
    // response data
  }
}
```

### Error Response

```json
{
  "code": 10002,
  "msg": "missing parameters: siteId"
}
```

## Rate Limiting

The API enforces rate limiting at **500 requests per second** per client.

When rate limit is exceeded, you'll receive:

**HTTP 429 Too Many Requests**

```json
{
  "code": 10100,
  "msg": "rate limit exceeded"
}
```

**Response Headers:**
- `Retry-After: 100`
- `x-ratelimit-limit: 500`
- `x-ratelimit-remaining: 0`
- `x-ratelimit-reset: 1641298126`

## Payload Size Limit

Maximum allowed payload size: **10 MB (10,485,760 bytes)** per request.

Exceeding this limit returns:

**HTTP 413 Payload Too Large**

```json
{
  "code": 10101,
  "msg": "Maximum allowed payload size: 10485760 bytes per request"
}
```

## Response Codes

| Code  | Description                  |
|-------|------------------------------|
| 10000 | Success                      |
| 10001 | General error                |
| 10002 | Missing parameters           |
| 10003 | Invalid parameters           |
| 10004 | Unauthorized                 |
| 10005 | Forbidden                    |
| 10006 | Not found                    |
| 10007 | Internal server error        |
| 10100 | Rate limit exceeded          |
| 10101 | Payload too large            |
| 10200 | Invalid credentials          |
| 10201 | Token expired                |
| 10202 | Token invalid                |
| 10300 | User already exists          |
| 10301 | User not found               |
| 10302 | User not verified            |
| 10400 | Insufficient permissions     |

## Permissions

Default permissions granted to new users:

- `smartwatch:read`
- `smartwatch:create`
- `smartwatch:update`
- `smartwatch:delete`

## Environment Variables

### Application
- `NODE_ENV` - Environment (development/production)
- `PORT` - Server port (default: 3000)
- `API_PREFIX` - API prefix (default: api/v1)

### Database
- `DB_HOST` - MySQL host
- `DB_PORT` - MySQL port (default: 3306)
- `DB_USERNAME` - MySQL username
- `DB_PASSWORD` - MySQL password
- `DB_DATABASE` - Database name
- `DB_SYNC` - Auto-sync models (development only)
- `DB_LOGGING` - Enable SQL logging

### Security
- `JWT_SECRET` - JWT secret key
- `JWT_EXPIRES_IN` - JWT expiration time (seconds)
- `OAUTH_ACCESS_TOKEN_LIFETIME` - Access token lifetime (seconds)
- `OAUTH_REFRESH_TOKEN_LIFETIME` - Refresh token lifetime (seconds)

### Sentry
- `SENTRY_DSN` - Sentry DSN
- `SENTRY_ENVIRONMENT` - Sentry environment
- `SENTRY_ENABLED` - Enable Sentry (true/false)

### Redis
- `REDIS_ENABLED` - Enable Redis caching (true/false)
- `REDIS_HOST` - Redis host
- `REDIS_PORT` - Redis port (default: 6379)
- `REDIS_PASSWORD` - Redis password
- `REDIS_DB` - Redis database number
- `REDIS_TTL` - Cache TTL (seconds)

### Rate Limiting
- `RATE_LIMIT_TTL` - Rate limit window (seconds)
- `RATE_LIMIT_LIMIT` - Max requests per window

### Payload
- `MAX_PAYLOAD_SIZE` - Maximum payload size (bytes)

## Project Structure

```
viact-cmp-provider/
├── src/
│   ├── auth/                    # OAuth2 authentication
│   │   ├── guards/              # Auth guards
│   │   ├── strategies/          # Passport strategies
│   │   ├── auth.controller.ts
│   │   ├── auth.service.ts
│   │   └── auth.module.ts
│   ├── common/                  # Shared utilities
│   │   ├── constants/           # Response codes, permissions
│   │   ├── decorators/          # Custom decorators
│   │   ├── dto/                 # Common DTOs
│   │   ├── exceptions/          # Custom exceptions
│   │   ├── filters/             # Exception filters
│   │   ├── guards/              # Common guards
│   │   └── interceptors/        # Response interceptors
│   ├── config/                  # Configuration files
│   │   ├── redis.config.ts
│   │   └── sentry.config.ts
│   ├── database/                # Database layer
│   │   ├── models/              # Sequelize models
│   │   └── database.module.ts
│   ├── health/                  # Health check
│   ├── users/                   # User management
│   │   ├── dto/
│   │   ├── users.controller.ts
│   │   ├── users.service.ts
│   │   └── users.module.ts
│   ├── app.module.ts
│   └── main.ts
├── .development.env             # Development environment
├── .production.env              # Production environment
├── docker-compose.yml           # Docker compose configuration
├── Dockerfile                   # Docker image definition
├── package.json
└── README.md
```

## Database Models

### Users
- User accounts with email verification
- Password hashing with bcrypt
- Active/inactive status

### Third Party Key Pairs
- OAuth2 client credentials (clientId, clientSecret)
- Automatically generated on user registration
- Associated with granted permissions

### Third Party Granted Permissions
- Fine-grained permission system
- Default permissions: smartwatch CRUD operations

### OAuth Access Tokens
- Bearer tokens for API authentication
- Configurable expiration time
- Linked to client and user

### OAuth Refresh Tokens
- Long-lived tokens for refreshing access
- Separate expiration from access tokens

## Development

### Run in development mode:
```bash
pnpm run start:dev
```

### Build for production:
```bash
pnpm run build
```

### Run tests:
```bash
pnpm run test
```

### Lint code:
```bash
pnpm run lint
```

### Format code:
```bash
pnpm run format
```

## Production Deployment

1. Set up production environment variables in `.production.env`
2. Build and start with Docker Compose:
```bash
docker-compose up -d
```

3. Monitor logs:
```bash
docker-compose logs -f
```

4. Stop services:
```bash
docker-compose down
```

## Security Considerations

1. **Change default secrets** - Update `JWT_SECRET` and database passwords
2. **Enable Sentry** - Configure Sentry DSN for error tracking
3. **Use HTTPS** - Deploy behind a reverse proxy with SSL
4. **Rate limiting** - Adjust rate limits based on your requirements
5. **Database backups** - Set up regular MySQL backups
6. **Redis persistence** - Configure Redis persistence for production

## Support

For issues and questions, please contact the development team.

## License

MIT


