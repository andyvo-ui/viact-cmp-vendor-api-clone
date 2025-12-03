# Organizations API - Quick Reference

## Quick Start

### 1. Apply Database Migration

```bash
mysql -u root -p viact_cmp < init-db/02-create-organizations-table.sql
```

### 2. (Optional) Load Example Data

```bash
mysql -u root -p viact_cmp < init-db/03-seed-organizations-example.sql
```

### 3. Build & Run

```bash
pnpm run build
pnpm run start:dev
```

### 4. Access API Documentation

Open browser: `http://localhost:3000/api/docs`

## Common API Calls

### Get All Organizations (Paginated)

```bash
curl -X GET "http://localhost:3000/organizations?page=1&pageSize=20" \
  -H "Authorization: Bearer {token}"
```

### Get Organization by Internal ID

```bash
curl -X GET "http://localhost:3000/organizations/by-site-id/ORG-VIACT-001" \
  -H "Authorization: Bearer {token}"
```

### Get Organization by CIC ID (Cross-Platform)

```bash
curl -X GET "http://localhost:3000/organizations/by-cic-site-id/1000000001" \
  -H "Authorization: Bearer {token}"
```

### Get Complete Hierarchy Tree

```bash
curl -X GET "http://localhost:3000/organizations/ORG-VIACT-001/hierarchy" \
  -H "Authorization: Bearer {token}"
```

### Create Root Organization

```bash
curl -X POST "http://localhost:3000/organizations" \
  -H "Authorization: Bearer {token}" \
  -H "Content-Type: application/json" \
  -d '{
    "siteId": "ORG-NEW-001",
    "cicSiteId": 1000000010,
    "type": 1,
    "fullName": "New Organization",
    "enableStatus": true
  }'
```

### Create Project Under Organization

```bash
curl -X POST "http://localhost:3000/organizations" \
  -H "Authorization: Bearer {token}" \
  -H "Content-Type: application/json" \
  -d '{
    "siteId": "PROJ-NEW-001",
    "type": 2,
    "parentId": "ORG-NEW-001",
    "fullName": "New Project",
    "projectStatus": "Active",
    "engineeringNo": "ENG-2024-001"
  }'
```

### Create Department Under Project

```bash
curl -X POST "http://localhost:3000/organizations" \
  -H "Authorization: Bearer {token}" \
  -H "Content-Type: application/json" \
  -d '{
    "siteId": "DEPT-NEW-001",
    "type": 3,
    "parentId": "PROJ-NEW-001",
    "fullName": "Safety Department"
  }'
```

### Update Organization

```bash
curl -X PUT "http://localhost:3000/organizations/PROJ-NEW-001" \
  -H "Authorization: Bearer {token}" \
  -H "Content-Type: application/json" \
  -d '{
    "projectStatus": "Completed",
    "description": "Project completed successfully"
  }'
```

### Delete Organization (No Children)

```bash
curl -X DELETE "http://localhost:3000/organizations/DEPT-NEW-001" \
  -H "Authorization: Bearer {token}"
```

## Query Filters

### Filter by Type

```bash
# Get all projects (type=2)
GET /organizations?type=2

# Get all departments (type=3)
GET /organizations?type=3
```

### Filter by Parent

```bash
# Get all children of a specific organization
GET /organizations?parentId=ORG-VIACT-001
```

### Filter by Status

```bash
# Get only active organizations
GET /organizations?enableStatus=true
```

### Search by Name

```bash
# Search in fullName, name, nameEn
GET /organizations?searchName=Viact
```

### Get Root Organizations Only

```bash
GET /organizations?rootOnly=true
```

### Include Children

```bash
GET /organizations?parentId=ORG-VIACT-001&includeChildren=true
```

## Organization Types

| Type | Name | Description |
|------|------|-------------|
| 1 | Organization | Top-level organization |
| 2 | Project | Project within organization |
| 3 | Department | Department within project/org |
| 4+ | Custom | Future extensible types |

## Required Fields by Type

### All Types
- `siteId` (string) - Internal identifier
- `type` (number) - Organization type
- `fullName` (string) - Full name

### Type 2 (Projects) - Additional
- `projectStatus` (string) - e.g., "Active", "Planning", "Completed"
- `engineeringNo` (string) - Engineering number

### Optional Fields
- `cicSiteId` (number) - Universal CIC identifier (recommended)
- `parentId` (string) - Parent organization siteId
- `name` (string) - Short name
- `nameEn` (string) - English name
- `address` (object) - Location details
- `longitude` (number) - GPS coordinate
- `latitude` (number) - GPS coordinate
- `regionCode` (string) - Region classification
- `enableStatus` (boolean) - Active/inactive (default: true)
- `description` (string) - Notes
- `metadata` (object) - Custom fields

## Address Structure

```json
{
  "address": {
    "country": "China",
    "province": "Guangdong",
    "city": "Shenzhen",
    "district": "Nanshan",
    "street": "123 Tech Park Road",
    "postalCode": "518000",
    "fullAddress": "123 Tech Park Road, Nanshan District, Shenzhen, Guangdong, China"
  }
}
```

## Metadata Examples

```json
{
  "metadata": {
    "externalSystemId": "EXT-12345",
    "tags": ["construction", "safety", "ai"],
    "certifications": ["ISO9001", "ISO14001"],
    "contractor": {
      "name": "ABC Construction",
      "contact": "contact@abc.com"
    },
    "budgetInfo": {
      "total": 1000000,
      "currency": "USD"
    }
  }
}
```

## Response Format

### Success Response

```json
{
  "code": 10000,
  "msg": "success",
  "data": {
    "siteId": "ORG-VIACT-001",
    "cicSiteId": 1000000001,
    "type": 1,
    "fullName": "Viact AI Limited",
    "enableStatus": true,
    ...
  }
}
```

### Paginated Response

```json
{
  "code": 10000,
  "msg": "success",
  "data": {
    "data": [...],
    "total": 100,
    "page": 1,
    "pageSize": 20,
    "totalPages": 5
  }
}
```

### Error Response

```json
{
  "success": false,
  "message": "Organization with siteId 'ORG-001' not found",
  "errorCode": "NOT_FOUND"
}
```

## Permissions

| Permission | Description |
|------------|-------------|
| `organizations:read` | Query and retrieve organizations |
| `organizations:write` | Create, update, delete organizations |

## Common Error Codes

| Code | HTTP Status | Description |
|------|-------------|-------------|
| 400 | BAD_REQUEST | Invalid input or circular reference |
| 401 | UNAUTHORIZED | Missing/invalid auth token |
| 403 | FORBIDDEN | Insufficient permissions |
| 404 | NOT_FOUND | Organization not found |
| 409 | CONFLICT | Duplicate siteId or cicSiteId |
| 429 | RATE_LIMIT_EXCEEDED | Too many requests |

## Use Cases

### Use Case 1: System Discovery

```bash
# 1. Get all root organizations
GET /organizations?rootOnly=true

# 2. For each root, get complete hierarchy
GET /organizations/{siteId}/hierarchy
```

### Use Case 2: Authorization Check

```bash
# Get ancestors to verify access permissions
GET /organizations/DEPT-001/ancestors

# Response shows full parent chain:
# ORG-001 → PROJ-001 → DEPT-001
```

### Use Case 3: Cross-Platform Sync

```bash
# External system uses CIC IDs
GET /organizations/by-cic-site-id/2000000001

# Returns both siteId and cicSiteId
# Use siteId for subsequent API calls
```

### Use Case 4: Multi-Tenant Filtering

```bash
# Get all projects for an organization
GET /organizations?parentId=ORG-VIACT-001&type=2

# Get all descendants (any depth)
GET /organizations/ORG-VIACT-001/descendants
```

## Code Examples (TypeScript)

### Service Usage

```typescript
import { OrganizationsService } from './organizations/organizations.service';

// Inject service
constructor(
  private readonly organizationsService: OrganizationsService
) {}

// Create organization
const org = await this.organizationsService.create({
  siteId: 'ORG-001',
  type: 1,
  fullName: 'My Organization',
});

// Get hierarchy
const tree = await this.organizationsService.getHierarchyTree('ORG-001');

// Check relationships
const isAncestor = org.isAncestorOf(childOrg);
```

### Model Methods

```typescript
// Get ancestors
const ancestors = await organization.getAncestors();

// Get descendants
const descendants = await organization.getDescendants();

// Check relationships
if (org.isDescendantOf(parent)) {
  // ...
}

// Build path
const path = organization.buildPath(parentPath);
```

## Performance Tips

1. **Use Filters**: Apply type/status filters to reduce result set
2. **Pagination**: Use appropriate page size (default: 20)
3. **Lazy Load**: Set `includeChildren=false` by default
4. **Cache**: Cache frequently accessed trees
5. **Batch Queries**: Use hierarchy endpoint instead of multiple lookups

## Testing

### Unit Tests

```bash
pnpm test -- organizations
```

### E2E Tests

```bash
pnpm test:e2e -- organizations
```

### Manual Testing

Use Swagger UI: `http://localhost:3000/api/docs`

## Troubleshooting

### Issue: "Organization not found"
- Verify siteId is correct
- Check if organization is enabled (`enableStatus=true`)
- Ensure proper authentication

### Issue: "Cannot delete organization"
- Organization has children
- Delete children first, or use cascade delete

### Issue: "Circular reference"
- Cannot move org to its own descendant
- Check parent-child relationships

### Issue: "Duplicate siteId"
- siteId must be unique
- Choose a different identifier

## Additional Resources

- **Full API Docs**: `ORGANIZATIONS_API.md`
- **Module README**: `src/organizations/README.md`
- **Implementation Summary**: `ORGANIZATIONS_IMPLEMENTATION_SUMMARY.md`
- **Database Schema**: `init-db/02-create-organizations-table.sql`
- **Example Data**: `init-db/03-seed-organizations-example.sql`

