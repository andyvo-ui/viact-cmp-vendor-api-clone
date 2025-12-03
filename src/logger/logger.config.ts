import { Params } from 'nestjs-pino';
import { ConfigService } from '@nestjs/config';

export const createLoggerConfig = (
  configService: ConfigService,
): Params => {
  const isProduction = configService.get('NODE_ENV') === 'production';
  const logLevel = configService.get('LOG_LEVEL', 'info');

  return {
    pinoHttp: {
      level: logLevel,
      
      // Transport configuration for pretty printing in development
      transport: isProduction
        ? undefined
        : {
            target: 'pino-pretty',
            options: {
              colorize: true,
              levelFirst: true,
              translateTime: 'yyyy-mm-dd HH:MM:ss.l',
              ignore: 'pid,hostname',
              singleLine: false,
              messageFormat: '{req.method} {req.url} - {msg}',
            },
          },

      // Custom serializers
      serializers: {
        req: (req: any) => ({
          id: req.id,
          method: req.method,
          url: req.url,
          query: req.query,
          params: req.params,
          // Don't log sensitive headers
          headers: {
            host: req.headers.host,
            'user-agent': req.headers['user-agent'],
            'content-type': req.headers['content-type'],
          },
          remoteAddress: req.remoteAddress,
          remotePort: req.remotePort,
        }),
        res: (res: any) => ({
          statusCode: res.statusCode,
          // Don't log all response headers
          headers: {
            'content-type': res.headers?.['content-type'],
          },
        }),
        err: (err: any) => ({
          type: err.type,
          message: err.message,
          stack: err.stack,
          code: err.code,
          statusCode: err.statusCode,
        }),
      },

      // Redact sensitive information
      redact: {
        paths: [
          'req.headers.authorization',
          'req.headers.cookie',
          'req.body.password',
          'req.body.token',
          'req.body.refreshToken',
          'req.body.access_token',
          'req.body.refresh_token',
        ],
        censor: '[REDACTED]',
      },

      // Custom log level based on HTTP status code
      customLogLevel: function (req, res, err) {
        if (res.statusCode >= 400 && res.statusCode < 500) {
          return 'warn';
        } else if (res.statusCode >= 500 || err) {
          return 'error';
        } else if (res.statusCode >= 300 && res.statusCode < 400) {
          return 'silent';
        }
        return 'info';
      },

      // Custom success message
      customSuccessMessage: function (req, res) {
        if (res.statusCode === 404) {
          return 'Resource not found';
        }
        return `${req.method} ${req.url} completed`;
      },

      // Custom error message
      customErrorMessage: function (req, res, err) {
        return `${req.method} ${req.url} failed with error: ${err.message}`;
      },

      // Auto-logging
      autoLogging: {
        ignore: (req) => {
          // Don't log health check requests
          return req.url === '/health' || req.url === '/api/v1/health';
        },
      },

      // Generate request id
      genReqId: (req, res) => {
        const existingId = req.id ?? req.headers['x-request-id'];
        if (existingId) return existingId;
        
        // Generate a unique request ID
        return `${Date.now()}-${Math.random().toString(36).substring(7)}`;
      },

      // Custom attribute keys
      customAttributeKeys: {
        req: 'request',
        res: 'response',
        err: 'error',
        responseTime: 'duration',
      },

      // Base options for pino
      base: isProduction
        ? {
            pid: process.pid,
            hostname: process.env.HOSTNAME || 'unknown',
          }
        : undefined,

      // Additional context
      formatters: {
        level: (label: string) => {
          return { level: label };
        },
      },
    },
  };
};

