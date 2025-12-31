-- Add observedAt column to all measurement tables
-- This column stores when the measurement was actually observed (vs when it was pushed)

-- AI Monitoring Measurements
ALTER TABLE ai_monitoring_measurements 
ADD COLUMN IF NOT EXISTS "observedAt" TIMESTAMP WITH TIME ZONE;

CREATE INDEX IF NOT EXISTS idx_observed_at ON ai_monitoring_measurements("observedAt");

-- Smart Monitoring Device Measurements
ALTER TABLE smart_monitoring_device_measurements 
ADD COLUMN IF NOT EXISTS "observedAt" TIMESTAMP WITH TIME ZONE;

CREATE INDEX IF NOT EXISTS idx_observed_at ON smart_monitoring_device_measurements("observedAt");

-- Tower Crane Measurements
ALTER TABLE tower_crane_measurements 
ADD COLUMN IF NOT EXISTS "observedAt" TIMESTAMP WITH TIME ZONE;

CREATE INDEX IF NOT EXISTS idx_observed_at ON tower_crane_measurements("observedAt");

-- Mobile Plant Measurements
ALTER TABLE mobile_plant_measurements 
ADD COLUMN IF NOT EXISTS "observedAt" TIMESTAMP WITH TIME ZONE;

CREATE INDEX IF NOT EXISTS idx_observed_at ON mobile_plant_measurements("observedAt");

-- Confined Space Measurements
ALTER TABLE confined_space_measurements 
ADD COLUMN IF NOT EXISTS "observedAt" TIMESTAMP WITH TIME ZONE;

CREATE INDEX IF NOT EXISTS idx_csm_observed_at ON confined_space_measurements("observedAt");

-- Lock Key Measurements
ALTER TABLE lock_key_measurements 
ADD COLUMN IF NOT EXISTS "observedAt" TIMESTAMP WITH TIME ZONE;

CREATE INDEX IF NOT EXISTS idx_lkm_observed_at ON lock_key_measurements("observedAt");

-- Scaffold Coupler Measurements
ALTER TABLE scaffold_coupler_measurements 
ADD COLUMN IF NOT EXISTS "observedAt" TIMESTAMP WITH TIME ZONE;

CREATE INDEX IF NOT EXISTS idx_scm_observed_at ON scaffold_coupler_measurements("observedAt");

-- Add comments
COMMENT ON COLUMN ai_monitoring_measurements."observedAt" IS 'Observed Time (ISO 8601) - when the measurement was actually observed';
COMMENT ON COLUMN smart_monitoring_device_measurements."observedAt" IS 'Observed Time (ISO 8601) - when the measurement was actually observed';
COMMENT ON COLUMN tower_crane_measurements."observedAt" IS 'Observed Time (ISO 8601) - when the measurement was actually observed';
COMMENT ON COLUMN mobile_plant_measurements."observedAt" IS 'Observed Time (ISO 8601) - when the measurement was actually observed';
COMMENT ON COLUMN confined_space_measurements."observedAt" IS 'Observed Time (ISO 8601) - when the measurement was actually observed';
COMMENT ON COLUMN lock_key_measurements."observedAt" IS 'Observed Time (ISO 8601) - when the measurement was actually observed';
COMMENT ON COLUMN scaffold_coupler_measurements."observedAt" IS 'Observed Time (ISO 8601) - when the measurement was actually observed';

