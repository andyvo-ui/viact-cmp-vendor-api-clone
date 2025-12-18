-- Create e_permit_alerts table for 20.3SW-PTW-003 Push alerts data
-- This table manages alert data related to e-permit operations
USE viact_cmp;

CREATE TABLE IF NOT EXISTS e_permit_alerts (
    id INT AUTO_INCREMENT PRIMARY KEY COMMENT 'Auto-incrementing ID',
    siteId VARCHAR(255) DEFAULT NULL COMMENT 'Site ID - either siteId or cicSiteId is required',
    cicSiteId BIGINT NOT NULL COMMENT 'CIC Site ID - required for data partitioning',
    epermitId VARCHAR(255) NOT NULL COMMENT 'E-Permit ID',
    pushTime DATETIME NOT NULL COMMENT 'Push Time (ISO 8601)',
    alertId VARCHAR(255) NOT NULL UNIQUE COMMENT 'Unique Alert ID',
    alertLevel INT NOT NULL COMMENT 'Alert Level: 0-Notification, 1-Major, 2-Critical',
    alertTime DATETIME NOT NULL COMMENT 'Alert Time (ISO 8601)',
    alertType INT NOT NULL COMMENT 'Alert Type: 1-Permit expired, 2-Permit expiring soon, 3-Permit not approved, 4-Permit cancelled, 5-Safety violation, 6-Invalid permit access, 7-Others',
    alertMessage JSON NOT NULL COMMENT 'Alert Message in multiple languages (en-HK, zh-HK, zh-CN)',
    metadata JSON DEFAULT NULL COMMENT 'Optional metadata (notifyRecipient)',
    alertStatus INT NOT NULL DEFAULT 0 COMMENT 'Alert Status: 0-Unprocessed, 1-Processing, 2-Processed',
    handleTime DATETIME DEFAULT NULL COMMENT 'Handle Time (ISO 8601) - when alert was processed',
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT 'Record creation timestamp',
    updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Record update timestamp',
    INDEX idx_epa_site_id (siteId),
    INDEX idx_epa_cic_site_id (cicSiteId),
    INDEX idx_epa_epermit_id (epermitId),
    INDEX idx_epa_alert_id (alertId),
    INDEX idx_epa_alert_level (alertLevel),
    INDEX idx_epa_alert_time (alertTime),
    INDEX idx_epa_alert_status (alertStatus),
    UNIQUE INDEX idx_epa_alert_id_unique (alertId)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='E-Permit alert data for 20.3SW-PTW-003';

