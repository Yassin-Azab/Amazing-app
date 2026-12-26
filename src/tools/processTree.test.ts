import { describe, expect, it } from 'vitest';
import { createProcessTree, execProcess, exitProcess, forkProcess, waitForZombie } from './processTreeModel';

describe('ProcessTree teaching model', () => {
  it('forks a child and exec replaces its program without changing its identity', () => {
    const forked = forkProcess(createProcessTree(), 100);
    expect(forked.processes.at(-1)).toMatchObject({ pid: 101, ppid: 100, command: 'shell', state: 'running' });
    const replaced = execProcess(forked, 101, 'demo-app');
    expect(replaced.processes.find((item) => item.pid === 101)).toMatchObject({ pid: 101, ppid: 100, command: 'demo-app', state: 'running' });
  });

  it('keeps an exited child as a zombie until its parent waits', () => {
    const withChild = forkProcess(createProcessTree(), 100);
    const exited = exitProcess(withChild, 101);
    expect(exited.processes.find((item) => item.pid === 101)?.state).toBe('zombie');
    expect(waitForZombie(exited, 100).processes.some((item) => item.pid === 101)).toBe(false);
  });

  it('reparents a running child to init when its parent exits', () => {
    const withChild = forkProcess(createProcessTree(), 100);
    const exitedParent = exitProcess(withChild, 100);
    expect(exitedParent.processes.find((item) => item.pid === 100)?.state).toBe('zombie');
    expect(exitedParent.processes.find((item) => item.pid === 101)).toMatchObject({ ppid: 1, orphaned: true, state: 'running' });
    expect(waitForZombie(exitedParent, 1).processes.some((item) => item.pid === 100)).toBe(false);
  });

  it('rejects waiting when no zombie child exists and keeps init alive', () => {
    const state = createProcessTree();
    expect(() => waitForZombie(state, 100)).toThrow('no exited child');
    expect(() => exitProcess(state, 1)).toThrow('keeps init running');
  });
});

