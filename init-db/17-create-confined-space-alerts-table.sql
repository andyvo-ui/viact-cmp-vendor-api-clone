-- Create confined_space_alerts table
-- API 18.3HW-GD-003 Push alerts data
USE viact_cmp;

CREATE TABLE IF NOT EXISTS `confined_space_alerts` (
  `id` INT NOT NULL AUTO_INCREMENT COMMENT 'Auto-incrementing ID',
  `siteId` VARCHAR(255) NULL COMMENT 'Site ID - either siteId or cicSiteId is required',
  `cicSiteId` BIGINT NOT NULL COMMENT 'CIC Site ID - either siteId or cicSiteId is required',
  `deviceSn` VARCHAR(255) NOT NULL COMMENT 'Device Serial Number',
  `deviceName` VARCHAR(255) NOT NULL COMMENT 'Device Name',
  `pushTime` DATETIME NOT NULL COMMENT 'Push Time (ISO 8601)',
  `alertId` VARCHAR(255) NOT NULL UNIQUE COMMENT 'Unique Alert ID',
  `alertLevel` INT NOT NULL COMMENT 'Alert Level: 0-Low, 1-Medium, 2-High',
  `alertType` INT NOT NULL COMMENT 'Alert Type: 1-Humidity, 2-Temperature, 3-CO, 4-CO2, 5-O2, 6-HCHO, 7-TVOC, 8-PM25, 9-PM10, 10-H2S, 11-CH4, 9999-Others',
  `alertMessage` JSON NOT NULL COMMENT 'Alert Message in multiple languages (en-HK, zh-HK, zh-CN)',
  `alertTime` DATETIME NOT NULL COMMENT 'Alert Time (ISO 8601)',
  `alertNum` DOUBLE NOT NULL COMMENT 'Alert Number (measured value)',
  `thresholdMax` DOUBLE NULL COMMENT 'Alert Threshold - Upper Limit',
  `thresholdMin` DOUBLE NULL COMMENT 'Alert Threshold - Lower Limit',
  `metadata` JSON NULL COMMENT 'Optional metadata (notifyRecipient)',
  `videoUrl` VARCHAR(255) NULL COMMENT 'Video URL (mp4/avi/wmv/rmvb) - CIC 18.4HW-GD-004',
  `videoUploadedAt` DATETIME NULL COMMENT 'Video Upload Time (ISO 8601) - CIC 18.4HW-GD-004',
  `alertStatus` INT NOT NULL DEFAULT 0 COMMENT 'Alert Status: 0-Unprocessed, 1-Processing, 2-Processed',
  `handleTime` DATETIME NULL COMMENT 'Handle Time (ISO 8601) - when alert was processed',
  `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE INDEX `idx_csa_alert_id` (`alertId`),
  INDEX `idx_csa_device_sn` (`deviceSn`),
  INDEX `idx_csa_site_id` (`siteId`),
  INDEX `idx_csa_cic_site_id` (`cicSiteId`),
  INDEX `idx_csa_alert_time` (`alertTime`),
  INDEX `idx_csa_alert_level` (`alertLevel`),
  INDEX `idx_csa_alert_status` (`alertStatus`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Confined Space Alert data';

