-- Add metadata column to e_permits table
-- Migration for existing installations
USE viact_cmp;

ALTER TABLE `e_permits`
ADD COLUMN `metadata` JSON NULL COMMENT 'Optional metadata for e-permit' AFTER `createTime`;
