-- Migration: Add Performance Indexes for Smart Watch APIs
-- Date: 2026-03-30
-- Purpose: Critical indexes to replace ClickHouse performance

USE cmp;

-- Measurements: Critical for time-series queries
CREATE INDEX IF NOT EXISTS idx_measurements_timeseries
ON cic_cmp_smart_monitoring_device_measurements(deviceSn, observedAt DESC, measurementType);

-- Latest measurements lookup
CREATE INDEX IF NOT EXISTS idx_measurements_latest
ON cic_cmp_smart_monitoring_device_measurements(deviceSn, measurementType, observedAt DESC);

-- Alerts: Time-based filtering
CREATE INDEX IF NOT EXISTS idx_alerts_device_time
ON cic_cmp_smart_monitoring_device_alerts(deviceSn, timestamp DESC);

-- Alerts: Type filtering (cho Analytics tab)
CREATE INDEX IF NOT EXISTS idx_alerts_type_time
ON cic_cmp_smart_monitoring_device_alerts(siteId, alertType, timestamp DESC);

-- Alerts: Aggregation queries
CREATE INDEX IF NOT EXISTS idx_alerts_aggregation
ON cic_cmp_smart_monitoring_device_alerts(siteId, timestamp, alertType);

-- Devices: Site + location filter
CREATE INDEX IF NOT EXISTS idx_devices_site_location
ON cic_cmp_smart_monitoring_devices(siteId, location_id);

-- Devices: Computed status filter
CREATE INDEX IF NOT EXISTS idx_devices_computed_status
ON cic_cmp_smart_monitoring_devices(computed_status);

-- Show all indexes
SHOW INDEX FROM cic_cmp_smart_monitoring_devices;
SHOW INDEX FROM cic_cmp_smart_monitoring_device_measurements;
SHOW INDEX FROM cic_cmp_smart_monitoring_device_alerts;
