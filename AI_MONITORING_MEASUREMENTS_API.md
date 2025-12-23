# AI Monitoring Measurements API

## Overview

This document describes the AI Monitoring Measurements API implementation for **17.2HW-AC-002 Push measurements data**.

## API Endpoint

```
POST /api/v1.0.0/measurementTypes/AI_Monitoring/measurements
```

## Authentication

This endpoint requires OAuth2 authentication with the `ai_monitoring_measurement:create` permission.

**Header:**
```
Authorization: Bearer <access_token>
```

## Request Format

### Request Body

The request body must be an array of measurement objects.

**Content-Type:** `application/json`

**Schema:**

```json
[
  {
    "siteId": "string (optional)",
    "cicSiteId": "number (optional)",
    "deviceSn": "string (required)",
    "pushTime": "string (required, ISO 8601)",
    "measurement": {
      "type": "string (required)",
      "dataType": "string (required)",
      "value": "string (required)",
      "unit": "string (required)"
    },
    "metadata": {
      "coordinateSystem": "string (optional)",
      "zoneId": "string (optional)"
    }
  }
]
```

### Field Descriptions

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `siteId` | String | Conditional* | Site ID, either `siteId` or `cicSiteId` is required |
| `cicSiteId` | Number | Conditional* | CIC Site ID, either `siteId` or `cicSiteId` is required |
| `deviceSn` | String | Yes | Device Serial Number |
| `pushTime` | String | Yes | Push Time (ISO 8601 format) |
| `measurement` | Object | Yes | Measurement data object |
| `measurement.type` | String | Yes | Measurement type (e.g., `location`, `onlineStatus`, `workingStatus`) |
| `measurement.dataType` | String | Yes | Data type: `String`, `Number`, or `Integer` (case insensitive) |
| `measurement.value` | String | Yes | Measurement value (transmitted as string, converted by dataType) |
| `measurement.unit` | String | Yes | Unit of measurement |
| `metadata` | Object | No | Optional metadata |
| `metadata.coordinateSystem` | String | No | Coordinate system (e.g., `WGS-84`, `HK1980`) |
| `metadata.zoneId` | String | No | Worker's region ID |

\* **Note:** Either `siteId` or `cicSiteId` must be provided. If both are provided, they will be validated for consistency.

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

#### 400 Bad Request

Returned when:
- Request body is not a valid array
- Required fields are missing
- Invalid data format
- `siteId` or `cicSiteId` does not exist in the organizations table
- `deviceSn` does not exist in the AI monitoring devices table
- Invalid `pushTime` format

**Example:**

```json
{
  "statusCode": 400,
  "message": "Either siteId or cicSiteId is required for each measurement",
  "error": "Bad Request"
}
```

#### 401 Unauthorized

Returned when authentication fails or token is invalid.

```json
{
  "statusCode": 401,
  "message": "Unauthorized"
}
```

#### 403 Forbidden

Returned when the authenticated client lacks the required permission.

```json
{
  "statusCode": 403,
  "message": "Insufficient permissions",
  "error": "Forbidden"
}
```

## Example Requests

### Example 1: Single Measurement with siteId

```bash
curl -X POST "https://domain/api/v1.0.0/measurementTypes/AI_Monitoring/measurements" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '[
    {
      "siteId": "1693279120646",
      "deviceSn": "AI-SN-001",
      "pushTime": "2025-01-06T14:40:16+08:00",
      "measurement": {
        "type": "location",
        "dataType": "String",
        "value": "22.3456, 114.1234",
        "unit": "degree"
      },
      "metadata": {
        "coordinateSystem": "WGS-84",
        "zoneId": "ZONE-001"
      }
    }
  ]'
```

### Example 2: Single Measurement with cicSiteId

```bash
curl -X POST "https://domain/api/v1.0.0/measurementTypes/AI_Monitoring/measurements" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '[
    {
      "cicSiteId": 438493849,
      "deviceSn": "AI-SN-002",
      "pushTime": "2025-01-06T15:30:00+08:00",
      "measurement": {
        "type": "onlineStatus",
        "dataType": "Integer",
        "value": "1",
        "unit": "status"
      }
    }
  ]'
```

### Example 3: Batch Measurements

```bash
curl -X POST "https://domain/api/v1.0.0/measurementTypes/AI_Monitoring/measurements" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '[
    {
      "siteId": "1693279120646",
      "deviceSn": "AI-SN-001",
      "pushTime": "2025-01-06T14:40:16+08:00",
      "measurement": {
        "type": "location",
        "dataType": "String",
        "value": "22.3456, 114.1234",
        "unit": "degree"
      }
    },
    {
      "cicSiteId": 438493849,
      "deviceSn": "AI-SN-002",
      "pushTime": "2025-01-06T14:40:20+08:00",
      "measurement": {
        "type": "workingStatus",
        "dataType": "Integer",
        "value": "2",
        "unit": "status"
      }
    },
    {
      "siteId": "1693279120646",
      "deviceSn": "AI-SN-003",
      "pushTime": "2025-01-06T14:40:25+08:00",
      "measurement": {
        "type": "temperature",
        "dataType": "Number",
        "value": "28.5",
        "unit": "°C"
      },
      "metadata": {
        "zoneId": "ZONE-002"
      }
    }
  ]'
```

## Data Storage

### Database Table

Measurements are stored in the `ai_monitoring_measurements` table with the following structure:

| Column | Type | Description |
|--------|------|-------------|
| `id` | INT | Auto-incrementing primary key |
| `cicSiteId` | BIGINT | CIC Site ID (resolved from siteId if not provided) |
| `deviceSn` | VARCHAR(255) | Device Serial Number |
| `pushTime` | DATETIME | Push Time |
| `measurementType` | VARCHAR(100) | Measurement type |
| `dataType` | VARCHAR(50) | Data type (String, Number, Integer) |
| `value` | TEXT | Measurement value |
| `unit` | VARCHAR(50) | Unit of measurement |
| `metadata` | JSON | Optional metadata |
| `createdAt` | DATETIME | Record creation timestamp |
| `updatedAt` | DATETIME | Record update timestamp |

### Indexes

The table includes the following indexes for performance:
- `idx_device_sn` on `deviceSn`
- `idx_cic_site_id` on `cicSiteId`
- `idx_push_time` on `pushTime`
- `idx_measurement_type` on `measurementType`
- `idx_device_sn_push_time` on `(deviceSn, pushTime)`

## Implementation Details

### siteId and cicSiteId Resolution

The API implements intelligent resolution of organization identifiers:

1. **If only `siteId` is provided:**
   - Validates that the organization exists
   - Extracts `cicSiteId` from the organization record
   - Stores only `cicSiteId` in the database

2. **If only `cicSiteId` is provided:**
   - Validates that the organization exists
   - Stores `cicSiteId` in the database

3. **If both `siteId` and `cicSiteId` are provided:**
   - Validates both identifiers
   - Ensures they refer to the same organization
   - Stores only `cicSiteId` in the database

### Validation

The API performs the following validations:

1. **Request Format:** Ensures the request body is a non-empty array
2. **Required Fields:** Validates all required fields are present
3. **Organization Validation:** Verifies that `siteId` or `cicSiteId` exists in the organizations table
4. **Device Validation:** Confirms that `deviceSn` exists in the AI monitoring devices table
5. **Date Format:** Validates that `pushTime` is in valid ISO 8601 format
6. **Data Type:** Ensures `dataType` is one of: String, Number, Integer (case insensitive)

### Performance Optimizations

The implementation includes several performance optimizations:

1. **Batch Validation:** All unique `siteId`, `cicSiteId`, and `deviceSn` values are validated in bulk before processing
2. **Single Query Lookups:** Uses `validateSiteIds` and `validateCicSiteIds` to minimize database queries
3. **Indexed Columns:** Database indexes on frequently queried columns for fast retrieval
4. **Bulk Create:** Uses `bulkCreate` to insert all measurements in a single database operation

### Security

The API implements the following security measures:

1. **OAuth2 Authentication:** Requires valid access token
2. **Permission-Based Authorization:** Requires `ai_monitoring_measurement:create` permission
3. **Input Validation:** Comprehensive validation of all input data
4. **SQL Injection Prevention:** Uses Sequelize ORM with parameterized queries
5. **Error Handling:** Sanitized error messages that don't expose internal system details

## RESTful Standards

This implementation follows RESTful best practices:

1. **Resource-Based URL:** `/measurementTypes/AI_Monitoring/measurements` clearly identifies the resource
2. **HTTP Methods:** Uses POST for creating new resources
3. **Status Codes:** Returns appropriate HTTP status codes (200, 400, 401, 403)
4. **JSON Format:** Uses JSON for request and response bodies
5. **Batch Operations:** Supports batch creation for efficiency
6. **Idempotency Consideration:** Each measurement is uniquely identified by its combination of fields
7. **Stateless:** Each request contains all necessary information for processing

## Related APIs

- **17.1HW-AC-001:** Push AI Monitoring device data
- **17.3HW-AC-003:** Push AI Monitoring alert data
- **17.3HW-AC-004:** Push AI Monitoring alert video data
- **17.3HW-AC-005:** Push AI Monitoring alert handling status

## Testing

To test this API:

1. Ensure you have a valid OAuth2 access token with `ai_monitoring_measurement:create` permission
2. Ensure the organization (siteId or cicSiteId) exists in the database
3. Ensure the AI monitoring device (deviceSn) exists in the database
4. Send a POST request with the required data
5. Verify the response is `{"code": 10000, "msg": "success"}`
6. Check the database to confirm the measurement was stored with only `cicSiteId`

## Troubleshooting

### Common Issues

1. **"Either siteId or cicSiteId is required"**
   - Ensure at least one of these fields is provided in each measurement object

2. **"Invalid siteId"**
   - Verify the siteId exists in the organizations table
   - Check that the organization has a cicSiteId

3. **"AI Monitoring device with deviceSn does not exist"**
   - Ensure the device has been registered using the 17.1HW-AC-001 API first

4. **"Invalid pushTime format"**
   - Ensure pushTime is in ISO 8601 format (e.g., "2025-01-06T14:40:16+08:00")

5. **"Insufficient permissions"**
   - Verify your access token has the `ai_monitoring_measurement:create` permission



