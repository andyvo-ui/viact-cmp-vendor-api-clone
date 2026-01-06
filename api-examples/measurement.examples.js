"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.commonUnits = exports.commonMetricTypes = exports.curlExamples = exports.measurementExamples = void 0;
exports.measurementExamples = {
    smartMonitoringDevice: [
        {
            category4S: 'smart-monitoring-device',
            siteId: '1693279120646',
            cicSiteId: 438493849,
            deviceSn: 'ac0003a0550',
            pushAt: '2025-01-06T10:30:00+08:00',
            measurements: [
                {
                    metricType: 'heartRate',
                    dataType: 'number',
                    value: 120,
                    unit: '/min',
                    observedAt: '2025-01-06T10:30:00+08:00',
                },
                {
                    metricType: 'bodyTemperature',
                    dataType: 'number',
                    value: 37.2,
                    unit: 'Cel',
                    observedAt: '2025-01-06T10:30:00+08:00',
                },
                {
                    metricType: 'bloodPressure',
                    dataType: 'string',
                    value: '120/80',
                    unit: 'mmHg',
                    observedAt: '2025-01-06T10:30:00+08:00',
                },
            ],
        },
    ],
    aiMonitoring: [
        {
            category4S: 'ai-monitoring',
            siteId: '1693279120646',
            cicSiteId: 438493849,
            deviceSn: 'AI-SN-001',
            pushAt: '2025-01-06T10:30:00+08:00',
            measurements: [
                {
                    metricType: 'location',
                    dataType: 'string',
                    value: '22.3456, 114.1234',
                    unit: 'degree',
                    observedAt: '2025-01-06T10:30:00+08:00',
                },
                {
                    metricType: 'peopleCount',
                    dataType: 'integer',
                    value: 5,
                    unit: 'count',
                    observedAt: '2025-01-06T10:30:00+08:00',
                },
            ],
        },
    ],
    towerCrane: [
        {
            category4S: 'tower-crane',
            siteId: '1693279120646',
            cicSiteId: 438493849,
            deviceSn: 'TC-SN-001',
            pushAt: '2025-01-06T10:30:00+08:00',
            measurements: [
                {
                    metricType: 'windSpeed',
                    dataType: 'number',
                    value: 15.5,
                    unit: 'm/s',
                    observedAt: '2025-01-06T10:30:00+08:00',
                },
                {
                    metricType: 'load',
                    dataType: 'number',
                    value: 2500,
                    unit: 'kg',
                    observedAt: '2025-01-06T10:30:00+08:00',
                },
                {
                    metricType: 'hookHeight',
                    dataType: 'number',
                    value: 45.5,
                    unit: 'm',
                    observedAt: '2025-01-06T10:30:00+08:00',
                },
                {
                    metricType: 'rotationAngle',
                    dataType: 'number',
                    value: 180,
                    unit: 'degree',
                    observedAt: '2025-01-06T10:30:00+08:00',
                },
            ],
        },
    ],
    confinedSpace: [
        {
            category4S: 'confined-space',
            siteId: '1693279120646',
            cicSiteId: 438493849,
            deviceSn: 'CS-SN-001',
            pushAt: '2025-01-06T10:30:00+08:00',
            measurements: [
                {
                    metricType: 'oxygen',
                    dataType: 'number',
                    value: 20.9,
                    unit: '%',
                    observedAt: '2025-01-06T10:30:00+08:00',
                },
                {
                    metricType: 'temperature',
                    dataType: 'number',
                    value: 25.3,
                    unit: 'Cel',
                    observedAt: '2025-01-06T10:30:00+08:00',
                },
                {
                    metricType: 'humidity',
                    dataType: 'number',
                    value: 65,
                    unit: '%',
                    observedAt: '2025-01-06T10:30:00+08:00',
                },
                {
                    metricType: 'carbonMonoxide',
                    dataType: 'number',
                    value: 5,
                    unit: 'ppm',
                    observedAt: '2025-01-06T10:30:00+08:00',
                },
                {
                    metricType: 'hydrogenSulfide',
                    dataType: 'number',
                    value: 2,
                    unit: 'ppm',
                    observedAt: '2025-01-06T10:30:00+08:00',
                },
            ],
        },
    ],
    mobilePlantOperation: [
        {
            category4S: 'mobile-plant-operation',
            siteId: '1693279120646',
            cicSiteId: 438493849,
            deviceSn: 'MP-SN-001',
            pushAt: '2025-01-06T10:30:00+08:00',
            measurements: [
                {
                    metricType: 'engineTemp',
                    dataType: 'number',
                    value: 85.5,
                    unit: 'Cel',
                    observedAt: '2025-01-06T10:30:00+08:00',
                },
                {
                    metricType: 'fuelLevel',
                    dataType: 'number',
                    value: 75,
                    unit: '%',
                    observedAt: '2025-01-06T10:30:00+08:00',
                },
                {
                    metricType: 'hydraulicPressure',
                    dataType: 'number',
                    value: 3000,
                    unit: 'psi',
                    observedAt: '2025-01-06T10:30:00+08:00',
                },
            ],
        },
    ],
    lockKey: [
        {
            category4S: 'lock-key',
            siteId: '1693279120646',
            cicSiteId: 438493849,
            deviceSn: 'LK-SN-001',
            pushAt: '2025-01-06T10:30:00+08:00',
            measurements: [
                {
                    metricType: 'lockStatus',
                    dataType: 'string',
                    value: 'locked',
                    unit: 'status',
                    observedAt: '2025-01-06T10:30:00+08:00',
                },
                {
                    metricType: 'batteryLevel',
                    dataType: 'number',
                    value: 85,
                    unit: '%',
                    observedAt: '2025-01-06T10:30:00+08:00',
                },
            ],
        },
    ],
    scaffoldCoupler: [
        {
            category4S: 'scaffold-coupler',
            siteId: '1693279120646',
            cicSiteId: 438493849,
            deviceSn: 'SC-SN-001',
            pushAt: '2025-01-06T10:30:00+08:00',
            measurements: [
                {
                    metricType: 'torque',
                    dataType: 'number',
                    value: 45,
                    unit: 'Nm',
                    observedAt: '2025-01-06T10:30:00+08:00',
                },
                {
                    metricType: 'angle',
                    dataType: 'number',
                    value: 90,
                    unit: 'degree',
                    observedAt: '2025-01-06T10:30:00+08:00',
                },
            ],
        },
    ],
    mixedCategories: [
        {
            category4S: 'smart-monitoring-device',
            siteId: '1693279120646',
            cicSiteId: 438493849,
            deviceSn: 'SMD-001',
            pushAt: '2025-01-06T10:30:00+08:00',
            measurements: [
                {
                    metricType: 'heartRate',
                    dataType: 'number',
                    value: 75,
                    unit: '/min',
                    observedAt: '2025-01-06T10:30:00+08:00',
                },
            ],
        },
        {
            category4S: 'tower-crane',
            siteId: '1693279120646',
            cicSiteId: 438493849,
            deviceSn: 'TC-001',
            pushAt: '2025-01-06T10:30:00+08:00',
            measurements: [
                {
                    metricType: 'windSpeed',
                    dataType: 'number',
                    value: 12.3,
                    unit: 'm/s',
                    observedAt: '2025-01-06T10:30:00+08:00',
                },
            ],
        },
        {
            category4S: 'confined-space',
            siteId: '1693279120646',
            cicSiteId: 438493849,
            deviceSn: 'CS-001',
            pushAt: '2025-01-06T10:30:00+08:00',
            measurements: [
                {
                    metricType: 'oxygen',
                    dataType: 'number',
                    value: 21.0,
                    unit: '%',
                    observedAt: '2025-01-06T10:30:00+08:00',
                },
            ],
        },
    ],
    minimalRequest: [
        {
            category4S: 'smart-monitoring-device',
            cicSiteId: 438493849,
            deviceSn: 'SMD-002',
            pushAt: '2025-01-06T10:30:00+08:00',
            measurements: [
                {
                    metricType: 'heartRate',
                    dataType: 'number',
                    value: 80,
                    unit: '/min',
                    observedAt: '2025-01-06T10:30:00+08:00',
                },
            ],
        },
    ],
    siteIdOnlyRequest: [
        {
            category4S: 'ai-monitoring',
            siteId: '1693279120646',
            deviceSn: 'AI-002',
            pushAt: '2025-01-06T10:30:00+08:00',
            measurements: [
                {
                    metricType: 'location',
                    dataType: 'string',
                    value: '22.3456, 114.1234',
                    unit: 'degree',
                    observedAt: '2025-01-06T10:30:00+08:00',
                },
            ],
        },
    ],
};
exports.curlExamples = {
    smartMonitoringDevice: `
curl -X POST 'https://your-domain/api/v1/measurements' \\
  -H 'Content-Type: application/json' \\
  -H 'Authorization: Bearer YOUR_TOKEN' \\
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
        }
      ]
    }
  ]'
  `,
    towerCrane: `
curl -X POST 'https://your-domain/api/v1/measurements' \\
  -H 'Content-Type: application/json' \\
  -H 'Authorization: Bearer YOUR_TOKEN' \\
  -d '[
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
        }
      ]
    }
  ]'
  `,
    confinedSpace: `
curl -X POST 'https://your-domain/api/v1/measurements' \\
  -H 'Content-Type: application/json' \\
  -H 'Authorization: Bearer YOUR_TOKEN' \\
  -d '[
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
        }
      ]
    }
  ]'
  `,
};
exports.commonMetricTypes = {
    'smart-monitoring-device': [
        'heartRate',
        'bodyTemperature',
        'bloodPressure',
        'bloodOxygen',
        'steps',
        'calories',
        'sleepQuality',
    ],
    'ai-monitoring': ['location', 'peopleCount', 'vehicleCount', 'activityType', 'confidence'],
    'tower-crane': [
        'windSpeed',
        'load',
        'hookHeight',
        'rotationAngle',
        'radius',
        'tiltAngle',
        'vibration',
    ],
    'mobile-plant-operation': [
        'engineTemp',
        'fuelLevel',
        'hydraulicPressure',
        'speed',
        'location',
        'operatingHours',
    ],
    'confined-space': [
        'oxygen',
        'temperature',
        'humidity',
        'carbonMonoxide',
        'carbonDioxide',
        'hydrogenSulfide',
        'methane',
        'volatileOrganicCompounds',
    ],
    'lock-key': ['lockStatus', 'batteryLevel', 'accessCount', 'tamperAlert'],
    'scaffold-coupler': ['torque', 'angle', 'tension', 'vibration', 'temperature'],
};
exports.commonUnits = {
    heartRate: '/min',
    bodyTemperature: 'Cel',
    bloodPressure: 'mmHg',
    bloodOxygen: '%',
    windSpeed: 'm/s',
    load: 'kg',
    hookHeight: 'm',
    rotationAngle: 'degree',
    oxygen: '%',
    temperature: 'Cel',
    humidity: '%',
    carbonMonoxide: 'ppm',
    hydrogenSulfide: 'ppm',
    torque: 'Nm',
    angle: 'degree',
    engineTemp: 'Cel',
    fuelLevel: '%',
    hydraulicPressure: 'psi',
    batteryLevel: '%',
};
//# sourceMappingURL=measurement.examples.js.map