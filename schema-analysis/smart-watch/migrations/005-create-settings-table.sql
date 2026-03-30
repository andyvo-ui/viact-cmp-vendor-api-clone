-- Migration 005: Create settings table for alert notifications
-- Purpose: Alert notification settings per company/site
-- Date: 2024-03-30

CREATE TABLE IF NOT EXISTS smart_monitoring_device_settings (
  id VARCHAR(36) PRIMARY KEY COMMENT 'Settings ID (UUID)',
  siteId VARCHAR(255) NOT NULL UNIQUE COMMENT 'Company code (unique per site)',

  -- Alert channels
  alertEmail BOOLEAN DEFAULT 0 COMMENT 'Enable email alerts',
  alertTelegram BOOLEAN DEFAULT 0 COMMENT 'Enable Telegram alerts',
  alertSms BOOLEAN DEFAULT 0 COMMENT 'Enable SMS alerts',
  alertWebhook BOOLEAN DEFAULT 0 COMMENT 'Enable webhook alerts',

  -- Recipients
  emails TEXT COMMENT 'JSON array of email addresses: ["email1@example.com", "email2@example.com"]',
  telegramChannel VARCHAR(255) COMMENT 'Telegram channel ID or username',
  phoneNumbers TEXT COMMENT 'JSON array of phone numbers: ["+85212345678", "+85298765432"]',
  webhookUrl TEXT COMMENT 'Webhook endpoint URL',

  -- Alert settings
  alertThrottleMinutes INTEGER DEFAULT 10 COMMENT 'Minimum minutes between same alert type',
  enabledAlertTypes TEXT COMMENT 'JSON array of enabled alert types (null = all enabled)',

  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT 'Created timestamp',
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Updated timestamp',

  INDEX idx_site_id (siteId)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Alert notification settings for smart monitoring devices';

-- Example data
-- INSERT INTO smart_monitoring_device_settings (id, siteId, alertEmail, alertTelegram, emails, telegramChannel) VALUES
-- (UUID(), 'SITE001', 1, 1, '["admin@example.com", "safety@example.com"]', '@safety_alerts');

-- Alert types reference:
-- ["high_temperature", "low_temperature", "high_heart_rate", "low_heart_rate",
--  "low_battery", "standstill", "sos", "fall", "watch_off", "helmet_off",
--  "clock_in", "health_abnormal", "area_in", "geo_fence",
--  "enter_restricted_zone", "exit_safety_zone"]
