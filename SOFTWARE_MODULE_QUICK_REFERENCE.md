# Software Module Quick Reference

## Quick Start

### 1. Add Software Data
```bash
POST /api/v1/software/{category4S}
Authorization: Bearer {token}
Content-Type: application/json

Body: Array of software items
```

### 2. Update Software Data
```bash
PATCH /api/v1/software/{category4S}/{id}
Authorization: Bearer {token}
Content-Type: application/json

Body: Update object (all fields optional)
```

### 3. Delete Software Data
```bash
DELETE /api/v1/software/{category4S}/{id}
Authorization: Bearer {token}
```

---

## Supported Categories

| Category | Value | ID Field |
|----------|-------|----------|
| E-Permit | `e-permit` | `epermitId` |
| Digital Tracking | `digitalised-tracking-system` | `deviceSn` |
| VR Training | `vr-training` | `trainingId` |

---

## Minimal Examples

### E-Permit
```json
POST /api/v1/software/e-permit
[{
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
}]
```

### Digital Tracking System
```json
POST /api/v1/software/digitalised-tracking-system
[{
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
}]
```

### VR Training
```json
POST /api/v1/software/vr-training
[{
  "siteId": "1693279120646",
  "cicSiteId": 4338493849,
  "trainingRecordProperties": {
    "trainingId": "P49348934",
    "trainingType": 2,
    "trainingName": "process 1",
    "disclosingParty": "roman",
    "disclosingRecipient": ["Jack", "Iris", "Micky"]
  }
}]
```

---

## Common Enum Values

### E-Permit Status
- `1` = Applied for
- `2` = Under approval
- `3` = Effective
- `4` = Cancelled
- `5` = Expired but not cancelled

### Equipment Type (Digital Tracking)
- `1` = Electrical tools
- `2` = Ladders
- `3` = LA
- `4` = LG
- `5` = Other

### Inspection Status
- `0` = Pending inspection
- `1` = Inspection Passed
- `2` = Inspection failed

### Voltage
- `1` = 110V
- `2` = 220V
- `3` = 380V
- `4` = Rechargeable

### Certificate Status
- `0` = Normal
- `1` = Expired
- `2` = Expires in 7 days
- `3` = Expires in 30 days
- `4` = Expires in half a year
- `5` = Expires in 1 year

### Training Type
- `1` = Quality and Technical Briefing
- `2` = Safety Training Briefing

---

## Response Format

### Success
```json
{
  "code": 10000,
  "msg": "success"
}
```

### Error
```json
{
  "statusCode": 400,
  "message": "Error description",
  "error": "Bad Request"
}
```

---

## Key Requirements

1. **Authentication**: OAuth2 Bearer token required
   - Token must contain valid `siteId` and/or `cicSiteId` claims
   - Delete operations use authenticated user's site information
2. **Site Identification**: Either `siteId` OR `cicSiteId` required in request body
3. **Site Access**: Module services validate site access during operations
4. **Timestamps**: Use ISO 8601 format with timezone
5. **Batch Operations**: Add API accepts arrays, Update/Delete work on single items

---

## File Locations

- **Controller**: `src/modules/software/controllers/software.controller.ts`
- **Service**: `src/modules/software/services/software.service.ts`
- **DTOs**: `src/modules/software/dto/`
- **Module**: `src/modules/software/software.module.ts`

---

## Testing Endpoints

### Local Development
```
http://localhost:3000/api/v1/software/{category4S}
```

### Swagger UI
```
http://localhost:3000/api-docs
```

---

## DTO Conversion Methods

Each properties DTO class includes conversion methods:

- `EPermitPropertiesDto.toEPermitDto()` - Converts to `UpsertEPermitDto`
- `PlantToolPropertiesDto.toDigitalTrackingDto()` - Converts to `UpsertDigitalTrackingDeviceDto`
- `VrTrainingPropertiesDto.toVrTrainingDto()` - Converts to `PushVrTrainingSessionDto`

These methods are called by the `SoftwareService` to automatically map the unified API format to the existing module-specific DTOs.

---

## Related Documentation

- Full API Documentation: `SOFTWARE_MODULE_API.md`
- E-Permit API: `E_PERMIT_API.md`
- OAuth2 Authentication: `HOW_TO_GET_USER_BEARER_TOKEN.md`
- Project Overview: `PROJECT_SUMMARY.md`

