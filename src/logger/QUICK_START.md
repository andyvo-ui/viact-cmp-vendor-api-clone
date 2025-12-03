# Logger Quick Start Guide

## ✅ Setup Complete!

The nestjs-pino logger module has been successfully configured for your application.

## 🚀 Getting Started

### 1. Verify Dependencies

The following packages are already installed:
- `nestjs-pino@^4.5.0`
- `pino-http@^11.0.0`
- `pino-pretty@^13.1.3`

If they're not installed, run:
```bash
pnpm install
```

### 2. Configure Environment

Copy the example environment files and adjust the `LOG_LEVEL`:

```bash
# For development
cp .development.env.example .development.env

# For production
cp .production.env.example .production.env
```

**Log Levels:**
- `trace` - Most verbose, for detailed debugging
- `debug` - Debug information (default for development)
- `info` - General information (default for production)
- `warn` - Warning messages
- `error` - Error messages
- `fatal` - Fatal errors

### 3. Start the Application

```bash
# Development mode with pretty logs
pnpm start:dev

# Production mode with JSON logs
pnpm start:prod
```

### 4. Test the Logger

Make a request to see automatic HTTP logging:

```bash
curl http://localhost:3000/api/v1/health
```

## 📝 Basic Usage

### In a Service

```typescript
import { Injectable } from '@nestjs/common';
import { InjectPinoLogger, PinoLogger } from 'nestjs-pino';

@Injectable()
export class MyService {
  constructor(
    @InjectPinoLogger(MyService.name)
    private readonly logger: PinoLogger,
  ) {}

  doSomething() {
    // Simple log
    this.logger.info('Doing something');
    
    // Structured log with context
    this.logger.info({ userId: '123', action: 'create' }, 'User action');
    
    // Error log
    try {
      // ... your code
    } catch (error) {
      this.logger.error({ err: error }, 'Operation failed');
    }
  }
}
```

### In a Controller

```typescript
import { Controller, Get } from '@nestjs/common';
import { PinoLogger } from 'nestjs-pino';

@Controller('items')
export class ItemsController {
  constructor(private readonly logger: PinoLogger) {
    this.logger.setContext(ItemsController.name);
  }

  @Get()
  findAll() {
    this.logger.info('Fetching all items');
    return [];
  }
}
```

## 🎯 What You Get

### Automatic Features

✅ **HTTP Request Logging** - All requests are logged automatically  
✅ **Sensitive Data Redaction** - Passwords and tokens are automatically hidden  
✅ **Request ID Tracking** - Unique ID for each request  
✅ **Performance Metrics** - Response time for each request  
✅ **Health Check Filtering** - Health endpoints excluded from logs  
✅ **Smart Log Levels** - Automatic levels based on HTTP status codes  

### Development Experience

In development, you'll see colorful, easy-to-read logs:

```
[2025-12-04 10:30:45.123] INFO  (UsersService): User logged in successfully
    userId: "123e4567-e89b-12d3-a456-426614174000"
    email: "user@example.com"
```

### Production Experience

In production, you'll get structured JSON logs:

```json
{
  "level": "info",
  "time": 1733307045123,
  "context": "UsersService",
  "userId": "123e4567-e89b-12d3-a456-426614174000",
  "email": "user@example.com",
  "msg": "User logged in successfully"
}
```

## 📚 Real Example

Check out `src/users/users.service.ts` to see the logger in action with real-world usage patterns.

## 🔍 Viewing Logs

### Development

Logs will automatically appear in your console with colors and formatting.

### Production

Pipe JSON logs to your preferred log management tool:

```bash
# View logs
docker-compose logs -f api

# Filter by level
docker-compose logs -f api | grep '"level":"error"'

# Save to file
docker-compose logs api > app.log
```

## ⚙️ Advanced Configuration

For advanced configuration options, see:
- `src/logger/logger.config.ts` - Main configuration
- `src/logger/README.md` - Comprehensive documentation
- `src/logger/SETUP_SUMMARY.md` - Detailed setup information

## 🆘 Troubleshooting

### Logs not appearing?

1. Check `LOG_LEVEL` in your `.env` file
2. Verify the logger module is imported in `app.module.ts`
3. Make sure you're injecting the logger correctly

### Logs are too verbose?

Set `LOG_LEVEL=info` or `LOG_LEVEL=warn` in your `.env` file

### Logs not colorful in development?

Make sure `NODE_ENV=development` in your `.env` file

## ✨ Best Practices

1. **Always use structured logging:**
   ```typescript
   // Good
   this.logger.info({ userId, action }, 'User performed action');
   
   // Not recommended
   this.logger.info(`User ${userId} performed ${action}`);
   ```

2. **Set context in constructors:**
   ```typescript
   constructor(
     @InjectPinoLogger(MyService.name)
     private readonly logger: PinoLogger,
   ) {}
   ```

3. **Include relevant IDs:**
   ```typescript
   this.logger.info({ userId, orderId, productId }, 'Order created');
   ```

4. **Use appropriate log levels:**
   - `debug` for development details
   - `info` for business events
   - `warn` for recoverable issues
   - `error` for actual errors

5. **Never log sensitive data manually:**
   ```typescript
   // Bad - don't do this
   this.logger.info({ password: user.password }, 'User data');
   
   // Good - passwords are auto-redacted from body
   this.logger.info({ userId: user.id }, 'User created');
   ```

## 🎓 Next Steps

1. Add logging to your services and controllers
2. Configure log aggregation (ELK, Datadog, etc.)
3. Set up alerts for error logs
4. Create dashboards for application metrics
5. Review the comprehensive documentation in `README.md`

## 📖 Documentation

- **Quick Start:** This file
- **Usage Guide:** `README.md`
- **Setup Details:** `SETUP_SUMMARY.md`
- **Configuration:** `logger.config.ts`

---

**Happy Logging! 🎉**

