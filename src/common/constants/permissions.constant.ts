export const RESOURCES = {
  SMARTWATCH: 'smartwatch',
  ORGANIZATIONS: 'organizations',
} as const;

export const PERMISSIONS = {
  SMARTWATCH: {
    READ: `${RESOURCES.SMARTWATCH}:read`,
    CREATE: `${RESOURCES.SMARTWATCH}:create`,
    UPDATE: `${RESOURCES.SMARTWATCH}:update`,
    DELETE: `${RESOURCES.SMARTWATCH}:delete`,
  },
  ORGANIZATIONS: {
    READ: `${RESOURCES.ORGANIZATIONS}:read`,
    CREATE: `${RESOURCES.ORGANIZATIONS}:create`,
    UPDATE: `${RESOURCES.ORGANIZATIONS}:update`,
    DELETE: `${RESOURCES.ORGANIZATIONS}:delete`,
  },
} as const;

export type ResourceKey = keyof typeof RESOURCES;

// Union of all permission literal values
export type PermissionValue =
  | (typeof PERMISSIONS.SMARTWATCH)[keyof typeof PERMISSIONS.SMARTWATCH]
  | (typeof PERMISSIONS.ORGANIZATIONS)[keyof typeof PERMISSIONS.ORGANIZATIONS];

// NOTE:
// We intentionally widen the literal union for DEFAULT_PERMISSIONS/ALL_PERMISSIONS
// using an intermediate helper function to avoid overly narrow inferred tuple types
// that can confuse some tooling/linters.

const buildPermissionList = (values: PermissionValue[]): PermissionValue[] => values;

/**
 * Default permission set to grant to new API keys or internal clients.
 */
export const DEFAULT_PERMISSIONS = buildPermissionList([
  PERMISSIONS.SMARTWATCH.READ,
  PERMISSIONS.SMARTWATCH.CREATE,
  PERMISSIONS.SMARTWATCH.UPDATE,
  PERMISSIONS.SMARTWATCH.DELETE,
  PERMISSIONS.ORGANIZATIONS.READ,
  PERMISSIONS.ORGANIZATIONS.CREATE,
  PERMISSIONS.ORGANIZATIONS.UPDATE,
  PERMISSIONS.ORGANIZATIONS.DELETE,
]);

/**
 * Flat list of all permission values (e.g. ['smartwatch:read', 'organizations:read']).
 */
export const ALL_PERMISSIONS = buildPermissionList(
  Object.values(PERMISSIONS).flatMap((resource) => Object.values(resource)),
);


