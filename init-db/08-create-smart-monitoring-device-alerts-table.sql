-- Create smart_monitoring_device_alerts table
USE viact_cmp;

CREATE TABLE IF NOT EXISTS `smart_monitoring_device_alerts` (
  `id` INT NOT NULL AUTO_INCREMENT COMMENT 'Auto-incrementing ID',
  `siteId` VARCHAR(255) NOT NULL COMMENT 'Site ID',
  `cicSiteId` BIGINT NULL COMMENT 'CIC Site ID - either siteId or cicSiteId is required',
  `deviceSn` VARCHAR(255) NOT NULL COMMENT 'Device Serial Number',
  `pushTime` DATETIME NOT NULL COMMENT 'Push Time (ISO 8601)',
  `alertId` VARCHAR(255) NOT NULL UNIQUE COMMENT 'The unique number of the alert',
  `alertType` INT NOT NULL COMMENT 'Alert Type (1-11)',
  `alertLevel` INT NOT NULL DEFAULT 0 COMMENT 'Alert Level (0-Notification, 1-Major, 2-Critical)',
  `alertMessage` JSON NOT NULL COMMENT 'Alert message object with multilingual support (zh-CN, zh-HK, en-HK)',
  `alertTime` DATETIME NOT NULL COMMENT 'Alert Time (ISO 8601)',
  `alertNum` DECIMAL(10, 2) NULL COMMENT 'Alert value. When alertType is 1, 2, 5, or 7, it is not empty.',
  `metadata` JSON NULL COMMENT 'Optional metadata (notifyRecipient)',
  `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE INDEX `idx_alert_id` (`alertId`),
  INDEX `idx_device_sn` (`deviceSn`),
  INDEX `idx_site_id` (`siteId`),
  INDEX `idx_cic_site_id` (`cicSiteId`),
  INDEX `idx_push_time` (`pushTime`),
  INDEX `idx_alert_time` (`alertTime`),
  INDEX `idx_alert_type` (`alertType`),
  INDEX `idx_alert_level` (`alertLevel`),
  INDEX `idx_device_sn_alert_time` (`deviceSn`, `alertTime`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Smart Monitoring Device Alert data';

