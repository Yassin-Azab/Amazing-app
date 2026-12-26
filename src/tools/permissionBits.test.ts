import { describe, expect, it } from 'vitest';
import { allowedPermissions, createPermissionBits, permissionOctal, permissionSymbolic, togglePermission } from './permissionModel';

describe('PermissionBits teaching model', () => {
  it('shows the default 0750 mode and symbolic permissions', () => {
    const state = createPermissionBits();
    expect(permissionOctal(state)).toBe('750');
    expect(permissionSymbolic(state)).toBe('rwxr-x---');
    expect(allowedPermissions(state, 'group')).toEqual(['read', 'execute']);
  });

  it('updates only the selected class and recalculates octal permissions', () => {
    const state = togglePermission(createPermissionBits(), 'others', 'read');
    expect(permissionOctal(state)).toBe('754');
    expect(permissionSymbolic(state)).toBe('rwxr-xr--');
    expect(allowedPermissions(state, 'owner')).toEqual(['read', 'write', 'execute']);
  });
});

