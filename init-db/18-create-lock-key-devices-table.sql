-- Create lock_key_devices table
-- API 19.1HW-ELK-001 Push devices data
USE viact_cmp;

CREATE TABLE IF NOT EXISTS `lock_key_devices` (
  `id` INT NOT NULL AUTO_INCREMENT COMMENT 'Auto-incrementing ID',
  `siteId` VARCHAR(255) NULL COMMENT 'Site ID - either siteId or cicSiteId is required',
  `cicSiteId` BIGINT NOT NULL COMMENT 'CIC Site ID - either siteId or cicSiteId is required',
  `deviceSn` VARCHAR(255) NOT NULL UNIQUE COMMENT 'Device Serial Number - unique identifier',
  `deviceName` VARCHAR(255) NOT NULL COMMENT 'Device Name',
  `lockType` INT NOT NULL COMMENT 'Lock Type: 1-WiFi Lock, 2-Bluetooth Lock, 3-4G Lock, 4-LoRa Lock, 5-Other Lock',
  `blnState` INT NOT NULL COMMENT 'Device State: 1-Binding in progress (Normal use), 2-Disabled, 3-Idle (Available and idle)',
  `locationType` INT NOT NULL COMMENT 'Location Type: 1-GPS positioning, 2-Floor plan positioning',
  `metadata` JSON NULL COMMENT 'Optional metadata (locationUrl, planX, planY, locationDesc)',
  `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE INDEX `idx_lk_device_sn_site` (`siteId`, `deviceSn`),
  UNIQUE INDEX `idx_lk_device_sn_cic` (`cicSiteId`, `deviceSn`),
  INDEX `idx_lk_device_sn` (`deviceSn`),
  INDEX `idx_lk_site_id` (`siteId`),
  INDEX `idx_lk_cic_site_id` (`cicSiteId`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Lock & Key Device data';

