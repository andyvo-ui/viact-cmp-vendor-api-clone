-- Create smart_monitoring_device_measurements table for CIC 14.2HW-SW-002 Push measurements data
USE viact_cmp;

CREATE TABLE IF NOT EXISTS `smart_monitoring_device_measurements` (
  `id` INT NOT NULL AUTO_INCREMENT COMMENT 'Auto-incrementing ID',
  `siteId` VARCHAR(255) NOT NULL COMMENT 'Site ID',
  `cicSiteId` BIGINT NULL COMMENT 'CIC Site ID',
  `deviceSn` VARCHAR(255) NOT NULL COMMENT 'Device Serial Number',
  `pushTime` DATETIME NOT NULL COMMENT 'Push Time (ISO 8601)',
  `measurementType` VARCHAR(100) NOT NULL COMMENT 'Measurement type (e.g., heartRate, temperature, systolic, diastolic, battery, signalStrength, location, onlineStatus)',
  `dataType` VARCHAR(50) NOT NULL COMMENT 'Data type (String, Number, Integer)',
  `value` TEXT NOT NULL COMMENT 'Measurement value (stored as string, converted by dataType)',
  `unit` VARCHAR(50) NOT NULL COMMENT 'Unit of measurement',
  `metadata` JSON NULL COMMENT 'Optional metadata (zoneId, coordinateSystem)',
  `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_device_sn` (`deviceSn`),
  INDEX `idx_site_id` (`siteId`),
  INDEX `idx_cic_site_id` (`cicSiteId`),
  INDEX `idx_push_time` (`pushTime`),
  INDEX `idx_measurement_type` (`measurementType`),
  INDEX `idx_device_sn_push_time` (`deviceSn`, `pushTime`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Smart Monitoring Device Measurement data - CIC 14.2HW-SW-002 Push measurements data';

