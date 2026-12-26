import { describe, expect, it } from 'vitest';
import { assignPageToFrame, createPageMap, createSchedulerState, isPageResident, pageInFrame, runSchedulerTurn, setThreadPriority } from './virtualMemory';

describe('PageMapper state', () => {
  it('starts with four resident pages and two nonresident pages', () => {
    const map = createPageMap();
    expect(pageInFrame(map, 0)).toBe('P0');
    expect(isPageResident(map, 'P3')).toBe(true);
    expect(isPageResident(map, 'P4')).toBe(false);
  });

  it('moves a page into a frame and evicts its previous mapping', () => {
    const map = assignPageToFrame(createPageMap(), 'P4', 1);
    expect(map.P4).toBe(1);
    expect(map.P1).toBeNull();
    expect(isPageResident(map, 'P1')).toBe(false);
    expect(pageInFrame(map, 1)).toBe('P4');
  });

  it('rejects an unknown virtual page', () => {
    expect(() => assignPageToFrame(createPageMap(), 'P9', 0)).toThrow('Unknown virtual page');
  });
});

describe('SchedulerTimeline state', () => {
  const threads = [
    { id: 'A', name: 'Thread A', priority: 2, work: 5 },
    { id: 'B', name: 'Thread B', priority: 2, work: 3 },
  ];

  it('rotates equal-priority ready threads and spends the selected time slice', () => {
    let state = createSchedulerState(threads);
    state = runSchedulerTurn(state, 2);
    expect(state.events[0]).toMatchObject({ threadId: 'A', used: 2, remaining: 3 });
    state = runSchedulerTurn(state, 2);
    expect(state.events[1]).toMatchObject({ threadId: 'B', used: 2, remaining: 1 });
  });

  it('runs the higher-priority ready thread first and clamps priorities', () => {
    let state = createSchedulerState(threads);
    state = setThreadPriority(state, 'B', 3);
    state = setThreadPriority(state, 'A', 8);
    expect(state.threads.find((thread) => thread.id === 'A')?.priority).toBe(3);
    state = setThreadPriority(state, 'A', 2);
    state = runSchedulerTurn(state, 1);
    expect(state.events[0]?.threadId).toBe('B');
  });

  it('finishes threads without using more than their remaining work', () => {
    const state = runSchedulerTurn(createSchedulerState(threads), 8);
    expect(state.events[0]).toMatchObject({ threadId: 'A', used: 5, remaining: 0 });
    expect(state.readyOrder).toEqual(['B']);
  });
});
