-- Create confined_space_devices table
-- API 18.1HW-GD-001 Push devices data
USE viact_cmp;

CREATE TABLE IF NOT EXISTS `confined_space_devices` (
  `id` INT NOT NULL AUTO_INCREMENT COMMENT 'Auto-incrementing ID',
  `siteId` VARCHAR(255) NULL COMMENT 'Site ID - either siteId or cicSiteId is required',
  `cicSiteId` BIGINT NOT NULL COMMENT 'CIC Site ID - either siteId or cicSiteId is required',
  `deviceSn` VARCHAR(255) NOT NULL UNIQUE COMMENT 'Device Serial Number - unique identifier',
  `deviceName` VARCHAR(255) NOT NULL COMMENT 'Device Name',
  `spaceName` VARCHAR(255) NOT NULL COMMENT 'Space Name',
  `pushTime` DATETIME NOT NULL COMMENT 'Push Time (ISO 8601)',
  `locationType` INT NOT NULL COMMENT 'Location Type: 1-GPS positioning, 2-Floor plan positioning',
  `metadata` JSON NULL COMMENT 'Optional metadata (locationUrl, planX, planY)',
  `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE INDEX `idx_cs_device_sn` (`deviceSn`),
  INDEX `idx_cs_site_id` (`siteId`),
  INDEX `idx_cs_cic_site_id` (`cicSiteId`),
  INDEX `idx_cs_push_time` (`pushTime`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Confined Space Device data';


