import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { allowedPermissions, createPermissionBits, permissionClasses, permissionNames, permissionOctal, permissionSymbolic, togglePermission, type PermissionClass, type PermissionName } from './permissionModel';

const classLabels: Record<PermissionClass, string> = { owner: 'Owner', group: 'Group', others: 'Others' };
const permissionLabels: Record<PermissionName, string> = { read: 'read', write: 'write', execute: 'execute' };
const fileMeaning: Record<PermissionName, string> = { read: 'read file contents', write: 'change file contents', execute: 'run the file when valid and allowed' };
const directoryMeaning: Record<PermissionName, string> = { read: 'list names', write: 'add, remove, or rename entries', execute: 'search or traverse the directory' };

export function PermissionBits() {
  const [permissions, setPermissions] = useState(() => createPermissionBits());
  const [objectType, setObjectType] = useState<'file' | 'directory'>('file');
  const meanings = objectType === 'file' ? fileMeaning : directoryMeaning;
  return <section className="permission-bits-tool" aria-label="PermissionBits teaching model">
    <header className="machine-tool-heading"><div><span>PERMISSIONBITS Â· UNIX-LIKE MODE</span><small>Toggle read, write, and execute for each class.</small></div><b>RWX</b></header>
    <p>Each class has three bits. The octal digit adds read = 4, write = 2, and execute = 1.</p>
    <div className="permission-object-picker" aria-label="Permission meaning">
      <button aria-pressed={objectType === 'file'} className={objectType === 'file' ? 'active' : ''} onClick={() => setObjectType('file')}>Regular file</button>
      <button aria-pressed={objectType === 'directory'} className={objectType === 'directory' ? 'active' : ''} onClick={() => setObjectType('directory')}>Directory</button>
    </div>
    <div className="permission-bit-grid" role="group" aria-label="Toggle permission bits">
      <div className="permission-bit-heading"><span>CLASS</span>{permissionNames.map((permission) => <span key={permission}>{permission[0].toUpperCase()} <small>{permissionLabels[permission]}</small></span>)}<span>OCTAL</span></div>
      {permissionClasses.map((subject) => <div className="permission-bit-row" key={subject}>
        <strong>{classLabels[subject]}</strong>
        {permissionNames.map((permission) => <button key={permission} role="switch" aria-checked={permissions[subject][permission]} aria-label={`Toggle ${classLabels[subject]} ${permission} permission`} className={permissions[subject][permission] ? 'enabled' : ''} onClick={() => setPermissions((current) => togglePermission(current, subject, permission))}>{permissions[subject][permission] ? permission[0] : 'âˆ’'}</button>)}
        <code>{permissionNames.reduce((sum, permission) => sum + (permissions[subject][permission] ? ({ read: 4, write: 2, execute: 1 }[permission]) : 0), 0)}</code>
      </div>)}
    </div>
    <div className="permission-mode-readout"><span>SYMBOLIC</span><code>{permissionSymbolic(permissions)}</code><span>OCTAL MODE</span><strong>0{permissionOctal(permissions)}</strong><button aria-label="Reset permission bits" onClick={() => setPermissions(createPermissionBits())}><RotateCcw size={15} /> Reset</button></div>
    <div className="permission-allowed"><h3>WHO CAN DO WHAT</h3>{permissionClasses.map((subject) => { const allowed = allowedPermissions(permissions, subject); return <div key={subject}><strong>{classLabels[subject]}</strong><span>{allowed.length ? allowed.map((permission) => meanings[permission]).join(' Â· ') : 'no listed access bits'}</span></div>; })}</div>
    <small className="interpreter-help">Basic Unix-like mode bits only. Owner, group, and others are permission classes, not named users; ACLs and other system checks can add rules.</small>
  </section>;
}

