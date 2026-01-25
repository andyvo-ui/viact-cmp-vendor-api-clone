-- Create unified_devices table
-- Stores devices with category4S "others"
USE viact_cmp;

CREATE TABLE IF NOT EXISTS `unified_devices` (
  `id` INT NOT NULL AUTO_INCREMENT COMMENT 'Auto-incrementing ID',
  `siteId` VARCHAR(255) NOT NULL COMMENT 'Site ID',
  `cicSiteId` BIGINT NULL COMMENT 'CIC Site ID - either siteId or cicSiteId is required',
  `deviceSn` VARCHAR(255) NOT NULL COMMENT 'Device Serial Number',
  `deviceName` VARCHAR(255) NOT NULL COMMENT 'Device Name',
  `pushTime` DATETIME NOT NULL COMMENT 'Push Time (ISO 8601)',
  `metadata` JSON NULL COMMENT 'Optional metadata about the device',
  `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE INDEX `uk_unified_site_id_sn` (`siteId`, `deviceSn`),
  UNIQUE INDEX `uk_unified_cic_site_id_sn` (`cicSiteId`, `deviceSn`),
  INDEX `idx_unified_site_id` (`siteId`),
  INDEX `idx_unified_cic_site_id` (`cicSiteId`),
  INDEX `idx_unified_push_time` (`pushTime`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Unified Device data for category4S others';
