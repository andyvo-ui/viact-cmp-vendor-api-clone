-- Add metadata column to vr_safety_training_sessions table
-- Migration for existing installations
USE viact_cmp;

ALTER TABLE `vr_safety_training_sessions`
ADD COLUMN `metadata` JSON NULL COMMENT 'Optional metadata for vr-training session' AFTER `processObjs`;
