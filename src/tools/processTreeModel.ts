export type ProcessNode = {
  pid: number;
  ppid: number | null;
  command: string;
  state: 'running' | 'zombie';
  orphaned: boolean;
};

export type ProcessTreeState = { processes: ProcessNode[]; nextPid: number };

export function createProcessTree(): ProcessTreeState {
  return {
    processes: [
      { pid: 1, ppid: null, command: 'init', state: 'running', orphaned: false },
      { pid: 100, ppid: 1, command: 'shell', state: 'running', orphaned: false },
    ],
    nextPid: 101,
  };
}

function findProcess(state: ProcessTreeState, pid: number): ProcessNode {
  const process = state.processes.find((item) => item.pid === pid);
  if (!process) throw new Error(`Process ${pid} does not exist.`);
  return process;
}

function requireRunning(state: ProcessTreeState, pid: number): ProcessNode {
  const process = findProcess(state, pid);
  if (process.state !== 'running') throw new Error('A zombie process cannot start new work.');
  return process;
}

export function forkProcess(state: ProcessTreeState, parentPid: number): ProcessTreeState {
  const parent = requireRunning(state, parentPid);
  const child: ProcessNode = { pid: state.nextPid, ppid: parent.pid, command: parent.command, state: 'running', orphaned: false };
  return { processes: [...state.processes, child], nextPid: state.nextPid + 1 };
}

export function execProcess(state: ProcessTreeState, pid: number, program: string): ProcessTreeState {
  const current = requireRunning(state, pid);
  const command = program.trim();
  if (!command) throw new Error('Choose a demo program name first.');
  return { ...state, processes: state.processes.map((process) => process.pid === pid ? { ...current, command } : process) };
}

export function exitProcess(state: ProcessTreeState, pid: number): ProcessTreeState {
  const process = requireRunning(state, pid);
  if (process.pid === 1) throw new Error('The teaching model keeps init running.');
  const processes = state.processes.map((item) => {
    if (item.pid === pid) return { ...item, state: 'zombie' as const };
    if (item.ppid === pid) return { ...item, ppid: 1, orphaned: item.state === 'running' || item.orphaned };
    return item;
  });
  return { ...state, processes };
}

export function waitForZombie(state: ProcessTreeState, parentPid: number, childPid?: number): ProcessTreeState {
  requireRunning(state, parentPid);
  const child = state.processes.find((item) => item.ppid === parentPid && item.state === 'zombie' && (childPid === undefined || item.pid === childPid));
  if (!child) throw new Error('There is no exited child for this process to collect.');
  return { ...state, processes: state.processes.filter((item) => item.pid !== child.pid) };
}
