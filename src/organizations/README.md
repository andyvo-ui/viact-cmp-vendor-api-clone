# Organizations Module

## Overview

The Organizations module implements a hierarchical, multi-tenant structure for managing site/organization information in the CMP Vendor API. It provides a flexible system that supports unlimited nesting levels, making it suitable for complex organizational structures.

## Architecture

### Hierarchical Structure

The system uses an **Adjacency List with Materialized Path** pattern, which provides:

- **Unlimited Nesting Levels**: Support for organizations (type=1), projects (type=2), departments (type=3), and future types
- **Efficient Queries**: Fast retrieval of hierarchies using path-based queries
- **Lineage Tracking**: Complete parent-child relationships preserved via the `path` field
- **Data Partitioning**: Clear boundaries for multi-tenant data isolation

### Key Identifiers

Each organization can be identified by:

1. **`siteId`** (String, Primary Key): Internal system key
2. **`cicSiteId`** (Long, Unique): Universal industry-standard key
   - Preferred for cross-platform compatibility
   - Optional but recommended for integration scenarios

### Organization Types

```typescript
enum OrganizationType {
  ORGANIZATION = 1,  // Top-level organizations
  PROJECT = 2,       // Projects within organizations
  DEPARTMENT = 3,    // Departments within projects or organizations
  // Future types can be added (4, 5, etc.)
}
```

## Database Schema

### Table: `organizations`

| Field | Type | Description |
|-------|------|-------------|
| `siteId` | VARCHAR(255) | Primary key, internal system identifier |
| `cicSiteId` | BIGINT | Universal industry-standard identifier (optional) |
| `type` | INT | Organization type (1=Org, 2=Project, 3=Dept) |
| `parentId` | VARCHAR(255) | Parent organization's siteId (null for root) |
| `path` | VARCHAR(1000) | Materialized path (e.g., "/org1/proj1/dept1/") |
| `level` | INT | Depth in hierarchy (0 for root) |
| `fullName` | VARCHAR(255) | Full organization name |
| `name` | VARCHAR(255) | Short/display name |
| `nameEn` | VARCHAR(255) | English name for i18n |
| `address` | JSON | Structured address object |
| `longitude` | DECIMAL(10,7) | Geographic coordinate |
| `latitude` | DECIMAL(10,7) | Geographic coordinate |
| `regionCode` | VARCHAR(100) | Region classification code |
| `enableStatus` | BOOLEAN | Active/inactive status |
| `projectStatus` | VARCHAR(100) | Project status (type=2 only) |
| `engineeringNo` | VARCHAR(100) | Engineering number (type=2 only) |
| `description` | TEXT | Additional notes |
| `metadata` | JSON | Extensible metadata field |
| `createdAt` | DATETIME | Creation timestamp |
| `updatedAt` | DATETIME | Last update timestamp |

### Indexes

- Primary: `siteId`
- Unique: `cicSiteId` (with partial index for non-null values)
- Indexed: `parentId`, `type`, `path`, `enableStatus`

## API Endpoints

### Query Organization List

**GET** `/organizations`

Query organizations with filtering and pagination.

**Query Parameters:**
- `page` (default: 1): Page number
- `pageSize` (default: 20): Items per page
- `type`: Filter by organization type
- `parentId`: Filter by parent
- `enableStatus`: Filter by status
- `searchName`: Search in fullName, name, nameEn
- `regionCode`: Filter by region
- `includeChildren`: Include immediate children
- `rootOnly`: Return only root organizations

**Response:**
```json
{
  "success": true,
  "data": {
    "data": [...],
    "total": 100,
    "page": 1,
    "pageSize": 20,
    "totalPages": 5
  },
  "message": "Organizations retrieved successfully"
}
```

### Get Organization by siteId

**GET** `/organizations/by-site-id/:siteId`

Retrieve organization using internal system key.

**Query Parameters:**
- `includeChildren`: Include immediate children

### Get Organization by cicSiteId

**GET** `/organizations/by-cic-site-id/:cicSiteId`

Retrieve organization using universal industry-standard key (preferred for cross-platform integration).

**Query Parameters:**
- `includeChildren`: Include immediate children

### Get Hierarchy Tree

**GET** `/organizations/:siteId/hierarchy`

Retrieve complete nested hierarchy tree starting from specified organization.

**Response:**
```json
{
  "success": true,
  "data": {
    "siteId": "ORG-001",
    "fullName": "Main Organization",
    "children": [
      {
        "siteId": "PROJ-001",
        "fullName": "Project Alpha",
        "children": [
          {
            "siteId": "DEPT-001",
            "fullName": "Engineering Department"
          }
        ]
      }
    ]
  }
}
```

### Get Ancestors

**GET** `/organizations/:siteId/ancestors`

Retrieve all parent organizations up to root level.

### Get Descendants

**GET** `/organizations/:siteId/descendants`

Retrieve all child organizations at any depth.

### Create Organization

**POST** `/organizations`

Create a new organization, project, or department.

**Request Body:**
```json
{
  "siteId": "ORG-001",
  "cicSiteId": 1234567890,
  "type": 1,
  "parentId": null,
  "fullName": "Main Organization",
  "name": "Main Org",
  "nameEn": "Main Organization",
  "address": {
    "country": "China",
    "province": "Guangdong",
    "city": "Shenzhen",
    "district": "Nanshan",
    "street": "123 Tech Park Road",
    "postalCode": "518000"
  },
  "longitude": 114.0579,
  "latitude": 22.5431,
  "regionCode": "CN-GD-SZ",
  "enableStatus": true
}
```

### Update Organization

**PUT** `/organizations/:siteId`

Update existing organization information.

### Delete Organization

**DELETE** `/organizations/:siteId`

Delete organization (only if it has no children).

## Usage Examples

### Creating a Hierarchical Structure

```typescript
// 1. Create root organization
const org = await organizationsService.create({
  siteId: 'ORG-001',
  cicSiteId: 1001,
  type: OrganizationType.ORGANIZATION,
  fullName: 'Viact Construction',
  enableStatus: true,
});

// 2. Create project under organization
const project = await organizationsService.create({
  siteId: 'PROJ-001',
  cicSiteId: 2001,
  type: OrganizationType.PROJECT,
  parentId: 'ORG-001',
  fullName: 'Smart City Project',
  projectStatus: 'Active',
  engineeringNo: 'ENG-2024-001',
  enableStatus: true,
});

// 3. Create department under project
const dept = await organizationsService.create({
  siteId: 'DEPT-001',
  type: OrganizationType.DEPARTMENT,
  parentId: 'PROJ-001',
  fullName: 'Safety Department',
  enableStatus: true,
});
```

### Querying Organizations

```typescript
// Get all root organizations
const roots = await organizationsService.findAll({
  rootOnly: true,
  page: 1,
  pageSize: 20,
});

// Get all projects
const projects = await organizationsService.findAll({
  type: OrganizationType.PROJECT,
  enableStatus: true,
});

// Search by name
const results = await organizationsService.findAll({
  searchName: 'Smart',
  includeChildren: true,
});
```

### Working with Hierarchies

```typescript
// Get complete tree
const tree = await organizationsService.getHierarchyTree('ORG-001');

// Get all ancestors
const ancestors = await organizationsService.getAncestors('DEPT-001');
// Returns: [ORG-001, PROJ-001]

// Get all descendants
const descendants = await organizationsService.getDescendants('ORG-001');
// Returns: [PROJ-001, DEPT-001, ...]

// Check relationships
const org = await organizationsService.findOne('ORG-001');
const dept = await organizationsService.findOne('DEPT-001');
console.log(org.isAncestorOf(dept)); // true
console.log(dept.isDescendantOf(org)); // true
```

## Security & Permissions

The module uses two permission levels:

- **`organizations:read`**: Query and retrieve organization data
- **`organizations:write`**: Create, update, and delete organizations

All endpoints are protected by:
1. OAuth2 authentication (`OAuth2Guard`)
2. Permission-based authorization (`PermissionsGuard`)

## Cross-Platform Integration

For cross-platform integration, prefer using `cicSiteId` over `siteId`:

```typescript
// Recommended for external integrations
GET /organizations/by-cic-site-id/1234567890

// Internal system use
GET /organizations/by-site-id/ORG-001
```

## Future Extensibility

### Adding New Organization Types

To add new levels (e.g., Sub-Department = 4):

1. Update the `OrganizationType` enum:
```typescript
export enum OrganizationType {
  ORGANIZATION = 1,
  PROJECT = 2,
  DEPARTMENT = 3,
  SUB_DEPARTMENT = 4,  // New type
}
```

2. The system automatically handles any level depth via the adjacency list pattern

### Custom Metadata

Use the `metadata` JSON field for extensible custom data:

```typescript
await organizationsService.create({
  siteId: 'ORG-001',
  fullName: 'Example Org',
  metadata: {
    customField1: 'value1',
    externalSystemId: 'EXT-123',
    tags: ['construction', 'safety'],
  },
});
```

## Performance Considerations

1. **Path-based Queries**: The materialized path enables efficient subtree queries
2. **Index Usage**: Proper indexes on `path`, `parentId`, `type`, and `enableStatus`
3. **Lazy Loading**: Children are loaded on-demand, not by default
4. **Caching**: Consider caching frequently accessed organization trees

## Migration

Run the database migration to create the table:

```sql
-- See: init-db/02-create-organizations-table.sql
```

If `DB_SYNC=true` in your environment, Sequelize will auto-create the table on startup.

## Testing

```bash
# Run tests
pnpm test organizations

# Run e2e tests
pnpm test:e2e organizations
```

## Support

For questions or issues related to the Organizations module, please refer to:
- Project documentation in `/docs`
- API examples in `API_EXAMPLES.md`
- Contact the development team

