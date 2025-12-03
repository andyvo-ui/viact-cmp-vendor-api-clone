-- Script to check for users with potential password issues
-- Run this to inspect existing users

USE viact_cmp;

-- Check all users and their password formats
SELECT 
    id,
    email,
    SUBSTRING(password, 1, 10) as password_prefix,
    LENGTH(password) as password_length,
    CASE 
        WHEN password LIKE '$2%' THEN 'Hashed (bcrypt)'
        WHEN LENGTH(password) = 60 AND password LIKE '$2%' THEN 'Valid bcrypt hash'
        ELSE 'Plain text or Invalid'
    END as password_status,
    createdAt
FROM users
ORDER BY createdAt DESC;

-- Count users by password status
SELECT 
    CASE 
        WHEN password LIKE '$2%' THEN 'Hashed'
        ELSE 'Potentially Plain Text'
    END as status,
    COUNT(*) as count
FROM users
GROUP BY status;

-- If you need to delete users with plain text passwords (BE CAREFUL!)
-- UNCOMMENT ONLY IF YOU'RE SURE:
-- DELETE FROM users WHERE password NOT LIKE '$2%';

