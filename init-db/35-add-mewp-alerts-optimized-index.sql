-- Add optimized covering indexes for MEWP alerts findAll queries
-- These indexes are optimized for different query patterns with equality columns before range columns
-- MySQL can only use index columns up to the first range column, so we create separate indexes for different filter combinations
USE viact_cmp;

-- Drop existing indexes if they exist
DROP INDEX IF EXISTS idx_mewp_site_status_time ON mewp_alerts;
DROP INDEX IF EXISTS idx_mewp_alert_status_alert_time ON mewp_alerts;
DROP INDEX IF EXISTS idx_mewp_covering_all_filters ON mewp_alerts;
DROP INDEX IF EXISTS idx_mewp_site_type_level_time ON mewp_alerts;

-- Primary covering index for queries with siteId + alertStatus + alertTime
-- Optimizes: WHERE siteId = ? AND alertStatus IN (?) AND alertTime >= ? AND alertTime <= ? ORDER BY alertTime
-- Index order: equality columns (siteId, alertStatus) -> range column (alertTime) -> covering (id)
CREATE INDEX idx_mewp_covering_all_filters ON mewp_alerts (siteId, alertStatus, alertTime, id);

-- Secondary covering index for queries with siteId + alertType + alertLevel + alertTime
-- Optimizes: WHERE siteId = ? AND alertType IN (?) AND alertLevel IN (?) AND alertTime >= ? AND alertTime <= ? ORDER BY alertTime
-- Index order: equality columns (siteId, alertType, alertLevel) -> range column (alertTime) -> covering (id)
CREATE INDEX idx_mewp_site_type_level_time ON mewp_alerts (siteId, alertType, alertLevel, alertTime, id);
