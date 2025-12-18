# E-Permit API Documentation

## Overview

The E-Permit module implements comprehensive e-permit management APIs:
- **20.1SW-PTW-001 Push E-Permit data** - Create and update work permits
- **20.2SW-PTW-002 Delete E-Permit data** - Delete work permits by IDs

These APIs enable digital submission, updates, and deletion of work permits for high-risk activities. They capture permit details, status changes, and PDF documentation, supporting the complete permit lifecycle from application through expiration.

## API Endpoints

### 1. Push E-Permit Data

**Endpoint:** `POST /measurementTypes/E_Permit/addEpermit`

**Description:** Create or update E-Permit data in batch. If an `epermitId` exists for the same `cicSiteId`, it updates the record; otherwise, it inserts a new record.

**Request Headers:**
- `Authorization: Bearer <token>`
- `Content-Type: application/json`

**Request Body:** Array of E-Permit objects

#### E-Permit Object Structure

| Field | Type | Required | Description | Example |
|-------|------|----------|-------------|---------|
| `siteId` | String | No* | Site ID | `"1693279120646"` |
| `cicSiteId` | Number | No* | CIC Site ID (required for data partitioning) | `43438493849` |
| `epermitId` | String | Yes | E-permit unique identifier | `"8403438443"` |
| `epermitName` | String | Yes | E-permit name | `"xxx e-permit 1"` |
| `epermitUrl` | String | Yes | PDF file URL | `"https://xxxxx.pdf"` |
| `status` | Integer | Yes | Status code (see status table) | `1` |
| `expirationTime` | String | Yes | Expiration time (ISO 8601) | `"2025-01-10T00:00:01+08:00"` |
| `createTime` | String | Yes | Creation time (ISO 8601) | `"2025-01-03T10:19:32+08:00"` |

*Either `siteId` or `cicSiteId` is required

#### E-Permit Status Codes

| Status | Value | Description |
|--------|-------|-------------|
| Applied for | 1 | Initial state when permit is requested |
| Under approval | 2 | Permit is being reviewed |
| Effective | 3 | Permit is approved and active |
| Cancelled | 4 | Permit was cancelled before expiration |
| Expired but not cancelled | 5 | Permit expired naturally |

## Request Examples

### Example 1: Basic E-Permit Submission

```json
[
  {
    "siteId": "1693279120646",
    "cicSiteId": 43438493849,
    "epermitId": "8403438443",
    "epermitName": "xxx e-permit 1",
    "epermitUrl": "https://xxxxx.pdf",
    "status": 1,
    "expirationTime": "2025-01-10T00:00:01+08:00",
    "createTime": "2025-01-03T10:19:32+08:00"
  },
  {
    "siteId": "1693279120646",
    "cicSiteId": 48493849,
    "epermitId": "8403438444",
    "epermitName": "xxx E-permit2",
    "epermitUrl": "https://xxxxx.pdf",
    "status": 1,
    "expirationTime": "2025-01-10T00:00:01+08:00",
    "createTime": "2025-01-03T10:19:32+08:00"
  }
]
```

### Example 2: Multiple Permits with Different Statuses

```json
[
  {
    "cicSiteId": 43438493849,
    "epermitId": "PTW-2025-001",
    "epermitName": "Hot Work Permit - Building A",
    "epermitUrl": "https://example.com/permits/PTW-2025-001.pdf",
    "status": 1,
    "expirationTime": "2025-01-15T18:00:00+08:00",
    "createTime": "2025-01-10T09:00:00+08:00"
  },
  {
    "cicSiteId": 43438493849,
    "epermitId": "PTW-2025-002",
    "epermitName": "Confined Space Entry - Tank 5",
    "epermitUrl": "https://example.com/permits/PTW-2025-002.pdf",
    "status": 3,
    "expirationTime": "2025-01-12T17:00:00+08:00",
    "createTime": "2025-01-10T10:30:00+08:00"
  },
  {
    "cicSiteId": 43438493849,
    "epermitId": "PTW-2025-003",
    "epermitName": "Electrical Work Permit - Substation",
    "epermitUrl": "https://example.com/permits/PTW-2025-003.pdf",
    "status": 4,
    "expirationTime": "2025-01-08T16:00:00+08:00",
    "createTime": "2025-01-05T08:00:00+08:00"
  }
]
```

## Response Format

### Success Response

**Status Code:** `200 OK`

```json
{
  "code": 10000,
  "msg": "success"
}
```

### Error Responses

#### 400 Bad Request - Invalid Data

```json
{
  "statusCode": 400,
  "message": "Request body must be a non-empty array of e-permits",
  "error": "Bad Request"
}
```

#### 400 Bad Request - Organization Not Found

```json
{
  "statusCode": 400,
  "message": "Organization with cicSiteId 43438493849 not found",
  "error": "Bad Request"
}
```

#### 401 Unauthorized

```json
{
  "statusCode": 401,
  "message": "Unauthorized",
  "error": "Unauthorized"
}
```

---

### 2. Delete E-Permit Data

**Endpoint:** `DELETE /measurementTypes/E_Permit/deleteEpermit`

**Description:** Delete E-Permit records by providing a list of epermitIds. Multiple permits can be deleted in a single request.

**Request Headers:**
- `Authorization: Bearer <token>`
- `Content-Type: application/json`

**Request Body:**

| Field | Type | Required | Description | Example |
|-------|------|----------|-------------|---------|
| `epermitIds` | Array<String> | Yes | List of E-Permit IDs to delete | `["8403438443", "8403438444"]` |

## Delete Request Examples

### Example 1: Delete Multiple Permits

```json
{
  "epermitIds": ["8403438443", "8403438444"]
}
```

### Example 2: Delete Single Permit

```json
{
  "epermitIds": ["PTW-2025-001"]
}
```

### Example 3: Delete Multiple PTW Permits

```json
{
  "epermitIds": [
    "PTW-2025-001",
    "PTW-2025-002",
    "PTW-2025-003"
  ]
}
```

## Delete Response Format

### Success Response

**Status Code:** `200 OK`

```json
{
  "code": 10000,
  "msg": "success",
  "data": {
    "deletedCount": 2
  }
}
```

### Error Responses

#### 400 Bad Request - Empty Array

```json
{
  "statusCode": 400,
  "message": "At least one epermitId must be provided",
  "error": "Bad Request"
}
```

#### 401 Unauthorized

```json
{
  "statusCode": 401,
  "message": "Unauthorized",
  "error": "Unauthorized"
}
```

## Database Schema

### Table: `e_permits`

| Column | Type | Nullable | Description |
|--------|------|----------|-------------|
| `id` | INT | No | Auto-incrementing primary key |
| `siteId` | VARCHAR(255) | Yes | Site ID |
| `cicSiteId` | BIGINT | No | CIC Site ID (for partitioning) |
| `epermitId` | VARCHAR(255) | No | E-permit unique identifier |
| `epermitName` | VARCHAR(500) | No | E-permit name |
| `epermitUrl` | VARCHAR(1000) | No | PDF file URL |
| `status` | INT | No | Status code (1-5) |
| `expirationTime` | DATETIME | No | Expiration timestamp |
| `createTime` | DATETIME | No | Creation timestamp |
| `createdAt` | DATETIME | No | Record creation timestamp |
| `updatedAt` | DATETIME | No | Record update timestamp |

### Indexes

- **Primary Key:** `id`
- **Unique Index:** `idx_epermit_id_unique` (`cicSiteId`, `epermitId`)
- **Index:** `idx_epermit_site_id` (`siteId`)
- **Index:** `idx_epermit_cic_site_id` (`cicSiteId`)
- **Index:** `idx_epermit_status` (`status`)
- **Index:** `idx_epermit_expiration` (`expirationTime`)

## Module Structure

```
src/modules/e-permit/
├── e-permit.module.ts              # Module definition
├── controllers/
│   └── e-permit.controller.ts      # API endpoint handler
├── services/
│   └── e-permit.service.ts         # Business logic
├── dto/
│   ├── upsert-e-permit.dto.ts     # Request validation DTO
│   └── index.ts                    # DTO exports
└── enums/
    └── e-permit-status.enum.ts    # Status enum definition
```

## Key Features

### 1. Batch Processing
- Supports bulk insert/update operations for better performance
- Processes multiple permits in a single API call
- Uses `bulkCreate` with `updateOnDuplicate` for efficient upserts

### 2. Organization Validation
- Automatically resolves and validates `siteId` or `cicSiteId`
- Uses batch resolution to minimize database queries
- Ensures data partitioning by organization

### 3. Data Integrity
- Unique constraint on (`cicSiteId`, `epermitId`) prevents duplicates
- Validates all required fields with class-validator decorators
- Enforces URL format for `epermitUrl`
- Date validation for ISO 8601 timestamps

### 4. Status Management
- Comprehensive enum for all permit lifecycle states
- Helper function for human-readable status descriptions
- Indexed for efficient status-based queries

### 5. API Documentation
- Full Swagger/OpenAPI documentation
- Multiple request examples
- Detailed field descriptions
- Response schema definitions

## Implementation Details

### Service Layer (e-permit.service.ts)

The service implements the following methods:

- `upsertEPermits(dtos: UpsertEPermitDto[]): Promise<void>` - Batch upsert permits
- `deleteEPermits(epermitIds: string[]): Promise<{ deletedCount: number }>` - Delete permits by IDs
- `findByEPermitId(cicSiteId: number, epermitId: string): Promise<EPermit | null>` - Find single permit
- `findByCicSiteId(cicSiteId: number): Promise<EPermit[]>` - Find all permits for an organization
- `findByStatus(cicSiteId: number, status: number): Promise<EPermit[]>` - Find permits by status
- `validateEPermitExists(cicSiteId: number, epermitId: string): Promise<void>` - Validate permit existence

### Upsert Logic

1. Validates request body is a non-empty array
2. Batch resolves organization IDs from `siteId` or `cicSiteId`
3. Transforms DTOs to model format with parsed dates
4. Performs bulk upsert using Sequelize `bulkCreate`
5. Updates existing records based on unique constraint (`cicSiteId`, `epermitId`)

### Fields Updated on Duplicate

When an e-permit already exists:
- `epermitName`
- `epermitUrl`
- `status`
- `expirationTime`
- `createTime`

Note: `cicSiteId`, `siteId`, and `epermitId` are not updated as they form the identifier.

### Delete Logic

1. Validates epermitIds array is not empty
2. Deletes all records matching the provided epermitIds
3. Returns count of deleted records
4. Deletion is permanent (hard delete, not soft delete)

## Testing

### Using cURL

#### Push E-Permit (Create/Update)

```bash
curl -X POST "http://localhost:3000/measurementTypes/E_Permit/addEpermit" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '[
    {
      "cicSiteId": 43438493849,
      "epermitId": "PTW-2025-001",
      "epermitName": "Hot Work Permit - Building A",
      "epermitUrl": "https://example.com/permits/PTW-2025-001.pdf",
      "status": 1,
      "expirationTime": "2025-01-15T18:00:00+08:00",
      "createTime": "2025-01-10T09:00:00+08:00"
    }
  ]'
```

#### Delete E-Permit

```bash
curl -X DELETE "http://localhost:3000/measurementTypes/E_Permit/deleteEpermit" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "epermitIds": ["PTW-2025-001", "PTW-2025-002"]
  }'
```

### Using Postman

1. Set method to `POST`
2. URL: `http://localhost:3000/measurementTypes/E_Permit/addEpermit`
3. Headers:
   - `Authorization: Bearer YOUR_TOKEN`
   - `Content-Type: application/json`
4. Body: Select `raw` and paste JSON array

## Migration

To create the database table, run:

```bash
# Using Docker
docker exec -i viact-cmp-db mysql -u root -p < init-db/21-create-e-permits-table.sql

# Using MySQL client
mysql -u root -p viact_cmp < init-db/21-create-e-permits-table.sql
```

## SOLID Principles Applied

### Single Responsibility Principle (SRP)
- **Controller:** Handles HTTP requests/responses only
- **Service:** Contains business logic and data operations
- **Model:** Defines data structure and validation
- **DTO:** Validates and transforms input data
- **Enum:** Defines status codes and descriptions

### Open/Closed Principle (OCP)
- Service methods are extensible without modification
- Status enum can be extended with new statuses
- DTO validation rules are configurable

### Liskov Substitution Principle (LSP)
- Service interface is consistent with other modules
- Can be replaced with mock implementations for testing

### Interface Segregation Principle (ISP)
- DTOs define only required fields for specific operations
- Service exposes focused methods for specific use cases

### Dependency Inversion Principle (DIP)
- Service depends on abstract Sequelize model, not concrete implementation
- Uses dependency injection for OrganizationsService
- Module imports define dependencies explicitly

## DRY (Don't Repeat Yourself)

- Reuses `OrganizationsService.batchResolveOrganizationIds()` for organization validation
- Shares authentication and validation patterns with other modules
- Uses common response format across all endpoints
- Leverages Sequelize ORM to avoid SQL duplication

## Integration Points

### Dependencies
- **OrganizationsModule:** Validates organization IDs
- **AuthModule:** Provides authentication guards
- **SequelizeModule:** Database ORM

### Used By
- External permit-to-work systems
- Safety management platforms
- Field operations applications

## Security Considerations

1. **Authentication:** All endpoints require Bearer token authentication
2. **Authorization:** Validates organization access
3. **Input Validation:** Comprehensive validation using class-validator
4. **SQL Injection:** Protected by Sequelize parameterized queries
5. **Rate Limiting:** Applied through global throttler guard

## Performance Optimizations

1. **Batch Processing:** Single database transaction for multiple permits
2. **Batch Organization Lookup:** Minimizes database queries
3. **Indexed Queries:** Optimized for common query patterns
4. **Bulk Upsert:** Uses efficient `bulkCreate` with `updateOnDuplicate`

## Future Enhancements

- Add GET endpoints for querying permits
- Implement permit expiration notifications
- Add permit history/audit trail
- Support for permit attachments beyond PDF
- Advanced filtering and search capabilities
- Export capabilities (CSV, Excel)
- Dashboard analytics for permit statistics

