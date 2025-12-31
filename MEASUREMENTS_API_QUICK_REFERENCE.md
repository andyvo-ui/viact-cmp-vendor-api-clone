# Measurements API Quick Reference

## Endpoint

```
POST /api/v1/measurements
```

## Authentication

Bearer Token (OAuth2)

```bash
Authorization: Bearer <your-token>
```

## Request Format

```json
[
  {
    "category4S": "smart-monitoring-device",
    "siteId": "string",
    "cicSiteId": 123456,
    "deviceSn": "string",
    "pushAt": "ISO-8601 timestamp",
    "measurements": [
      {
        "metricType": "string",
        "dataType": "number|string|integer",
        "value": "any",
        "unit": "string",
        "observedAt": "ISO-8601 timestamp"
      }
    ]
  }
]
```

## Response Format

### Success (200 OK)
```json
{
  "code": 10000,
  "msg": "success"
}
```

### Error (400 Bad Request)
```json
{
  "statusCode": 400,
  "message": "Error description",
  "error": "Bad Request"
}
```

## Supported Categories

| category4S | Description |
|------------|-------------|
| `smart-monitoring-device` | Smart monitoring devices (wearables, sensors) |
| `ai-monitoring` | AI monitoring systems |
| `tower-crane` | Tower crane monitoring |
| `mobile-plant-operation` | Mobile plant equipment |
| `confined-space` | Confined space monitoring |
| `lock-key` | Lock and key systems |
| `scaffold-coupler` | Scaffold coupler monitoring |

## Examples

### Smart Monitoring Device (Wearable)

```bash
curl -X POST https://your-domain/api/v1/measurements \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '[
    {
      "category4S": "smart-monitoring-device",
      "siteId": "1693279120646",
      "cicSiteId": 438493849,
      "deviceSn": "ac0003a0550",
      "pushAt": "2025-01-06T10:30:00+08:00",
      "measurements": [
        {
          "metricType": "heartRate",
          "dataType": "number",
          "value": 120,
          "unit": "/min",
          "observedAt": "2025-01-06T10:30:00+08:00"
        },
        {
          "metricType": "bodyTemperature",
          "dataType": "number",
          "value": 37.2,
          "unit": "Cel",
          "observedAt": "2025-01-06T10:30:00+08:00"
        }
      ]
    }
  ]'
```

### AI Monitoring

```json
[
  {
    "category4S": "ai-monitoring",
    "siteId": "1693279120646",
    "deviceSn": "AI-SN-001",
    "pushAt": "2025-01-06T10:30:00+08:00",
    "measurements": [
      {
        "metricType": "location",
        "dataType": "string",
        "value": "22.3456, 114.1234",
        "unit": "degree",
        "observedAt": "2025-01-06T10:30:00+08:00"
      }
    ]
  }
]
```

### Tower Crane

```json
[
  {
    "category4S": "tower-crane",
    "siteId": "1693279120646",
    "deviceSn": "TC-SN-001",
    "pushAt": "2025-01-06T10:30:00+08:00",
    "measurements": [
      {
        "metricType": "windSpeed",
        "dataType": "number",
        "value": 15.5,
        "unit": "m/s",
        "observedAt": "2025-01-06T10:30:00+08:00"
      },
      {
        "metricType": "load",
        "dataType": "number",
        "value": 2500,
        "unit": "kg",
        "observedAt": "2025-01-06T10:30:00+08:00"
      }
    ]
  }
]
```

### Confined Space

```json
[
  {
    "category4S": "confined-space",
    "siteId": "1693279120646",
    "deviceSn": "CS-SN-001",
    "pushAt": "2025-01-06T10:30:00+08:00",
    "measurements": [
      {
        "metricType": "oxygen",
        "dataType": "number",
        "value": 20.9,
        "unit": "%",
        "observedAt": "2025-01-06T10:30:00+08:00"
      },
      {
        "metricType": "temperature",
        "dataType": "number",
        "value": 25.3,
        "unit": "Cel",
        "observedAt": "2025-01-06T10:30:00+08:00"
      }
    ]
  }
]
```

### Mobile Plant Operation

```json
[
  {
    "category4S": "mobile-plant-operation",
    "siteId": "1693279120646",
    "deviceSn": "MP-SN-001",
    "pushAt": "2025-01-06T10:30:00+08:00",
    "measurements": [
      {
        "metricType": "engineTemp",
        "dataType": "number",
        "value": 85.5,
        "unit": "Cel",
        "observedAt": "2025-01-06T10:30:00+08:00"
      }
    ]
  }
]
```

## Field Descriptions

### Top-Level Fields

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `category4S` | string | Yes | Device category type (see supported categories) |
| `siteId` | string | Yes* | Site identifier (*either siteId or cicSiteId required) |
| `cicSiteId` | number | Yes* | CIC Site identifier (*either siteId or cicSiteId required) |
| `deviceSn` | string | Yes | Device serial number (must exist in system) |
| `pushAt` | string | Yes | Push timestamp in ISO 8601 format |
| `measurements` | array | Yes | Array of measurement items (at least 1 required) |

### Measurement Item Fields

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `metricType` | string | Yes | Type of measurement (e.g., heartRate, temperature) |
| `dataType` | string | Yes | Data type: `number`, `string`, or `integer` |
| `value` | any | Yes | Measurement value (type should match dataType) |
| `unit` | string | Yes | Unit of measurement (e.g., /min, Cel, %) |
| `observedAt` | string | Yes | Observation timestamp in ISO 8601 format |

## Common Units

| Metric Type | Common Units |
|-------------|--------------|
| Heart Rate | `/min` (beats per minute) |
| Temperature | `Cel` (Celsius), `Fah` (Fahrenheit) |
| Oxygen Level | `%` (percentage) |
| Wind Speed | `m/s` (meters per second) |
| Load/Weight | `kg` (kilograms), `T` (tons) |
| Location | `degree` (latitude/longitude) |

## Validation Rules

1. **Category Validation**
   - `category4S` must be one of the supported categories
   - Unsupported categories will return 400 error

2. **Site Validation**
   - At least one of `siteId` or `cicSiteId` must be provided
   - Site must exist in the system

3. **Device Validation**
   - Device with given `deviceSn` must exist in the system
   - Device must belong to the specified site

4. **Measurement Array**
   - Must contain at least 1 measurement item
   - Each measurement item must have all required fields

5. **Timestamp Format**
   - Must be valid ISO 8601 format
   - Example: `2025-01-06T10:30:00+08:00`

## Error Responses

### Invalid Category
```json
{
  "statusCode": 400,
  "message": "Unsupported category4S: invalid-category",
  "error": "Bad Request"
}
```

### Invalid Device
```json
{
  "statusCode": 400,
  "message": "Invalid deviceSn(s): ac0003a0550. Please ensure all deviceSns exist in the system.",
  "error": "Bad Request"
}
```

### Invalid Site
```json
{
  "statusCode": 400,
  "message": "Invalid siteId(s): 1693279120646",
  "error": "Bad Request"
}
```

### Missing Required Fields
```json
{
  "statusCode": 400,
  "message": [
    "category4S should not be empty",
    "deviceSn should not be empty",
    "measurements must contain at least 1 elements"
  ],
  "error": "Bad Request"
}
```

## Best Practices

1. **Batch Measurements**: Include multiple measurement items in a single request when they occur at the same time
2. **Error Handling**: Always check the response code and handle errors appropriately
3. **Timestamp Precision**: Use consistent timezone and include timezone offset
4. **Device Registration**: Ensure devices are registered before pushing measurements
5. **Site Association**: Verify site IDs before pushing data

## Rate Limiting

Please refer to **Appendix L. Rate Limiting Table** in the API specification for rate limit details.

## Related APIs

- **POST /devices** - Register/update device information
- **GET /measurementTypes/{category4S}/measurements** - Query measurements by category

## Support

For issues or questions, please contact the CMP Provider team.

