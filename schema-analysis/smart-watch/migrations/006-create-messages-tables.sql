-- Migration 006: Create messages tables for device communication
-- Purpose: Send messages to smart watch devices (P2 priority)
-- Date: 2024-03-30

-- Table 1: Messages
CREATE TABLE IF NOT EXISTS smart_monitoring_device_messages (
  id VARCHAR(36) PRIMARY KEY COMMENT 'Message ID (UUID)',
  siteId VARCHAR(255) NOT NULL COMMENT 'Company code',
  message TEXT NOT NULL COMMENT 'Message content',

  -- Message status
  status VARCHAR(50) DEFAULT 'pending' COMMENT 'pending, sending, sent, failed, partial',
  sentAt TIMESTAMP NULL COMMENT 'When message was sent',

  -- Delivery stats
  totalRecipients INTEGER DEFAULT 0 COMMENT 'Total number of recipients',
  sentCount INTEGER DEFAULT 0 COMMENT 'Number of successfully sent',
  failedCount INTEGER DEFAULT 0 COMMENT 'Number of failed sends',

  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT 'Created timestamp',
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Updated timestamp',

  INDEX idx_site_id (siteId),
  INDEX idx_created_at (createdAt),
  INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Messages sent to smart monitoring devices';

-- Table 2: Message to Groups (send to all devices in group)
CREATE TABLE IF NOT EXISTS smart_monitoring_device_message_groups (
  messageId VARCHAR(36) NOT NULL COMMENT 'Message ID',
  groupId VARCHAR(36) NOT NULL COMMENT 'Group ID',
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT 'Created timestamp',

  PRIMARY KEY (messageId, groupId),

  CONSTRAINT fk_message_group_message_id
    FOREIGN KEY (messageId)
    REFERENCES smart_monitoring_device_messages(id)
    ON DELETE CASCADE,

  CONSTRAINT fk_message_group_group_id
    FOREIGN KEY (groupId)
    REFERENCES smart_monitoring_device_groups(id)
    ON DELETE CASCADE,

  INDEX idx_message_id (messageId),
  INDEX idx_group_id (groupId)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Junction table mapping messages to groups';

-- Table 3: Message to Devices (individual device recipients)
CREATE TABLE IF NOT EXISTS smart_monitoring_device_message_devices (
  messageId VARCHAR(36) NOT NULL COMMENT 'Message ID',
  deviceSn VARCHAR(255) NOT NULL COMMENT 'Device serial number (with SM. prefix)',

  -- Per-device status
  status VARCHAR(50) DEFAULT 'pending' COMMENT 'pending, sending, sent, failed',
  sentAt TIMESTAMP NULL COMMENT 'When message was sent to this device',
  failureReason TEXT COMMENT 'Failure reason if status is failed',

  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT 'Created timestamp',
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Updated timestamp',

  PRIMARY KEY (messageId, deviceSn),

  CONSTRAINT fk_message_device_message_id
    FOREIGN KEY (messageId)
    REFERENCES smart_monitoring_device_messages(id)
    ON DELETE CASCADE,

  CONSTRAINT fk_message_device_sn
    FOREIGN KEY (deviceSn)
    REFERENCES smart_monitoring_devices(deviceSn)
    ON DELETE CASCADE,

  INDEX idx_message_id (messageId),
  INDEX idx_device_sn (deviceSn),
  INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Junction table mapping messages to individual devices';

-- Example usage:
-- 1. Create message
-- INSERT INTO smart_monitoring_device_messages (id, siteId, message, totalRecipients)
-- VALUES (UUID(), 'SITE001', 'Safety briefing at 2pm', 10);

-- 2. Send to groups (will expand to all devices in group)
-- INSERT INTO smart_monitoring_device_message_groups (messageId, groupId)
-- VALUES ('message-uuid', 'group-uuid');

-- 3. Send to specific devices
-- INSERT INTO smart_monitoring_device_message_devices (messageId, deviceSn) VALUES
-- ('message-uuid', 'SM.CIC_SW_001'),
-- ('message-uuid', 'SM.CIC_SW_002');

-- 4. Update status after sending
-- UPDATE smart_monitoring_device_message_devices
-- SET status = 'sent', sentAt = NOW()
-- WHERE messageId = 'message-uuid' AND deviceSn = 'SM.CIC_SW_001';

-- 5. Update message summary
-- UPDATE smart_monitoring_device_messages
-- SET status = 'sent', sentAt = NOW(), sentCount = 10
-- WHERE id = 'message-uuid';
