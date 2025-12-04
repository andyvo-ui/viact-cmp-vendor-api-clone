-- Create smart_monitoring_devices table for CIC 14.1HW-SW-001 Push devices data
USE viact_cmp;

CREATE TABLE IF NOT EXISTS `smart_monitoring_devices` (
  `id` INT NOT NULL AUTO_INCREMENT COMMENT 'Auto-incrementing ID',
  `siteId` VARCHAR(255) NOT NULL COMMENT 'Site ID',
  `cicSiteId` BIGINT NULL COMMENT 'CIC Site ID',
  `deviceSn` VARCHAR(255) NOT NULL UNIQUE COMMENT 'Device Serial Number - unique identifier',
  `deviceName` VARCHAR(255) NOT NULL COMMENT 'Device Name',
  `pushTime` DATETIME NOT NULL COMMENT 'Push Time (ISO 8601)',
  `context` JSON NOT NULL COMMENT 'Worker context information',
  `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE INDEX `idx_device_sn` (`deviceSn`),
  INDEX `idx_site_id` (`siteId`),
  INDEX `idx_cic_site_id` (`cicSiteId`),
  INDEX `idx_push_time` (`pushTime`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Smart Monitoring Device data - CIC 14.1HW-SW-001 Push devices data';

