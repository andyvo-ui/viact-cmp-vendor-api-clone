# Organizations API Documentation

## Overview

The Organizations API provides a comprehensive solution for managing hierarchical, multi-tenant site and organization information. This system is designed to support the CMP (Construction Management Platform) vendor ecosystem with flexible, extensible data structures.

## Key Features

### 1. Hierarchical Multi-Tenant Structure

The system supports unlimited nesting levels with clear type definitions:

- **Type 1**: Top-level Organizations
- **Type 2**: Projects (within organizations)
- **Type 3**: Departments (within projects or organizations)
- **Type 4+**: Future extensible levels

### 2. Dual Identification System

Each organization can be identified using:

- **`siteId`** (String): Internal system key, always required
- **`cicSiteId`** (Long): Universal industry-standard key, optional but preferred for cross-platform compatibility

This dual-key system enables:
- Seamless integration with external CIC (Construction Industry Council) systems
- Internal system flexibility
- Cross-platform data synchronization

### 3. Complete Lineage Tracking

The materialized path pattern (`path` field) enables:
- Fast ancestor/descendant queries
- O(1) relationship checks
- Efficient subtree operations
- Clear data boundaries for multi-tenant isolation

## Database Design

### Table Schema

```sql
CREATE TABLE `organizations` (
  -- Primary Identifiers
  `siteId` VARCHAR(255) PRIMARY KEY,
  `cicSiteId` BIGINT UNIQUE,
  
  -- Hierarchy
  `type` INT NOT NULL,
  `parentId` VARCHAR(255),
  `path` VARCHAR(1000),
  `level` INT NOT NULL,
  
  -- Multilingual Naming
  `fullName` VARCHAR(255) NOT NULL,
  `name` VARCHAR(255),
  `nameEn` VARCHAR(255),
  
  -- Location
  `address` JSON,
  `longitude` DECIMAL(10, 7),
  `latitude` DECIMAL(10, 7),
  `regionCode` VARCHAR(100),
  
  -- Status
  `enableStatus` BOOLEAN NOT NULL,
  
  -- Project-Specific (type=2)
  `projectStatus` VARCHAR(100),
  `engineeringNo` VARCHAR(100),
  
  -- Extensibility
  `description` TEXT,
  `metadata` JSON,
  
  -- Timestamps
  `createdAt` DATETIME NOT NULL,
  `updatedAt` DATETIME NOT NULL,
  
  -- Constraints
  FOREIGN KEY (`parentId`) REFERENCES `organizations`(`siteId`)
);
```

### Indexes

Optimized for common query patterns:
- **Primary Key**: `siteId`
- **Unique Index**: `cicSiteId`
- **Standard Indexes**: `parentId`, `type`, `path`, `enableStatus`

## API Endpoints

### 1. Query Organization List

**Endpoint**: `GET /organizations`

**Purpose**: Paginated, canonical directory of the nested hierarchy for system discovery and synchronization.

**Query Parameters**:

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `page` | Integer | 1 | Page number |
| `pageSize` | Integer | 20 | Items per page |
| `type` | Integer | - | Filter by organization type (1, 2, or 3) |
| `parentId` | String | - | Filter by parent organization |
| `enableStatus` | Boolean | - | Filter by active/inactive status |
| `searchName` | String | - | Search in fullName, name, nameEn |
| `regionCode` | String | - | Filter by region code |
| `includeChildren` | Boolean | false | Include immediate children in response |
| `rootOnly` | Boolean | false | Return only root organizations |

**Example Request**:
```bash
GET /organizations?page=1&pageSize=20&type=2&enableStatus=true&includeChildren=true
Authorization: Bearer {access_token}
```

**Example Response**:
```json
{
  "success": true,
  "data": {
    "data": [
      {
        "siteId": "PROJ-SC-2024-001",
        "cicSiteId": 2000000001,
        "type": 2,
        "parentId": "ORG-VIACT-001",
        "path": "/ORG-VIACT-001/PROJ-SC-2024-001/",
        "level": 1,
        "fullName": "Smart City Phase 1 Development",
        "name": "Smart City Phase 1",
        "nameEn": "Smart City Phase 1 Development",
        "address": {
          "country": "China",
          "province": "Guangdong",
          "city": "Shenzhen",
          "district": "Nanshan",
          "street": "Tech Park Road 123",
          "postalCode": "518000",
          "fullAddress": "123 Tech Park Road, Nanshan District, Shenzhen, Guangdong, China"
        },
        "longitude": 114.0579,
        "latitude": 22.5431,
        "regionCode": "CN-GD-SZ",
        "enableStatus": true,
        "projectStatus": "Active",
        "engineeringNo": "ENG-2024-SC-001",
        "description": "Major smart city infrastructure project",
        "createdAt": "2024-01-15T08:00:00Z",
        "updatedAt": "2024-12-04T10:30:00Z",
        "children": [
          {
            "siteId": "DEPT-SC-SAFETY-001",
            "type": 3,
            "parentId": "PROJ-SC-2024-001",
            "fullName": "Safety and Compliance Department",
            "enableStatus": true
          }
        ]
      }
    ],
    "total": 45,
    "page": 1,
    "pageSize": 20,
    "totalPages": 3
  },
  "message": "Organizations retrieved successfully"
}
```

### 2. Get Organization by siteId

**Endpoint**: `GET /organizations/by-site-id/:siteId`

**Purpose**: Retrieve single organization using internal system key.

**Example Request**:
```bash
GET /organizations/by-site-id/PROJ-SC-2024-001?includeChildren=true
Authorization: Bearer {access_token}
```

### 3. Get Organization by cicSiteId

**Endpoint**: `GET /organizations/by-cic-site-id/:cicSiteId`

**Purpose**: Retrieve single organization using universal industry-standard key (preferred for cross-platform integration).

**Example Request**:
```bash
GET /organizations/by-cic-site-id/2000000001?includeChildren=true
Authorization: Bearer {access_token}
```

**Use Case**: External CMP systems can use this endpoint to synchronize their site trees using the universal `cicSiteId` for cross-platform compatibility.

### 4. Get Complete Hierarchy Tree

**Endpoint**: `GET /organizations/:siteId/hierarchy`

**Purpose**: Retrieve complete nested hierarchy tree (all descendants at any depth).

**Example Request**:
```bash
GET /organizations/ORG-VIACT-001/hierarchy
Authorization: Bearer {access_token}
```

**Example Response**:
```json
{
  "success": true,
  "data": {
    "siteId": "ORG-VIACT-001",
    "cicSiteId": 1000000001,
    "type": 1,
    "fullName": "Viact AI Limited",
    "enableStatus": true,
    "children": [
      {
        "siteId": "PROJ-SC-2024-001",
        "type": 2,
        "fullName": "Smart City Phase 1 Development",
        "projectStatus": "Active",
        "children": [
          {
            "siteId": "DEPT-SC-SAFETY-001",
            "type": 3,
            "fullName": "Safety and Compliance Department"
          },
          {
            "siteId": "DEPT-SC-ENG-002",
            "type": 3,
            "fullName": "Engineering and Construction Department"
          }
        ]
      },
      {
        "siteId": "PROJ-HSR-2024-002",
        "type": 2,
        "fullName": "High-Speed Rail Extension Project",
        "projectStatus": "Planning"
      }
    ]
  }
}
```

### 5. Get Ancestors

**Endpoint**: `GET /organizations/:siteId/ancestors`

**Purpose**: Get all parent organizations up to root level (complete lineage).

**Example Request**:
```bash
GET /organizations/DEPT-SC-SAFETY-001/ancestors
Authorization: Bearer {access_token}
```

**Example Response**:
```json
{
  "success": true,
  "data": [
    {
      "siteId": "ORG-VIACT-001",
      "type": 1,
      "level": 0,
      "fullName": "Viact AI Limited"
    },
    {
      "siteId": "PROJ-SC-2024-001",
      "type": 2,
      "level": 1,
      "fullName": "Smart City Phase 1 Development"
    }
  ]
}
```

### 6. Get Descendants

**Endpoint**: `GET /organizations/:siteId/descendants`

**Purpose**: Get all child organizations at any depth level.

**Example Request**:
```bash
GET /organizations/ORG-VIACT-001/descendants
Authorization: Bearer {access_token}
```

### 7. Create Organization

**Endpoint**: `POST /organizations`

**Purpose**: Create new organization, project, or department.

**Example Request** (Create Root Organization):
```bash
POST /organizations
Authorization: Bearer {access_token}
Content-Type: application/json

{
  "siteId": "ORG-NEWCO-003",
  "cicSiteId": 1000000003,
  "type": 1,
  "fullName": "New Construction Company",
  "name": "New Co",
  "nameEn": "New Construction Company",
  "address": {
    "country": "China",
    "city": "Beijing",
    "fullAddress": "Beijing, China"
  },
  "regionCode": "CN-BJ",
  "enableStatus": true,
  "description": "New construction management company"
}
```

**Example Request** (Create Project under Organization):
```bash
POST /organizations
Authorization: Bearer {access_token}
Content-Type: application/json

{
  "siteId": "PROJ-NEW-001",
  "cicSiteId": 2000000010,
  "type": 2,
  "parentId": "ORG-NEWCO-003",
  "fullName": "Infrastructure Project 2024",
  "name": "Infra 2024",
  "nameEn": "Infrastructure Project 2024",
  "projectStatus": "Planning",
  "engineeringNo": "ENG-2024-INF-001",
  "enableStatus": true
}
```

**Example Request** (Create Department under Project):
```bash
POST /organizations
Authorization: Bearer {access_token}
Content-Type: application/json

{
  "siteId": "DEPT-NEW-SAFETY-001",
  "type": 3,
  "parentId": "PROJ-NEW-001",
  "fullName": "Safety Department",
  "name": "Safety",
  "nameEn": "Safety Department",
  "enableStatus": true
}
```

### 8. Update Organization

**Endpoint**: `PUT /organizations/:siteId`

**Purpose**: Update existing organization information.

**Example Request**:
```bash
PUT /organizations/PROJ-SC-2024-001
Authorization: Bearer {access_token}
Content-Type: application/json

{
  "projectStatus": "In Progress",
  "description": "Updated project status to reflect current phase"
}
```

**Note**: Moving organizations (changing `parentId`) automatically updates paths and levels for all descendants.

### 9. Delete Organization

**Endpoint**: `DELETE /organizations/:siteId`

**Purpose**: Delete organization (only if it has no children).

**Example Request**:
```bash
DELETE /organizations/DEPT-SC-SAFETY-001
Authorization: Bearer {access_token}
```

**Response** (Success):
```json
{
  "success": true,
  "data": null,
  "message": "Organization deleted successfully"
}
```

**Response** (Error - Has Children):
```json
{
  "success": false,
  "message": "Cannot delete organization with siteId 'PROJ-SC-2024-001' because it has 3 child organization(s)",
  "errorCode": "BAD_REQUEST"
}
```

## Use Cases

### Use Case 1: System Discovery and Synchronization

**Scenario**: External CMP system needs to synchronize site tree.

```bash
# Step 1: Get all root organizations
GET /organizations?rootOnly=true&includeChildren=false

# Step 2: For each root, get complete hierarchy
GET /organizations/{siteId}/hierarchy

# Step 3: Map using cicSiteId for cross-platform compatibility
# Store both siteId (for API calls) and cicSiteId (for data mapping)
```

### Use Case 2: Authorization Scope Enforcement

**Scenario**: Check if user has access to a specific department's data.

```bash
# Get all ancestors to check authorization hierarchy
GET /organizations/DEPT-SC-SAFETY-001/ancestors

# Response shows: ORG-VIACT-001 -> PROJ-SC-2024-001 -> DEPT-SC-SAFETY-001
# Check user permissions at each level
```

### Use Case 3: Multi-Tenant Data Isolation

**Scenario**: List all projects and departments for a specific organization.

```bash
# Get complete tree for organization
GET /organizations/ORG-VIACT-001/descendants?type=2

# Or query with filters
GET /organizations?parentId=ORG-VIACT-001&type=2&enableStatus=true
```

### Use Case 4: Cross-Platform Integration

**Scenario**: External system needs to create/update using CIC IDs.

```bash
# Step 1: Lookup by cicSiteId
GET /organizations/by-cic-site-id/2000000001

# Step 2: Use returned siteId for updates
PUT /organizations/{siteId}
{
  "projectStatus": "Completed"
}
```

## Data Model Extensibility

### Adding Future Levels

The system is designed to support unlimited nesting. To add new types:

```typescript
// Add to enum
export enum OrganizationType {
  ORGANIZATION = 1,
  PROJECT = 2,
  DEPARTMENT = 3,
  SUB_DEPARTMENT = 4,     // New
  WORK_GROUP = 5,         // New
  TEAM = 6,               // New
}
```

The adjacency list + materialized path pattern automatically handles any depth.

### Custom Metadata

Use the `metadata` JSON field for extensible data:

```json
{
  "siteId": "PROJ-SC-2024-001",
  "metadata": {
    "externalSystemId": "EXT-12345",
    "customTags": ["ai", "safety", "iot"],
    "contractorInfo": {
      "name": "ABC Construction",
      "contactEmail": "contact@abc.com"
    },
    "certifications": ["ISO9001", "ISO14001"]
  }
}
```

## Security

### Authentication

All endpoints require OAuth2 Bearer token authentication:

```
Authorization: Bearer {access_token}
```

### Permissions

Two permission levels:
- **`organizations:read`**: Query and retrieve organization data
- **`organizations:write`**: Create, update, and delete organizations

### Rate Limiting

Default: 500 requests per second (configurable via `RATE_LIMIT_*` env variables)

## Error Handling

### Common Error Codes

| HTTP Status | Error Code | Description |
|-------------|------------|-------------|
| 400 | BAD_REQUEST | Invalid input or circular reference |
| 401 | UNAUTHORIZED | Missing or invalid authentication |
| 403 | FORBIDDEN | Insufficient permissions |
| 404 | NOT_FOUND | Organization not found |
| 409 | CONFLICT | Duplicate siteId or cicSiteId |
| 429 | RATE_LIMIT_EXCEEDED | Too many requests |

### Example Error Response

```json
{
  "success": false,
  "message": "Organization with siteId 'ORG-001' not found",
  "errorCode": "NOT_FOUND",
  "timestamp": "2024-12-04T10:30:00Z"
}
```

## Performance Considerations

### Indexing Strategy

- Path-based queries use prefix matching on indexed `path` column
- Parent lookups use indexed `parentId`
- Type filtering uses indexed `type`
- Status queries use indexed `enableStatus`

### Query Optimization

- Use `includeChildren=false` by default to reduce response size
- Use pagination for list endpoints
- Use specific filters (type, parentId, regionCode) to reduce result sets
- Cache frequently accessed organization trees

### Best Practices

1. **Prefer cicSiteId for integrations**: Use `by-cic-site-id` endpoint for cross-platform compatibility
2. **Lazy load children**: Only request full hierarchy when needed
3. **Filter early**: Apply filters at query time rather than post-processing
4. **Batch operations**: Group multiple reads in parallel when possible

## Migration Guide

### Initial Setup

1. Run database migration:
```bash
# Migrations are in init-db/
mysql -u root -p < init-db/02-create-organizations-table.sql
```

2. (Optional) Load example data:
```bash
mysql -u root -p < init-db/03-seed-organizations-example.sql
```

3. Set environment variables:
```bash
DB_SYNC=false  # Use true only in development
```

### Data Migration from Legacy Systems

```bash
# 1. Export existing organization data
# 2. Transform to API format with siteId and optional cicSiteId
# 3. POST to /organizations starting from root level
# 4. Build hierarchy by setting parentId appropriately
```

## Support and Resources

- **API Documentation**: `/api/docs` (Swagger UI)
- **Source Code**: `src/organizations/`
- **Database Schema**: `init-db/02-create-organizations-table.sql`
- **Example Data**: `init-db/03-seed-organizations-example.sql`
- **Module README**: `src/organizations/README.md`

