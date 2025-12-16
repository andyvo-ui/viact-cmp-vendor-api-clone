# AI Monitoring Alerts Implementation Summary

## Overview

This document summarizes the implementation of API 17.3HW-AC-003 "Push alerts data" for AI-powered driver monitoring systems.

**Implementation Date:** December 15, 2025

---

## API Details

- **API ID:** 17.3HW-AC-003
- **API Name:** Push alerts data
- **Endpoint:** `POST /api/v1.0.0/measurementTypes/AI_Monitoring/alerts`
- **Authentication:** OAuth 2.0 Bearer Token
- **Request Format:** JSON Array of alert objects
- **Response Format:** JSON with success/error codes

---

## Implementation Components

### 1. Database Model

**File:** `src/database/models/ai-monitoring-alert.model.ts`

**Table:** `ai_monitoring_device_alerts`

**Key Features:**
- Auto-incrementing primary key (`id`)
- Unique constraint on `alertId`
- Indexed by `deviceSn`, `siteId`, `cicSiteId` for efficient queries
- JSON fields for `alertMessage` and `metadata`
- Supports multilingual alert messages (en-HK, zh-HK, zh-CN)
- Timestamps (createdAt, updatedAt)

**Indexes:**
- Primary Key: `id`
- Unique: `alertId`
- Single column: `deviceSn`, `siteId`, `cicSiteId`, `pushTime`, `alertTime`, `alertType`, `alertLevel`
- Composite: `(deviceSn, alertTime)`

### 2. Alert Type Enum

**File:** `src/ai-monitoring/enums/ai-alert-type.enum.ts`

**Supported Alert Types (1-17):**
1. Fatigued driving
2. No driver
3. Making or receiving phone calls
4. Smoking behaviour
5. Distracted driving
6. Not wearing a safety helmet
7. Not wearing a reflective vest
8. Open flame
9. Open smoke
10. Restricted area
11. Mechanical approach
12. Edge dangerous area
13. Lifting area
14. Machinery speeding
15. Not wearing a safety belt
16. Lifting height exceeding the authorized limit
17. Others

### 3. Data Transfer Objects (DTOs)

**Files:**
- `src/ai-monitoring/dto/push-ai-alert.dto.ts` - Main alert DTO
- `src/ai-monitoring/dto/ai-alert-message.dto.ts` - Multilingual message DTO
- `src/ai-monitoring/dto/ai-alert-metadata.dto.ts` - Metadata DTO (notifyRecipient, triggerPersonnel, imageUrl)

**Key Validations:**
- Either `siteId` or `cicSiteId` is required
- All required fields validated with class-validator decorators
- Alert type must be 1-17
- Alert level must be 0-2
- Timestamps must be ISO 8601 format
- Multilingual messages required (en-HK, zh-HK, zh-CN)

### 4. Service Layer

**File:** `src/ai-monitoring/services/ai-monitoring-alerts.service.ts`

**Key Methods:**
- `create(alertDto)` - Create a single alert
- `createBatch(alerts)` - Batch create multiple alerts
- `validateSiteIds(siteIds)` - Validate all siteIds exist
- `validateCicSiteIds(cicSiteIds)` - Validate all cicSiteIds exist
- `validateAlertIds(alertIds)` - Ensure no duplicate alertIds

**Validation Logic:**
1. Validates at least one of siteId or cicSiteId is provided
2. Validates organization exists (siteId or cicSiteId)
3. Validates date format (pushTime, alertTime)
4. Checks for duplicate alertId
5. Batch validation before processing

**Important Note:**
- Unlike smart monitoring alerts, AI monitoring alerts do NOT require deviceSn to exist in the devices table
- Alerts can be pushed before devices are registered

### 5. Controller

**File:** `src/ai-monitoring/controllers/ai-monitoring-alerts.controller.ts`

**Endpoint:**
- `POST /measurementTypes/AI_Monitoring/alerts`
- Accepts array of `PushAiAlertDto` objects
- Returns standardized response: `{ code: 10000, msg: "success" }`

**Features:**
- Swagger/OpenAPI documentation
- OAuth2 authentication (commented out for development)
- Permissions guard (commented out for development)
- Rate limiting via global guards
- Payload size validation via global guards

### 6. Module Configuration

**File:** `src/ai-monitoring/ai-monitoring.module.ts`

**Updates:**
- Added `AiMonitoringDeviceAlert` model to Sequelize imports
- Added `AiMonitoringAlertsController` to controllers
- Added `AiMonitoringAlertsService` to providers
- Exported `AiMonitoringAlertsService` for potential use in other modules

**Dependencies:**
- SequelizeModule (for database access)
- AuthModule (for authentication)
- OrganizationsModule (for organization validation)

### 7. Database Migration

**File:** `init-db/10-create-ai-monitoring-device-alerts-table.sql`

**Migration Script:**
- Creates `ai_monitoring_device_alerts` table
- Defines all columns with appropriate data types
- Creates all required indexes
- Sets up unique constraint on `alertId`
- Uses InnoDB engine with utf8mb4 charset

**Execution:**
- Automatically executed when Docker Compose starts
- Sequential numbering (10-) ensures correct execution order

---

## Request/Response Examples

### Sample Request

```json
[
  {
    "siteId": "1696483888072",
    "cicSiteId": 54548493849,
    "deviceSn": "HCMJAE91J00061266",
    "pushTime": "2025-04-21T15:41:43+08:00",
    "alertId": "434803328403",
    "alertLevel": 0,
    "alertTime": "2025-04-21T15:41:43+08:00",
    "alertType": 4,
    "alertMessage": {
      "en-HK": "smoking behaviour",
      "zh-HK": "抽烟行爲",
      "zh-CN": "抽烟行为"
    },
    "metadata": {
      "notifyRecipient": {
        "StaffID": "5743763",
        "name": "Mike",
        "phone": "65460369"
      },
      "triggerPersonnel": "Jack",
      "imageUrl": "https://xxxx.jpeg"
    }
  }
]
```

### Sample Success Response

```json
{
  "code": 10000,
  "msg": "success"
}
```

### Sample Error Response

```json
{
  "statusCode": 400,
  "message": "Alert with alertId 434803328403 already exists",
  "error": "Bad Request"
}
```

---

## Testing

### Manual Testing

1. **Start the application:**
   ```bash
   docker-compose up -d
   npm run start:dev
   ```

2. **Get access token:**
   - Follow the OAuth 2.0 flow to obtain a bearer token
   - See [HOW_TO_GET_USER_BEARER_TOKEN.md](./HOW_TO_GET_USER_BEARER_TOKEN.md)

3. **Push an alert:**
   ```bash
   curl -X POST http://localhost:3000/api/v1.0.0/measurementTypes/AI_Monitoring/alerts \
     -H "Content-Type: application/json" \
     -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
     -d '[{"siteId":"1696483888072","cicSiteId":54548493849,"deviceSn":"HCMJAE91J00061266","pushTime":"2025-04-21T15:41:43+08:00","alertId":"434803328403","alertLevel":0,"alertTime":"2025-04-21T15:41:43+08:00","alertType":4,"alertMessage":{"en-HK":"smoking behaviour","zh-HK":"抽烟行爲","zh-CN":"抽烟行为"},"metadata":{"notifyRecipient":{"StaffID":"5743763","name":"Mike","phone":"65460369"},"triggerPersonnel":"Jack","imageUrl":"https://xxxx.jpeg"}}]'
   ```

4. **Verify in database:**
   ```sql
   USE viact_cmp;
   SELECT * FROM ai_monitoring_device_alerts ORDER BY createdAt DESC LIMIT 10;
   ```

### Test Cases

1. **Valid single alert:** ✅ Should return success
2. **Valid batch alerts:** ✅ Should return success
3. **Missing siteId and cicSiteId:** ❌ Should return 400 error
4. **Invalid siteId:** ❌ Should return 400 error
5. **Invalid cicSiteId:** ❌ Should return 400 error
6. **Duplicate alertId:** ❌ Should return 400 error
7. **Invalid date format:** ❌ Should return 400 error
8. **Invalid alert type:** ❌ Should return 400 error
9. **Invalid alert level:** ❌ Should return 400 error
10. **Missing required fields:** ❌ Should return 400 error
11. **Empty array:** ❌ Should return 400 error

---

## Error Handling

The implementation includes comprehensive error handling:

1. **Validation Errors:** Class-validator automatically validates DTO fields
2. **Organization Validation:** Checks siteId/cicSiteId exist in organizations table
3. **Duplicate Detection:** Prevents duplicate alertIds
4. **Date Validation:** Ensures ISO 8601 format
5. **Batch Validation:** Validates all records before inserting any

---

## Key Differences from Smart Monitoring Alerts

| Feature | Smart Monitoring Alerts | AI Monitoring Alerts |
|---------|------------------------|---------------------|
| Alert Types | 1-11 | 1-17 |
| Device Validation | Required | Not Required |
| alertNum Field | Required for some types | Not Used |
| Metadata Fields | notifyRecipient only | notifyRecipient, triggerPersonnel, imageUrl |
| Table Name | smart_monitoring_device_alerts | ai_monitoring_device_alerts |

---

## Security Considerations

1. **Authentication:** OAuth 2.0 bearer token required (currently commented out for development)
2. **Authorization:** Permission guards can be enabled for role-based access
3. **Rate Limiting:** Global throttler guard prevents API abuse
4. **Payload Size:** Global payload size guard prevents oversized requests
5. **SQL Injection:** Protected by Sequelize ORM parameterized queries
6. **Input Validation:** Comprehensive validation using class-validator

---

## Performance Considerations

1. **Indexes:** Multiple indexes for efficient queries by deviceSn, siteId, cicSiteId, alertTime
2. **Batch Processing:** Supports batch inserts for better performance
3. **Validation Optimization:** Batch validation reduces database queries
4. **JSON Storage:** Efficient storage of multilingual messages and metadata

---

## Documentation

- **API Documentation:** [AI_MONITORING_ALERTS_API.md](./AI_MONITORING_ALERTS_API.md)
- **Swagger UI:** Available at http://localhost:3000/api when application is running
- **Code Comments:** Comprehensive inline documentation in all source files

---

## Future Enhancements

1. **Alert Status Tracking:** Add handling status fields (similar to smart monitoring alerts)
2. **Alert Querying:** Implement GET endpoints for retrieving alerts
3. **Alert Statistics:** Add endpoints for alert analytics and reporting
4. **Real-time Notifications:** Integrate with WebSocket for real-time alert notifications
5. **Alert Escalation:** Implement alert escalation rules based on severity
6. **Device Registration:** Optionally validate deviceSn against ai_monitoring_devices table

---

## Deployment Checklist

- [x] Database model created
- [x] Database migration script created
- [x] Service layer implemented
- [x] Controller implemented
- [x] DTOs created with validation
- [x] Module configured
- [x] Swagger documentation added
- [x] Error handling implemented
- [x] API documentation created
- [ ] Unit tests written
- [ ] Integration tests written
- [ ] Performance tests conducted
- [ ] Security review completed
- [ ] OAuth guards enabled in production

---

## References

- **API Specification:** 17.3HW-AC-003 Push alerts data
- **Related APIs:**
  - 17.1HW-AC-001 Push devices data ([AI_MONITORING_DEVICES_API.md](./AI_MONITORING_DEVICES_API.md))
  - Smart Monitoring Alerts ([SMART_MONITORING_DEVICES_API.md](./SMART_MONITORING_DEVICES_API.md))
  - Organizations API ([ORGANIZATIONS_API.md](./ORGANIZATIONS_API.md))

---

## Contact

For questions or issues related to this implementation, please contact the development team.

---

**Implementation Status:** ✅ Complete

**Last Updated:** December 15, 2025

