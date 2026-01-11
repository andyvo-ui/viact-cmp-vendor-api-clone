-- Add expirationTime column to scaffold_coupler_devices table
-- Migration for existing installations
USE viact_cmp;

ALTER TABLE `scaffold_coupler_devices`
ADD COLUMN `expirationTime` VARCHAR(255) NOT NULL COMMENT 'Expiration Time (ISO 8601)' AFTER `deviceName`;
