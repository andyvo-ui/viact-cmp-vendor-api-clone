-- Create oauth_authorization_codes table for OAuth2 authorization code flow
USE viact_cmp;

CREATE TABLE IF NOT EXISTS `oauth_authorization_codes` (
  `id` CHAR(36) NOT NULL COMMENT 'UUID primary key',
  `code` TEXT NOT NULL COMMENT 'Authorization code',
  `clientId` CHAR(36) NOT NULL COMMENT 'Foreign key to third_party_key_pairs',
  `userId` CHAR(36) NOT NULL COMMENT 'Foreign key to users',
  `redirectUri` VARCHAR(2048) NULL COMMENT 'Redirect URI used when generating the code',
  `scope` TEXT NULL COMMENT 'Space-delimited list of permissions',
  `codeChallenge` VARCHAR(255) NULL COMMENT 'PKCE code challenge (base64url encoded SHA256 hash)',
  `codeChallengeMethod` VARCHAR(10) NULL COMMENT 'PKCE method: S256 or plain',
  `expiresAt` DATETIME NOT NULL COMMENT 'Expiration timestamp',
  `isUsed` BOOLEAN NOT NULL DEFAULT FALSE COMMENT 'Whether the code has been used',
  `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_code` (`code`(255)),
  INDEX `idx_client_id` (`clientId`),
  INDEX `idx_user_id` (`userId`),
  INDEX `idx_expires_at` (`expiresAt`),
  INDEX `idx_is_used` (`isUsed`),
  CONSTRAINT `fk_oauth_auth_code_client` 
    FOREIGN KEY (`clientId`) 
    REFERENCES `third_party_key_pairs` (`id`) 
    ON DELETE CASCADE 
    ON UPDATE CASCADE,
  CONSTRAINT `fk_oauth_auth_code_user` 
    FOREIGN KEY (`userId`) 
    REFERENCES `users` (`id`) 
    ON DELETE CASCADE 
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='OAuth2 authorization codes for authorization code flow';

