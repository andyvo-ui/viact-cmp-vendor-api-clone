-- Create site_sp_vendor_keys table
-- This table stores OAuth2 credentials and API endpoints for each site's vendor integration
USE viact_cmp;

CREATE TABLE IF NOT EXISTS site_sp_vendor_keys (
    id INT AUTO_INCREMENT PRIMARY KEY COMMENT 'Auto-incrementing ID',
    `siteId` VARCHAR(255) NOT NULL COMMENT 'Foreign key to companies.id (UUID)',
    `clientId` VARCHAR(500) NOT NULL COMMENT 'OAuth2 client ID',
    `clientSecret` VARCHAR(500) NOT NULL COMMENT 'OAuth2 client secret',
    `oauth2Url` VARCHAR(1000) NOT NULL COMMENT 'OAuth2 authorization URL',
    `baseUrl` VARCHAR(1000) NOT NULL COMMENT 'Base URL for vendor API endpoints',
    `lastSyncedAt` DATETIME DEFAULT NULL COMMENT 'Latest time that CMP service pulled data from SP vendor',
    `createdAt` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT 'Record creation timestamp',
    `updatedAt` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Record update timestamp',
    INDEX idx_vendor_keys_site_id (`siteId`),
    FOREIGN KEY (`siteId`) REFERENCES companies(id) ON DELETE CASCADE ON UPDATE CASCADE,
    UNIQUE INDEX idx_vendor_keys_site_unique (`siteId`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Site vendor OAuth2 credentials and API configuration';

