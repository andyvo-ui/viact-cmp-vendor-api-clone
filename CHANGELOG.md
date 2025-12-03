# Changelog

## [Unreleased] - 2025-12-04

### Added
- Hierarchical organization management system
  - Organizations table with multi-level support
  - Support for Organization → Project → Department hierarchy
  - Unlimited nesting levels via materialized path pattern
  - Dual identification system (siteId + cicSiteId)
  - 9 API endpoints for CRUD operations
  - Automatic path and level calculation

- User registration with automatic organization creation
  - Every user registration now creates a dedicated organization
  - User automatically linked to their organization
  - Transaction-safe registration process
  - Support for rich organization metadata during registration

- Auto-generation of identifiers
  - `siteId` auto-generated if not provided (format: `ORG-XXXXXXXX`)
  - Applies to both direct organization creation and user registration

### Changed
- User registration flow now includes organization creation
- Updated RegisterDto with organization fields
- `organizationFullName` is now required for user registration
- Users table now includes `organizationId` foreign key

### Removed
- Automatic third-party key pair creation during user registration
  - Users no longer get default API keys automatically
  - API keys must be created separately after registration

### Database Migrations
- `02-create-organizations-table.sql` - Organizations table
- `03-seed-organizations-example.sql` - Example seed data
- `04-add-organization-to-users.sql` - Add organizationId to users

### Security
- Added organization-level permissions (`organizations:read`, `organizations:write`)
- Multi-tenant data isolation via organization hierarchy
- Foreign key constraints for data integrity

## Features Details

### Auto-Generated SiteId

The `siteId` field is now optional when creating organizations. If not provided, the system automatically generates one:

**Format**: `ORG-{8-character-UUID}`

**Examples**:
- `ORG-A1B2C3D4`
- `ORG-F9E8D7C6`
- `ORG-12345678`

**Usage**:

```bash
# With custom siteId
POST /organizations
{
  "siteId": "ORG-CUSTOM-001",
  "fullName": "My Organization"
}

# Without siteId (auto-generated)
POST /organizations
{
  "fullName": "My Organization"
}
# Response: { "siteId": "ORG-A1B2C3D4", ... }
```

### User Registration Changes

**Before**:
- User provides: email, password, name
- System creates: user + API key pair

**After**:
- User provides: email, password, name, **organizationFullName** (required)
- System creates: organization + user (linked to org)
- API keys must be created separately

**New Required Field**:
- `organizationFullName` (string) - Full name of the organization

**Optional Organization Fields**:
- `organizationName` - Short name
- `organizationNameEn` - English name
- `cicSiteId` - Universal CIC identifier
- `organizationType` - Organization type (default: 1)
- `organizationAddress` - Address object
- `organizationLongitude` - GPS coordinate
- `organizationLatitude` - GPS coordinate
- `organizationRegionCode` - Region code
- `organizationDescription` - Description

### Breaking Changes

⚠️ **User Registration**:
- `organizationFullName` is now **required** for user registration
- Default API key pairs are **no longer created** automatically
- Users must create API keys separately after registration

⚠️ **Organization Creation**:
- `siteId` is now **optional** (auto-generated if not provided)
- Existing code that relies on specific siteId formats should be updated

### Migration Guide

#### For User Registration

**Old code**:
```bash
POST /users/register
{
  "email": "user@example.com",
  "password": "Password123!"
}
```

**New code**:
```bash
POST /users/register
{
  "email": "user@example.com",
  "password": "Password123!",
  "organizationFullName": "My Company"  # REQUIRED
}
```

#### For Organization Creation

**Old code** (still works):
```bash
POST /organizations
{
  "siteId": "ORG-001",
  "type": 1,
  "fullName": "My Organization"
}
```

**New code** (simplified):
```bash
POST /organizations
{
  "type": 1,
  "fullName": "My Organization"
  # siteId auto-generated
}
```

### API Response Changes

**User Registration Response** now includes:
```json
{
  "code": 10000,
  "msg": "success",
  "data": {
    "userId": "...",
    "email": "user@example.com",
    "organizationId": "ORG-A1B2C3D4",  // NEW
    "organizationName": "My Company",   // NEW
    "cicSiteId": 1234567890,           // NEW (if provided)
    "verificationToken": "...",
    "message": "User and organization registered successfully..."
  }
}
```

**Organization Creation Response**:
```json
{
  "code": 10000,
  "msg": "success",
  "data": {
    "siteId": "ORG-A1B2C3D4",  // Auto-generated if not provided
    "fullName": "My Organization",
    "type": 1,
    "level": 0,
    "path": "/ORG-A1B2C3D4/",
    ...
  }
}
```

## Documentation

New documentation files:
- `ORGANIZATIONS_API.md` - Complete API reference
- `USER_REGISTRATION_WITH_ORGANIZATION.md` - Registration guide
- `ORGANIZATIONS_IMPLEMENTATION_SUMMARY.md` - Technical details
- `IMPLEMENTATION_SUMMARY.md` - Complete overview
- `src/organizations/README.md` - Module documentation
- `src/organizations/QUICK_REFERENCE.md` - Quick start guide
- `CHANGELOG.md` - This file

## Upgrade Instructions

### 1. Database Migration

```bash
# Apply migrations in order
mysql -u root -p viact_cmp < init-db/02-create-organizations-table.sql
mysql -u root -p viact_cmp < init-db/04-add-organization-to-users.sql

# Optional: Load example data
mysql -u root -p viact_cmp < init-db/03-seed-organizations-example.sql
```

Or using Docker:
```bash
docker exec -i viact-mysql mysql -uroot -proot viact_cmp < init-db/02-create-organizations-table.sql
docker exec -i viact-mysql mysql -uroot -proot viact_cmp < init-db/04-add-organization-to-users.sql
```

### 2. Update Client Code

Update registration calls to include `organizationFullName`:

```typescript
// Before
await api.register({
  email: 'user@example.com',
  password: 'Password123!',
});

// After
await api.register({
  email: 'user@example.com',
  password: 'Password123!',
  organizationFullName: 'My Company', // REQUIRED
});
```

### 3. Handle API Key Creation

Since API keys are no longer auto-created, implement API key creation flow:

```typescript
// After successful registration
const { userId, organizationId } = await api.register({...});

// Create API key separately
const apiKey = await api.createThirdPartyKeyPair({
  userId: userId,
  name: 'Default API Key',
  permissions: ['organizations:read', 'organizations:write'],
});
```

### 4. Build and Deploy

```bash
# Build application
pnpm run build

# Run tests (if available)
pnpm test

# Deploy
pnpm run start:prod
```

## Rollback Instructions

If you need to rollback these changes:

1. **Revert database changes**:
```sql
ALTER TABLE users DROP FOREIGN KEY fk_user_organization;
ALTER TABLE users DROP COLUMN organizationId;
DROP TABLE organizations;
```

2. **Revert code changes**: Checkout previous commit
3. **Rebuild**: `pnpm run build`

## Known Issues

- None at this time

## Future Enhancements

- User invitations to organizations
- Role-based access control within organizations
- Organization transfer between users
- Organization hierarchy visualization UI
- Bulk import/export operations
- Organization-level analytics

---

**Version**: 1.0.0
**Release Date**: TBD
**Breaking Changes**: Yes (see above)

