import { TeachingInterpreter, type MachineState, type Program } from './interpreter';

export type DisasmSourceLine = { id: string; code: string };
export type DisasmLink = { sourceId: string; instructionIndex: number };
export type DisasmSample = {
  id: string;
  title: string;
  description: string;
  cLines: DisasmSourceLine[];
  assembly: string;
  links: DisasmLink[];
  labels: Record<number, string>;
  comments: Record<number, string>;
  resultRegister: 'rax' | 'rbx' | 'rcx' | 'rdx';
  result: bigint;
};

export const disasmSamples: DisasmSample[] = [
  {
    id: 'add', title: 'Add two values', description: 'A small function adds two constants.',
    cLines: [
      { id: 'left', code: 'int left = 4;' },
      { id: 'right', code: 'int right = 3;' },
      { id: 'return', code: 'return left + right;' },
    ],
    assembly: 'mov eax, 4\nadd eax, 3',
    links: [{ sourceId: 'left', instructionIndex: 0 }, { sourceId: 'right', instructionIndex: 1 }, { sourceId: 'return', instructionIndex: 1 }],
    labels: { 0: 'load_left', 1: 'add_right' },
    comments: { 0: 'The return value starts in EAX.' }, resultRegister: 'rax', result: 7n,
  },
  {
    id: 'sum', title: 'Add named values', description: 'Two values enter registers, then get added.',
    cLines: [
      { id: 'a', code: 'int a = 7;' },
      { id: 'b', code: 'int b = 5;' },
      { id: 'sum', code: 'int sum = a + b;' },
      { id: 'return', code: 'return sum;' },
    ],
    assembly: 'mov eax, 7\nmov ebx, 5\nadd eax, ebx',
    links: [{ sourceId: 'a', instructionIndex: 0 }, { sourceId: 'b', instructionIndex: 1 }, { sourceId: 'sum', instructionIndex: 2 }, { sourceId: 'return', instructionIndex: 2 }],
    labels: { 0: 'load_a', 1: 'load_b', 2: 'combine' },
    comments: { 2: 'Intel syntax writes the result to the first operand.' }, resultRegister: 'rax', result: 12n,
  },
  {
    id: 'branch', title: 'Follow an if statement', description: 'A comparison chooses whether to increase a count.',
    cLines: [
      { id: 'count', code: 'int count = 2;' },
      { id: 'if', code: 'if (count < 3) {' },
      { id: 'increment', code: '  count += 1;' },
      { id: 'close', code: '}' },
      { id: 'return', code: 'return count;' },
    ],
    assembly: 'mov eax, 2\ncmp eax, 3\njge done\nadd eax, 1\ndone:\nmov ebx, eax',
    links: [
      { sourceId: 'count', instructionIndex: 0 }, { sourceId: 'if', instructionIndex: 1 },
      { sourceId: 'if', instructionIndex: 2 }, { sourceId: 'increment', instructionIndex: 3 },
      { sourceId: 'return', instructionIndex: 4 },
    ],
    labels: { 0: 'start_count', 1: 'compare_limit', 2: 'skip_if_ready', 3: 'raise_count', 4: 'return_count' },
    comments: { 2: 'If count is at least 3, jump over the increment.' }, resultRegister: 'rbx', result: 3n,
  },
];

export function cloneMachineState(state: MachineState): MachineState {
  return { ...state, registers: { ...state.registers }, flags: { ...state.flags }, memory: { ...state.memory } };
}

export function advanceUntilBreakpoint(engine: TeachingInterpreter, breakpoints: ReadonlySet<number>, limit = 100): number {
  let advanced = 0;
  while (!engine.state.halted && advanced < limit) {
    if (advanced > 0 && breakpoints.has(engine.state.ip)) break;
    engine.step();
    advanced += 1;
  }
  if (!engine.state.halted && advanced === limit) throw new Error(`Paused after ${limit} instructions for safety.`);
  return advanced;
}

export function validateDisasmSample(sample: DisasmSample, program: Program): string[] {
  const issues: string[] = [];
  const sourceIds = new Set(sample.cLines.map((line) => line.id));
  if (sourceIds.size !== sample.cLines.length) issues.push('Source line IDs must be unique.');
  for (const link of sample.links) {
    if (!sourceIds.has(link.sourceId)) issues.push(`Unknown source line: ${link.sourceId}`);
    if (!program.instructions[link.instructionIndex]) issues.push(`Unknown instruction: ${link.instructionIndex}`);
  }
  return issues;
}
