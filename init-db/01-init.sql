-- Initialize database
CREATE DATABASE IF NOT EXISTS viact_cmp CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE viact_cmp;

-- Grant privileges
GRANT ALL PRIVILEGES ON viact_cmp.* TO 'root'@'%';
FLUSH PRIVILEGES;


