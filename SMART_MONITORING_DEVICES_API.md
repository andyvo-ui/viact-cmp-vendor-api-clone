# Smart Monitoring Devices API

## Overview

The Smart Monitoring Devices API implements **CIC 14.1HW-SW-001 Push devices data** specification. This API allows you to push, retrieve, and manage smart monitoring device data with worker context information.

## Base Path

```
/measurementTypes/Smart_Monitoring_Device/devices
```

## Authentication

All endpoints require OAuth2 Bearer token authentication and the appropriate permissions:
- `smart_monitoring_device:read` - For GET operations
- `smart_monitoring_device:create` - For POST operations (upsert)

## Endpoints

### 1. Push Device Data (Batch Upsert)

**Endpoint:** `POST /measurementTypes/Smart_Monitoring_Device/devices`

**Description:** Insert or update smart monitoring device data in batch. For each device, if a device with the same `deviceSn` exists, it will be updated; otherwise, a new device record will be created.

**Required Permission:** `smart_monitoring_device:create`

**Request Body:**

```json
{
  "devices": [
    {
      "siteId": "SITE-001",
      "cicSiteId": 1234567890,
      "deviceSn": "DEV-SN-12345",
      "deviceName": "Smart Monitoring Device 001",
      "pushTime": "2024-12-04T10:30:00Z",
      "context": {
        "workerName": "John Doe",
        "phone": "+852-1234-5678",
        "workTrade": "Electrician",
        "ContractorID": "CONT-001",
        "ContractorName": "ABC Construction Ltd",
        "Gender": "Male",
        "Age": "35"
      }
    },
    {
      "siteId": "SITE-001",
      "cicSiteId": 1234567890,
      "deviceSn": "DEV-SN-67890",
      "deviceName": "Smart Monitoring Device 002",
      "pushTime": "2024-12-04T10:35:00Z",
      "context": {
        "workerName": "Jane Smith",
        "phone": "+852-9876-5432",
        "workTrade": "Carpenter"
      }
    }
  ]
}
```

**Request Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| devices | Array | Yes | Array of device objects (minimum 1 device) |

**Each device object in the array has the following structure:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| siteId | String | Yes | Site ID |
| cicSiteId | Long | No | CIC Site ID |
| deviceSn | String | Yes | Device Serial Number (unique) |
| deviceName | String | Yes | Device Name |
| pushTime | String | Yes | Push Time (ISO 8601 format) |
| context | Object | Yes | Worker context information |
| context.workerName | String | Yes | Worker Name |
| context.phone | String | Yes | Phone number |
| context.workTrade | String | No | Work Trade |
| context.ContractorID | String | No | Worker's Contractor ID |
| context.ContractorName | String | No | Worker's Contractor Name |
| context.Gender | String | No | Worker's gender |
| context.Age | String | No | Worker's Age |

**Success Response:**

```json
{
  "code": 10000,
  "msg": "success"
}
```

**Error Responses:**

- **400 Bad Request** - Invalid data, missing required fields, or invalid siteId(s) not found in organizations table
- **401 Unauthorized** - Missing or invalid authentication token
- **403 Forbidden** - Insufficient permissions

**Validation Notes:**
- All `siteId` values in the batch are validated against the organizations table before processing
- All `cicSiteId` values (if provided) are also validated against the organizations table before processing
- If any `siteId` or `cicSiteId` does not exist, the entire batch will be rejected with a 400 error listing all invalid IDs
- No devices will be inserted/updated if validation fails

**Example cURL:**

```bash
curl -X POST "http://localhost:3000/measurementTypes/Smart_Monitoring_Device/devices" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "devices": [
      {
        "siteId": "SITE-001",
        "deviceSn": "DEV-SN-12345",
        "deviceName": "Smart Monitoring Device 001",
        "pushTime": "2024-12-04T10:30:00Z",
        "context": {
          "workerName": "John Doe",
          "phone": "+852-1234-5678",
          "workTrade": "Electrician"
        }
      },
      {
        "siteId": "SITE-001",
        "deviceSn": "DEV-SN-67890",
        "deviceName": "Smart Monitoring Device 002",
        "pushTime": "2024-12-04T10:35:00Z",
        "context": {
          "workerName": "Jane Smith",
          "phone": "+852-9876-5432",
          "workTrade": "Carpenter"
        }
      }
    ]
  }'
```

---

### 2. Query Device List

**Endpoint:** `GET /measurementTypes/Smart_Monitoring_Device/devices`

**Description:** Retrieve a paginated list of smart monitoring devices with optional filtering.

**Required Permission:** `smart_monitoring_device:read`

**Query Parameters:**

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| page | Integer | No | 1 | Page number (1-indexed) |
| limit | Integer | No | 10 | Number of items per page (max 200) |
| siteId | String | No | - | Filter by Site ID |
| cicSiteId | Long | No | - | Filter by CIC Site ID |
| deviceSn | String | No | - | Filter by Device Serial Number |
| searchName | String | No | - | Search by Device Name (partial match) |

**Success Response:**

```json
{
  "code": 10000,
  "msg": "success",
  "data": {
    "data": [
      {
        "id": 1,
        "siteId": "SITE-001",
        "cicSiteId": 1234567890,
        "deviceSn": "DEV-SN-12345",
        "deviceName": "Smart Monitoring Device 001",
        "pushTime": "2024-12-04T10:30:00.000Z",
        "context": {
          "workerName": "John Doe",
          "phone": "+852-1234-5678",
          "workTrade": "Electrician",
          "ContractorID": "CONT-001",
          "ContractorName": "ABC Construction Ltd",
          "Gender": "Male",
          "Age": "35"
        },
        "createdAt": "2024-12-04T10:30:00.000Z",
        "updatedAt": "2024-12-04T10:30:00.000Z"
      }
    ],
    "total": 1,
    "page": 1,
    "limit": 10,
    "totalPages": 1
  }
}
```

**Example cURL:**

```bash
curl -X GET "http://localhost:3000/measurementTypes/Smart_Monitoring_Device/devices?page=1&limit=10&siteId=SITE-001" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

---

### 3. Get Device by ID

**Endpoint:** `GET /measurementTypes/Smart_Monitoring_Device/devices/:id`

**Description:** Retrieve a single smart monitoring device by its ID.

**Required Permission:** `smart_monitoring_device:read`

**Path Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| id | Integer | Yes | Device ID |

**Success Response:**

```json
{
  "code": 10000,
  "msg": "success",
  "data": {
    "id": 1,
    "siteId": "SITE-001",
    "cicSiteId": 1234567890,
    "deviceSn": "DEV-SN-12345",
    "deviceName": "Smart Monitoring Device 001",
    "pushTime": "2024-12-04T10:30:00.000Z",
    "context": {
      "workerName": "John Doe",
      "phone": "+852-1234-5678",
      "workTrade": "Electrician",
      "ContractorID": "CONT-001",
      "ContractorName": "ABC Construction Ltd",
      "Gender": "Male",
      "Age": "35"
    },
    "createdAt": "2024-12-04T10:30:00.000Z",
    "updatedAt": "2024-12-04T10:30:00.000Z"
  }
}
```

**Error Responses:**

- **404 Not Found** - Device with specified ID not found

**Example cURL:**

```bash
curl -X GET "http://localhost:3000/measurementTypes/Smart_Monitoring_Device/devices/1" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

---

## Database Schema

The `smart_monitoring_devices` table has the following structure:

```sql
CREATE TABLE `smart_monitoring_devices` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `siteId` VARCHAR(255) NOT NULL,
  `cicSiteId` BIGINT NULL,
  `deviceSn` VARCHAR(255) NOT NULL UNIQUE,
  `deviceName` VARCHAR(255) NOT NULL,
  `pushTime` DATETIME NOT NULL,
  `context` JSON NOT NULL,
  `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE INDEX `idx_device_sn` (`deviceSn`),
  INDEX `idx_site_id` (`siteId`),
  INDEX `idx_cic_site_id` (`cicSiteId`),
  INDEX `idx_push_time` (`pushTime`)
);
```

## Permissions

The following permissions are available for Smart Monitoring Devices:

- `smart_monitoring_device:read` - Read device data
- `smart_monitoring_device:create` - Create/update device data
- `smart_monitoring_device:update` - Update device data
- `smart_monitoring_device:delete` - Delete device data

## Implementation Notes

1. **Request Body Structure**: The POST endpoint accepts a JSON object with a `devices` property containing an array of device objects. The structure is: `{ "devices": [...] }`.

2. **Batch Processing**: Each device in the `devices` array is processed sequentially with upsert logic.

3. **Upsert Logic**: For each device in the batch, the system implements upsert functionality based on `deviceSn`. If a device with the same serial number exists, it will be updated; otherwise, a new device is created.

4. **Site Identification**: `siteId` is required for each device. `cicSiteId` is optional and can be provided for cross-platform compatibility.

5. **ISO 8601 Format**: The `pushTime` field must be in ISO 8601 format (e.g., `2024-12-04T10:30:00Z`).

6. **Worker Context**: The `context` object stores worker information as JSON, allowing for flexible data structure while maintaining required fields.

7. **Pagination**: The list endpoint supports pagination with configurable limit (default: 10 items per page, max: 200).

8. **Array Validation**: The `devices` array must contain at least one device object. Sending an empty array will result in a 400 Bad Request error.

9. **SiteId Validation**: Before processing any devices, all `siteId` values in the batch are validated against the organizations table. If any `siteId` is not found, the entire batch is rejected with a detailed error message listing all invalid IDs. This ensures data integrity and prevents orphaned device records.

10. **CicSiteId Validation**: If `cicSiteId` is provided in any device payload, all `cicSiteId` values in the batch are also validated against the organizations table. If any `cicSiteId` is not found, the entire batch is rejected with a detailed error message listing all invalid IDs. This validation only runs if at least one device in the batch includes a `cicSiteId`.

## Error Codes

| Code | Message | Description |
|------|---------|-------------|
| 10000 | success | Operation completed successfully |
| 40000 | Bad Request | Invalid request data or missing required fields |
| 40100 | Unauthorized | Missing or invalid authentication token |
| 40300 | Forbidden | Insufficient permissions |
| 40400 | Not Found | Resource not found |

## Testing

To test the API, you can use the provided examples with cURL or any HTTP client like Postman or Insomnia. Make sure to:

1. Obtain a valid OAuth2 access token
2. Ensure your token has the required permissions
3. Use the correct base URL for your environment

## Migration

To create the database table, run the migration script:

```bash
mysql -u root -p < init-db/06-create-smart-monitoring-devices-table.sql
```

Or if using Docker:

```bash
docker exec -i viact-cmp-mysql mysql -uroot -proot < init-db/06-create-smart-monitoring-devices-table.sql
```

