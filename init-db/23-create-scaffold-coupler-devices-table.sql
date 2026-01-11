-- Create scaffold_coupler_devices table
-- API 23.1HW-SCF-001 Push devices data
USE viact_cmp;

CREATE TABLE IF NOT EXISTS `scaffold_coupler_devices` (
  `id` INT NOT NULL AUTO_INCREMENT COMMENT 'Auto-incrementing ID',
  `siteId` VARCHAR(255) NULL COMMENT 'Site ID',
  `cicSiteId` BIGINT NOT NULL COMMENT 'CIC Site ID (must not be null)',
  `deviceSn` VARCHAR(255) NOT NULL COMMENT 'Device Serial Number',
  `deviceName` VARCHAR(255) NOT NULL COMMENT 'Device Name',
  `expirationTime` VARCHAR(255) NOT NULL COMMENT 'Expiration Time (ISO 8601)',
  `deviceType` INT NOT NULL COMMENT 'Device Type: 1-binary, 2-qizai, 3-drawcord',
  `direction` VARCHAR(255) NOT NULL COMMENT 'Device orientation (east, south, west, north)',
  `locationDesc` VARCHAR(255) NOT NULL COMMENT 'Location description',
  `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE INDEX `uk_scaffold_coupler_cic_site_id_sn` (`cicSiteId`, `deviceSn`),
  INDEX `idx_scaffold_coupler_site_id` (`siteId`),
  INDEX `idx_scaffold_coupler_cic_site_id` (`cicSiteId`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Scaffold Coupler Device data';


