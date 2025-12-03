# User Registration with Automatic Organization Creation

## Overview

When a user registers a new account, an organization is automatically created and linked to that user. This ensures every user has a dedicated organizational context for multi-tenant data isolation.

## Key Features

✅ **Automatic Organization Creation**: Every user registration creates a new organization
✅ **Required Organization Fields**: Users must provide essential organization information
✅ **Atomic Transaction**: User and organization creation happens in a single transaction
✅ **Dual Identification**: Supports both internal siteId and universal cicSiteId
✅ **Data Linking**: User is automatically linked to their organization

## Registration Flow

```
1. User submits registration form with:
   - User details (email, password, name)
   - Organization details (full name, optional: CIC ID, address, etc.)
   
2. System validates:
   - Email doesn't already exist
   - CIC Site ID doesn't already exist (if provided)
   
3. System creates (in transaction):
   a. Organization with auto-generated siteId
   b. User account linked to organization
   c. Default API key pair
   d. Default permissions
   
4. System returns:
   - User ID
   - Organization ID
   - Verification token
```

## API Endpoint

**POST** `/users/register`

### Request Body

```json
{
  // User Information (Required)
  "email": "user@example.com",
  "password": "Password123!",
  "firstName": "John",
  "lastName": "Doe",
  
  // Organization Information (Required)
  "organizationFullName": "My Construction Company",
  
  // Organization Information (Optional)
  "organizationName": "My Company",
  "organizationNameEn": "My Construction Company",
  "cicSiteId": 1234567890,
  "organizationType": 1,
  "organizationAddress": {
    "country": "China",
    "province": "Guangdong",
    "city": "Shenzhen",
    "district": "Nanshan",
    "street": "123 Tech Park Road",
    "postalCode": "518000",
    "fullAddress": "123 Tech Park Road, Nanshan District, Shenzhen, Guangdong, China"
  },
  "organizationLongitude": 114.0579,
  "organizationLatitude": 22.5431,
  "organizationRegionCode": "CN-GD-SZ",
  "organizationDescription": "Leading construction management company"
}
```

### Required Fields

| Field | Type | Description |
|-------|------|-------------|
| `email` | string | User email address |
| `password` | string | User password (min 8 characters) |
| `organizationFullName` | string | Full name of the organization |

### Optional User Fields

| Field | Type | Description |
|-------|------|-------------|
| `firstName` | string | User's first name |
| `lastName` | string | User's last name |

### Optional Organization Fields

| Field | Type | Description |
|-------|------|-------------|
| `organizationName` | string | Short/display name |
| `organizationNameEn` | string | English name |
| `cicSiteId` | number | Universal CIC identifier (recommended) |
| `organizationType` | number | Organization type (default: 1) |
| `organizationAddress` | object | Address details |
| `organizationLongitude` | number | GPS longitude |
| `organizationLatitude` | number | GPS latitude |
| `organizationRegionCode` | string | Region classification |
| `organizationDescription` | string | Organization description |

### Response (Success)

```json
{
  "code": 10000,
  "msg": "success",
  "data": {
    "userId": "550e8400-e29b-41d4-a716-446655440000",
    "email": "user@example.com",
    "organizationId": "ORG-A1B2C3D4",
    "organizationName": "My Construction Company",
    "cicSiteId": 1234567890,
    "verificationToken": "verification-token-here",
    "message": "User and organization registered successfully. Please verify your email."
  }
}
```

### Response (Error - Email Exists)

```json
{
  "code": 10300,
  "msg": "user already exists"
}
```

### Response (Error - CIC ID Exists)

```json
{
  "code": 10500,
  "msg": "organization already exists",
  "details": "Organization with CIC Site ID 1234567890 already exists"
}
```

## cURL Examples

### Minimal Registration (Only Required Fields)

```bash
curl -X POST "http://localhost:3000/users/register" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "Password123!",
    "organizationFullName": "My Construction Company"
  }'
```

### Full Registration (All Fields)

```bash
curl -X POST "http://localhost:3000/users/register" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "Password123!",
    "firstName": "John",
    "lastName": "Doe",
    "organizationFullName": "My Construction Company",
    "organizationName": "My Company",
    "organizationNameEn": "My Construction Company",
    "cicSiteId": 1234567890,
    "organizationType": 1,
    "organizationAddress": {
      "country": "China",
      "province": "Guangdong",
      "city": "Shenzhen",
      "district": "Nanshan",
      "street": "123 Tech Park Road",
      "postalCode": "518000",
      "fullAddress": "123 Tech Park Road, Nanshan District, Shenzhen, Guangdong, China"
    },
    "organizationLongitude": 114.0579,
    "organizationLatitude": 22.5431,
    "organizationRegionCode": "CN-GD-SZ",
    "organizationDescription": "Leading construction management company"
  }'
```

### Registration with CIC ID (Recommended for External Systems)

```bash
curl -X POST "http://localhost:3000/users/register" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "Password123!",
    "organizationFullName": "Global Construction Partners",
    "cicSiteId": 9876543210,
    "organizationAddress": {
      "country": "Singapore",
      "city": "Singapore",
      "fullAddress": "Marina Bay, Singapore"
    },
    "organizationRegionCode": "SG"
  }'
```

## Database Changes

### Users Table

New column added:

```sql
ALTER TABLE `users`
ADD COLUMN `organizationId` VARCHAR(255) NULL
  COMMENT 'User\'s primary organization siteId' AFTER `isActive`,
ADD INDEX `idx_organization_id` (`organizationId`),
ADD CONSTRAINT `fk_user_organization`
  FOREIGN KEY (`organizationId`)
  REFERENCES `organizations` (`siteId`)
  ON DELETE SET NULL
  ON UPDATE CASCADE;
```

**Migration Script**: `init-db/04-add-organization-to-users.sql`

## Organization Auto-Generation

### SiteId Generation

Organizations are automatically assigned a siteId in the format:
```
ORG-{8-character-UUID}
```

Examples:
- `ORG-A1B2C3D4`
- `ORG-F9E8D7C6`
- `ORG-12345678`

### Organization Defaults

When an organization is created during registration:

| Field | Value |
|-------|-------|
| `siteId` | Auto-generated (ORG-XXXXXXXX) |
| `type` | 1 (Organization) or user-provided |
| `enableStatus` | true (enabled by default) |
| `level` | 0 (root level) |
| `path` | `/{siteId}/` |
| `parentId` | null (no parent) |

## Transaction Safety

The registration process uses a database transaction to ensure atomicity:

1. **Start Transaction**
2. Create Organization
3. Create User (linked to organization)
4. Create Default API Key Pair
5. Grant Default Permissions
6. **Commit Transaction**

If any step fails, all changes are rolled back, ensuring data consistency.

## User-Organization Relationship

### Database Model

```typescript
@ForeignKey(() => Organization)
@Column({
  type: DataType.STRING(255),
  allowNull: true,
  comment: 'User\'s primary organization siteId',
})
organizationId: string;

@BelongsTo(() => Organization, 'organizationId')
organization: Organization;
```

### Querying User with Organization

```typescript
const user = await userModel.findOne({
  where: { email: 'user@example.com' },
  include: [Organization],
});

console.log(user.organization.fullName); // "My Construction Company"
console.log(user.organization.siteId);   // "ORG-A1B2C3D4"
console.log(user.organization.cicSiteId); // 1234567890
```

## Use Cases

### Use Case 1: Simple Registration

**Scenario**: Individual contractor wants to sign up

```json
{
  "email": "contractor@example.com",
  "password": "SecurePass123!",
  "organizationFullName": "John Doe Contracting"
}
```

**Result**: 
- User account created
- Organization "John Doe Contracting" created with auto-generated siteId
- User linked to organization

### Use Case 2: Company Registration

**Scenario**: Construction company with full details

```json
{
  "email": "admin@company.com",
  "password": "CompanyPass123!",
  "firstName": "Jane",
  "lastName": "Smith",
  "organizationFullName": "ABC Construction Ltd",
  "organizationName": "ABC Construction",
  "organizationNameEn": "ABC Construction Ltd",
  "organizationAddress": {
    "country": "China",
    "city": "Beijing",
    "fullAddress": "123 Construction Avenue, Beijing, China"
  },
  "organizationRegionCode": "CN-BJ"
}
```

**Result**:
- User "Jane Smith" created
- Organization "ABC Construction Ltd" created with full address
- Multi-tenant isolation established

### Use Case 3: Cross-Platform Integration

**Scenario**: External CMP system needs to create user with existing CIC ID

```json
{
  "email": "user@external-system.com",
  "password": "IntegrationPass123!",
  "organizationFullName": "External System Organization",
  "cicSiteId": 9876543210
}
```

**Result**:
- Organization created with cicSiteId for cross-platform mapping
- User created and linked
- System can query by cicSiteId for integration

## Benefits

### 1. Multi-Tenant Isolation

Every user belongs to an organization, ensuring:
- Clear data boundaries
- Authorization scoping
- Analytics per organization

### 2. Simplified Onboarding

Users don't need to:
- Create organization separately
- Link themselves to organization
- Manage multiple identities

### 3. Cross-Platform Compatibility

With cicSiteId support:
- External systems can map organizations
- Data synchronization is easier
- Universal identification across CMP ecosystem

### 4. Audit Trail

Complete lineage from registration:
- When user was created
- Which organization they created
- All actions tracked by organization

## Migration Guide

### Applying the Changes

1. **Update database schema:**
```bash
mysql -u root -p viact_cmp < init-db/04-add-organization-to-users.sql
```

2. **Existing users (if any):**

Existing users will have `organizationId = null`. You can:

**Option A**: Let them be (they can manually join an organization later)

**Option B**: Create organizations for existing users:

```sql
-- Create organizations for existing users
INSERT INTO organizations (siteId, type, fullName, enableStatus, level, path)
SELECT 
  CONCAT('ORG-', UPPER(SUBSTRING(id, 1, 8))),
  1,
  CONCAT(firstName, ' ', lastName, '\'s Organization'),
  1,
  0,
  CONCAT('/', CONCAT('ORG-', UPPER(SUBSTRING(id, 1, 8))), '/')
FROM users
WHERE organizationId IS NULL;

-- Link users to their organizations
UPDATE users u
SET organizationId = CONCAT('ORG-', UPPER(SUBSTRING(u.id, 1, 8)))
WHERE organizationId IS NULL;
```

## Validation

### Email Validation

- Must be valid email format
- Must not already exist in system

### Password Validation

- Minimum 8 characters
- Should contain mix of letters, numbers, and special characters (recommended)

### Organization Name Validation

- `organizationFullName` is required
- Must not be empty

### CIC Site ID Validation

- Must be unique (if provided)
- Must be a positive number

## Error Handling

| Error Code | HTTP Status | Description | Solution |
|------------|-------------|-------------|----------|
| 10300 | 400 | User already exists | Use different email |
| 10500 | 400 | Organization CIC ID exists | Use different CIC ID or omit |
| 10002 | 400 | Missing parameters | Provide required fields |
| 10003 | 400 | Invalid parameters | Check field formats |

## Testing

### Test Case 1: Successful Registration

```bash
curl -X POST "http://localhost:3000/users/register" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "TestPass123!",
    "organizationFullName": "Test Company"
  }'
```

**Expected**: 200 OK with userId and organizationId

### Test Case 2: Duplicate Email

```bash
# Register first user
curl -X POST "http://localhost:3000/users/register" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "duplicate@example.com",
    "password": "Pass123!",
    "organizationFullName": "Company 1"
  }'

# Try to register with same email
curl -X POST "http://localhost:3000/users/register" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "duplicate@example.com",
    "password": "DifferentPass123!",
    "organizationFullName": "Company 2"
  }'
```

**Expected**: Second request returns error code 10300

### Test Case 3: Duplicate CIC ID

```bash
# Register with CIC ID
curl -X POST "http://localhost:3000/users/register" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user1@example.com",
    "password": "Pass123!",
    "organizationFullName": "Company 1",
    "cicSiteId": 1234567890
  }'

# Try to register with same CIC ID
curl -X POST "http://localhost:3000/users/register" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user2@example.com",
    "password": "Pass123!",
    "organizationFullName": "Company 2",
    "cicSiteId": 1234567890
  }'
```

**Expected**: Second request returns error code 10500

## Best Practices

### 1. Always Provide CIC Site ID

For production environments, always provide `cicSiteId` for:
- Cross-platform compatibility
- External system integration
- Universal identification

### 2. Complete Address Information

Provide full address details for better:
- Geographic analytics
- Location-based services
- Regional compliance

### 3. Descriptive Organization Names

Use clear, professional organization names:
- ✅ "ABC Construction Management Ltd"
- ❌ "My Org"
- ❌ "Test123"

### 4. Secure Passwords

Enforce strong password requirements:
- Minimum 8 characters
- Mix of uppercase, lowercase
- Include numbers and special characters

## Support

### Documentation
- **Organizations API**: `ORGANIZATIONS_API.md`
- **Organizations Module**: `src/organizations/README.md`
- **Quick Reference**: `src/organizations/QUICK_REFERENCE.md`

### Database Migrations
- Organizations table: `init-db/02-create-organizations-table.sql`
- User-Organization link: `init-db/04-add-organization-to-users.sql`

### Source Code
- Register DTO: `src/users/dto/register.dto.ts`
- Users Service: `src/users/users.service.ts`
- User Model: `src/database/models/user.model.ts`
- Organization Model: `src/database/models/organization.model.ts`

