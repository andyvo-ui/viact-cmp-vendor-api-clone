-- Create ai_monitoring_measurements table for 17.2HW-AC-002 Push measurements data
USE viact_cmp;

CREATE TABLE IF NOT EXISTS `ai_monitoring_measurements` (
  `id` INT NOT NULL AUTO_INCREMENT COMMENT 'Auto-incrementing ID',
  `cicSiteId` BIGINT NOT NULL COMMENT 'CIC Site ID',
  `deviceSn` VARCHAR(255) NOT NULL COMMENT 'Device Serial Number',
  `pushTime` DATETIME NOT NULL COMMENT 'Push Time (ISO 8601)',
  `measurementType` VARCHAR(100) NOT NULL COMMENT 'Measurement type (e.g., location, onlineStatus, workingStatus)',
  `dataType` VARCHAR(50) NOT NULL COMMENT 'Data type (String, Number, Integer)',
  `value` TEXT NOT NULL COMMENT 'Measurement value (stored as string, converted by dataType)',
  `unit` VARCHAR(50) NOT NULL COMMENT 'Unit of measurement',
  `metadata` JSON NULL COMMENT 'Optional metadata (coordinateSystem, zoneId)',
  `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_device_sn` (`deviceSn`),
  INDEX `idx_cic_site_id` (`cicSiteId`),
  INDEX `idx_push_time` (`pushTime`),
  INDEX `idx_measurement_type` (`measurementType`),
  INDEX `idx_device_sn_push_time` (`deviceSn`, `pushTime`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='AI Monitoring Measurement data - 17.2HW-AC-002 Push measurements data';



