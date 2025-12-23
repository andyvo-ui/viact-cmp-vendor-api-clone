-- Add alertStatus and handleTime columns to smart_monitoring_device_alerts table
USE viact_cmp;

ALTER TABLE `smart_monitoring_device_alerts`
ADD COLUMN `alertStatus` INT NULL DEFAULT 0 COMMENT 'Handle status (0-Unprocessed, 1-Processing, 2-Processed)' AFTER `metadata`,
ADD COLUMN `handleTime` DATETIME NULL COMMENT 'Handle Time (ISO 8601), Required when the status is processed' AFTER `alertStatus`;





