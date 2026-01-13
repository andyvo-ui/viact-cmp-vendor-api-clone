CREATE TABLE IF NOT EXISTS device_latest_measurements (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'Auto-incrementing ID',
  site_id VARCHAR(255) NOT NULL COMMENT 'Site ID',
  cic_site_id BIGINT NULL COMMENT 'CIC Site ID - either siteId or cicSiteId is required',
  device_sn VARCHAR(255) NOT NULL COMMENT 'Device Serial Number',
  category4s VARCHAR(100) NOT NULL COMMENT 'Category 4S type code',
  measurement_type VARCHAR(100) NOT NULL COMMENT 'Measurement type',
  data_type VARCHAR(50) NOT NULL COMMENT 'Data type (String, Number, Integer)',
  value TEXT NOT NULL COMMENT 'Measurement value (stored as string, converted by dataType)',
  unit VARCHAR(50) NOT NULL COMMENT 'Unit of measurement',
  push_time DATETIME NOT NULL COMMENT 'Push Time (ISO 8601)',
  observed_at DATETIME NULL COMMENT 'Observed Time (ISO 8601)',
  metadata JSON NULL COMMENT 'Optional metadata for latest measurement',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uniq_device_latest_measurement (site_id, device_sn, category4s, measurement_type),
  KEY idx_device_latest_site_id (site_id),
  KEY idx_device_latest_device_sn (device_sn),
  KEY idx_device_latest_category4s (category4s),
  KEY idx_device_latest_push_time (push_time),
  KEY idx_device_latest_observed_at (observed_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

