/**
 * Device examples for unified devices API endpoint
 * Used in Swagger/OpenAPI documentation
 */
export const devicePushExamples = {
  AiMonitoring: {
    value: [
      {
        category4S: 'ai-monitoring',
        siteId: '1693279120646',
        cicSiteId: 438493849,
        pushAt: '2025-01-06T14:40:16+08:00',
        deviceProperties: {
          deviceSn: 'SN-8655078237',
          deviceName: 'ai-monitoring 001',
        },
        machineProperties: {
          machineType: '182',
          machineId: '139209320',
        },
        additionalProperties: {
          remark: 'this is ai-monitoring',
          streamUrl: 'https://xxxx.flv',
          locationDesc: 'the second floor',
        },
      },
    ],
  },
  ConfinedSpace: {
    value: [
      {
        category4S: 'confined-space',
        siteId: '1693279120646',
        cicSiteId: 438493849,
        pushAt: '2025-01-06T14:40:16+08:00',
        deviceProperties: {
          deviceSn: 'SN-8655078237',
          deviceName: 'confined-space 001',
          spaceName: 'space 1',
          locationType: 1,
        },
        additionalProperties: {
          remark: 'this is a confined-space',
          locationDesc: 'the second floor',
          locationUrl: 'https://xxxx.jpeg',
          planX: '15',
          planY: '30',
        },
      },
    ],
  },
  LockKey: {
    value: [
      {
        category4S: 'lock-key',
        siteId: '1693279120646',
        cicSiteId: 438493849,
        pushAt: '2025-01-06T14:40:16+08:00',
        deviceProperties: {
          deviceSn: 'SN-8655078237',
          deviceName: 'lock-key 001',
          lockType: 2,
          blnState: 1,
          locationType: 1,
        },
        additionalProperties: {
          remark: 'this is a lock-key',
          locationDesc: 'the second floor',
          locationUrl: 'https://xxxx.jpeg',
          planX: '15',
          planY: '30',
        },
      },
    ],
  },
  ScaffoldCoupler: {
    value: [
      {
        category4S: 'scaffold-coupler',
        siteId: '1693279120646',
        cicSiteId: 438493849,
        pushAt: '2025-01-06T14:40:16+08:00',
        deviceProperties: {
          deviceSn: 'SN-8655078237',
          deviceName: 'scaffold-coupler 001',
          expirationTime: '2025-01-06T14:40:16+08:00',
          deviceType: 1,
          direction: 'south',
        },
        additionalProperties: {
          remark: 'this is a scaffold-coupler',
          locationDesc: 'the second floor',
        },
      },
    ],
  },
  EPermit: {
    value: [
      {
        category4S: 'e-permit',
        siteId: '1693279120646',
        cicSiteId: 4338493849,
        epermitProperties: {
          epermitId: '8403438443',
          epermitName: 'xxx e-permit 1',
          epermitUrl: 'https://xxxxx.pdf',
          epermitStatus: 1,
          expirationTime: '2025-01-10T00:00:01+08:00',
          createTime: '2025-05-16T09:00:01+08:00',
        },
      },
    ],
  },
  SmartMonitoring: {
    value: [
      {
        category4S: 'smart-monitoring-device',
        siteId: '1693279120646',
        cicSiteId: 438493849,
        pushAt: '2025-01-06T14:40:16+08:00',
        deviceProperties: {
          deviceSn: 'SN-8655078237',
          deviceName: 'watch 001',
        },
        worker: {
          workerId: '30054722',
          workerName: 'tom',
          phone: '65460363',
        },
        additionalProperties: {
          remark: 'this is a smart watch',
        },
      },
    ],
  },
  TowerCrane: {
    value: [
      {
        category4S: 'tower-crane',
        siteId: '1693279120646',
        cicSiteId: 438493849,
        pushAt: '2025-01-06T14:40:16+08:00',
        deviceProperties: {
          deviceSn: 'SN-8655078237',
          deviceName: 'tower-crane 001',
        },
        machineProperties: {
          machineType: '182',
          machineId: '139209320',
        },
        additionalProperties: {
          remark: 'this is a tower-crane',
          streamUrl: 'https://xxxx.flv',
        },
      },
    ],
  },
  MobilePlant: {
    value: [
      {
        category4S: 'mobile-plant-operation',
        siteId: '1693279120646',
        cicSiteId: 438493849,
        pushAt: '2025-01-06T14:40:16+08:00',
        deviceProperties: {
          deviceSn: 'SN-8655078237',
          deviceName: 'mobile-plant-operation 001',
        },
        machineProperties: {
          machineType: '182',
          machineId: '139209320',
        },
        additionalProperties: {
          remark: 'this is a mobile-plant-operation',
          streamUrl: 'https://xxxx.flv',
        },
      },
    ],
  },
  Mewp: {
    value: [
      {
        category4S: 'mewp',
        siteId: '1693279120646',
        cicSiteId: 438493849,
        pushAt: '2025-01-06T14:40:16+08:00',
        deviceProperties: {
          deviceSn: 'SN-8655078237',
          deviceName: 'mewp 001',
        },
        additionalProperties: {
          remark: 'this is a mewp',
        },
      },
    ],
  },
  Others: {
    value: [
      {
        category4S: 'others',
        siteId: '1693279120646',
        cicSiteId: 438493849,
        pushAt: '2025-01-06T14:40:16+08:00',
        deviceProperties: {
          deviceSn: 'SN-8655078237',
          deviceName: 'others 001',
        },
      },
    ],
  },
  DigitalizedTracking: {
    value: [
      {
        category4S: 'digitalised-tracking-system',
        siteId: '1693279120646',
        cicSiteId: 4338493849,
        plantToolProperties: {
          machineId: '1504855704',
          machineType: '145',
          type: 1,
          deviceSn: '9125-0007',
          deviceStatus: 1,
          operators: 'zhangsan,lisi',
          entryDate: '2025-05-16',
          departureDate: '2026-05-16',
          imageUrl: 'https://xxxx.jpeg',
          model: 'DGA402',
          safeLoad: '27.82T',
          brand: 'Makita',
          voltage: 2,
          manufacturer: 'test manufacturer',
          manufactureDate: '2025-04-08',
          certificateNumber: 'c0001',
          certificateStartDate: '2025-10-08',
          certificateEndDate: '2026-10-08',
          certificateStatus: 0,
          checkStatus: 1,
          inspectorId: 4839480343,
          inspectorName: 'kris',
          createTime: '2025-05-16T09:00:01+08:00',
          creator: 'kris',
        },
        additionalProperties: {
          qrCode: '403483984',
          size: '10m',
          locationDesc: 'The second floor 204',
          operationManual: 'https://xxxx.pdf',
          remark: '251132VH4578',
        },
      },
    ],
  },
  VrTraining: {
    value: [
      {
        category4S: 'vr-training',
        siteId: '1693279120646',
        cicSiteId: 4338493849,
        trainingRecordProperties: {
          trainingId: 'vr-Training-001',
          trainingType: 1,
          trainingName: 'Safety Training',
          disclosingParty: 'Company A',
          disclosingRecipient: ['John', 'Doe'],
        },
        additionalProperties: {
          remark: '251132VH4578',
        },
      },
    ],
  },
};

export const deviceUpdateExamples = {
  AiMonitoring: {
    summary: 'Update AI Monitoring device',
    value: {
      category4S: 'ai-monitoring',
      siteId: '1693279120646',
      cicSiteId: 438493849,
      pushAt: '2025-01-06T14:40:16+08:00',
      deviceProperties: {
        deviceSn: 'SN-8655078237',
        deviceName: 'ai-monitoring 001 updated',
      },
      machineProperties: {
        machineType: '182',
        machineId: '139209320',
      },
      additionalProperties: {
        remark: 'this is ai-monitoring updated',
        streamUrl: 'https://xxxx.flv',
        locationDesc: 'the third floor',
      },
    },
  },
  ConfinedSpace: {
    summary: 'Update Confined Space device',
    value: {
      category4S: 'confined-space',
      siteId: '1693279120646',
      cicSiteId: 438493849,
      pushAt: '2025-01-06T14:40:16+08:00',
      deviceProperties: {
        deviceSn: 'SN-8655078237',
        deviceName: 'confined-space 001 updated',
        spaceName: 'space 1 updated',
        locationType: 1,
      },
      additionalProperties: {
        remark: 'this is a confined-space updated',
        locationDesc: 'the third floor',
      },
    },
  },
};
