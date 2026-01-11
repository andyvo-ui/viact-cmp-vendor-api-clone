-- Add metadata column to smart_monitoring_devices table
-- Migration for existing installations
USE viact_cmp;

ALTER TABLE `smart_monitoring_devices`
ADD COLUMN `metadata` JSON NULL COMMENT 'Metadata (imageUrl, zoneId, coordinateSystem, remark)' AFTER `context`;
