-- Create ai_monitoring_device_alerts table
-- API 17.3HW-AC-003 Push alerts data
USE viact_cmp;

CREATE TABLE IF NOT EXISTS `ai_monitoring_device_alerts` (
  `id` INT NOT NULL AUTO_INCREMENT COMMENT 'Auto-incrementing ID',
  `siteId` VARCHAR(255) NOT NULL COMMENT 'Site ID',
  `cicSiteId` BIGINT NULL COMMENT 'CIC Site ID - either siteId or cicSiteId is required',
  `deviceSn` VARCHAR(255) NOT NULL COMMENT 'Device Serial Number',
  `pushTime` DATETIME NOT NULL COMMENT 'Push Time (ISO 8601)',
  `alertId` VARCHAR(255) NOT NULL UNIQUE COMMENT 'The unique number of the alert',
  `alertType` INT NOT NULL COMMENT 'Alert Type (1-17)',
  `alertLevel` INT NOT NULL DEFAULT 0 COMMENT 'Alert Level (0-Notification, 1-Major, 2-Critical)',
  `alertMessage` JSON NOT NULL COMMENT 'Alert message object with multilingual support (zh-CN, zh-HK, en-HK)',
  `alertTime` DATETIME NOT NULL COMMENT 'Alert Time (ISO 8601)',
  `metadata` JSON NULL COMMENT 'Optional metadata (notifyRecipient, triggerPersonnel, imageUrl)',
  `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE INDEX `idx_ai_alert_id` (`alertId`),
  INDEX `idx_ai_alert_device_sn` (`deviceSn`),
  INDEX `idx_ai_alert_site_id` (`siteId`),
  INDEX `idx_ai_alert_cic_site_id` (`cicSiteId`),
  INDEX `idx_ai_alert_push_time` (`pushTime`),
  INDEX `idx_ai_alert_time` (`alertTime`),
  INDEX `idx_ai_alert_type` (`alertType`),
  INDEX `idx_ai_alert_level` (`alertLevel`),
  INDEX `idx_ai_device_sn_alert_time` (`deviceSn`, `alertTime`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='AI Monitoring Device Alert data';

