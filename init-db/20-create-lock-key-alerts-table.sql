-- Create lock_key_alerts table
-- API 19.3HW-ELK-003 Push alerts data
USE viact_cmp;

CREATE TABLE IF NOT EXISTS `lock_key_alerts` (
  `id` INT NOT NULL AUTO_INCREMENT COMMENT 'Auto-incrementing ID',
  `siteId` VARCHAR(255) NULL COMMENT 'Site ID - either siteId or cicSiteId is required',
  `cicSiteId` BIGINT NOT NULL COMMENT 'CIC Site ID - either siteId or cicSiteId is required',
  `deviceSn` VARCHAR(255) NOT NULL COMMENT 'Device Serial Number',
  `pushTime` DATETIME NOT NULL COMMENT 'Push Time (ISO 8601)',
  `alertId` VARCHAR(255) NOT NULL UNIQUE COMMENT 'Unique Alert ID',
  `alertLevel` INT NOT NULL COMMENT 'Alert Level: 0-Notification, 1-Major, 2-Critical',
  `alertTime` DATETIME NOT NULL COMMENT 'Alert Time (ISO 8601)',
  `alertType` INT NOT NULL COMMENT 'Alert Type: 1-Low battery, 2-Not locked long time, 3-Lock rod/rope damaged, 4-Failed to unlock, 5-Shell damage, 6-Lock rod damaged, 7-Cover opened, 8-Motor abnormal, 9-Others',
  `alertMessage` JSON NOT NULL COMMENT 'Alert Message in multiple languages (en-HK, zh-HK, zh-CN)',
  `metadata` JSON NULL COMMENT 'Optional metadata (notifyRecipient)',
  `alertStatus` INT NOT NULL DEFAULT 0 COMMENT 'Alert Status: 0-Unprocessed, 1-Processing, 2-Processed',
  `handleTime` DATETIME NULL COMMENT 'Handle Time (ISO 8601) - when alert was processed',
  `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE INDEX `idx_lka_alert_id` (`alertId`),
  INDEX `idx_lka_device_sn` (`deviceSn`),
  INDEX `idx_lka_site_id` (`siteId`),
  INDEX `idx_lka_cic_site_id` (`cicSiteId`),
  INDEX `idx_lka_alert_time` (`alertTime`),
  INDEX `idx_lka_alert_level` (`alertLevel`),
  INDEX `idx_lka_alert_status` (`alertStatus`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Lock & Key Alert data';

