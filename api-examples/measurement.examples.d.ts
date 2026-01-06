export declare const measurementExamples: {
    smartMonitoringDevice: {
        category4S: string;
        siteId: string;
        cicSiteId: number;
        deviceSn: string;
        pushAt: string;
        measurements: ({
            metricType: string;
            dataType: string;
            value: number;
            unit: string;
            observedAt: string;
        } | {
            metricType: string;
            dataType: string;
            value: string;
            unit: string;
            observedAt: string;
        })[];
    }[];
    aiMonitoring: {
        category4S: string;
        siteId: string;
        cicSiteId: number;
        deviceSn: string;
        pushAt: string;
        measurements: ({
            metricType: string;
            dataType: string;
            value: string;
            unit: string;
            observedAt: string;
        } | {
            metricType: string;
            dataType: string;
            value: number;
            unit: string;
            observedAt: string;
        })[];
    }[];
    towerCrane: {
        category4S: string;
        siteId: string;
        cicSiteId: number;
        deviceSn: string;
        pushAt: string;
        measurements: {
            metricType: string;
            dataType: string;
            value: number;
            unit: string;
            observedAt: string;
        }[];
    }[];
    confinedSpace: {
        category4S: string;
        siteId: string;
        cicSiteId: number;
        deviceSn: string;
        pushAt: string;
        measurements: {
            metricType: string;
            dataType: string;
            value: number;
            unit: string;
            observedAt: string;
        }[];
    }[];
    mobilePlantOperation: {
        category4S: string;
        siteId: string;
        cicSiteId: number;
        deviceSn: string;
        pushAt: string;
        measurements: {
            metricType: string;
            dataType: string;
            value: number;
            unit: string;
            observedAt: string;
        }[];
    }[];
    lockKey: {
        category4S: string;
        siteId: string;
        cicSiteId: number;
        deviceSn: string;
        pushAt: string;
        measurements: ({
            metricType: string;
            dataType: string;
            value: string;
            unit: string;
            observedAt: string;
        } | {
            metricType: string;
            dataType: string;
            value: number;
            unit: string;
            observedAt: string;
        })[];
    }[];
    scaffoldCoupler: {
        category4S: string;
        siteId: string;
        cicSiteId: number;
        deviceSn: string;
        pushAt: string;
        measurements: {
            metricType: string;
            dataType: string;
            value: number;
            unit: string;
            observedAt: string;
        }[];
    }[];
    mixedCategories: {
        category4S: string;
        siteId: string;
        cicSiteId: number;
        deviceSn: string;
        pushAt: string;
        measurements: {
            metricType: string;
            dataType: string;
            value: number;
            unit: string;
            observedAt: string;
        }[];
    }[];
    minimalRequest: {
        category4S: string;
        cicSiteId: number;
        deviceSn: string;
        pushAt: string;
        measurements: {
            metricType: string;
            dataType: string;
            value: number;
            unit: string;
            observedAt: string;
        }[];
    }[];
    siteIdOnlyRequest: {
        category4S: string;
        siteId: string;
        deviceSn: string;
        pushAt: string;
        measurements: {
            metricType: string;
            dataType: string;
            value: string;
            unit: string;
            observedAt: string;
        }[];
    }[];
};
export declare const curlExamples: {
    smartMonitoringDevice: string;
    towerCrane: string;
    confinedSpace: string;
};
export declare const commonMetricTypes: {
    'smart-monitoring-device': string[];
    'ai-monitoring': string[];
    'tower-crane': string[];
    'mobile-plant-operation': string[];
    'confined-space': string[];
    'lock-key': string[];
    'scaffold-coupler': string[];
};
export declare const commonUnits: {
    heartRate: string;
    bodyTemperature: string;
    bloodPressure: string;
    bloodOxygen: string;
    windSpeed: string;
    load: string;
    hookHeight: string;
    rotationAngle: string;
    oxygen: string;
    temperature: string;
    humidity: string;
    carbonMonoxide: string;
    hydrogenSulfide: string;
    torque: string;
    angle: string;
    engineTemp: string;
    fuelLevel: string;
    hydraulicPressure: string;
    batteryLevel: string;
};
