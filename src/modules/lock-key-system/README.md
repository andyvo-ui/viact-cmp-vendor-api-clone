# Lock & Key System Module

## Overview

This module implements the CIC SSSS API baseline Module 19 - Hazardous Areas Access Control by Electronic Lock and Key System (eLock, Smart Lock). It provides endpoints for managing electronic lock devices, real-time access events, and security alerts in hazardous areas.

## API Endpoints

### 1. Push Devices Data (19.1HW-ELK-001)

**Endpoint**: `POST /api/v1.0.0/measurementTypes/Lock_and_Key/devices`

**Description**: Create or update lock & key device data. Registers electronic lock devices in hazardous area access control systems. If deviceSn exists, it updates; otherwise, it inserts.

**Request Body Example (Floor Plan Positioning)**:
```json
[
  {
    "siteId": "ORG-VIACT-001",
    "cicSiteId": 1000000001,
    "lockType": 2,
    "deviceSn": "791405004873",
    "deviceName": "lock001",
    "blnState": 1,
    "locationType": 2,
    "metadata": {
      "locationUrl": "https://xxxx.jpeg",
      "planX": "15",
      "planY": "30",
      "locationDesc": "xxx block 2"
    }
  }
]
```

**Request Body Example (GPS Positioning)**:
```json
[
  {
    "siteId": "ORG-VIACT-001",
    "cicSiteId": 1000000001,
    "lockType": 2,
    "deviceSn": "791405004874",
    "deviceName": "lock002",
    "blnState": 1,
    "locationType": 1,
    "metadata": {
      "locationUrl": "https://xxxx.jpeg",
      "longitude": 114.17722,
      "latitude": 22.31918,
      "locationDesc": "xxx block 3"
    }
  }
]
```

**Lock Types**:
- `1`: WiFi Lock
- `2`: Bluetooth Lock
- `3`: 4G Lock
- `4`: LoRa Lock
- `5`: Other Lock

**Device States (blnState)**:
- `1`: Binding in progress - Device is in normal use
- `2`: Disabled - Device is disabled
- `3`: Idle - Device is available and idle

**Location Types**:
- `1`: GPS positioning - **longitude and latitude are required** in metadata; planX/planY are optional
- `2`: Floor plan positioning - **planX and planY are required** in metadata; longitude/latitude are optional

**Important Validation Rules**:
- If `locationType = 1` (GPS): metadata must include `longitude` and `latitude`
- If `locationType = 2` (Floor Plan): metadata must include `planX` and `planY`
- Missing required location fields will result in a 400 Bad Request error

---

### 2. Push Measurements Data (19.2HW-ELK-002)

**Endpoint**: `POST /api/v1.0.0/measurementTypes/Lock_and_Key/measurements`

**Description**: Insert real-time measurement data from electronic lock systems, including access events, battery levels, and online status.

**Request Body Example**:
```json
[
  {
    "siteId": "ORG-VIACT-001",
    "cicSiteId": 1000000001,
    "deviceSn": "SN-8655078237",
    "pushTime": "2025-01-06T14:40:16+08:00",
    "measurement": {
      "type": "event",
      "dataType": "String",
      "value": "open",
      "unit": ""
    },
    "metadata": {
      "operatorName": "jack"
    }
  },
  {
    "siteId": "ORG-VIACT-001",
    "cicSiteId": 1000000001,
    "deviceSn": "SN-8655078237",
    "pushTime": "2025-01-06T14:40:16+08:00",
    "measurement": {
      "type": "battery",
      "dataType": "Number",
      "value": "85",
      "unit": "%"
    }
  }
]
```

**Supported Measurement Types**:
- `gsmSignal` - GSM signal strength
- `battery` - Battery level
- `event` - Lock event (open/close)
- `onlineStatus` - Device connectivity status

**Event Values** (when type is `event`):
- `open` - Lock was opened
- `close` - Lock was closed

**Data Types**:
- `String` - Text values
- `Number` - Floating-point numbers
- `Integer` - Whole numbers

**Metadata**:
- `operatorName`: Required when type is `event` - Name of the person operating the lock

---

### 3. Push Alerts Data (19.3HW-ELK-003)

**Endpoint**: `POST /api/v1.0.0/measurementTypes/Lock_and_Key/alerts`

**Description**: Insert security alerts from electronic lock systems, including equipment faults, maintenance alerts, and access violations.

**Request Body Example**:
```json
[
  {
    "siteId": "ORG-VIACT-001",
    "cicSiteId": 1000000001,
    "deviceSn": "HCMJAE91J00061266",
    "pushTime": "2025-04-21T15:41:43+08:00",
    "alertId": "434803328403",
    "alertLevel": 0,
    "alertTime": "2025-04-21T15:41:43+08:00",
    "alertType": 1,
    "alertMessage": {
      "en-HK": "Low battery power",
      "zh-HK": "低電量",
      "zh-CN": "低电量"
    },
    "metadata": {
      "notifyRecipient": {
        "StaffID": "5743763",
        "name": "Mike",
        "phone": "65460369"
      }
    }
  }
]
```

**Alert Levels**:
- `0`: Notification - Informational alert
- `1`: Major - Important alert requiring attention
- `2`: Critical - Urgent alert requiring immediate action

**Alert Types**:
- `1`: Low Battery Power
- `2`: Not Locked for a Long Time
- `3`: Lock Rod/Rope Wire Damaged
- `4`: Failed to Unlock
- `5`: Shell Damage
- `6`: Lock Rod Damaged
- `7`: Cover of Main Unit Opened
- `8`: Motor Abnormality
- `9`: Others

**Alert Message Languages**:
- `en-HK`: English (Hong Kong)
- `zh-HK`: Traditional Chinese (Hong Kong)
- `zh-CN`: Simplified Chinese (China)

---

### 4. Push Alert Handling Status (19.4HW-ELK-004)

**Endpoint**: `POST /api/v1.0.0/measurementTypes/Lock_and_Key/alertsHandlingStatus`

**Description**: Update the handling status of multiple alerts. Ensures accurate tracking of response times and workflow state synchronization.

**Request Body Example**:
```json
[
  {
    "alertId": "40384093843",
    "alertStatus": 2,
    "pushTime": "2025-01-01T19:00:02+08:00",
    "handleTime": "2025-01-01T19:00:02+08:00"
  }
]
```

**Alert Status Values**:
- `0`: Unprocessed - Alert received but not yet reviewed
- `1`: Processing - Alert is being investigated
- `2`: Processed - Alert has been resolved

**Note**: `handleTime` is **required** when `alertStatus` is `2` (Processed).

---

## Response Format

All endpoints return a standard response:

**Success (HTTP 200)**:
```json
{
  "code": 10000,
  "msg": "success"
}
```

**Error (HTTP 400/404/500)**:
```json
{
  "statusCode": 400,
  "message": "Error description",
  "error": "Bad Request"
}
```

## Authentication

All endpoints require Bearer token authentication:

```
Authorization: Bearer <your-access-token>
```

## Organization ID Resolution

The system supports two ways to identify organizations:
1. **siteId**: Internal system identifier (string)
2. **cicSiteId**: CIC standard identifier (number)

**Important**: At least one must be provided. The system will automatically:
- Resolve the missing ID from the organizations table
- Validate that the organization has a cicSiteId
- Store the resolved cicSiteId in the database

## Error Codes

| Code | Description |
|------|-------------|
| 10000 | Success |
| 400 | Bad Request - Invalid input data |
| 401 | Unauthorized - Missing or invalid token |
| 404 | Not Found - Resource doesn't exist |
| 429 | Too Many Requests - Rate limit exceeded |
| 500 | Internal Server Error |

## Rate Limiting

API requests are subject to rate limiting. Default limits:
- 500 requests per second per IP address

## Data Validation

### Device Data
- `deviceSn`: Required, unique identifier
- `deviceName`: Required
- `lockType`: Required, must be 1-5
- `blnState`: Required, must be 1-3
- `locationType`: Required, must be 1 or 2
- `metadata`: Required, must include location fields based on locationType:
  - **locationType = 1 (GPS)**: `longitude` and `latitude` are required
  - **locationType = 2 (Floor Plan)**: `planX` and `planY` are required

### Measurement Data
- `deviceSn`: Required, must exist in devices table
- `measurementType`: Required, must be one of supported types
- `dataType`: Required, must be String, Number, or Integer
- `value`: Required, stored as string
- `pushTime`: Required, ISO 8601 format
- `metadata.operatorName`: Required when type is `event`

### Alert Data
- `alertId`: Required, unique identifier
- `deviceSn`: Required
- `alertLevel`: Required, 0-2
- `alertType`: Required, 1-9
- `alertMessage`: Required, must contain all three languages
- `alertTime`: Required, ISO 8601 format

## Database Schema

### lock_key_devices
```sql
id, siteId, cicSiteId, deviceSn, deviceName, lockType, 
blnState, locationType, metadata, createdAt, updatedAt
```

### lock_key_measurements
```sql
id, siteId, cicSiteId, deviceSn, pushTime, measurementType, 
dataType, value, unit, metadata, createdAt, updatedAt
```

### lock_key_alerts
```sql
id, siteId, cicSiteId, deviceSn, pushTime, alertId, 
alertLevel, alertTime, alertType, alertMessage, metadata, 
alertStatus, handleTime, createdAt, updatedAt
```

## Performance Notes

- All batch endpoints use `bulkCreate()` for optimal performance
- Database indexes are configured for common query patterns
- Connection pooling is enabled (max 10 connections)

## Access Control Use Cases

1. **Equipment Monitoring**: Track lock status and battery levels
2. **Access Logging**: Record all lock open/close events with operator names
3. **Maintenance Alerts**: Monitor equipment health and schedule maintenance
4. **Security Incidents**: Detect unauthorized access attempts or equipment tampering
5. **Compliance Reporting**: Maintain detailed audit trail of all access events
6. **Real-time Notifications**: Alert designated personnel of critical issues

## Example Integration Flow

1. Register lock devices using Push Devices Data endpoint
2. Stream real-time measurements (open/close events, battery status)
3. System generates alerts for equipment faults or security issues
4. Update alert status as incidents are investigated and resolved
5. Query historical data for access logs and compliance reporting

## Security Considerations

- All access events include operator identification
- Timestamps are in ISO 8601 format for consistent time zone handling
- Alert notifications include recipient information for rapid response
- Equipment status is continuously monitored for maintenance needs

## Related Modules

- **Organizations Module**: Manages site/organization hierarchy
- **Auth Module**: Handles authentication and authorization
- **Confined Space Monitoring Module**: Similar patterns for environmental monitoring

## Support

For implementation questions or issues, refer to:
- Main project README
- CIC SSSS API specification document (Section 19)
- NestJS documentation

