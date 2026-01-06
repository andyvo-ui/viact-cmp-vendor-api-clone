"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.alertExamples = void 0;
exports.alertExamples = {
    SmartMonitoringDevice: {
        value: [
            {
                category4S: 'smart-monitoring-device',
                siteId: 'CIC_SP1',
                cicSiteId: 1,
                deviceSn: '868655077658237',
                pushAt: '2025-01-06T14:40:16+08:00',
                alertProperties: {
                    alertId: '30284930284',
                    alertStatus: 0,
                    alertType: 'abnormal-body-temperature',
                    alertLevel: 0,
                    alertMessage: {
                        'en-HK': 'Abnormal body temperature',
                        'zh-HK': '異常體溫',
                        'zh-CN': '异常体温',
                    },
                    alertTime: '2025-01-06T14:40:16+08:00',
                    alertNum: 40,
                },
                additionalProperties: {
                    imageUrl: 'https://xxxx.jpeg',
                    notifyRecipient: {
                        name: 'Mike',
                        phone: '65460369',
                    },
                    triggerPersonnel: {
                        id: 'W1001',
                        name: 'Iris',
                    },
                },
            },
        ],
    },
    AiMonitoring: {
        value: [
            {
                category4S: 'ai-monitoring',
                siteId: 'CIC_SP1',
                cicSiteId: 1,
                deviceSn: '868655077658237',
                pushAt: '2025-01-06T14:40:16+08:00',
                alertProperties: {
                    alertId: '30284930285',
                    alertStatus: 0,
                    alertType: 'smoking-behaviour',
                    alertLevel: 1,
                    alertMessage: {
                        'en-HK': 'Smoking behaviour detected',
                        'zh-HK': '檢測到吸煙行為',
                        'zh-CN': '检测到吸烟行为',
                    },
                    alertTime: '2025-01-06T14:40:16+08:00',
                },
                additionalProperties: {
                    imageUrl: 'https://xxxx.jpeg',
                    notifyRecipient: {
                        StaffID: '5743763',
                        name: 'Mike',
                        phone: '65460369',
                    },
                    triggerPersonnel: {
                        id: 'W1001',
                        name: 'Iris',
                    },
                },
            },
        ],
    },
    ConfinedSpace: {
        value: [
            {
                category4S: 'confined-space',
                siteId: 'CIC_SP1',
                cicSiteId: 1,
                deviceSn: 'ac0003a0456',
                pushAt: '2025-01-05T05:15:37+08:00',
                alertProperties: {
                    alertId: '4304984343',
                    alertStatus: 0,
                    alertType: 'humidity',
                    alertLevel: 0,
                    alertMessage: {
                        'en-HK': 'Humidity Alert',
                        'zh-HK': '濕度警報',
                        'zh-CN': '湿度警报',
                    },
                    alertTime: '2025-01-05T05:15:37+08:00',
                    alertNum: 296.0,
                },
                additionalProperties: {
                    notifyRecipient: {
                        StaffID: '5743763',
                        name: 'Mike',
                        phone: '65460369',
                    },
                },
            },
        ],
    },
    LockKey: {
        value: [
            {
                category4S: 'lock-key',
                siteId: 'CIC_SP1',
                cicSiteId: 1,
                deviceSn: 'HCMJAE91J00061266',
                pushAt: '2025-04-21T15:41:43+08:00',
                alertProperties: {
                    alertId: '434803328403',
                    alertStatus: 0,
                    alertType: 'low-battery',
                    alertLevel: 0,
                    alertMessage: {
                        'en-HK': 'Low battery power',
                        'zh-HK': '低電量',
                        'zh-CN': '低电量',
                    },
                    alertTime: '2025-04-21T15:41:43+08:00',
                },
                additionalProperties: {
                    notifyRecipient: {
                        StaffID: '5743763',
                        name: 'Mike',
                        phone: '65460369',
                    },
                },
            },
        ],
    },
    ScaffoldCoupler: {
        value: [
            {
                category4S: 'scaffold-coupler',
                siteId: 'CIC_SP1',
                cicSiteId: 1,
                deviceSn: 'SCF-0001',
                pushAt: '2025-01-10T15:41:43+08:00',
                alertProperties: {
                    alertId: 'SCF-ALERT-0001',
                    alertStatus: 0,
                    alertType: '1',
                    alertLevel: 0,
                    alertMessage: {
                        'en-HK': 'Scaffold coupler alert',
                        'zh-HK': '腳手架扣件警報',
                        'zh-CN': '脚手架扣件警报',
                    },
                    alertTime: '2025-01-10T15:41:43+08:00',
                },
                additionalProperties: {
                    notifyRecipient: {
                        StaffID: '5743763',
                        name: 'Mike',
                        phone: '65460369',
                    },
                },
            },
        ],
    },
    EPermit: {
        value: [
            {
                category4S: 'e-permit',
                siteId: 'CIC_SP1',
                cicSiteId: 1,
                deviceSn: '8403438443',
                pushAt: '2025-01-10T15:41:43+08:00',
                alertProperties: {
                    alertId: '434803328403',
                    alertStatus: 0,
                    alertType: '1',
                    alertLevel: 0,
                    alertMessage: {
                        'en-HK': 'E-Permit expiring soon',
                        'zh-HK': '電子許可證即將到期',
                        'zh-CN': '电子许可证即将到期',
                    },
                    alertTime: '2025-01-10T15:41:43+08:00',
                },
                additionalProperties: {
                    notifyRecipient: {
                        StaffID: '5743763',
                        name: 'Mike',
                        phone: '65460369',
                    },
                },
            },
        ],
    },
    MobilePlant: {
        value: [
            {
                category4S: 'mobile-plant-operation',
                siteId: 'CIC_SP1',
                cicSiteId: 1,
                deviceSn: 'MP-SN-001',
                pushAt: '2025-04-21T15:41:43+08:00',
                alertProperties: {
                    alertId: '434803328403',
                    alertStatus: 0,
                    alertType: '1',
                    alertLevel: 1,
                    alertMessage: {
                        'en-HK': 'Too close distance warning',
                        'zh-HK': '距離過近警告',
                        'zh-CN': '距离过近警告',
                    },
                    alertTime: '2025-04-21T15:41:43+08:00',
                },
                additionalProperties: {
                    imageUrl: 'https://example.com/alert-image.jpeg',
                    notifyRecipient: {
                        StaffID: '5743763',
                        name: 'Mike',
                        phone: '65460369',
                    },
                    triggerPersonnel: {
                        id: 'W1001',
                        name: 'Jack',
                    },
                },
            },
        ],
    },
    TowerCrane: {
        value: [
            {
                category4S: 'tower-crane',
                siteId: 'CIC_SP1',
                cicSiteId: 1,
                deviceSn: 'HCMJAE91J00061266',
                pushAt: '2025-04-21T15:41:43+08:00',
                alertProperties: {
                    alertId: '434803328403',
                    alertStatus: 0,
                    alertType: '1',
                    alertLevel: 0,
                    alertMessage: {
                        'en-HK': 'There are people in the lifting range',
                        'zh-HK': '起重範圍內有人員',
                        'zh-CN': '起重范围内有人员',
                    },
                    alertTime: '2025-04-21T15:41:43+08:00',
                },
                additionalProperties: {
                    imageUrl: 'https://xxxx.jpeg',
                    notifyRecipient: {
                        StaffID: '5743763',
                        name: 'Mike',
                        phone: '65460369',
                    },
                    triggerPersonnel: {
                        id: 'W1001',
                        name: 'Jack',
                    },
                },
            },
        ],
    },
    Mewp: {
        value: [
            {
                category4S: 'mewp',
                siteId: 'CIC_SP1',
                cicSiteId: 1,
                deviceSn: 'MEWP-SN-001',
                pushAt: '2025-01-10T15:41:43+08:00',
                alertProperties: {
                    alertId: '434803328403',
                    alertStatus: 0,
                    alertType: '1',
                    alertLevel: 0,
                    alertMessage: {
                        'en-HK': 'MEWP alert',
                        'zh-HK': '移動式升降工作平台警報',
                        'zh-CN': '移动式升降工作平台警报',
                    },
                    alertTime: '2025-01-10T15:41:43+08:00',
                },
                additionalProperties: {
                    notifyRecipient: {
                        StaffID: '5743763',
                        name: 'Mike',
                        phone: '65460369',
                    },
                },
            },
        ],
    },
    DigitalTracking: {
        value: [
            {
                category4S: 'digitalised-tracking-system',
                siteId: 'CIC_SP1',
                cicSiteId: 1,
                deviceSn: '9125-0007',
                pushAt: '2025-01-10T15:41:43+08:00',
                alertProperties: {
                    alertId: '434803328403',
                    alertStatus: 0,
                    alertType: '1',
                    alertLevel: 0,
                    alertMessage: {
                        'en-HK': 'Digital tracking alert',
                        'zh-HK': '數碼追蹤警報',
                        'zh-CN': '数码追踪警报',
                    },
                    alertTime: '2025-01-10T15:41:43+08:00',
                },
                additionalProperties: {
                    notifyRecipient: {
                        StaffID: '5743763',
                        name: 'Mike',
                        phone: '65460369',
                    },
                },
            },
        ],
    },
};
//# sourceMappingURL=alert.examples.js.map