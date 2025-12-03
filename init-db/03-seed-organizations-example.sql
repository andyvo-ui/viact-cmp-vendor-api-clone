-- Example seed data for organizations hierarchy
-- This demonstrates the multi-level organization structure
-- Remove or modify this file based on your needs

USE viact_cmp;

-- Root Organization: Viact Construction
INSERT INTO `organizations` (
  `siteId`, `cicSiteId`, `type`, `parentId`, `path`, `level`,
  `fullName`, `name`, `nameEn`,
  `address`, `longitude`, `latitude`, `regionCode`,
  `enableStatus`, `description`,
  `createdAt`, `updatedAt`
) VALUES (
  'ORG-VIACT-001',
  1000000001,
  1, -- ORGANIZATION
  NULL,
  '/ORG-VIACT-001/',
  0,
  'Viact AI Limited',
  'Viact AI',
  'Viact AI Limited',
  '{"country":"Hong Kong","city":"Hong Kong","district":"Central","street":"Queen\'s Road Central","fullAddress":"Queen\'s Road Central, Central, Hong Kong"}',
  114.1577,
  22.2817,
  'HK',
  TRUE,
  'Leading AI construction safety company',
  NOW(),
  NOW()
);

-- Project 1: Smart City Development
INSERT INTO `organizations` (
  `siteId`, `cicSiteId`, `type`, `parentId`, `path`, `level`,
  `fullName`, `name`, `nameEn`,
  `address`, `longitude`, `latitude`, `regionCode`,
  `enableStatus`, `projectStatus`, `engineeringNo`, `description`,
  `createdAt`, `updatedAt`
) VALUES (
  'PROJ-SC-2024-001',
  2000000001,
  2, -- PROJECT
  'ORG-VIACT-001',
  '/ORG-VIACT-001/PROJ-SC-2024-001/',
  1,
  'Smart City Phase 1 Development',
  'Smart City Phase 1',
  'Smart City Phase 1 Development',
  '{"country":"China","province":"Guangdong","city":"Shenzhen","district":"Nanshan","street":"Tech Park Road 123","postalCode":"518000","fullAddress":"123 Tech Park Road, Nanshan District, Shenzhen, Guangdong, China"}',
  114.0579,
  22.5431,
  'CN-GD-SZ',
  TRUE,
  'Active',
  'ENG-2024-SC-001',
  'Major smart city infrastructure project in Shenzhen',
  NOW(),
  NOW()
);

-- Project 2: High-Speed Rail Construction
INSERT INTO `organizations` (
  `siteId`, `cicSiteId`, `type`, `parentId`, `path`, `level`,
  `fullName`, `name`, `nameEn`,
  `address`, `longitude`, `latitude`, `regionCode`,
  `enableStatus`, `projectStatus`, `engineeringNo`, `description`,
  `createdAt`, `updatedAt`
) VALUES (
  'PROJ-HSR-2024-002',
  2000000002,
  2, -- PROJECT
  'ORG-VIACT-001',
  '/ORG-VIACT-001/PROJ-HSR-2024-002/',
  1,
  'High-Speed Rail Extension Project',
  'HSR Extension',
  'High-Speed Rail Extension Project',
  '{"country":"China","province":"Guangdong","city":"Guangzhou","district":"Tianhe","street":"Railway Avenue 456","postalCode":"510000","fullAddress":"456 Railway Avenue, Tianhe District, Guangzhou, Guangdong, China"}',
  113.3245,
  23.1291,
  'CN-GD-GZ',
  TRUE,
  'Planning',
  'ENG-2024-HSR-002',
  'High-speed rail extension connecting major cities',
  NOW(),
  NOW()
);

-- Department 1: Safety Department (Smart City Project)
INSERT INTO `organizations` (
  `siteId`, `type`, `parentId`, `path`, `level`,
  `fullName`, `name`, `nameEn`,
  `regionCode`, `enableStatus`, `description`,
  `createdAt`, `updatedAt`
) VALUES (
  'DEPT-SC-SAFETY-001',
  3, -- DEPARTMENT
  'PROJ-SC-2024-001',
  '/ORG-VIACT-001/PROJ-SC-2024-001/DEPT-SC-SAFETY-001/',
  2,
  'Safety and Compliance Department',
  'Safety Dept',
  'Safety and Compliance Department',
  'CN-GD-SZ',
  TRUE,
  'Responsible for site safety monitoring and compliance',
  NOW(),
  NOW()
);

-- Department 2: Engineering Department (Smart City Project)
INSERT INTO `organizations` (
  `siteId`, `type`, `parentId`, `path`, `level`,
  `fullName`, `name`, `nameEn`,
  `regionCode`, `enableStatus`, `description`,
  `createdAt`, `updatedAt`
) VALUES (
  'DEPT-SC-ENG-002',
  3, -- DEPARTMENT
  'PROJ-SC-2024-001',
  '/ORG-VIACT-001/PROJ-SC-2024-001/DEPT-SC-ENG-002/',
  2,
  'Engineering and Construction Department',
  'Engineering Dept',
  'Engineering and Construction Department',
  'CN-GD-SZ',
  TRUE,
  'Responsible for construction execution and quality',
  NOW(),
  NOW()
);

-- Department 3: Quality Control Department (Smart City Project)
INSERT INTO `organizations` (
  `siteId`, `type`, `parentId`, `path`, `level`,
  `fullName`, `name`, `nameEn`,
  `regionCode`, `enableStatus`, `description`,
  `createdAt`, `updatedAt`
) VALUES (
  'DEPT-SC-QC-003',
  3, -- DEPARTMENT
  'PROJ-SC-2024-001',
  '/ORG-VIACT-001/PROJ-SC-2024-001/DEPT-SC-QC-003/',
  2,
  'Quality Control Department',
  'QC Dept',
  'Quality Control Department',
  'CN-GD-SZ',
  TRUE,
  'Quality assurance and control',
  NOW(),
  NOW()
);

-- Department 4: Safety Department (HSR Project)
INSERT INTO `organizations` (
  `siteId`, `cicSiteId`, `type`, `parentId`, `path`, `level`,
  `fullName`, `name`, `nameEn`,
  `regionCode`, `enableStatus`, `description`,
  `createdAt`, `updatedAt`
) VALUES (
  'DEPT-HSR-SAFETY-001',
  3000000001,
  3, -- DEPARTMENT
  'PROJ-HSR-2024-002',
  '/ORG-VIACT-001/PROJ-HSR-2024-002/DEPT-HSR-SAFETY-001/',
  2,
  'Rail Safety Department',
  'Rail Safety',
  'Rail Safety Department',
  'CN-GD-GZ',
  TRUE,
  'Railway construction safety oversight',
  NOW(),
  NOW()
);

-- Example of a disabled/inactive organization
INSERT INTO `organizations` (
  `siteId`, `type`, `parentId`, `path`, `level`,
  `fullName`, `name`, `nameEn`,
  `regionCode`, `enableStatus`, `projectStatus`, `engineeringNo`, `description`,
  `createdAt`, `updatedAt`
) VALUES (
  'PROJ-LEGACY-001',
  2, -- PROJECT
  'ORG-VIACT-001',
  '/ORG-VIACT-001/PROJ-LEGACY-001/',
  1,
  'Legacy Project (Completed)',
  'Legacy Project',
  'Legacy Project (Completed)',
  'CN-GD-SZ',
  FALSE, -- Disabled
  'Completed',
  'ENG-2023-LEG-001',
  'Completed legacy project - archived',
  DATE_SUB(NOW(), INTERVAL 1 YEAR),
  NOW()
);

-- Second Organization: Partner Company (to demonstrate multi-tenant)
INSERT INTO `organizations` (
  `siteId`, `cicSiteId`, `type`, `parentId`, `path`, `level`,
  `fullName`, `name`, `nameEn`,
  `address`, `longitude`, `latitude`, `regionCode`,
  `enableStatus`, `description`,
  `createdAt`, `updatedAt`
) VALUES (
  'ORG-PARTNER-002',
  1000000002,
  1, -- ORGANIZATION
  NULL,
  '/ORG-PARTNER-002/',
  0,
  'Global Construction Partners Ltd',
  'GCP Ltd',
  'Global Construction Partners Ltd',
  '{"country":"Singapore","city":"Singapore","district":"Marina Bay","street":"Marina Boulevard","postalCode":"018980","fullAddress":"Marina Boulevard, Marina Bay, Singapore 018980"}',
  103.8544,
  1.2808,
  'SG',
  TRUE,
  'International construction partner company',
  NOW(),
  NOW()
);

-- Project under Partner Company
INSERT INTO `organizations` (
  `siteId`, `cicSiteId`, `type`, `parentId`, `path`, `level`,
  `fullName`, `name`, `nameEn`,
  `address`, `regionCode`,
  `enableStatus`, `projectStatus`, `engineeringNo`, `description`,
  `createdAt`, `updatedAt`
) VALUES (
  'PROJ-SG-PORT-001',
  2000000003,
  2, -- PROJECT
  'ORG-PARTNER-002',
  '/ORG-PARTNER-002/PROJ-SG-PORT-001/',
  1,
  'Singapore Port Expansion',
  'Port Expansion',
  'Singapore Port Expansion',
  '{"country":"Singapore","city":"Singapore","district":"Tuas","fullAddress":"Tuas Port, Singapore"}',
  'SG',
  TRUE,
  'Active',
  'ENG-2024-PORT-001',
  'Major port infrastructure expansion project',
  NOW(),
  NOW()
);

