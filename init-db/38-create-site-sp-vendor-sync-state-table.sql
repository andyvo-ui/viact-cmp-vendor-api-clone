-- Create site_sp_vendor_sync_state table: one row per (siteId, syncKey) for safe concurrent updates
-- Replaces lastSyncedAtByType JSON on site_sp_vendor_keys to avoid inconsistent updates when app is busy
USE viact_cmp;

CREATE TABLE IF NOT EXISTS site_sp_vendor_sync_state (
    id INT AUTO_INCREMENT PRIMARY KEY COMMENT 'Auto-incrementing ID',
    `siteId` VARCHAR(255) NOT NULL COMMENT 'References site_sp_vendor_keys.siteId (company/site identifier)',
    `syncKey` VARCHAR(100) NOT NULL COMMENT 'Sync type key, e.g. measurements, alerts, ai-monitoring.devices',
    `lastSyncedAt` DATETIME NOT NULL COMMENT 'Last sync timestamp for this site and key',
    `createdAt` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT 'Record creation timestamp',
    `updatedAt` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Record update timestamp',
    UNIQUE INDEX idx_site_sync_unique (`siteId`, `syncKey`),
    INDEX idx_site_sync_state_site_id (`siteId`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Per-site per-sync-type last sync time; one row per (siteId, key) for concurrent updates';

-- Migrate existing data from site_sp_vendor_keys.lastSyncedAtByType into rows (MySQL 8: JSON_TABLE)
-- If lastSyncedAtByType is NULL or empty, no rows inserted. Run after 37 has been applied.
INSERT INTO site_sp_vendor_sync_state (`siteId`, `syncKey`, `lastSyncedAt`)
SELECT t.`siteId`, j.`key_name`, STR_TO_DATE(SUBSTRING(JSON_UNQUOTE(JSON_EXTRACT(t.`lastSyncedAtByType`, CONCAT('$.', j.`key_name`))), 1, 19), '%Y-%m-%dT%H:%i:%s')
FROM site_sp_vendor_keys t
CROSS JOIN JSON_TABLE(
    JSON_KEYS(t.`lastSyncedAtByType`),
    '$[*]' COLUMNS (`key_name` VARCHAR(100) PATH '$')
) j
WHERE t.`lastSyncedAtByType` IS NOT NULL
  AND JSON_EXTRACT(t.`lastSyncedAtByType`, CONCAT('$.', j.`key_name`)) IS NOT NULL
ON DUPLICATE KEY UPDATE `lastSyncedAt` = VALUES(`lastSyncedAt`);

-- Drop JSON column from site_sp_vendor_keys
ALTER TABLE site_sp_vendor_keys DROP COLUMN IF EXISTS `lastSyncedAtByType`;
