-- Create organizations table for hierarchical site/organization structure
USE viact_cmp;

CREATE TABLE IF NOT EXISTS `organizations` (
  `siteId` VARCHAR(255) NOT NULL COMMENT 'Internal system key for the site/organization',
  `cicSiteId` BIGINT NULL UNIQUE COMMENT 'Universal industry-standard key (CIC Site ID) - preferred for cross-platform compatibility',
  `type` INT NOT NULL DEFAULT 1 COMMENT '1=Organization, 2=Project, 3=Department, future types can be added',
  `parentId` VARCHAR(255) NULL COMMENT 'Parent organization siteId - null for top-level organizations',
  `path` VARCHAR(1000) NULL COMMENT 'Materialized path for efficient tree queries (e.g., "/org1/proj1/dept1/")',
  `level` INT NOT NULL DEFAULT 0 COMMENT 'Depth level in the hierarchy (0 for root organizations)',
  `fullName` VARCHAR(255) NOT NULL COMMENT 'Full name of the organization/site',
  `name` VARCHAR(255) NULL COMMENT 'Short name or display name',
  `nameEn` VARCHAR(255) NULL COMMENT 'English name for multilingual support',
  `address` JSON NULL COMMENT 'Address object with detailed location information',
  `longitude` DECIMAL(10, 7) NULL COMMENT 'Longitude coordinate',
  `latitude` DECIMAL(10, 7) NULL COMMENT 'Latitude coordinate',
  `regionCode` VARCHAR(100) NULL COMMENT 'Region code for geographic classification',
  `enableStatus` BOOLEAN NOT NULL DEFAULT TRUE COMMENT 'Enable/disable status of the organization',
  `projectStatus` VARCHAR(100) NULL COMMENT 'Project status (only for type=2 projects)',
  `engineeringNo` VARCHAR(100) NULL COMMENT 'Engineering number (only for type=2 projects)',
  `description` TEXT NULL COMMENT 'Additional notes or description',
  `metadata` JSON NULL COMMENT 'Flexible metadata field for future extensibility',
  `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`siteId`),
  INDEX `idx_cic_site_id` (`cicSiteId`),
  INDEX `idx_parent_id` (`parentId`),
  INDEX `idx_type` (`type`),
  INDEX `idx_path` (`path`(255)),
  INDEX `idx_enable_status` (`enableStatus`),
  CONSTRAINT `fk_parent_organization` 
    FOREIGN KEY (`parentId`) 
    REFERENCES `organizations` (`siteId`) 
    ON DELETE CASCADE 
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Hierarchical site/organization structure supporting multi-tenant data';

