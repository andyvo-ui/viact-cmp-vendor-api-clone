-- Create scaffold_coupler_alerts table
-- API 23.3HW-SCF-003 Push alerts data
-- API 23.4HW-SCF-004 Push alert handling status
USE viact_cmp;

CREATE TABLE IF NOT EXISTS `scaffold_coupler_alerts` (
  `id` INT NOT NULL AUTO_INCREMENT COMMENT 'Auto-incrementing ID',
  `siteId` VARCHAR(255) NULL COMMENT 'Site ID - either siteId or cicSiteId is required',
  `cicSiteId` BIGINT NOT NULL COMMENT 'CIC Site ID - required for data partitioning',
  `deviceSn` VARCHAR(255) NOT NULL COMMENT 'Device Serial Number',
  `pushTime` DATETIME NOT NULL COMMENT 'Push Time (ISO 8601)',
  `alertId` VARCHAR(255) NOT NULL UNIQUE COMMENT 'Unique Alert ID',
  `alertLevel` INT NOT NULL DEFAULT 0 COMMENT 'Alert Level (0-Notification, 1-Major, 2-Critical)',
  `alertTime` DATETIME NOT NULL COMMENT 'Alert Time (ISO 8601)',
  `alertType` INT NOT NULL COMMENT 'Alert Type (Scaffold Coupler specific taxonomy)',
  `alertMessage` JSON NOT NULL COMMENT 'Alert message object with multilingual support (zh-CN, zh-HK, en-HK)',
  `metadata` JSON NULL COMMENT 'Optional metadata (notifyRecipient)',
  `alertStatus` INT NOT NULL DEFAULT 0 COMMENT 'Handle status (0-Unprocessed, 1-Processing, 2-Processed)',
  `handleTime` DATETIME NULL COMMENT 'Handle Time (ISO 8601), Required when the status is processed',
  `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE INDEX `idx_scf_alert_id` (`alertId`),
  INDEX `idx_scf_device_sn` (`deviceSn`),
  INDEX `idx_scf_site_id` (`siteId`),
  INDEX `idx_scf_cic_site_id` (`cicSiteId`),
  INDEX `idx_scf_alert_status` (`alertStatus`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Scaffold Coupler Alert data';


