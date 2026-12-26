export type PermissionClass = 'owner' | 'group' | 'others';
export type PermissionName = 'read' | 'write' | 'execute';
export type PermissionBitsState = Record<PermissionClass, Record<PermissionName, boolean>>;

export const permissionClasses: PermissionClass[] = ['owner', 'group', 'others'];
export const permissionNames: PermissionName[] = ['read', 'write', 'execute'];
const permissionLetters: Record<PermissionName, string> = { read: 'r', write: 'w', execute: 'x' };
const permissionValues: Record<PermissionName, number> = { read: 4, write: 2, execute: 1 };

export function createPermissionBits(): PermissionBitsState {
  return {
    owner: { read: true, write: true, execute: true },
    group: { read: true, write: false, execute: true },
    others: { read: false, write: false, execute: false },
  };
}

export function togglePermission(state: PermissionBitsState, subject: PermissionClass, permission: PermissionName): PermissionBitsState {
  return { ...state, [subject]: { ...state[subject], [permission]: !state[subject][permission] } };
}

export function permissionOctalDigit(state: PermissionBitsState, subject: PermissionClass): number {
  return permissionNames.reduce((sum, permission) => sum + (state[subject][permission] ? permissionValues[permission] : 0), 0);
}

export function permissionOctal(state: PermissionBitsState): string {
  return permissionClasses.map((subject) => permissionOctalDigit(state, subject)).join('');
}

export function permissionSymbolic(state: PermissionBitsState): string {
  return permissionClasses.map((subject) => permissionNames.map((permission) => state[subject][permission] ? permissionLetters[permission] : '-').join('')).join('');
}

export function allowedPermissions(state: PermissionBitsState, subject: PermissionClass): PermissionName[] {
  return permissionNames.filter((permission) => state[subject][permission]);
}
