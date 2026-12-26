export type PageMap = Record<string, number | null>;

export function createPageMap(pageCount = 6, frameCount = 4): PageMap {
  return Object.fromEntries(Array.from({ length: pageCount }, (_, index) => [`P${index}`, index < frameCount ? index : null]));
}

export function pageInFrame(map: PageMap, frame: number): string | null {
  return Object.keys(map).find((page) => map[page] === frame) ?? null;
}

export function assignPageToFrame(map: PageMap, page: string, frame: number): PageMap {
  if (!(page in map)) throw new Error(`Unknown virtual page: ${page}`);
  if (!Number.isInteger(frame) || frame < 0) throw new Error('Frame number must be a non-negative integer.');
  const next: PageMap = { ...map };
  const previousPage = pageInFrame(next, frame);
  if (previousPage) next[previousPage] = null;
  next[page] = frame;
  return next;
}

export function isPageResident(map: PageMap, page: string): boolean {
  return map[page] !== undefined && map[page] !== null;
}

export type ThreadSpec = { id: string; name: string; priority: number; work: number };
export type ScheduleEvent = { threadId: string; start: number; used: number; remaining: number; priority: number };
export type SchedulerState = { threads: ThreadSpec[]; readyOrder: string[]; remaining: Record<string, number>; events: ScheduleEvent[] };

export function createSchedulerState(threads: ThreadSpec[]): SchedulerState {
  return { threads: threads.map((thread) => ({ ...thread })), readyOrder: threads.map((thread) => thread.id), remaining: Object.fromEntries(threads.map((thread) => [thread.id, thread.work])), events: [] };
}

export function setThreadPriority(state: SchedulerState, threadId: string, priority: number): SchedulerState {
  return { ...state, threads: state.threads.map((thread) => thread.id === threadId ? { ...thread, priority: Math.max(1, Math.min(3, Math.round(priority))) } : thread) };
}

export function runSchedulerTurn(state: SchedulerState, quantum: number): SchedulerState {
  const ready = state.readyOrder.filter((id) => (state.remaining[id] ?? 0) > 0);
  if (!ready.length) return { ...state, readyOrder: [] };
  const priorities = new Map(state.threads.map((thread) => [thread.id, thread.priority]));
  const threadId = ready.reduce((best, id) => (priorities.get(id) ?? 0) > (priorities.get(best) ?? 0) ? id : best, ready[0]!);
  const remaining = { ...state.remaining };
  const before = remaining[threadId] ?? 0;
  const used = Math.min(Math.max(1, Math.round(quantum)), before);
  remaining[threadId] = before - used;
  const thread = state.threads.find((item) => item.id === threadId)!;
  const nextReady = ready.filter((id) => id !== threadId);
  if (remaining[threadId]! > 0) nextReady.push(threadId);
  const start = state.events.reduce((sum, event) => sum + event.used, 0);
  return { ...state, remaining, readyOrder: nextReady, events: [...state.events, { threadId, start, used, remaining: remaining[threadId]!, priority: thread.priority }] };
}
