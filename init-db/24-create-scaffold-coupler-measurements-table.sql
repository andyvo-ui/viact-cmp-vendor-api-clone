-- Create scaffold_coupler_measurements table
-- API 23.2HW-SCF-002 Push measurements data
USE viact_cmp;

CREATE TABLE IF NOT EXISTS `scaffold_coupler_measurements` (
  `id` INT NOT NULL AUTO_INCREMENT COMMENT 'Auto-incrementing ID',
  `siteId` VARCHAR(255) NULL COMMENT 'Site ID - either siteId or cicSiteId is required',
  `cicSiteId` BIGINT NOT NULL COMMENT 'CIC Site ID - either siteId or cicSiteId is required',
  `deviceSn` VARCHAR(255) NOT NULL COMMENT 'Device Serial Number',
  `pushTime` DATETIME NOT NULL COMMENT 'Push Time (ISO 8601)',
  `measurementType` VARCHAR(100) NOT NULL COMMENT 'Measurement Type: location, onlineStatus, battery, etc.',
  `dataType` VARCHAR(50) NOT NULL COMMENT 'Data Type: String, Number, Integer',
  `value` TEXT NOT NULL COMMENT 'Measurement Value (stored as string, converted by dataType)',
  `unit` VARCHAR(50) NULL COMMENT 'Unit of measurement',
  `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_scm_device_sn` (`deviceSn`),
  INDEX `idx_scm_site_id` (`siteId`),
  INDEX `idx_scm_cic_site_id` (`cicSiteId`),
  INDEX `idx_scm_push_time` (`pushTime`),
  INDEX `idx_scm_measurement_type` (`measurementType`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Scaffold Coupler Measurement data';


