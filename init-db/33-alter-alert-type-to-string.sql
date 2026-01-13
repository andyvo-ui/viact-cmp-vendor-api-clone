-- Alter alertType column from INT to VARCHAR(255) for all alert tables
-- This migration updates all alert tables to use string alertType values instead of integer codes
USE viact_cmp;

-- Smart Monitoring Device Alerts
ALTER TABLE `smart_monitoring_device_alerts` 
MODIFY COLUMN `alertType` VARCHAR(255) NOT NULL COMMENT 'Alert Type (string, varies by category)';

-- AI Monitoring Device Alerts
ALTER TABLE `ai_monitoring_device_alerts` 
MODIFY COLUMN `alertType` VARCHAR(255) NOT NULL COMMENT 'Alert Type (string, varies by category)';

-- Tower Crane Alerts
ALTER TABLE `tower_crane_alerts` 
MODIFY COLUMN `alertType` VARCHAR(255) NOT NULL COMMENT 'Alert Type (string, varies by category)';

-- Mobile Plant Alerts
ALTER TABLE `mobile_plant_alerts` 
MODIFY COLUMN `alertType` VARCHAR(255) NOT NULL COMMENT 'Alert Type (string, varies by category)';

-- Confined Space Alerts
ALTER TABLE `confined_space_alerts` 
MODIFY COLUMN `alertType` VARCHAR(255) NOT NULL COMMENT 'Alert Type (string, varies by category)';

-- Lock Key Alerts
ALTER TABLE `lock_key_alerts` 
MODIFY COLUMN `alertType` VARCHAR(255) NOT NULL COMMENT 'Alert Type (string, varies by category)';

-- E-Permit Alerts
ALTER TABLE `e_permit_alerts` 
MODIFY COLUMN `alertType` VARCHAR(255) NOT NULL COMMENT 'Alert Type (string, varies by category)';

-- Scaffold Coupler Alerts
ALTER TABLE `scaffold_coupler_alerts` 
MODIFY COLUMN `alertType` VARCHAR(255) NOT NULL COMMENT 'Alert Type (string, varies by category)';

-- MEWP Alerts
ALTER TABLE `mewp_alerts` 
MODIFY COLUMN `alertType` VARCHAR(255) NOT NULL COMMENT 'Alert Type (string, varies by category)';

-- Digital Tracking Alerts
ALTER TABLE `digital_tracking_alerts` 
MODIFY COLUMN `alertType` VARCHAR(255) NOT NULL COMMENT 'Alert Type (string, varies by category)';

-- Other Alerts
ALTER TABLE `other_alerts` 
MODIFY COLUMN `alertType` VARCHAR(255) NOT NULL COMMENT 'Alert Type (string, varies by category)';
