# Software Module API Documentation

## Overview

The Software Module provides a unified interface for SP (Service Providers) to push software-related data to the CMP Provider system. This module acts as a routing layer that forwards requests to the appropriate existing modules based on the `category4S` parameter.

## Supported Software Categories

- **e-permit** - Electronic Permit-to-Work system
- **digitalised-tracking-system** - Digital tracking for tools and equipment
- **vr-training** - VR Safety Training sessions

## Architecture

The Software Module follows a facade pattern:
- **Controller**: Receives unified API requests
- **Service**: Routes requests to appropriate module services
- **DTOs**: Provides conversion functions to existing module DTOs

```
┌─────────────────────────────────────────┐
│         Software Controller             │
│  POST   /api/v1/software/{category4S}   │
│  PATCH  /api/v1/software/{category4S}   │
│  DELETE /api/v1/software/{category4S}   │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│         Software Service                │
│  - Routes based on category4S           │
│  - Converts DTOs                        │
│  - Validates site access                │
└──────┬──────────────┬──────────────┬────┘
       │              │              │
       ▼              ▼              ▼
┌──────────┐   ┌──────────┐   ┌──────────┐
│ E-Permit │   │ Digital  │   │    VR    │
│  Module  │   │ Tracking │   │ Training │
└──────────┘   └──────────┘   └──────────┘
```

## API Endpoints

### Base URL
```
https://domain/api/v1/software
```

### Authentication
All endpoints require OAuth2 Bearer token authentication.

```
Authorization: Bearer {access_token}
```

---

## API 5.2.1 Software-001: Add Software Related Data

### Endpoint
```http
POST /api/v1/software/{category4S}
```

### Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| category4S | string | Yes | Software category: `e-permit`, `digitalised-tracking-system`, or `vr-training` |

### Request Body
Array of software items. Each item must include:
- Either `siteId` or `cicSiteId` (at least one required)
- Category-specific properties object

### Response
```json
{
  "code": 10000,
  "msg": "success"
}
```

### Examples

#### E-Permit
```bash
curl -X POST "https://domain/api/v1/software/e-permit" \
  -H "Authorization: Bearer {token}" \
  -H "Content-Type: application/json" \
  -d '[
    {
      "siteId": "1693279120646",
      "cicSiteId": 4338493849,
      "epermitProperties": {
        "epermitId": "8403438443",
        "epermitName": "xxx e-permit 1",
        "epermitUrl": "https://xxxxx.pdf",
        "epermitStatus": 1,
        "expirationTime": "2025-01-10T00:00:01+08:00",
        "createTime": "2025-05-16T09:00:01+08:00"
      }
    }
  ]'
```

**E-Permit Status Values:**
- `1` - Applied for
- `2` - Under approval
- `3` - Effective
- `4` - Cancelled
- `5` - Expired but not cancelled

#### Digital Tracking System
```bash
curl -X POST "https://domain/api/v1/software/digitalised-tracking-system" \
  -H "Authorization: Bearer {token}" \
  -H "Content-Type: application/json" \
  -d '[
    {
      "siteId": "1693279120646",
      "cicSiteId": 4338493849,
      "plantToolProperties": {
        "deviceSn": "9125-0007",
        "deviceStatus": 1,
        "machineId": "1504855704",
        "machineType": 145,
        "type": 1,
        "operators": "zhangsan,lisi",
        "entryDate": "2023-11-19T12:00:00+08:00",
        "departureDate": "2023-11-19T12:00:00+08:00",
        "checkStatus": 1,
        "imageUrl": "http://example.com/image.jpg",
        "model": "DGA402",
        "safeLoad": "27.82T",
        "brand": "Makita",
        "voltage": 2,
        "manufacturer": "test manufacturer",
        "certificateNumber": "C0001",
        "certificateStartDate": "2025-04-08T00:00:00+08:00",
        "certificateEndDate": "2026-04-08T00:00:00+08:00",
        "certificateStatus": 0,
        "inspectorId": 4839480343,
        "inspectorName": "kris",
        "manufacturerDate": "2025-04-08T00:00:00+08:00",
        "creator": "kris",
        "createTime": "2025-05-16T09:00:01+08:00"
      }
    }
  ]'
```

**Equipment Type Values:**
- `1` - Electrical tools
- `2` - Ladders
- `3` - LA
- `4` - LG
- `5` - Other

**Inspection Status Values:**
- `0` - Pending inspection
- `1` - Inspection Passed
- `2` - Inspection failed

**Voltage Values:**
- `1` - 110V
- `2` - 220V
- `3` - 380V
- `4` - Rechargeable

**Certificate Status Values:**
- `0` - Normal
- `1` - Expired
- `2` - Expires in 7 days
- `3` - Expires in 30 days
- `4` - Expires in half a year
- `5` - Expires in 1 year

**Plant Tool Properties - Optional vs Required:**

Required fields:
- `deviceSn`, `deviceStatus`, `machineId`, `type`, `operators`
- `entryDate`, `departureDate`, `checkStatus`
- `imageUrl`, `model`, `safeLoad`, `brand`, `voltage`, `manufacturer`

Optional fields (can be omitted):
- `machineType`
- `certificateNumber`, `certificateStartDate`, `certificateEndDate`, `certificateStatus`
- `inspectorId`, `inspectorName`
- `manufacturerDate`, `creator`, `createTime`

#### VR Training
```bash
curl -X POST "https://domain/api/v1/software/vr-training" \
  -H "Authorization: Bearer {token}" \
  -H "Content-Type: application/json" \
  -d '[
    {
      "siteId": "1693279120646",
      "cicSiteId": 4338493849,
      "trainingRecordProperties": {
        "trainingId": "P49348934",
        "trainingType": 2,
        "trainingName": "process 1",
        "disclosingParty": "roman",
        "disclosingRecipient": ["Jack", "Iris", "Micky"]
      }
    }
  ]'
```

**Training Type Values:**
- `1` - Quality and Technical Briefing
- `2` - Safety Training Briefing

---

## API 5.2.2 Software-002: Update Software Related Data

### Endpoint
```http
PATCH /api/v1/software/{category4S}/{id}
```

### Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| category4S | string | Yes | Software category: `e-permit`, `digitalised-tracking-system`, or `vr-training` |
| id | string | Yes | Item ID: `epermitId` for e-permit, `deviceSn` for digital tracking, `trainingId` for VR training |

### Request Body
All fields are optional. Only include fields you want to update.

### Response
```json
{
  "code": 10000,
  "msg": "success"
}
```

### Examples

#### Update E-Permit
```bash
curl -X PATCH "https://domain/api/v1/software/e-permit/8403438443" \
  -H "Authorization: Bearer {token}" \
  -H "Content-Type: application/json" \
  -d '{
    "siteId": "1693279120646",
    "cicSiteId": 4338493849,
    "epermitProperties": {
      "epermitName": "Updated e-permit name",
      "epermitStatus": 3,
      "expirationTime": "2025-12-31T23:59:59+08:00"
    }
  }'
```

#### Update Digital Tracking Device
```bash
curl -X PATCH "https://domain/api/v1/software/digitalised-tracking-system/9125-0007" \
  -H "Authorization: Bearer {token}" \
  -H "Content-Type: application/json" \
  -d '{
    "siteId": "1693279120646",
    "cicSiteId": 4338493849,
    "plantToolProperties": {
      "deviceStatus": 1,
      "operators": "zhangsan,lisi,wangwu",
      "checkStatus": 1
    }
  }'
```

#### Update VR Training Session
```bash
curl -X PATCH "https://domain/api/v1/software/vr-training/P49348934" \
  -H "Authorization: Bearer {token}" \
  -H "Content-Type: application/json" \
  -d '{
    "siteId": "1693279120646",
    "cicSiteId": 4338493849,
    "trainingRecordProperties": {
      "trainingName": "Updated process 1",
      "disclosingParty": "roman",
      "disclosingRecipient": ["Jack", "Iris"]
    }
  }'
```

---

## API 5.2.3 Software-003: Delete Software Related Data

### Endpoint
```http
DELETE /api/v1/software/{category4S}/{id}
```

### Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| category4S | string | Yes | Software category: `e-permit`, `digitalised-tracking-system`, or `vr-training` |
| id | string | Yes | Item ID: `epermitId` for e-permit, `deviceSn` for digital tracking, `trainingId` for VR training |

### Response
```json
{
  "code": 10000,
  "msg": "success"
}
```

### Examples

#### Delete E-Permit
```bash
curl -X DELETE "https://domain/api/v1/software/e-permit/8403438443" \
  -H "Authorization: Bearer {token}"
```

#### Delete Digital Tracking Device
```bash
curl -X DELETE "https://domain/api/v1/software/digitalised-tracking-system/9125-0007" \
  -H "Authorization: Bearer {token}"
```

#### Delete VR Training Session
```bash
curl -X DELETE "https://domain/api/v1/software/vr-training/P49348934" \
  -H "Authorization: Bearer {token}"
```

**Note:** The delete operation uses the authenticated user's `siteId` and `cicSiteId` from the OAuth2 token to identify and delete the correct record. For `digitalised-tracking-system` and `vr-training`, if you need more control over which site's data to delete, consider using the specific module endpoints.

---

## Error Responses

### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "Invalid category4S: invalid-category. Must be one of: e-permit, digitalised-tracking-system, vr-training",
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

### 403 Forbidden
```json
{
  "statusCode": 403,
  "message": "No permission to insert data for siteId(s): XYZ",
  "error": "Forbidden"
}
```

---

## Site Access Validation

All APIs validate that:
1. Either `siteId` or `cicSiteId` is provided in the request body
2. The site exists in the system
3. The authenticated user has a valid OAuth2 token

Site identifiers are resolved and validated by the respective module services during the upsert operations.

---

## Data Flow

### Add Software Data
1. Request arrives at `SoftwareController` with OAuth2 authentication
2. Validate `category4S` parameter
3. Route to `SoftwareService.addSoftwareData()`
4. Convert DTOs to module-specific format using DTO conversion methods
5. Module service validates site access during upsert operation
6. Call appropriate module service:
   - E-Permit → `EPermitService.upsertEPermits()`
   - Digital Tracking → `DigitalTrackingDevicesService.upsertDevices()`
   - VR Training → `VrTrainingSessionsService.upsertBatch()`

### Update Software Data
1. Request arrives at `SoftwareController` with OAuth2 authentication
2. Validate `category4S` parameter
3. Route to `SoftwareService.updateSoftwareData()`
4. Convert DTOs to module-specific format
5. Module service validates site access during upsert operation
6. Call appropriate module service with upsert operation

### Delete Software Data
1. Request arrives at `SoftwareController` with OAuth2 authentication
2. Extract authenticated user's `siteId` and `cicSiteId` from token
3. Validate `category4S` parameter
4. Route to `SoftwareService.deleteSoftwareData()` with user's site information
5. Call appropriate module service:
   - E-Permit → `EPermitService.deleteEPermits()`
   - Digital Tracking → Validates user's site and deletes
   - VR Training → Validates user's site and deletes

---

## Module Structure

```
src/modules/software/
├── controllers/
│   └── software.controller.ts      # API endpoints
├── services/
│   └── software.service.ts         # Business logic and routing
├── dto/
│   ├── add-software.dto.ts         # Add operation DTOs
│   ├── update-software.dto.ts      # Update operation DTOs
│   └── index.ts                    # DTO exports
└── software.module.ts              # Module definition
```

---

## Dependencies

The Software Module depends on:
- **EPermitModule** - E-Permit data management
- **DigitalTrackingModule** - Digital tracking device management
- **VrTrainingModule** - VR training session management
- **AuthModule** - OAuth2 authentication and user context

---

## Future Extensibility

To add new software categories:

1. Add new category to `CATEGORY_4S_SOFTWARE` constant
2. Create properties DTO in `add-software.dto.ts` and `update-software.dto.ts`
3. Add conversion methods in `SoftwareService`
4. Add case handlers in `addSoftwareData()`, `updateSoftwareData()`, and `deleteSoftwareData()`
5. Import and inject the new module service

Example:
```typescript
// In constants/category4s.constant.ts
export const CATEGORY_4S_SOFTWARE = {
  E_PERMIT: 'e-permit',
  DIGITALISED_TRACKING_SYSTEM: 'digitalised-tracking-system',
  VR_TRAINING: 'vr-training',
  NEW_SOFTWARE: 'new-software', // Add new category
} as const;
```

---

## Testing

### Manual Testing with cURL

1. **Get OAuth2 Token** (refer to `HOW_TO_GET_USER_BEARER_TOKEN.md`)
   - The token must contain valid `siteId` and `cicSiteId` claims
   - These are used for authorization and site validation

2. **Test Add E-Permit:**
```bash
curl -X POST "http://localhost:3000/api/v1/software/e-permit" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '[{"siteId":"CIC_SP1","cicSiteId":1,"epermitProperties":{"epermitId":"TEST001","epermitName":"Test Permit","epermitUrl":"https://example.com/test.pdf","epermitStatus":1,"expirationTime":"2025-12-31T23:59:59+08:00","createTime":"2025-01-01T00:00:00+08:00"}}]'
```

3. **Test Update E-Permit:**
```bash
curl -X PATCH "http://localhost:3000/api/v1/software/e-permit/TEST001" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"siteId":"CIC_SP1","epermitProperties":{"epermitStatus":3}}'
```

4. **Test Delete E-Permit:**
```bash
curl -X DELETE "http://localhost:3000/api/v1/software/e-permit/TEST001" \
  -H "Authorization: Bearer YOUR_TOKEN"
```
Note: Delete operations use the authenticated user's site information from the token.

---

## Swagger Documentation

Once the application is running, access the Swagger UI at:
```
http://localhost:3000/api-docs
```

Navigate to the **Software** section to see interactive API documentation and test the endpoints directly.

---

## Notes

- All timestamps should be in ISO 8601 format with timezone (e.g., `2025-01-10T00:00:01+08:00`)
- Batch operations are supported in the Add API (array of items)
- Update and Delete operations work on single items
- OAuth2 authentication is required for all endpoints
  - The OAuth2 token must contain valid `siteId` and/or `cicSiteId` claims
  - Delete operations use the authenticated user's site information from the token
- Site validation and resolution is performed by the module services during upsert operations
- The system uses upsert operations for both add and update (insert or update based on unique keys)

