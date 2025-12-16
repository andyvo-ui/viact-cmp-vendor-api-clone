-- Add alertStatus and handleTime columns to ai_monitoring_device_alerts table
-- API 17.6HW-AC-006 Push alert handling status
USE viact_cmp;

ALTER TABLE `ai_monitoring_device_alerts`
  ADD COLUMN `alertStatus` INT NULL DEFAULT 0 COMMENT 'Handle status (0-Unprocessed, 1-Processing, 2-Processed)' AFTER `videoUploadedAt`,
  ADD COLUMN `handleTime` DATETIME NULL COMMENT 'Handle Time (ISO 8601), Required when the status is processed' AFTER `alertStatus`;

