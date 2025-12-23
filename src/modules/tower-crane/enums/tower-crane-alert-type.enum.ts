/**
 * Tower Crane Alert Types
 * API 15.3HW-TC-003 Push alerts data
 */
export enum TowerCraneAlertType {
  PEOPLE_IN_LIFTING_RANGE = 1,
  INSUFFICIENT_TIME_FOR_LIFTING_PREPARATION = 2,
  INSUFFICIENT_LIFTING_PREPARATION_HEIGHT = 3,
  LIFTING_HEIGHT_EXCEEDS_LIMIT = 4,
  OTHERS = 5,
}

/**
 * Human-readable labels for Tower Crane Alert Types
 */
export const TowerCraneAlertTypeLabels: Record<TowerCraneAlertType, string> = {
  [TowerCraneAlertType.PEOPLE_IN_LIFTING_RANGE]: 'There are people in the lifting range',
  [TowerCraneAlertType.INSUFFICIENT_TIME_FOR_LIFTING_PREPARATION]:
    'Insufficient time for lifting preparation',
  [TowerCraneAlertType.INSUFFICIENT_LIFTING_PREPARATION_HEIGHT]:
    'Insufficient lifting preparation height',
  [TowerCraneAlertType.LIFTING_HEIGHT_EXCEEDS_LIMIT]: 'Lifting height exceeds the limit',
  [TowerCraneAlertType.OTHERS]: 'Others',
};
