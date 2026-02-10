-- Seed sample device and measurement data for all Category 4S device modules
-- Table names use DB_PREFIX (default cic_cmp). Set DB_PREFIX in .env; tables are <prefix>_<base_name>.
-- Category-specific tables use camelCase (match init scripts). device_latest_measurements uses snake_case (init 32).
-- Part A: Create devices for each deviceSn used in measurements (INSERT IGNORE so re-run is safe).
-- Part B: Insert sample measurements (24h spread).
-- Part C: Upsert device_latest_measurements (after Part B; one row per site+device+category+measurement_type, values = latest @t7).

USE viact_cmp;

SET @site_id = 'XPC';
SET @cic_site_id = 1001;
-- Time points over last 24h (every 4h) so UI can show 24h timeline. pushTime/observedAt/createdAt use these.
SET @t1 = DATE_SUB(NOW(), INTERVAL 24 HOUR);
SET @t2 = DATE_SUB(NOW(), INTERVAL 20 HOUR);
SET @t3 = DATE_SUB(NOW(), INTERVAL 16 HOUR);
SET @t4 = DATE_SUB(NOW(), INTERVAL 12 HOUR);
SET @t5 = DATE_SUB(NOW(), INTERVAL 8 HOUR);
SET @t6 = DATE_SUB(NOW(), INTERVAL 4 HOUR);
SET @t7 = NOW();

-- =============================================================================
-- PART A: DEVICES (create device records for every deviceSn used below)
-- =============================================================================

-- 1. Smart Monitoring Devices (SMD-SN-001, SMD-SN-002)
INSERT IGNORE INTO `cic_cmp_smart_monitoring_devices`
  (`siteId`, `cicSiteId`, `deviceSn`, `deviceName`, `pushTime`, `context`, `createdAt`, `updatedAt`)
VALUES
  (@site_id, @cic_site_id, 'SMD-SN-001', 'Smart Monitor 001', @t7, '{"workerName":"Sample Worker","phone":""}', @t7, @t7),
  (@site_id, @cic_site_id, 'SMD-SN-002', 'Smart Monitor 002', @t7, '{"workerName":"Sample Worker","phone":""}', @t7, @t7);

-- 2. AI Monitoring Devices (AI-SN-001, AI-SN-002) - table may be created by Sequelize sync if not in init-db
INSERT IGNORE INTO `cic_cmp_ai_monitoring_devices`
  (`siteId`, `cicSiteId`, `deviceSn`, `deviceName`, `machineId`, `machineType`, `pushTime`, `metadata`, `createdAt`, `updatedAt`)
VALUES
  (@site_id, @cic_site_id, 'AI-SN-001', 'AI Camera 001', 'MCH-AI-001', 'camera', @t7, NULL, @t7, @t7),
  (@site_id, @cic_site_id, 'AI-SN-002', 'AI Camera 002', 'MCH-AI-002', 'camera', @t7, NULL, @t7, @t7);

-- 3. Tower Crane Devices (TC-SN-001, TC-SN-002) - table may be created by Sequelize sync
INSERT IGNORE INTO `cic_cmp_tower_crane_devices`
  (`siteId`, `cicSiteId`, `deviceSn`, `deviceName`, `machineId`, `machineType`, `pushTime`, `metadata`, `createdAt`, `updatedAt`)
VALUES
  (@site_id, @cic_site_id, 'TC-SN-001', 'Tower Crane 001', 'MCH-TC-001', 'tower-crane', @t7, NULL, @t7, @t7),
  (@site_id, @cic_site_id, 'TC-SN-002', 'Tower Crane 002', 'MCH-TC-002', 'tower-crane', @t7, NULL, @t7, @t7);

-- 4. Confined Space Devices (CS-SN-001, CS-SN-002)
INSERT IGNORE INTO `cic_cmp_confined_space_devices`
  (`siteId`, `cicSiteId`, `deviceSn`, `deviceName`, `spaceName`, `pushTime`, `locationType`, `metadata`, `createdAt`, `updatedAt`)
VALUES
  (@site_id, @cic_site_id, 'CS-SN-001', 'Confined Space Sensor 001', 'Space A', @t7, 1, NULL, @t7, @t7),
  (@site_id, @cic_site_id, 'CS-SN-002', 'Confined Space Sensor 002', 'Space B', @t7, 1, NULL, @t7, @t7);

-- 5. Lock & Key Devices (LK-SN-001, LK-SN-002) - lockType: 1=WiFi, blnState: 1=Binding, locationType: 1=GPS
INSERT IGNORE INTO `cic_cmp_lock_key_devices`
  (`siteId`, `cicSiteId`, `deviceSn`, `deviceName`, `lockType`, `blnState`, `locationType`, `metadata`, `createdAt`, `updatedAt`)
VALUES
  (@site_id, @cic_site_id, 'LK-SN-001', 'Lock 001', 1, 1, 1, NULL, @t7, @t7),
  (@site_id, @cic_site_id, 'LK-SN-002', 'Lock 002', 1, 1, 1, NULL, @t7, @t7);

-- 6. Scaffold Coupler Devices (SC-SN-001, SC-SN-002) - deviceType: 1=binary, direction: east/south/west/north
INSERT IGNORE INTO `cic_cmp_scaffold_coupler_devices`
  (`siteId`, `cicSiteId`, `deviceSn`, `deviceName`, `expirationTime`, `deviceType`, `direction`, `locationDesc`, `createdAt`, `updatedAt`)
VALUES
  (@site_id, @cic_site_id, 'SC-SN-001', 'Scaffold Coupler 001', '2026-02-10T00:00:00Z', 1, 'north', 'Zone 1', @t7, @t7),
  (@site_id, @cic_site_id, 'SC-SN-002', 'Scaffold Coupler 002', '2026-02-10T00:00:00Z', 1, 'south', 'Zone 2', @t7, @t7);

-- 7. Mobile Plant Devices (MP-SN-001, MP-SN-002) - table may be created by Sequelize sync
INSERT IGNORE INTO `cic_cmp_mobile_plant_devices`
  (`siteId`, `cicSiteId`, `deviceSn`, `deviceName`, `machineId`, `machineType`, `pushTime`, `metadata`, `createdAt`, `updatedAt`)
VALUES
  (@site_id, @cic_site_id, 'MP-SN-001', 'Mobile Plant 001', 'MCH-MP-001', 'excavator', @t7, NULL, @t7, @t7),
  (@site_id, @cic_site_id, 'MP-SN-002', 'Mobile Plant 002', 'MCH-MP-002', 'loader', @t7, NULL, @t7, @t7);

-- =============================================================================
-- PART B: MEASUREMENTS
-- =============================================================================

-- 1. Smart Monitoring Device (category4S: smart-monitoring-device) - 7 points over 24h
INSERT INTO `cic_cmp_smart_monitoring_device_measurements`
  (`siteId`, `cicSiteId`, `deviceSn`, `pushTime`, `observedAt`, `measurementType`, `dataType`, `value`, `unit`, `metadata`, `createdAt`, `updatedAt`)
VALUES
  (@site_id, @cic_site_id, 'SMD-SN-001', @t1, @t1, 'heartRate', 'Number', '68', '/min', NULL, @t1, @t1),
  (@site_id, @cic_site_id, 'SMD-SN-001', @t2, @t2, 'heartRate', 'Number', '70', '/min', NULL, @t2, @t2),
  (@site_id, @cic_site_id, 'SMD-SN-001', @t3, @t3, 'heartRate', 'Number', '72', '/min', NULL, @t3, @t3),
  (@site_id, @cic_site_id, 'SMD-SN-001', @t4, @t4, 'heartRate', 'Number', '71', '/min', NULL, @t4, @t4),
  (@site_id, @cic_site_id, 'SMD-SN-001', @t5, @t5, 'heartRate', 'Number', '73', '/min', NULL, @t5, @t5),
  (@site_id, @cic_site_id, 'SMD-SN-001', @t6, @t6, 'heartRate', 'Number', '72', '/min', NULL, @t6, @t6),
  (@site_id, @cic_site_id, 'SMD-SN-001', @t7, @t7, 'heartRate', 'Number', '72', '/min', NULL, @t7, @t7),
  (@site_id, @cic_site_id, 'SMD-SN-001', @t1, @t1, 'battery', 'Number', '90', '%', NULL, @t1, @t1),
  (@site_id, @cic_site_id, 'SMD-SN-001', @t2, @t2, 'battery', 'Number', '88', '%', NULL, @t2, @t2),
  (@site_id, @cic_site_id, 'SMD-SN-001', @t3, @t3, 'battery', 'Number', '86', '%', NULL, @t3, @t3),
  (@site_id, @cic_site_id, 'SMD-SN-001', @t4, @t4, 'battery', 'Number', '85', '%', NULL, @t4, @t4),
  (@site_id, @cic_site_id, 'SMD-SN-001', @t5, @t5, 'battery', 'Number', '84', '%', NULL, @t5, @t5),
  (@site_id, @cic_site_id, 'SMD-SN-001', @t6, @t6, 'battery', 'Number', '85', '%', NULL, @t6, @t6),
  (@site_id, @cic_site_id, 'SMD-SN-001', @t7, @t7, 'battery', 'Number', '85', '%', NULL, @t7, @t7),
  (@site_id, @cic_site_id, 'SMD-SN-001', @t7, @t7, 'bodyTemperature', 'Number', '36.5', 'Cel', NULL, @t7, @t7),
  (@site_id, @cic_site_id, 'SMD-SN-001', @t7, @t7, 'onlineStatus', 'String', 'true', '', NULL, @t7, @t7),
  (@site_id, @cic_site_id, 'SMD-SN-002', @t1, @t1, 'heartRate', 'Number', '66', '/min', NULL, @t1, @t1),
  (@site_id, @cic_site_id, 'SMD-SN-002', @t3, @t3, 'heartRate', 'Number', '67', '/min', NULL, @t3, @t3),
  (@site_id, @cic_site_id, 'SMD-SN-002', @t5, @t5, 'heartRate', 'Number', '68', '/min', NULL, @t5, @t5),
  (@site_id, @cic_site_id, 'SMD-SN-002', @t7, @t7, 'heartRate', 'Number', '68', '/min', NULL, @t7, @t7),
  (@site_id, @cic_site_id, 'SMD-SN-002', @t7, @t7, 'location', 'String', '22.3456,114.1234', 'degree', '{"zoneId":"Z1"}', @t7, @t7);

-- 2. AI Monitoring (category4S: ai-monitoring) - 7 points over 24h
INSERT INTO `cic_cmp_ai_monitoring_measurements`
  (`siteId`, `cicSiteId`, `deviceSn`, `pushTime`, `observedAt`, `measurementType`, `dataType`, `value`, `unit`, `metadata`, `isAdditionalMeasurement`, `createdAt`, `updatedAt`)
VALUES
  (@site_id, @cic_site_id, 'AI-SN-001', @t1, @t1, 'location', 'String', '22.3456,114.1234', 'degree', NULL, 0, @t1, @t1),
  (@site_id, @cic_site_id, 'AI-SN-001', @t3, @t3, 'location', 'String', '22.3456,114.1235', 'degree', NULL, 0, @t3, @t3),
  (@site_id, @cic_site_id, 'AI-SN-001', @t5, @t5, 'location', 'String', '22.3456,114.1234', 'degree', NULL, 0, @t5, @t5),
  (@site_id, @cic_site_id, 'AI-SN-001', @t7, @t7, 'location', 'String', '22.3456,114.1234', 'degree', NULL, 0, @t7, @t7),
  (@site_id, @cic_site_id, 'AI-SN-001', @t7, @t7, 'onlineStatus', 'String', 'true', '', NULL, 0, @t7, @t7),
  (@site_id, @cic_site_id, 'AI-SN-001', @t7, @t7, 'workingStatus', 'String', 'active', '', NULL, 0, @t7, @t7),
  (@site_id, @cic_site_id, 'AI-SN-002', @t7, @t7, 'location', 'String', '22.3500,114.1300', 'degree', '{"zoneId":"Z2"}', 0, @t7, @t7);

-- 3. Tower Crane (category4S: tower-crane) - 7 points over 24h
INSERT INTO `cic_cmp_tower_crane_measurements`
  (`cicSiteId`, `deviceSn`, `pushTime`, `observedAt`, `measurementType`, `dataType`, `value`, `unit`, `metadata`, `createdAt`, `updatedAt`)
VALUES
  (@cic_site_id, 'TC-SN-001', @t1, @t1, 'windSpeed', 'Number', '12.0', 'm/s', NULL, @t1, @t1),
  (@cic_site_id, 'TC-SN-001', @t2, @t2, 'windSpeed', 'Number', '13.5', 'm/s', NULL, @t2, @t2),
  (@cic_site_id, 'TC-SN-001', @t3, @t3, 'windSpeed', 'Number', '14.0', 'm/s', NULL, @t3, @t3),
  (@cic_site_id, 'TC-SN-001', @t4, @t4, 'windSpeed', 'Number', '15.5', 'm/s', NULL, @t4, @t4),
  (@cic_site_id, 'TC-SN-001', @t5, @t5, 'windSpeed', 'Number', '16.0', 'm/s', NULL, @t5, @t5),
  (@cic_site_id, 'TC-SN-001', @t6, @t6, 'windSpeed', 'Number', '15.0', 'm/s', NULL, @t6, @t6),
  (@cic_site_id, 'TC-SN-001', @t7, @t7, 'windSpeed', 'Number', '15.5', 'm/s', NULL, @t7, @t7),
  (@cic_site_id, 'TC-SN-001', @t1, @t1, 'load', 'Number', '2200', 'kg', NULL, @t1, @t1),
  (@cic_site_id, 'TC-SN-001', @t4, @t4, 'load', 'Number', '2500', 'kg', NULL, @t4, @t4),
  (@cic_site_id, 'TC-SN-001', @t7, @t7, 'load', 'Number', '2500', 'kg', NULL, @t7, @t7),
  (@cic_site_id, 'TC-SN-001', @t7, @t7, 'location', 'String', '22.3456,114.1234', 'degree', NULL, @t7, @t7),
  (@cic_site_id, 'TC-SN-001', @t7, @t7, 'onlineStatus', 'String', 'true', '', NULL, @t7, @t7),
  (@cic_site_id, 'TC-SN-002', @t3, @t3, 'windSpeed', 'Number', '11.0', 'm/s', NULL, @t3, @t3),
  (@cic_site_id, 'TC-SN-002', @t7, @t7, 'windSpeed', 'Number', '12.0', 'm/s', NULL, @t7, @t7),
  (@cic_site_id, 'TC-SN-002', @t7, @t7, 'workingStatus', 'String', 'idle', '', NULL, @t7, @t7);

-- 4. Confined Space (category4S: confined-space) - 7 points over 24h
INSERT INTO `cic_cmp_confined_space_measurements`
  (`siteId`, `cicSiteId`, `deviceSn`, `pushTime`, `observedAt`, `measurementType`, `dataType`, `value`, `unit`, `createdAt`, `updatedAt`)
VALUES
  (@site_id, @cic_site_id, 'CS-SN-001', @t1, @t1, 'o2', 'Number', '20.8', '%', @t1, @t1),
  (@site_id, @cic_site_id, 'CS-SN-001', @t2, @t2, 'o2', 'Number', '20.9', '%', @t2, @t2),
  (@site_id, @cic_site_id, 'CS-SN-001', @t3, @t3, 'o2', 'Number', '20.9', '%', @t3, @t3),
  (@site_id, @cic_site_id, 'CS-SN-001', @t4, @t4, 'o2', 'Number', '21.0', '%', @t4, @t4),
  (@site_id, @cic_site_id, 'CS-SN-001', @t5, @t5, 'o2', 'Number', '20.9', '%', @t5, @t5),
  (@site_id, @cic_site_id, 'CS-SN-001', @t6, @t6, 'o2', 'Number', '20.9', '%', @t6, @t6),
  (@site_id, @cic_site_id, 'CS-SN-001', @t7, @t7, 'o2', 'Number', '20.9', '%', @t7, @t7),
  (@site_id, @cic_site_id, 'CS-SN-001', @t1, @t1, 'temperature', 'Number', '24.8', 'Cel', @t1, @t1),
  (@site_id, @cic_site_id, 'CS-SN-001', @t4, @t4, 'temperature', 'Number', '25.3', 'Cel', @t4, @t4),
  (@site_id, @cic_site_id, 'CS-SN-001', @t7, @t7, 'temperature', 'Number', '25.3', 'Cel', @t7, @t7),
  (@site_id, @cic_site_id, 'CS-SN-001', @t7, @t7, 'humidity', 'Number', '65', '%', @t7, @t7),
  (@site_id, @cic_site_id, 'CS-SN-001', @t7, @t7, 'onlineStatus', 'String', 'true', NULL, @t7, @t7),
  (@site_id, @cic_site_id, 'CS-SN-001', @t7, @t7, 'location', 'String', '22.3456,114.1234', NULL, @t7, @t7),
  (@site_id, @cic_site_id, 'CS-SN-002', @t7, @t7, 'co', 'Number', '0', 'ppm', @t7, @t7),
  (@site_id, @cic_site_id, 'CS-SN-002', @t7, @t7, 'h2s', 'Number', '0', 'ppm', @t7, @t7);

-- 5. Lock & Key (category4S: lock-key) - 7 points over 24h
INSERT INTO `cic_cmp_lock_key_measurements`
  (`siteId`, `cicSiteId`, `deviceSn`, `pushTime`, `observedAt`, `measurementType`, `dataType`, `value`, `unit`, `metadata`, `createdAt`, `updatedAt`)
VALUES
  (@site_id, @cic_site_id, 'LK-SN-001', @t1, @t1, 'battery', 'Number', '95', '%', NULL, @t1, @t1),
  (@site_id, @cic_site_id, 'LK-SN-001', @t2, @t2, 'battery', 'Number', '93', '%', NULL, @t2, @t2),
  (@site_id, @cic_site_id, 'LK-SN-001', @t3, @t3, 'battery', 'Number', '92', '%', NULL, @t3, @t3),
  (@site_id, @cic_site_id, 'LK-SN-001', @t4, @t4, 'battery', 'Number', '91', '%', NULL, @t4, @t4),
  (@site_id, @cic_site_id, 'LK-SN-001', @t5, @t5, 'battery', 'Number', '90', '%', NULL, @t5, @t5),
  (@site_id, @cic_site_id, 'LK-SN-001', @t6, @t6, 'battery', 'Number', '90', '%', NULL, @t6, @t6),
  (@site_id, @cic_site_id, 'LK-SN-001', @t7, @t7, 'battery', 'Number', '90', '%', NULL, @t7, @t7),
  (@site_id, @cic_site_id, 'LK-SN-001', @t7, @t7, 'gsmSignal', 'Number', '85', '%', NULL, @t7, @t7),
  (@site_id, @cic_site_id, 'LK-SN-001', @t7, @t7, 'onlineStatus', 'String', 'true', NULL, NULL, @t7, @t7),
  (@site_id, @cic_site_id, 'LK-SN-001', @t7, @t7, 'event', 'String', 'locked', NULL, '{"operatorName":"System"}', @t7, @t7),
  (@site_id, @cic_site_id, 'LK-SN-002', @t3, @t3, 'battery', 'Number', '78', '%', NULL, @t3, @t3),
  (@site_id, @cic_site_id, 'LK-SN-002', @t7, @t7, 'battery', 'Number', '75', '%', NULL, @t7, @t7),
  (@site_id, @cic_site_id, 'LK-SN-002', @t7, @t7, 'onlineStatus', 'String', 'true', NULL, NULL, @t7, @t7);

-- 6. Scaffold Coupler (category4S: scaffold-coupler) - 7 points over 24h
INSERT INTO `cic_cmp_scaffold_coupler_measurements`
  (`siteId`, `cicSiteId`, `deviceSn`, `pushTime`, `observedAt`, `measurementType`, `dataType`, `value`, `unit`, `createdAt`, `updatedAt`)
VALUES
  (@site_id, @cic_site_id, 'SC-SN-001', @t1, @t1, 'battery', 'Number', '92', '%', @t1, @t1),
  (@site_id, @cic_site_id, 'SC-SN-001', @t3, @t3, 'battery', 'Number', '90', '%', @t3, @t3),
  (@site_id, @cic_site_id, 'SC-SN-001', @t5, @t5, 'battery', 'Number', '89', '%', @t5, @t5),
  (@site_id, @cic_site_id, 'SC-SN-001', @t7, @t7, 'battery', 'Number', '88', '%', @t7, @t7),
  (@site_id, @cic_site_id, 'SC-SN-001', @t7, @t7, 'location', 'String', '22.3456,114.1234', 'degree', @t7, @t7),
  (@site_id, @cic_site_id, 'SC-SN-001', @t7, @t7, 'onlineStatus', 'String', 'true', NULL, @t7, @t7),
  (@site_id, @cic_site_id, 'SC-SN-002', @t4, @t4, 'battery', 'Number', '93', '%', @t4, @t4),
  (@site_id, @cic_site_id, 'SC-SN-002', @t7, @t7, 'battery', 'Number', '92', '%', @t7, @t7),
  (@site_id, @cic_site_id, 'SC-SN-002', @t7, @t7, 'onlineStatus', 'String', 'true', NULL, @t7, @t7);

-- 7. Mobile Plant Operation (category4S: mobile-plant-operation) - 7 points over 24h
INSERT INTO `cic_cmp_mobile_plant_measurements`
  (`cicSiteId`, `deviceSn`, `pushTime`, `observedAt`, `measurementType`, `dataType`, `value`, `unit`, `metadata`, `createdAt`, `updatedAt`)
VALUES
  (@cic_site_id, 'MP-SN-001', @t1, @t1, 'engineTemp', 'Number', '82.0', 'Cel', NULL, @t1, @t1),
  (@cic_site_id, 'MP-SN-001', @t2, @t2, 'engineTemp', 'Number', '83.5', 'Cel', NULL, @t2, @t2),
  (@cic_site_id, 'MP-SN-001', @t3, @t3, 'engineTemp', 'Number', '84.0', 'Cel', NULL, @t3, @t3),
  (@cic_site_id, 'MP-SN-001', @t4, @t4, 'engineTemp', 'Number', '85.0', 'Cel', NULL, @t4, @t4),
  (@cic_site_id, 'MP-SN-001', @t5, @t5, 'engineTemp', 'Number', '85.5', 'Cel', NULL, @t5, @t5),
  (@cic_site_id, 'MP-SN-001', @t6, @t6, 'engineTemp', 'Number', '85.0', 'Cel', NULL, @t6, @t6),
  (@cic_site_id, 'MP-SN-001', @t7, @t7, 'engineTemp', 'Number', '85.5', 'Cel', NULL, @t7, @t7),
  (@cic_site_id, 'MP-SN-001', @t7, @t7, 'location', 'String', '22.3456,114.1234', 'degree', NULL, @t7, @t7),
  (@cic_site_id, 'MP-SN-001', @t7, @t7, 'onlineStatus', 'String', 'true', '', NULL, @t7, @t7),
  (@cic_site_id, 'MP-SN-001', @t7, @t7, 'workingStatus', 'String', 'active', '', NULL, @t7, @t7),
  (@cic_site_id, 'MP-SN-002', @t7, @t7, 'onlineStatus', 'String', 'true', '', NULL, @t7, @t7),
  (@cic_site_id, 'MP-SN-002', @t7, @t7, 'workingStatus', 'String', 'idle', '', NULL, @t7, @t7);

-- =============================================================================
-- PART C: DEVICE LATEST MEASUREMENTS (after measurements; one row per site_id + device_sn + category4s + measurement_type)
-- Mirrors app flow: measurements push -> upsert latest. Values = latest (@t7) from PART B.
-- =============================================================================
INSERT INTO `cic_cmp_device_latest_measurements`
  (`siteId`, `cicSiteId`, `deviceSn`, `category4S`, `measurementType`, `dataType`, `value`, `unit`, `pushTime`, `observedAt`, `metadata`, `createdAt`, `updatedAt`)
VALUES
  -- smart-monitoring-device
  (@site_id, @cic_site_id, 'SMD-SN-001', 'smart-monitoring-device', 'heartRate', 'Number', '72', '/min', @t7, @t7, NULL, @t7, @t7),
  (@site_id, @cic_site_id, 'SMD-SN-001', 'smart-monitoring-device', 'battery', 'Number', '85', '%', @t7, @t7, NULL, @t7, @t7),
  (@site_id, @cic_site_id, 'SMD-SN-001', 'smart-monitoring-device', 'bodyTemperature', 'Number', '36.5', 'Cel', @t7, @t7, NULL, @t7, @t7),
  (@site_id, @cic_site_id, 'SMD-SN-001', 'smart-monitoring-device', 'onlineStatus', 'String', 'true', '', @t7, @t7, NULL, @t7, @t7),
  (@site_id, @cic_site_id, 'SMD-SN-002', 'smart-monitoring-device', 'heartRate', 'Number', '68', '/min', @t7, @t7, NULL, @t7, @t7),
  (@site_id, @cic_site_id, 'SMD-SN-002', 'smart-monitoring-device', 'location', 'String', '22.3456,114.1234', 'degree', @t7, @t7, NULL, @t7, @t7),
  -- ai-monitoring
  (@site_id, @cic_site_id, 'AI-SN-001', 'ai-monitoring', 'location', 'String', '22.3456,114.1234', 'degree', @t7, @t7, NULL, @t7, @t7),
  (@site_id, @cic_site_id, 'AI-SN-001', 'ai-monitoring', 'onlineStatus', 'String', 'true', '', @t7, @t7, NULL, @t7, @t7),
  (@site_id, @cic_site_id, 'AI-SN-001', 'ai-monitoring', 'workingStatus', 'String', 'active', '', @t7, @t7, NULL, @t7, @t7),
  (@site_id, @cic_site_id, 'AI-SN-002', 'ai-monitoring', 'location', 'String', '22.3500,114.1300', 'degree', @t7, @t7, NULL, @t7, @t7),
  -- tower-crane
  (@site_id, @cic_site_id, 'TC-SN-001', 'tower-crane', 'windSpeed', 'Number', '15.5', 'm/s', @t7, @t7, NULL, @t7, @t7),
  (@site_id, @cic_site_id, 'TC-SN-001', 'tower-crane', 'load', 'Number', '2500', 'kg', @t7, @t7, NULL, @t7, @t7),
  (@site_id, @cic_site_id, 'TC-SN-001', 'tower-crane', 'location', 'String', '22.3456,114.1234', 'degree', @t7, @t7, NULL, @t7, @t7),
  (@site_id, @cic_site_id, 'TC-SN-001', 'tower-crane', 'onlineStatus', 'String', 'true', '', @t7, @t7, NULL, @t7, @t7),
  (@site_id, @cic_site_id, 'TC-SN-002', 'tower-crane', 'windSpeed', 'Number', '12.0', 'm/s', @t7, @t7, NULL, @t7, @t7),
  (@site_id, @cic_site_id, 'TC-SN-002', 'tower-crane', 'workingStatus', 'String', 'idle', '', @t7, @t7, NULL, @t7, @t7),
  -- confined-space
  (@site_id, @cic_site_id, 'CS-SN-001', 'confined-space', 'o2', 'Number', '20.9', '%', @t7, @t7, NULL, @t7, @t7),
  (@site_id, @cic_site_id, 'CS-SN-001', 'confined-space', 'temperature', 'Number', '25.3', 'Cel', @t7, @t7, NULL, @t7, @t7),
  (@site_id, @cic_site_id, 'CS-SN-001', 'confined-space', 'humidity', 'Number', '65', '%', @t7, @t7, NULL, @t7, @t7),
  (@site_id, @cic_site_id, 'CS-SN-001', 'confined-space', 'onlineStatus', 'String', 'true', '', @t7, @t7, NULL, @t7, @t7),
  (@site_id, @cic_site_id, 'CS-SN-001', 'confined-space', 'location', 'String', '22.3456,114.1234', '', @t7, @t7, NULL, @t7, @t7),
  (@site_id, @cic_site_id, 'CS-SN-002', 'confined-space', 'co', 'Number', '0', 'ppm', @t7, @t7, NULL, @t7, @t7),
  (@site_id, @cic_site_id, 'CS-SN-002', 'confined-space', 'h2s', 'Number', '0', 'ppm', @t7, @t7, NULL, @t7, @t7),
  -- lock-key
  (@site_id, @cic_site_id, 'LK-SN-001', 'lock-key', 'battery', 'Number', '90', '%', @t7, @t7, NULL, @t7, @t7),
  (@site_id, @cic_site_id, 'LK-SN-001', 'lock-key', 'gsmSignal', 'Number', '85', '%', @t7, @t7, NULL, @t7, @t7),
  (@site_id, @cic_site_id, 'LK-SN-001', 'lock-key', 'onlineStatus', 'String', 'true', '', @t7, @t7, NULL, @t7, @t7),
  (@site_id, @cic_site_id, 'LK-SN-001', 'lock-key', 'event', 'String', 'locked', '', @t7, @t7, NULL, @t7, @t7),
  (@site_id, @cic_site_id, 'LK-SN-002', 'lock-key', 'battery', 'Number', '75', '%', @t7, @t7, NULL, @t7, @t7),
  (@site_id, @cic_site_id, 'LK-SN-002', 'lock-key', 'onlineStatus', 'String', 'true', '', @t7, @t7, NULL, @t7, @t7),
  -- scaffold-coupler
  (@site_id, @cic_site_id, 'SC-SN-001', 'scaffold-coupler', 'battery', 'Number', '88', '%', @t7, @t7, NULL, @t7, @t7),
  (@site_id, @cic_site_id, 'SC-SN-001', 'scaffold-coupler', 'location', 'String', '22.3456,114.1234', 'degree', @t7, @t7, NULL, @t7, @t7),
  (@site_id, @cic_site_id, 'SC-SN-001', 'scaffold-coupler', 'onlineStatus', 'String', 'true', '', @t7, @t7, NULL, @t7, @t7),
  (@site_id, @cic_site_id, 'SC-SN-002', 'scaffold-coupler', 'battery', 'Number', '92', '%', @t7, @t7, NULL, @t7, @t7),
  (@site_id, @cic_site_id, 'SC-SN-002', 'scaffold-coupler', 'onlineStatus', 'String', 'true', '', @t7, @t7, NULL, @t7, @t7),
  -- mobile-plant-operation
  (@site_id, @cic_site_id, 'MP-SN-001', 'mobile-plant-operation', 'engineTemp', 'Number', '85.5', 'Cel', @t7, @t7, NULL, @t7, @t7),
  (@site_id, @cic_site_id, 'MP-SN-001', 'mobile-plant-operation', 'location', 'String', '22.3456,114.1234', 'degree', @t7, @t7, NULL, @t7, @t7),
  (@site_id, @cic_site_id, 'MP-SN-001', 'mobile-plant-operation', 'onlineStatus', 'String', 'true', '', @t7, @t7, NULL, @t7, @t7),
  (@site_id, @cic_site_id, 'MP-SN-001', 'mobile-plant-operation', 'workingStatus', 'String', 'active', '', @t7, @t7, NULL, @t7, @t7),
  (@site_id, @cic_site_id, 'MP-SN-002', 'mobile-plant-operation', 'onlineStatus', 'String', 'true', '', @t7, @t7, NULL, @t7, @t7),
  (@site_id, @cic_site_id, 'MP-SN-002', 'mobile-plant-operation', 'workingStatus', 'String', 'idle', '', @t7, @t7, NULL, @t7, @t7)
ON DUPLICATE KEY UPDATE
  value = VALUES(value),
  dataType = VALUES(dataType),
  unit = VALUES(unit),
  pushTime = VALUES(pushTime),
  observedAt = VALUES(observedAt),
  updatedAt = VALUES(updatedAt);