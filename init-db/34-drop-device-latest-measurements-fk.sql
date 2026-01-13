-- Drop foreign key constraint from device_latest_measurements table
-- This constraint is invalid because device_latest_measurements stores measurements
-- for all category4S IoT device types, not just AI monitoring devices
USE viact_cmp;

-- Drop the foreign key constraint
-- Note: MySQL doesn't support IF EXISTS for DROP FOREIGN KEY, so this will error if constraint doesn't exist
-- In that case, the constraint is already removed and this script can be safely ignored
ALTER TABLE `device_latest_measurements` 
DROP FOREIGN KEY `device_latest_measurements_ibfk_1`;
