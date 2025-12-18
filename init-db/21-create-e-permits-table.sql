-- Create e_permits table for 20.1SW-PTW-001 Push E-Permit data
-- This table manages electronic permit-to-work data for high-risk activities
USE viact_cmp;

CREATE TABLE IF NOT EXISTS e_permits (
    id INT AUTO_INCREMENT PRIMARY KEY COMMENT 'Auto-incrementing ID',
    siteId VARCHAR(255) DEFAULT NULL COMMENT 'Site ID - either siteId or cicSiteId is required',
    cicSiteId BIGINT NOT NULL COMMENT 'CIC Site ID - required for data partitioning by organization',
    epermitId VARCHAR(255) NOT NULL COMMENT 'E-permit ID - unique identifier for the permit',
    epermitName VARCHAR(500) NOT NULL COMMENT 'E-permit Name',
    epermitUrl VARCHAR(1000) NOT NULL COMMENT 'PDF file URL',
    status INT NOT NULL COMMENT 'Status: 1-Applied for, 2-Under approval, 3-Effective, 4-Cancelled, 5-Expired but not cancelled',
    expirationTime DATETIME NOT NULL COMMENT 'Expiration Time (ISO 8601)',
    createTime DATETIME NOT NULL COMMENT 'Create Time (ISO 8601)',
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT 'Record creation timestamp',
    updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Record update timestamp',
    INDEX idx_epermit_site_id (siteId),
    INDEX idx_epermit_cic_site_id (cicSiteId),
    INDEX idx_epermit_id (epermitId),
    INDEX idx_epermit_status (status),
    INDEX idx_epermit_expiration (expirationTime),
    UNIQUE INDEX idx_epermit_id_unique (cicSiteId, epermitId)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='E-Permit data for 20.1SW-PTW-001';

