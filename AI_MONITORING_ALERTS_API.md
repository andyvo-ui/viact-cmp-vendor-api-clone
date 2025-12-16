# AI Monitoring Alerts API

## Overview

The AI Monitoring Alerts API (17.3HW-AC-003) receives real-time alerts from AI-powered driver monitoring systems, capturing dangerous behaviours like fatigue, phone use, and smoking. It processes structured incident reports with severity levels (0-2), timestamps, and optional visual evidence (photos/videos). The system supports multilingual alerts (EN/SC/TC) for international fleets.

## Table of Contents

1. [API Endpoint](#api-endpoint)
2. [Alert Types](#alert-types)
3. [Request Format](#request-format)
4. [Response Format](#response-format)
5. [Examples](#examples)
6. [Database Schema](#database-schema)
7. [Error Handling](#error-handling)

---

## API Endpoint

### Push Alerts Data

**Path:** `POST /api/v1.0.0/measurementTypes/AI_Monitoring/alerts`

**Description:** Create or insert AI Monitoring alert data in batch. This endpoint accepts an array of alert objects.

**Authentication:** Bearer Token (OAuth 2.0)

---

## Alert Types

The following alert types are supported (1-17):

| Alert Type | Value | Description |
|------------|-------|-------------|
| FATIGUED_DRIVING | 1 | Fatigued driving |
| NO_DRIVER | 2 | No driver |
| MAKING_OR_RECEIVING_PHONE_CALLS | 3 | Making or receiving phone calls |
| SMOKING_BEHAVIOUR | 4 | Smoking behaviour |
| DISTRACTED_DRIVING | 5 | Distracted driving |
| NOT_WEARING_SAFETY_HELMET | 6 | Not wearing a safety helmet |
| NOT_WEARING_REFLECTIVE_VEST | 7 | Not wearing a reflective vest |
| OPEN_FLAME | 8 | Open flame |
| OPEN_SMOKE | 9 | Open smoke |
| RESTRICTED_AREA | 10 | Restricted area |
| MECHANICAL_APPROACH | 11 | Mechanical approach |
| EDGE_DANGEROUS_AREA | 12 | Edge dangerous area |
| LIFTING_AREA | 13 | Lifting area |
| MACHINERY_SPEEDING | 14 | Machinery speeding |
| NOT_WEARING_SAFETY_BELT | 15 | Not wearing a safety belt |
| LIFTING_HEIGHT_EXCEEDING_LIMIT | 16 | Lifting height exceeding the authorized limit |
| OTHERS | 17 | Others |

---

## Request Format

### Request Body

The request body must be a **JSON array** of alert objects.

### Alert Object Schema

| Parameter | Type | Required | Description | Example |
|-----------|------|----------|-------------|---------|
| `siteId` | String | Yes* | Site ID | `"1696483888072"` |
| `cicSiteId` | Long | Yes* | CIC Site ID | `54548493849` |
| `deviceSn` | String | Yes | Device Serial Number | `"HCMJAE91J00061266"` |
| `pushTime` | String | Yes | Push Time (ISO 8601) | `"2025-04-21T15:41:43+08:00"` |
| `alertId` | String | Yes | The unique number of the alert | `"434803328403"` |
| `alertLevel` | Integer | Yes | Alert Level (0-Notification, 1-Major, 2-Critical) | `0` |
| `alertTime` | String | Yes | Alert Time (ISO 8601) | `"2025-04-21T15:41:43+08:00"` |
| `alertType` | Integer | Yes | Type of alert (1-17) | `4` |
| `alertMessage` | Object | Yes | Alert Message Object (multilingual) | See below |
| `metadata` | Object | No | Optional metadata | See below |

**Note:** Either `siteId` or `cicSiteId` is required (at least one must be provided).

### Alert Message Object

| Parameter | Type | Required | Description | Example |
|-----------|------|----------|-------------|---------|
| `en-HK` | String | Yes | Alert message in English (Hong Kong) | `"smoking behaviour"` |
| `zh-HK` | String | Yes | Alert message in Traditional Chinese (Hong Kong) | `"抽烟行爲"` |
| `zh-CN` | String | Yes | Alert message in Simplified Chinese (China) | `"抽烟行为"` |

### Metadata Object

| Parameter | Type | Required | Description | Example |
|-----------|------|----------|-------------|---------|
| `notifyRecipient` | Object | No | Notify Recipient (name, phone, StaffID) | See below |
| `triggerPersonnel` | String | No | The person who triggered the alert | `"Jack"` |
| `imageUrl` | String | No | Picture URL of alert (jpeg/jpg/png) | `"https://xxxx.jpeg"` |

### Notify Recipient Object

| Parameter | Type | Required | Description | Example |
|-----------|------|----------|-------------|---------|
| `StaffID` | String | No | Staff ID | `"5743763"` |
| `name` | String | No | Notify Recipient's name | `"Mike"` |
| `phone` | String | No | Notify Recipient's phone number | `"65460369"` |

---

## Response Format

### Success Response

**HTTP Status Code:** 200 OK

```json
{
  "code": 10000,
  "msg": "success"
}
```

### Error Response

**HTTP Status Code:** 400 Bad Request

```json
{
  "statusCode": 400,
  "message": "Error description",
  "error": "Bad Request"
}
```

---

## Examples

### Example 1: Single Alert - Smoking Behaviour

```bash
curl -X POST http://localhost:3000/api/v1.0.0/measurementTypes/AI_Monitoring/alerts \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -d '[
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
  ]'
```

### Example 2: Multiple Alerts - Batch

```bash
curl -X POST http://localhost:3000/api/v1.0.0/measurementTypes/AI_Monitoring/alerts \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -d '[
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
      }
    },
    {
      "siteId": "1696483888072",
      "cicSiteId": 54548493849,
      "deviceSn": "HCMJAE91J00061267",
      "pushTime": "2025-04-21T16:30:00+08:00",
      "alertId": "434803328404",
      "alertLevel": 1,
      "alertTime": "2025-04-21T16:30:00+08:00",
      "alertType": 1,
      "alertMessage": {
        "en-HK": "Fatigued driving",
        "zh-HK": "疲劳驾驶",
        "zh-CN": "疲劳驾驶"
      },
      "metadata": {
        "notifyRecipient": {
          "StaffID": "5743764",
          "name": "John",
          "phone": "65460370"
        },
        "triggerPersonnel": "Sarah",
        "imageUrl": "https://example.com/alert2.jpeg"
      }
    }
  ]'
```

### Example 3: Using Only cicSiteId

```json
[
  {
    "cicSiteId": 54548493849,
    "deviceSn": "HCMJAE91J00061266",
    "pushTime": "2025-04-21T15:41:43+08:00",
    "alertId": "434803328403",
    "alertLevel": 2,
    "alertTime": "2025-04-21T15:41:43+08:00",
    "alertType": 15,
    "alertMessage": {
      "en-HK": "Not wearing a safety belt",
      "zh-HK": "未繫安全帶",
      "zh-CN": "未系安全带"
    }
  }
]
```

### JavaScript Example

```javascript
const pushAiAlerts = async (alerts) => {
  const response = await fetch('http://localhost:3000/api/v1.0.0/measurementTypes/AI_Monitoring/alerts', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${YOUR_ACCESS_TOKEN}`
    },
    body: JSON.stringify(alerts)
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(`Failed to push alerts: ${error.message}`);
  }

  const result = await response.json();
  return result;
};

// Usage
const alerts = [
  {
    siteId: "1696483888072",
    cicSiteId: 54548493849,
    deviceSn: "HCMJAE91J00061266",
    pushTime: "2025-04-21T15:41:43+08:00",
    alertId: "434803328403",
    alertLevel: 0,
    alertTime: "2025-04-21T15:41:43+08:00",
    alertType: 4,
    alertMessage: {
      "en-HK": "smoking behaviour",
      "zh-HK": "抽烟行爲",
      "zh-CN": "抽烟行为"
    },
    metadata: {
      notifyRecipient: {
        StaffID: "5743763",
        name: "Mike",
        phone: "65460369"
      },
      triggerPersonnel: "Jack",
      imageUrl: "https://xxxx.jpeg"
    }
  }
];

try {
  const result = await pushAiAlerts(alerts);
  console.log('Success:', result);
} catch (error) {
  console.error('Error:', error.message);
}
```

### Python Example

```python
import requests
import json
from datetime import datetime

def push_ai_alerts(alerts, access_token):
    url = 'http://localhost:3000/api/v1.0.0/measurementTypes/AI_Monitoring/alerts'
    headers = {
        'Content-Type': 'application/json',
        'Authorization': f'Bearer {access_token}'
    }
    
    response = requests.post(url, headers=headers, json=alerts)
    
    if response.status_code != 200:
        raise Exception(f'Failed to push alerts: {response.json()}')
    
    return response.json()

# Usage
alerts = [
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

try:
    result = push_ai_alerts(alerts, YOUR_ACCESS_TOKEN)
    print('Success:', result)
except Exception as e:
    print('Error:', str(e))
```

---

## Database Schema

### Table: `ai_monitoring_device_alerts`

| Column | Type | Description |
|--------|------|-------------|
| `id` | INT (PK, Auto) | Auto-incrementing ID |
| `siteId` | VARCHAR(255) | Site ID |
| `cicSiteId` | BIGINT | CIC Site ID (nullable) |
| `deviceSn` | VARCHAR(255) | Device Serial Number |
| `pushTime` | DATETIME | Push Time (ISO 8601) |
| `alertId` | VARCHAR(255) (UNIQUE) | The unique number of the alert |
| `alertType` | INT | Alert Type (1-17) |
| `alertLevel` | INT | Alert Level (0-2) |
| `alertMessage` | JSON | Alert message object with multilingual support |
| `alertTime` | DATETIME | Alert Time (ISO 8601) |
| `metadata` | JSON | Optional metadata |
| `createdAt` | DATETIME | Record creation timestamp |
| `updatedAt` | DATETIME | Record update timestamp |

### Indexes

- Primary Key: `id`
- Unique Index: `idx_ai_alert_id` (alertId)
- Index: `idx_ai_alert_device_sn` (deviceSn)
- Index: `idx_ai_alert_site_id` (siteId)
- Index: `idx_ai_alert_cic_site_id` (cicSiteId)
- Index: `idx_ai_alert_push_time` (pushTime)
- Index: `idx_ai_alert_time` (alertTime)
- Index: `idx_ai_alert_type` (alertType)
- Index: `idx_ai_alert_level` (alertLevel)
- Composite Index: `idx_ai_device_sn_alert_time` (deviceSn, alertTime)

---

## Error Handling

### Common Errors

#### 1. Missing Required Field

**Error Response:**
```json
{
  "statusCode": 400,
  "message": "Either siteId or cicSiteId is required",
  "error": "Bad Request"
}
```

#### 2. Invalid Organization

**Error Response:**
```json
{
  "statusCode": 400,
  "message": "Invalid siteId: SITE-999. Please ensure the siteId exists in the organizations table.",
  "error": "Bad Request"
}
```

#### 3. Duplicate Alert ID

**Error Response:**
```json
{
  "statusCode": 400,
  "message": "Alert with alertId 434803328403 already exists",
  "error": "Bad Request"
}
```

#### 4. Invalid Date Format

**Error Response:**
```json
{
  "statusCode": 400,
  "message": "Invalid pushTime format. Must be ISO 8601 format",
  "error": "Bad Request"
}
```

#### 5. Invalid Alert Type

**Error Response:**
```json
{
  "statusCode": 400,
  "message": "alertType must be a valid enum value",
  "error": "Bad Request"
}
```

#### 6. Invalid Alert Level

**Error Response:**
```json
{
  "statusCode": 400,
  "message": "alertLevel must not be less than 0",
  "error": "Bad Request"
}
```

#### 7. Empty Array

**Error Response:**
```json
{
  "statusCode": 400,
  "message": "Request body must be a non-empty array of alerts",
  "error": "Bad Request"
}
```

---

## Notes

1. **Device Validation:** Unlike smart monitoring alerts, AI monitoring alerts do NOT require the deviceSn to exist in the `ai_monitoring_devices` table. Alerts can be pushed before devices are registered.

2. **Organization Validation:** Both `siteId` and `cicSiteId` (if provided) are validated against the `organizations` table to ensure they exist.

3. **Alert ID Uniqueness:** Each `alertId` must be unique across all alerts. Duplicate `alertId` values will be rejected.

4. **Batch Processing:** Multiple alerts can be pushed in a single request. All validation is performed before any alert is inserted to ensure data consistency.

5. **Timestamps:** All timestamps must be in ISO 8601 format (e.g., `2025-04-21T15:41:43+08:00`).

6. **Multilingual Support:** All alert messages must include translations in English (en-HK), Traditional Chinese (zh-HK), and Simplified Chinese (zh-CN).

7. **Database Indexing:** The table is indexed by `deviceSn`, `siteId`, and `cicSiteId` for efficient querying and data retrieval.

---

## Related APIs

- [AI Monitoring Devices API](./AI_MONITORING_DEVICES_API.md) - 17.1HW-AC-001 Push devices data
- [Organizations API](./ORGANIZATIONS_API.md) - Organization management
- [Smart Monitoring Alerts API](./SMART_MONITORING_DEVICES_API.md) - Similar alert system for smart monitoring devices

