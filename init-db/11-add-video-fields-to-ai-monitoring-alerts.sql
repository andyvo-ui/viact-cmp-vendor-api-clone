-- Add video fields to ai_monitoring_device_alerts table
-- API 17.4HW-AC-004 Push alert video data
USE viact_cmp;

ALTER TABLE `ai_monitoring_device_alerts`
  ADD COLUMN `videoUrl` VARCHAR(500) NULL COMMENT 'Video URL of alert (mp4/avi/wmv/rmvb)' AFTER `metadata`,
  ADD COLUMN `videoUploadedAt` DATETIME NULL COMMENT 'Video upload time (ISO 8601)' AFTER `videoUrl`;

