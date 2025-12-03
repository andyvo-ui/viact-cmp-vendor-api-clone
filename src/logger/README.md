# Logger Module

This module provides structured logging using `nestjs-pino` with `pino` and `pino-http`.

## Features

- **Automatic HTTP request/response logging**: All incoming HTTP requests and outgoing responses are logged automatically
- **Pretty printing in development**: Colored, formatted logs for easier debugging
- **JSON logging in production**: Structured JSON logs for better parsing and analysis
- **Sensitive data redaction**: Automatically redacts passwords, tokens, and authorization headers
- **Request ID tracking**: Automatically generates and tracks request IDs across the application
- **Custom log levels**: Different log levels based on HTTP status codes
- **Health check filtering**: Health check endpoints are excluded from automatic logging

## Configuration

The logger is configured via environment variables:

- `NODE_ENV`: Set to `production` for JSON logs or `development` for pretty-printed logs
- `LOG_LEVEL`: Set the minimum log level (`trace`, `debug`, `info`, `warn`, `error`, `fatal`). Default: `info`

## Usage in Controllers

```typescript
import { Controller, Get } from '@nestjs/common';
import { PinoLogger } from 'nestjs-pino';

@Controller('users')
export class UsersController {
  constructor(private readonly logger: PinoLogger) {
    // Set context for this controller
    this.logger.setContext(UsersController.name);
  }

  @Get()
  findAll() {
    this.logger.info('Fetching all users');
    
    try {
      // Your logic here
      const users = [];
      this.logger.debug({ count: users.length }, 'Users retrieved');
      return users;
    } catch (error) {
      this.logger.error({ err: error }, 'Failed to fetch users');
      throw error;
    }
  }
}
```

## Usage in Services

```typescript
import { Injectable } from '@nestjs/common';
import { PinoLogger, InjectPinoLogger } from 'nestjs-pino';

@Injectable()
export class UsersService {
  constructor(
    @InjectPinoLogger(UsersService.name)
    private readonly logger: PinoLogger,
  ) {}

  async createUser(userData: any) {
    this.logger.info({ userId: userData.id }, 'Creating new user');
    
    try {
      // Your business logic
      const user = await this.userRepository.create(userData);
      
      this.logger.info(
        { userId: user.id, email: user.email },
        'User created successfully',
      );
      
      return user;
    } catch (error) {
      this.logger.error(
        { err: error, userData },
        'Failed to create user',
      );
      throw error;
    }
  }

  async processData() {
    const startTime = Date.now();
    
    this.logger.debug('Starting data processing');
    
    // Process data...
    
    const duration = Date.now() - startTime;
    this.logger.info({ duration }, 'Data processing completed');
  }
}
```

## Log Levels

Use the appropriate log level for different scenarios:

- `trace`: Very detailed debugging information (rarely used)
- `debug`: Debugging information useful during development
- `info`: General informational messages about application flow
- `warn`: Warning messages for potentially harmful situations
- `error`: Error messages for error events that might still allow the app to continue
- `fatal`: Severe error messages that will likely lead to app termination

## Structured Logging

Always use structured logging with context objects:

```typescript
// Good - structured with context
this.logger.info({ userId, action: 'login' }, 'User logged in');

// Avoid - plain string only
this.logger.info('User logged in');
```

## Automatic HTTP Logging

All HTTP requests are automatically logged with:
- Request method and URL
- Query parameters and route parameters
- Response status code
- Response time
- Request ID for tracing
- Client IP address

Example automatic log output:
```json
{
  "level": "info",
  "time": 1234567890,
  "request": {
    "id": "1234567890-abc123",
    "method": "GET",
    "url": "/api/v1/users/123",
    "query": {},
    "params": { "id": "123" }
  },
  "response": {
    "statusCode": 200
  },
  "duration": 45,
  "msg": "GET /api/v1/users/123 completed"
}
```

## Sensitive Data Redaction

The following fields are automatically redacted from logs:
- `req.headers.authorization`
- `req.headers.cookie`
- `req.body.password`
- `req.body.token`
- `req.body.refreshToken`
- `req.body.access_token`
- `req.body.refresh_token`

These fields will show as `[REDACTED]` in the logs.

## Integration with Other Modules

The logger is automatically available in all modules since it's imported in the root AppModule. You can inject it anywhere in your application:

```typescript
import { PinoLogger } from 'nestjs-pino';

@Injectable()
export class AnyService {
  constructor(private readonly logger: PinoLogger) {
    this.logger.setContext(AnyService.name);
  }
}
```

## Best Practices

1. **Always set context**: Use `setContext()` or `@InjectPinoLogger()` to identify the source of logs
2. **Use structured data**: Pass objects as the first parameter for better log parsing
3. **Include relevant IDs**: Always include entity IDs (userId, orderId, etc.) in logs
4. **Log business events**: Log important business events (user created, order placed, etc.)
5. **Avoid logging sensitive data**: Never log passwords, tokens, or personal information explicitly
6. **Use appropriate log levels**: Don't use `error` for validation failures, use `warn` instead
7. **Performance monitoring**: Log start and end of long-running operations with duration

## Example: Comprehensive Service Logging

```typescript
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectPinoLogger, PinoLogger } from 'nestjs-pino';

@Injectable()
export class OrderService {
  constructor(
    @InjectPinoLogger(OrderService.name)
    private readonly logger: PinoLogger,
  ) {}

  async processOrder(orderId: string) {
    const startTime = Date.now();
    
    this.logger.info({ orderId }, 'Processing order started');
    
    try {
      // Fetch order
      this.logger.debug({ orderId }, 'Fetching order details');
      const order = await this.getOrder(orderId);
      
      if (!order) {
        this.logger.warn({ orderId }, 'Order not found');
        throw new NotFoundException('Order not found');
      }
      
      // Process payment
      this.logger.info({ orderId, amount: order.total }, 'Processing payment');
      await this.processPayment(order);
      
      // Update status
      this.logger.debug({ orderId, status: 'completed' }, 'Updating order status');
      await this.updateOrderStatus(orderId, 'completed');
      
      const duration = Date.now() - startTime;
      this.logger.info(
        { orderId, duration, status: 'completed' },
        'Order processing completed successfully',
      );
      
      return order;
    } catch (error) {
      const duration = Date.now() - startTime;
      this.logger.error(
        { 
          orderId, 
          duration,
          err: error,
          errorMessage: error.message 
        },
        'Order processing failed',
      );
      throw error;
    }
  }
}
```

