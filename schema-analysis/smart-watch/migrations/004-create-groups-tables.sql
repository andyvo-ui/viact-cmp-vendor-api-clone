-- Migration 004: Create groups tables for smart monitoring devices
-- Purpose: Group devices for filtering and batch operations
-- Date: 2024-03-30

-- Table 1: Groups definition
CREATE TABLE IF NOT EXISTS smart_monitoring_device_groups (
  id VARCHAR(36) PRIMARY KEY COMMENT 'Group ID (UUID)',
  siteId VARCHAR(255) NOT NULL COMMENT 'Company code',
  name VARCHAR(255) NOT NULL COMMENT 'Group name',
  description TEXT COMMENT 'Group description',
  isDeleted BOOLEAN DEFAULT 0 COMMENT 'Soft delete flag',
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT 'Created timestamp',
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Updated timestamp',

  INDEX idx_site_id (siteId),
  INDEX idx_is_deleted (isDeleted),
  INDEX idx_name (name),
  UNIQUE KEY unique_site_name (siteId, name, isDeleted)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Groups for smart monitoring devices';

-- Table 2: Many-to-many mapping between devices and groups
CREATE TABLE IF NOT EXISTS smart_monitoring_device_group_devices (
  deviceSn VARCHAR(255) NOT NULL COMMENT 'Device serial number',
  groupId VARCHAR(36) NOT NULL COMMENT 'Group ID',
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT 'Created timestamp',
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Updated timestamp',

  PRIMARY KEY (deviceSn, groupId),

  -- Note: Foreign keys reference smart_monitoring_devices(deviceSn) which must have SM. prefix
  CONSTRAINT fk_group_device_sn
    FOREIGN KEY (deviceSn)
    REFERENCES smart_monitoring_devices(deviceSn)
    ON DELETE CASCADE,

  CONSTRAINT fk_group_id
    FOREIGN KEY (groupId)
    REFERENCES smart_monitoring_device_groups(id)
    ON DELETE CASCADE,

  INDEX idx_device_sn (deviceSn),
  INDEX idx_group_id (groupId)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Junction table mapping devices to groups';

-- Example data
-- INSERT INTO smart_monitoring_device_groups (id, siteId, name, description) VALUES
-- (UUID(), 'SITE001', 'Floor 1 Workers', 'Workers on floor 1'),
-- (UUID(), 'SITE001', 'Safety Team', 'Safety officers');

-- INSERT INTO smart_monitoring_device_group_devices (deviceSn, groupId) VALUES
-- ('SM.CIC_SW_001', 'group-uuid-1'),
-- ('SM.CIC_SW_002', 'group-uuid-1'),
-- ('SM.CIC_SW_003', 'group-uuid-2');
