-- Migration 003: Create smart_monitoring_device_locations table
-- Purpose: Manage locations/sites for smart watch devices
-- Date: 2024-03-30

CREATE TABLE IF NOT EXISTS smart_monitoring_device_locations (
  id VARCHAR(255) PRIMARY KEY COMMENT 'Location ID',
  siteId VARCHAR(255) NOT NULL COMMENT 'Company code',
  name VARCHAR(255) NOT NULL COMMENT 'Location name',
  description TEXT COMMENT 'Location description',
  deviceLimit INTEGER DEFAULT 0 COMMENT 'Device limit per location',
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT 'Created timestamp',
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Updated timestamp',

  INDEX idx_site_id (siteId),
  INDEX idx_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Locations/sites for smart monitoring devices';

-- Example data
-- INSERT INTO smart_monitoring_device_locations (id, siteId, name, description, deviceLimit) VALUES
-- ('LOC001', 'SITE001', 'Construction Site A', 'Main construction area', 100),
-- ('LOC002', 'SITE001', 'Warehouse B', 'Storage warehouse', 50);
