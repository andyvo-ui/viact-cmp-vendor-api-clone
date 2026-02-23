/**
 * E2E test setup.
 * Use NODE_ENV=development so ConfigModule loads .development.env (DB and other config).
 * OAUTH2_BYPASS so requests use test user (siteId: XPC, cicSiteId: 1001) without real OAuth2.
 */
process.env.NODE_ENV = 'development';
process.env.OAUTH2_BYPASS = 'true';
