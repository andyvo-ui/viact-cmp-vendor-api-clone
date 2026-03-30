-- Migration: Add Smart Watch Columns to smart_monitoring_devices
-- Date: 2026-03-30
-- Purpose: Add 13 columns required for ECMP UI Smart Watch feature

USE ecmp;

-- Add 13 new columns
ALTER TABLE cic_cmp_smart_monitoring_devices
  -- Display & config
  ADD COLUMN IF NOT EXISTS description TEXT NULL COMMENT 'Device description',
  ADD COLUMN IF NOT EXISTS color VARCHAR(50) DEFAULT 'blue' COMMENT 'UI display color',
  ADD COLUMN IF NOT EXISTS type VARCHAR(100) DEFAULT 'smart_watch' COMMENT 'Device type',
  ADD COLUMN IF NOT EXISTS mode VARCHAR(100) NULL COMMENT 'Device mode',

  -- Location & timeouts
  ADD COLUMN IF NOT EXISTS location_id VARCHAR(255) NULL COMMENT 'Location/zone ID',
  ADD COLUMN IF NOT EXISTS location_timeout INTEGER NULL COMMENT 'Location timeout value',
  ADD COLUMN IF NOT EXISTS location_timeout_unit VARCHAR(20) DEFAULT 'minutes' COMMENT 'Timeout unit',
  ADD COLUMN IF NOT EXISTS health_event_timeout INTEGER DEFAULT 10 COMMENT 'Health event timeout (minutes)',

  -- Safety zones (JSON)
  ADD COLUMN IF NOT EXISTS in_boundary TEXT NULL COMMENT 'Boundary check status (JSON)',
  ADD COLUMN IF NOT EXISTS restricted_zones TEXT NULL COMMENT 'Restricted zone data (JSON array)',
  ADD COLUMN IF NOT EXISTS safety_zones TEXT NULL COMMENT 'Safety zone data (JSON array)',

  -- Computed fields (optional - có thể compute runtime)
  ADD COLUMN IF NOT EXISTS latest_event VARCHAR(100) NULL COMMENT 'Latest event type',
  ADD COLUMN IF NOT EXISTS computed_status VARCHAR(50) NULL COMMENT 'Device status: ACTIVE/IDLE/INACTIVE';

-- Verify columns added
DESCRIBE cic_cmp_smart_monitoring_devices;
