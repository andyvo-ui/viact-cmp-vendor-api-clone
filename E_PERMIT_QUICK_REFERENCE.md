# E-Permit API Quick Reference

## Endpoints

### Create/Update
```
POST /measurementTypes/E_Permit/addEpermit
```

### Delete
```
DELETE /measurementTypes/E_Permit/deleteEpermit
```

## Headers

```
Authorization: Bearer <your_token>
Content-Type: application/json
```

## Request Body Format

```json
[
  {
    "siteId": "string (optional if cicSiteId provided)",
    "cicSiteId": number (optional if siteId provided),
    "epermitId": "string (required)",
    "epermitName": "string (required)",
    "epermitUrl": "string (required, must be valid URL)",
    "status": number (required, 1-5),
    "expirationTime": "string (required, ISO 8601)",
    "createTime": "string (required, ISO 8601)"
  }
]
```

## Status Codes

| Code | Status |
|------|--------|
| 1 | Applied for |
| 2 | Under approval |
| 3 | Effective |
| 4 | Cancelled |
| 5 | Expired but not cancelled |

## Quick Examples

### Create/Update E-Permit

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

### Delete E-Permit

```bash
curl -X DELETE "http://localhost:3000/measurementTypes/E_Permit/deleteEpermit" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "epermitIds": ["PTW-2025-001", "PTW-2025-002"]
  }'
```

## Success Responses

### Create/Update Response
```json
{
  "code": 10000,
  "msg": "success"
}
```

### Delete Response
```json
{
  "code": 10000,
  "msg": "success",
  "data": {
    "deletedCount": 2
  }
}
```

## Common Errors

### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "Organization with cicSiteId X not found",
  "error": "Bad Request"
}
```

### 401 Unauthorized
```json
{
  "statusCode": 401,
  "message": "Unauthorized",
  "error": "Unauthorized"
}
```

## Validation Rules

- ✅ Either `siteId` or `cicSiteId` is required
- ✅ `epermitId` must be unique per `cicSiteId`
- ✅ `epermitUrl` must be a valid URL
- ✅ `status` must be between 1-5
- ✅ Date strings must be in ISO 8601 format
- ✅ Request body must be a non-empty array

## Upsert Behavior

- If e-permit exists (same `cicSiteId` + `epermitId`): **UPDATE**
- If e-permit doesn't exist: **INSERT**

## Fields Updated on Duplicate

When updating an existing e-permit:
- `epermitName`
- `epermitUrl`
- `status`
- `expirationTime`
- `createTime`

Note: `cicSiteId`, `siteId`, and `epermitId` are never updated.

## Delete Behavior

- Permanently deletes e-permits (hard delete)
- Returns count of deleted records
- Non-existent IDs are silently ignored
- No error if some IDs don't exist

## Swagger Documentation

Interactive API docs: `http://localhost:3000/api-docs`

Look for: **E-Permit Management** section

## Module Files

```
src/modules/e-permit/
├── e-permit.module.ts
├── controllers/e-permit.controller.ts
├── services/e-permit.service.ts
├── dto/upsert-e-permit.dto.ts
└── enums/e-permit-status.enum.ts
```

## Database Table

```sql
USE viact_cmp;
SELECT * FROM e_permits WHERE cicSiteId = YOUR_SITE_ID;
```

## Need More Info?

- Full API docs: `E_PERMIT_API.md`
- Implementation details: `E_PERMIT_IMPLEMENTATION_SUMMARY.md`
- Swagger UI: `http://localhost:3000/api-docs`

