# Logger Module Setup Summary

## Overview

The logger module has been successfully set up using `nestjs-pino`, which provides structured JSON logging with automatic HTTP request/response logging.

## What Was Installed

The following dependencies were added to the project:

```json
{
  "nestjs-pino": "^4.5.0",
  "pino-http": "^11.0.0",
  "pino-pretty": "^13.1.3"
}
```

## Files Created/Modified

### New Files Created

1. **`src/logger/logger.config.ts`** - Logger configuration with environment-based settings
2. **`src/logger/logger.module.ts`** - Logger module that integrates with NestJS
3. **`src/logger/README.md`** - Comprehensive documentation on how to use the logger

### Modified Files

1. **`src/app.module.ts`** - Added LoggerModule to imports
2. **`src/main.ts`** - Configured the application to use Pino logger
3. **`src/users/users.service.ts`** - Updated with logger implementation as a practical example

## Key Features

### 1. Environment-Based Configuration

- **Development**: Pretty-printed, colored logs for easy debugging
- **Production**: JSON-formatted logs for efficient parsing and analysis

### 2. Automatic HTTP Logging

All HTTP requests and responses are automatically logged with:
- Request method, URL, query parameters, and route parameters
- Response status code
- Response time (duration)
- Unique request ID for tracing
- Client IP address

### 3. Sensitive Data Protection

Automatically redacts sensitive information:
- Authorization headers
- Cookies
- Passwords
- Tokens (access_token, refresh_token, etc.)

### 4. Smart Log Levels

Automatically determines log level based on HTTP status:
- 2xx: `info`
- 3xx: `silent` (no log)
- 4xx: `warn`
- 5xx: `error`

### 5. Health Check Filtering

Health check endpoints (`/health`, `/api/v1/health`) are automatically excluded from logging to reduce noise.

## Configuration

### Environment Variables

Add these to your `.env` files:

```bash
# Logging Configuration
NODE_ENV=development  # or 'production'
LOG_LEVEL=info       # Options: trace, debug, info, warn, error, fatal
```

### Example .development.env

```bash
NODE_ENV=development
LOG_LEVEL=debug
```

### Example .production.env

```bash
NODE_ENV=production
LOG_LEVEL=info
```

## Usage Examples

### In Controllers

```typescript
import { Controller, Get } from '@nestjs/common';
import { PinoLogger } from 'nestjs-pino';

@Controller('users')
export class UsersController {
  constructor(private readonly logger: PinoLogger) {
    this.logger.setContext(UsersController.name);
  }

  @Get()
  findAll() {
    this.logger.info('Fetching all users');
    // Your logic here
  }
}
```

### In Services (Recommended)

```typescript
import { Injectable } from '@nestjs/common';
import { InjectPinoLogger, PinoLogger } from 'nestjs-pino';

@Injectable()
export class UsersService {
  constructor(
    @InjectPinoLogger(UsersService.name)
    private readonly logger: PinoLogger,
  ) {}

  async createUser(userData: any) {
    this.logger.info({ userId: userData.id }, 'Creating new user');
    
    try {
      const user = await this.userRepository.create(userData);
      this.logger.info({ userId: user.id }, 'User created successfully');
      return user;
    } catch (error) {
      this.logger.error({ err: error }, 'Failed to create user');
      throw error;
    }
  }
}
```

## Log Output Examples

### Development (Pretty)

```
[2025-12-04 10:30:45.123] INFO  (UsersService): Creating new user
    userId: "123e4567-e89b-12d3-a456-426614174000"
[2025-12-04 10:30:45.456] INFO  (UsersService): User created successfully
    userId: "123e4567-e89b-12d3-a456-426614174000"
    email: "user@example.com"
```

### Production (JSON)

```json
{
  "level": "info",
  "time": 1733307045123,
  "pid": 12345,
  "hostname": "api-server-1",
  "context": "UsersService",
  "userId": "123e4567-e89b-12d3-a456-426614174000",
  "msg": "Creating new user"
}
```

### HTTP Request Log (JSON)

```json
{
  "level": "info",
  "time": 1733307045123,
  "request": {
    "id": "1733307045123-abc123",
    "method": "POST",
    "url": "/api/v1/users",
    "query": {},
    "params": {},
    "headers": {
      "host": "localhost:3000",
      "user-agent": "Mozilla/5.0...",
      "content-type": "application/json"
    },
    "remoteAddress": "127.0.0.1"
  },
  "response": {
    "statusCode": 201,
    "headers": {
      "content-type": "application/json"
    }
  },
  "duration": 142,
  "msg": "POST /api/v1/users completed"
}
```

## Real-World Example

The `UsersService` has been updated to demonstrate logger usage:

```typescript:24:80:/home/shenlong/work/viact/viact-cmp-vendor-api/src/users/users.service.ts
async register(registerDto: RegisterDto) {
  this.logger.info({ email: registerDto.email }, 'Starting user registration');

  const existingUser = await this.userModel.findOne({
    where: { email: registerDto.email },
  });

  if (existingUser) {
    this.logger.warn(
      { email: registerDto.email },
      'Registration failed: user already exists',
    );
    throw new ApiException(
      RESPONSE_CODES.USER_ALREADY_EXISTS,
      'user already exists',
      HttpStatus.BAD_REQUEST,
    );
  }

  // ... rest of the implementation
  
  this.logger.info(
    {
      userId: user.id,
      email: user.email,
      permissionsCount: DEFAULT_PERMISSIONS.length,
    },
    'User registration completed successfully',
  );
}
```

## Testing the Logger

### 1. Start the Application

```bash
pnpm start:dev
```

### 2. Make a Request

```bash
curl http://localhost:3000/api/v1/health
```

### 3. Check the Logs

You should see:
- Pretty-printed colored logs in development
- Structured JSON logs in production
- Automatic HTTP request/response logging

### 4. Test Different Log Levels

Try setting `LOG_LEVEL=debug` in your `.env` file to see more detailed logs.

## Benefits

1. **Better Debugging**: Structured logs make it easier to find and fix issues
2. **Production Ready**: JSON logs can be easily parsed by log aggregation tools (ELK, Splunk, etc.)
3. **Performance**: Pino is one of the fastest logging libraries for Node.js
4. **Security**: Automatic redaction of sensitive data
5. **Traceability**: Request IDs allow tracking requests across microservices
6. **Observability**: Rich context in logs helps understand application behavior

## Integration with External Tools

The structured JSON logs can be easily integrated with:

- **Elasticsearch + Kibana**: For log aggregation and visualization
- **Datadog**: For monitoring and alerting
- **Splunk**: For log analysis
- **CloudWatch**: For AWS deployments
- **Loki**: For Grafana integration

## Next Steps

1. Configure your log aggregation tool to consume the JSON logs
2. Set up alerts for error logs (level: error or fatal)
3. Create dashboards to visualize application metrics from logs
4. Add custom context to logs specific to your business needs
5. Consider adding distributed tracing with request ID propagation

## References

- [nestjs-pino Documentation](https://github.com/iamolegga/nestjs-pino)
- [Pino Documentation](https://getpino.io/)
- [Pino Best Practices](https://getpino.io/#/docs/best-practices)

## Support

For detailed usage instructions and examples, see the `README.md` file in this directory.

