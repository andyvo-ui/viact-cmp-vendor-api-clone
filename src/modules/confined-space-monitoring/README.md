# Confined Space Monitoring Module

## Overview

This module implements the CIC SSSS API baseline Module 18 - Confined Space Monitoring System (Gas Sensor). It provides endpoints for managing gas sensor devices, real-time environmental measurements, and safety alerts in confined spaces.

## API Endpoints

### 1. Push Devices Data (18.1HW-GD-001)

**Endpoint**: `POST /api/v1.0.0/measurementTypes/Confined_Space/devices`

**Description**: Create or update confined space device data. If deviceSn exists, it updates; otherwise, it inserts.

**Request Body Example**:
```json
[
  {
    "siteId": "ORG-VIACT-001",
    "cicSiteId": 1000000001,
    "deviceSn": "FS8162402058",
    "deviceName": "CEP01",
    "spaceName": "space 1",
    "pushTime": "2025-01-06T14:40:16+08:00",
    "locationType": 1,
    "metadata": {
      "locationUrl": "https://xxxx.jpeg",
      "planX": "15",
      "planY": "30"
    }
  }
]
```

**Location Types**:
- `1`: GPS positioning (longitude/latitude required)
- `2`: Floor plan positioning (planX/planY required)

---

### 2. Push Measurements Data (18.2HW-GD-002)

**Endpoint**: `POST /api/v1.0.0/measurementTypes/Confined_Space/measurements`

**Description**: Insert real-time environmental measurement data from gas sensors.

**Request Body Example**:
```json
[
  {
    "siteId": "ORG-VIACT-001",
    "cicSiteId": 1000000001,
    "deviceSn": "SN-8655078237",
    "pushTime": "2025-01-06T14:40:16+08:00",
    "measurement": {
      "type": "temperature",
      "dataType": "Number",
      "value": "25.5",
      "unit": "°C"
    }
  },
  {
    "siteId": "ORG-VIACT-001",
    "cicSiteId": 1000000001,
    "deviceSn": "SN-8655078237",
    "pushTime": "2025-01-06T14:40:16+08:00",
    "measurement": {
      "type": "o2",
      "dataType": "Number",
      "value": "19.5",
      "unit": "%"
    }
  }
]
```

**Supported Measurement Types**:
- `temperature` - Temperature readings
- `o2` - Oxygen levels
- `pm10` - Particulate matter (10μm)
- `pm25` - Particulate matter (2.5μm)
- `humidity` - Humidity levels
- `h2s` - Hydrogen sulfide concentration
- `co` - Carbon monoxide concentration
- `co2` - Carbon dioxide concentration
- `ch4` - Methane concentration
- `lel` - Lower explosive limit
- `illuminance` - Light levels
- `windSpeed` - Wind speed
- `onlineStatus` - Device connectivity status
- `location` - GPS coordinates

**Data Types**:
- `String` - Text values
- `Number` - Floating-point numbers
- `Integer` - Whole numbers

---

### 3. Push Alerts Data (18.3HW-GD-003)

**Endpoint**: `POST /api/v1.0.0/measurementTypes/Confined_Space/alerts`

**Description**: Insert gas detection alerts including oxygen deficiencies, toxic gas exposures, and environmental threshold breaches.

**Request Body Example**:
```json
[
  {
    "siteId": "ORG-VIACT-001",
    "cicSiteId": 1000000001,
    "deviceSn": "ac0003a0456",
    "deviceName": "ADT33",
    "pushTime": "2025-01-05T05:15:37+08:00",
    "alertId": "4304984343",
    "alertLevel": 0,
    "alertType": 1,
    "alertMessage": {
      "en-HK": "Humidity Alert",
      "zh-HK": "濕度警報",
      "zh-CN": "湿度警报"
    },
    "alertTime": "2025-01-05T05:15:37+08:00",
    "alertNum": 296.0,
    "thresholdMax": 250.0,
    "thresholdMin": 50.0,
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
- `0`: Low - Notification
- `1`: Medium - Warning
- `2`: High - Critical

**Alert Message Languages**:
- `en-HK`: English (Hong Kong)
- `zh-HK`: Traditional Chinese (Hong Kong)
- `zh-CN`: Simplified Chinese (China)

---

### 4. Push Alert Video Info (18.4HW-GD-004)

**Endpoint**: `POST /api/v1.0.0/measurementTypes/Confined_Space/alertsVideo`

**Description**: Attach video evidence to existing alerts.

**Request Body Example**:
```json
[
  {
    "alertId": "40384093843",
    "pushTime": "2025-01-01T19:00:02+08:00",
    "videoUrl": "https://example.com/video.mp4"
  }
]
```

**Supported Video Formats**: mp4, avi, wmv, rmvb

---

### 5. Push Alert Handling Status (18.5HW-GD-005)

**Endpoint**: `POST /api/v1.0.0/measurementTypes/Confined_Space/alertsHandlingStatus`

**Description**: Update the handling status of alerts.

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
- `spaceName`: Required
- `locationType`: Required, must be 1 or 2
- `pushTime`: Required, ISO 8601 format

### Measurement Data
- `deviceSn`: Required, must exist in devices table
- `measurementType`: Required, must be one of supported types
- `dataType`: Required, must be String, Number, or Integer
- `value`: Required, stored as string
- `pushTime`: Required, ISO 8601 format

### Alert Data
- `alertId`: Required, unique identifier
- `deviceSn`: Required
- `deviceName`: Required
- `alertLevel`: Required, 0-2
- `alertType`: Required
- `alertMessage`: Required, must contain all three languages
- `alertTime`: Required, ISO 8601 format
- `alertNum`: Required

## Database Schema

### confined_space_devices
```sql
id, siteId, cicSiteId, deviceSn, deviceName, spaceName, 
pushTime, locationType, metadata, createdAt, updatedAt
```

### confined_space_measurements
```sql
id, siteId, cicSiteId, deviceSn, pushTime, measurementType, 
dataType, value, unit, createdAt, updatedAt
```

### confined_space_alerts
```sql
id, siteId, cicSiteId, deviceSn, deviceName, pushTime, alertId, 
alertLevel, alertType, alertMessage, alertTime, alertNum, 
thresholdMax, thresholdMin, metadata, videoUrl, videoUploadedAt, 
alertStatus, handleTime, createdAt, updatedAt
```

## Performance Notes

- All batch endpoints use `bulkCreate()` for optimal performance
- Database indexes are configured for common query patterns
- Connection pooling is enabled (max 10 connections)

## Safety Monitoring Use Cases

1. **Oxygen Deficiency**: Monitor O2 levels < 19.5%
2. **Toxic Gas Detection**: Track H2S, CO levels
3. **Explosive Gas Monitoring**: LEL measurements for CH4
4. **Environmental Conditions**: Temperature, humidity tracking
5. **Worker Safety**: Real-time alerts with video evidence
6. **Compliance Reporting**: Audit trail with timestamps

## Example Integration Flow

1. Register devices using Push Devices Data endpoint
2. Start streaming measurements from sensors
3. System generates alerts when thresholds are breached
4. Attach video evidence to critical alerts
5. Update alert status as incidents are resolved
6. Query historical data for compliance reporting

## Related Modules

- **Organizations Module**: Manages site/organization hierarchy
- **Auth Module**: Handles authentication and authorization
- **Smart Monitoring Module**: Similar patterns for other device types

## Support

For implementation questions or issues, refer to:
- Main project README
- CIC SSSS API specification document
- NestJS documentation

