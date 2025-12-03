-- Add organizationId to users table to link users to their organization
USE viact_cmp;

-- Add organizationId column to users table
ALTER TABLE `users`
ADD COLUMN `organizationId` VARCHAR(255) NULL COMMENT 'User\'s primary organization siteId' AFTER `isActive`,
ADD INDEX `idx_organization_id` (`organizationId`),
ADD CONSTRAINT `fk_user_organization`
  FOREIGN KEY (`organizationId`)
  REFERENCES `organizations` (`siteId`)
  ON DELETE SET NULL
  ON UPDATE CASCADE;

