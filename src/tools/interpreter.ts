export type Flags = { CF: boolean; PF: boolean; AF: boolean; ZF: boolean; SF: boolean; OF: boolean };
export type MachineState = { registers: Record<string, bigint>; flags: Flags; memory: Record<string, number>; ip: number; halted: boolean };
export type Instruction = { op: string; operands: string[]; source: string; line: number };
export type Program = { instructions: Instruction[]; labels: Record<string, number> };

const MASK64 = (1n << 64n) - 1n;
const BASES = ['rax', 'rbx', 'rcx', 'rdx', 'rsi', 'rdi', 'rbp', 'rsp', ...Array.from({ length: 8 }, (_, i) => `r${i + 8}`)];
type RegisterPart = { base: string; width: number; shift: number };
const parts = new Map<string, RegisterPart>();
const legacy = [
  ['rax', 'eax', 'ax', 'al', 'ah'], ['rbx', 'ebx', 'bx', 'bl', 'bh'], ['rcx', 'ecx', 'cx', 'cl', 'ch'], ['rdx', 'edx', 'dx', 'dl', 'dh'],
  ['rsi', 'esi', 'si', 'sil'], ['rdi', 'edi', 'di', 'dil'], ['rbp', 'ebp', 'bp', 'bpl'], ['rsp', 'esp', 'sp', 'spl']
];
for (const [base, dword, word, low, high] of legacy) {
  parts.set(base, { base, width: 64, shift: 0 });
  parts.set(dword, { base, width: 32, shift: 0 });
  parts.set(word, { base, width: 16, shift: 0 });
  parts.set(low, { base, width: 8, shift: 0 });
  if (high) parts.set(high, { base, width: 8, shift: 8 });
}
for (let i = 8; i <= 15; i++) {
  const base = `r${i}`;
  parts.set(base, { base, width: 64, shift: 0 }); parts.set(`${base}d`, { base, width: 32, shift: 0 });
  parts.set(`${base}w`, { base, width: 16, shift: 0 }); parts.set(`${base}b`, { base, width: 8, shift: 0 });
}
const sizeWords: Record<string, number> = { byte: 8, word: 16, dword: 32, qword: 64 };
const CONDS: Record<string, (f: Flags) => boolean> = {
  e: (f) => f.ZF, z: (f) => f.ZF, ne: (f) => !f.ZF, nz: (f) => !f.ZF,
  o: (f) => f.OF, no: (f) => !f.OF, s: (f) => f.SF, ns: (f) => !f.SF, p: (f) => f.PF, pe: (f) => f.PF, np: (f) => !f.PF, po: (f) => !f.PF,
  l: (f) => f.SF !== f.OF, nge: (f) => f.SF !== f.OF, le: (f) => f.ZF || f.SF !== f.OF, ng: (f) => f.ZF || f.SF !== f.OF,
  g: (f) => !f.ZF && f.SF === f.OF, nle: (f) => !f.ZF && f.SF === f.OF, ge: (f) => f.SF === f.OF, nl: (f) => f.SF === f.OF,
  b: (f) => f.CF, c: (f) => f.CF, nae: (f) => f.CF, be: (f) => f.CF || f.ZF, na: (f) => f.CF || f.ZF,
  a: (f) => !f.CF && !f.ZF, nbe: (f) => !f.CF && !f.ZF, ae: (f) => !f.CF, nb: (f) => !f.CF, nc: (f) => !f.CF
};

export function createMachineState(initial: Partial<Record<string, bigint | number>> = {}): MachineState {
  const registers = Object.fromEntries(BASES.map((name) => [name, BigInt(initial[name] ?? (name === 'rsp' ? 0x1000 : 0)) & MASK64]));
  return { registers, flags: { CF: false, PF: false, AF: false, ZF: false, SF: false, OF: false }, memory: {}, ip: 0, halted: false };
}

export function parseProgram(source: string): Program {
  const instructions: Instruction[] = [];
  const labels: Record<string, number> = {};
  const lines = source.split(/\r?\n/);
  lines.forEach((raw, index) => {
    let line = raw.replace(/;.*$/, '').trim();
    if (!line) return;
    const label = line.match(/^([\w.$]+):/);
    if (label) { labels[label[1].toLowerCase()] = instructions.length; line = line.slice(label[0].length).trim(); }
    if (!line) return;
    const match = line.match(/^([a-z][a-z0-9]*)\b\s*(.*)$/i);
    if (!match) throw new Error(`Line ${index + 1}: expected an instruction.`);
    const operands = splitOperands(match[2]);
    instructions.push({ op: match[1].toLowerCase(), operands, source: line, line: index + 1 });
  });
  return { instructions, labels };
}

function splitOperands(text: string): string[] {
  if (!text.trim()) return [];
  const result: string[] = []; let depth = 0; let start = 0;
  for (let i = 0; i < text.length; i++) {
    if (text[i] === '[') depth++;
    if (text[i] === ']') depth--;
    if (text[i] === ',' && depth === 0) { result.push(text.slice(start, i).trim()); start = i + 1; }
  }
  result.push(text.slice(start).trim());
  return result;
}

function widthOf(operand: string): number | undefined {
  const clean = operand.toLowerCase().trim();
  const register = parts.get(clean);
  if (register) return register.width;
  const size = clean.match(/\b(byte|word|dword|qword)\s+ptr\b/);
  return size ? sizeWords[size[1]] : undefined;
}
function cleanMemory(operand: string) { return operand.toLowerCase().replace(/\b(?:byte|word|dword|qword)\s+ptr\b/g, '').trim(); }
function isMemory(operand: string) { return cleanMemory(operand).startsWith('['); }
function mask(width: number) { return (1n << BigInt(width)) - 1n; }
function signed(value: bigint, width: number) { const sign = 1n << BigInt(width - 1); const clipped = value & mask(width); return clipped & sign ? clipped - (1n << BigInt(width)) : clipped; }
function parseNumber(text: string): bigint {
  const clean = text.trim().toLowerCase();
  if (/^-?0x[0-9a-f]+$/.test(clean)) return clean.startsWith('-') ? -BigInt(clean.slice(1)) : BigInt(clean);
  if (/^-?\d+$/.test(clean)) return BigInt(clean);
  throw new Error(`Unsupported number: ${text}`);
}
function requireWidth(operand: string, fallback?: number) {
  const width = widthOf(operand) ?? fallback;
  if (!width) throw new Error(`Cannot infer operand size for ${operand}; add byte/word/dword/qword ptr.`);
  return width;
}
function addressOf(operand: string, state: MachineState): bigint {
  const clean = cleanMemory(operand);
  if (!clean.startsWith('[') || !clean.endsWith(']')) throw new Error(`Invalid memory operand: ${operand}`);
  let expression = clean.slice(1, -1).replace(/\s*-\s*/g, '+-').replace(/\s*\+\s*/g, '+');
  if (expression.startsWith('+')) expression = expression.slice(1);
  return expression.split('+').map((term) => term.trim()).filter(Boolean).reduce((sum, term) => {
    const scaled = term.match(/^([a-z][a-z0-9]*)\s*\*\s*(1|2|4|8)$/);
    if (scaled) return sum + readRegister(state, scaled[1]) * BigInt(scaled[2]);
    if (parts.has(term)) return sum + readRegister(state, term);
    return sum + parseNumber(term);
  }, 0n) & MASK64;
}
function memoryByte(state: MachineState, address: bigint) { return state.memory[(address & MASK64).toString()] ?? 0; }
function readMemory(state: MachineState, address: bigint, width: number) {
  let result = 0n;
  for (let i = 0; i < width / 8; i++) result |= BigInt(memoryByte(state, address + BigInt(i))) << BigInt(i * 8);
  return result;
}
function writeMemory(state: MachineState, address: bigint, value: bigint, width: number) {
  for (let i = 0; i < width / 8; i++) state.memory[((address + BigInt(i)) & MASK64).toString()] = Number((value >> BigInt(i * 8)) & 0xffn);
}
function readRegister(state: MachineState, name: string) {
  const part = parts.get(name.toLowerCase());
  if (!part) throw new Error(`Unknown register: ${name}`);
  return (state.registers[part.base] >> BigInt(part.shift)) & mask(part.width);
}
function writeRegister(state: MachineState, name: string, value: bigint) {
  const part = parts.get(name.toLowerCase());
  if (!part) throw new Error(`Unknown register: ${name}`);
  const clipped = value & mask(part.width);
  if (part.width === 64 || part.width === 32 && part.shift === 0) state.registers[part.base] = clipped;
  else {
    const partMask = mask(part.width) << BigInt(part.shift);
    state.registers[part.base] = ((state.registers[part.base] & (MASK64 ^ partMask)) | (clipped << BigInt(part.shift))) & MASK64;
  }
}
function readOperand(state: MachineState, operand: string, fallback?: number): { value: bigint; width: number } {
  const clean = operand.toLowerCase().trim();
  const part = parts.get(clean);
  if (part) return { value: readRegister(state, clean), width: part.width };
  const width = requireWidth(clean, fallback);
  if (isMemory(clean)) return { value: readMemory(state, addressOf(clean, state), width), width };
  return { value: parseNumber(clean) & mask(width), width };
}
function writeOperand(state: MachineState, operand: string, value: bigint, width: number) {
  const clean = operand.toLowerCase().trim();
  if (parts.has(clean)) return writeRegister(state, clean, value);
  if (isMemory(clean)) return writeMemory(state, addressOf(clean, state), value, requireWidth(clean, width));
  throw new Error(`Destination is not writable: ${operand}`);
}
function setResultFlags(state: MachineState, value: bigint, width: number) {
  const result = value & mask(width);
  state.flags.ZF = result === 0n;
  state.flags.SF = (result & (1n << BigInt(width - 1))) !== 0n;
  let lowByte = Number(result & 0xffn); let ones = 0;
  while (lowByte) { ones += lowByte & 1; lowByte >>>= 1; }
  state.flags.PF = ones % 2 === 0;
}
function addFlags(state: MachineState, a: bigint, b: bigint, width: number, carry = false) {
  const mod = 1n << BigInt(width); const max = mod - 1n; const extra = carry ? 1n : 0n;
  const full = a + b + extra; const result = full & max; const signBit = 1n << BigInt(width - 1);
  state.flags.CF = full > max;
  state.flags.OF = ((~(a ^ b) & (a ^ result) & signBit) !== 0n) || (carry && ((a ^ result) & signBit) !== 0n);
  state.flags.AF = ((a & 0xfn) + (b & 0xfn) + extra) > 0xfn;
  setResultFlags(state, result, width);
  return result;
}
function subFlags(state: MachineState, a: bigint, b: bigint, width: number, borrow = false) {
  const mod = 1n << BigInt(width); const max = mod - 1n; const extra = borrow ? 1n : 0n;
  const subtrahend = b + extra; const result = (a - subtrahend) & max; const signBit = 1n << BigInt(width - 1);
  state.flags.CF = a < subtrahend;
  state.flags.OF = (((a ^ b) & (a ^ result) & signBit) !== 0n) || (borrow && ((a ^ result) & signBit) !== 0n);
  state.flags.AF = (a & 0xfn) < ((b & 0xfn) + extra);
  setResultFlags(state, result, width);
  return result;
}
function condition(suffix: string, flags: Flags) {
  const test = CONDS[suffix];
  if (!test) throw new Error(`Unsupported condition code: ${suffix}`);
  return test(flags);
}
function targetIndex(target: string, program: Program) {
  const label = program.labels[target.toLowerCase()];
  if (label !== undefined) return label;
  const numeric = Number(parseNumber(target));
  if (!Number.isInteger(numeric) || numeric < 0 || numeric > program.instructions.length) throw new Error(`Unknown jump target: ${target}`);
  return numeric;
}
function clone(state: MachineState): MachineState { return { registers: { ...state.registers }, flags: { ...state.flags }, memory: { ...state.memory }, ip: state.ip, halted: state.halted }; }
function arity(instruction: Instruction, count: number) { if (instruction.operands.length !== count) throw new Error(`${instruction.op} expects ${count} operand(s).`); }

export function executeInstruction(program: Program, input: MachineState): MachineState {
  const state = clone(input);
  const instruction = program.instructions[state.ip];
  if (!instruction) return { ...state, halted: true };
  const { op, operands } = instruction;
  let nextIp = state.ip + 1;
  const binary = () => { arity(instruction, 2); const left = readOperand(state, operands[0]); const right = readOperand(state, operands[1], left.width); if (left.width !== right.width) throw new Error('Operand sizes must match.'); return { left, right }; };
  if (op === 'mov' || op === 'movzx' || op === 'movsx' || op === 'lea') {
    arity(instruction, 2); const destinationWidth = requireWidth(operands[0]);
    if (op === 'lea') { if (!isMemory(operands[1])) throw new Error('lea source must be a memory address expression.'); writeOperand(state, operands[0], addressOf(operands[1], state), destinationWidth); }
    else {
      const source = readOperand(state, operands[1], destinationWidth);
      let value = source.value;
      if (op === 'mov' && source.width !== destinationWidth) throw new Error('mov operands must have matching sizes.');
      if (op === 'movzx' && source.width >= destinationWidth) throw new Error('movzx source must be narrower than its destination.');
      if (op === 'movsx') {
        if (source.width >= destinationWidth) throw new Error('movsx source must be narrower than its destination.');
        value = signed(value, source.width);
      }
      writeOperand(state, operands[0], value, destinationWidth);
    }
  } else if (op === 'add' || op === 'sub' || op === 'cmp') {
    const { left, right } = binary(); const value = op === 'add' ? addFlags(state, left.value, right.value, left.width) : subFlags(state, left.value, right.value, left.width);
    if (op !== 'cmp') writeOperand(state, operands[0], value, left.width);
  } else if (op === 'inc' || op === 'dec') {
    arity(instruction, 1); const oldCarry = state.flags.CF; const item = readOperand(state, operands[0]);
    const value = op === 'inc' ? addFlags(state, item.value, 1n, item.width) : subFlags(state, item.value, 1n, item.width);
    state.flags.CF = oldCarry; writeOperand(state, operands[0], value, item.width);
  } else if (op === 'imul') {
    if (operands.length === 1) {
      if (!parts.has(operands[0].toLowerCase()) && !isMemory(operands[0])) throw new Error('One-operand imul needs a register or memory source.');
      const source = readOperand(state, operands[0]); const width = source.width;
      const accumulatorName = width === 8 ? 'al' : width === 16 ? 'ax' : width === 32 ? 'eax' : 'rax';
      const highName = width === 16 ? 'dx' : width === 32 ? 'edx' : 'rdx';
      const accumulator = readRegister(state, accumulatorName);
      const product = signed(accumulator, width) * signed(source.value, width);
      const overflow = product < -(1n << BigInt(width - 1)) || product > (1n << BigInt(width - 1)) - 1n;
      const full = BigInt.asUintN(width * 2, product);
      if (width === 8) writeRegister(state, 'ax', full);
      else { writeRegister(state, accumulatorName, full); writeRegister(state, highName, full >> BigInt(width)); }
      state.flags.CF = overflow; state.flags.OF = overflow;
    } else {
    if (operands.length > 3) throw new Error('imul supports one, two, or three operands.');
    const destination = readOperand(state, operands[0]); const second = readOperand(state, operands[1], destination.width);
    const left = operands.length === 2 ? destination : second;
    const right = operands.length === 3 ? readOperand(state, operands[2], destination.width) : second;
    const product = signed(left.value, left.width) * signed(right.value, right.width);
    const result = product & mask(destination.width); const overflow = signed(result, destination.width) !== product;
    state.flags.CF = overflow; state.flags.OF = overflow; writeOperand(state, operands[0], result, destination.width);
    }
  } else if (['and', 'or', 'xor'].includes(op)) {
    const { left, right } = binary();
    const value = op === 'and' ? left.value & right.value : op === 'or' ? left.value | right.value : left.value ^ right.value;
    state.flags.CF = false; state.flags.OF = false; setResultFlags(state, value, left.width); writeOperand(state, operands[0], value, left.width);
  } else if (op === 'not') {
    arity(instruction, 1); const item = readOperand(state, operands[0]); writeOperand(state, operands[0], ~item.value, item.width);
  } else if (['shl', 'shr', 'sar'].includes(op)) {
    arity(instruction, 2); const left = readOperand(state, operands[0]); const right = readOperand(state, operands[1], left.width);
    const count = Number(right.value & BigInt(left.width === 64 ? 63 : 31));
    if (count === 0) { state.ip = nextIp; if (nextIp >= program.instructions.length) state.halted = true; return state; }
    const signBit = 1n << BigInt(left.width - 1); const max = mask(left.width); let value: bigint;
    if (op === 'shl') { state.flags.CF = count <= left.width ? ((left.value >> BigInt(left.width - count)) & 1n) !== 0n : false; value = (left.value << BigInt(count)) & max; }
    else if (op === 'shr') { state.flags.CF = count <= left.width ? ((left.value >> BigInt(count - 1)) & 1n) !== 0n : false; value = count >= left.width ? 0n : left.value >> BigInt(count); }
    else { state.flags.CF = count <= left.width ? ((left.value >> BigInt(count - 1)) & 1n) !== 0n : (left.value & signBit) !== 0n; value = signed(left.value, left.width) >> BigInt(count); }
    if (count === 1) state.flags.OF = op === 'shl' ? ((value & signBit) !== 0n) !== state.flags.CF : op === 'shr' ? (left.value & signBit) !== 0n : false;
    setResultFlags(state, value, left.width); writeOperand(state, operands[0], value, left.width);
  } else if (op === 'test') {
    const { left, right } = binary(); state.flags.CF = false; state.flags.OF = false; setResultFlags(state, left.value & right.value, left.width);
  } else if (op === 'jmp' || op === 'call') {
    arity(instruction, 1); const destination = targetIndex(operands[0], program);
    if (op === 'call') { const rsp = state.registers.rsp - 8n; state.registers.rsp = rsp; writeMemory(state, rsp, BigInt(nextIp), 64); }
    nextIp = destination;
  } else if (op === 'ret') {
    arity(instruction, 0); const rsp = state.registers.rsp; nextIp = Number(readMemory(state, rsp, 64)); state.registers.rsp = (rsp + 8n) & MASK64;
    if (nextIp === 0 && rsp === 0x1000n) state.halted = true;
  } else if (op === 'push') {
    arity(instruction, 1); const width = widthOf(operands[0]) ?? 64;
    if (width !== 16 && width !== 64) throw new Error('push supports 16-bit or 64-bit operands.');
    const item = readOperand(state, operands[0], width); const bytes = BigInt(width / 8);
    state.registers.rsp = (state.registers.rsp - bytes) & MASK64; writeMemory(state, state.registers.rsp, item.value, width);
  } else if (op === 'pop') {
    arity(instruction, 1); const destinationWidth = widthOf(operands[0]) ?? 64;
    if (destinationWidth !== 16 && destinationWidth !== 64) throw new Error('pop supports 16-bit or 64-bit operands.');
    const bytes = BigInt(destinationWidth / 8); const value = readMemory(state, state.registers.rsp, destinationWidth);
    if (parts.get(operands[0].toLowerCase())?.base === 'rsp' && destinationWidth === 64) state.registers.rsp = value & MASK64;
    else { writeOperand(state, operands[0], value, destinationWidth); state.registers.rsp = (state.registers.rsp + bytes) & MASK64; }
  } else if (op === 'je' || op === 'jne' || op === 'jl' || op === 'jle' || op === 'jg' || op === 'jge' || op === 'jb' || op === 'jbe' || op === 'ja' || op === 'jae') {
    arity(instruction, 1); if (condition(op.slice(1), state.flags)) nextIp = targetIndex(operands[0], program);
  } else if (op.startsWith('cmov')) {
    arity(instruction, 2); const suffix = op.slice(4); const destinationWidth = requireWidth(operands[0]);
    const source = readOperand(state, operands[1], destinationWidth);
    if (source.width !== destinationWidth) throw new Error('cmov operands must have matching sizes.');
    if (condition(suffix, state.flags)) writeOperand(state, operands[0], source.value, destinationWidth);
  } else throw new Error(`Unsupported instruction: ${op}`);
  state.ip = nextIp;
  if (nextIp >= program.instructions.length) state.halted = true;
  return state;
}

export class TeachingInterpreter {
  readonly program: Program;
  readonly initial: MachineState;
  state: MachineState;
  private history: MachineState[] = [];
  constructor(source: string, initial: Partial<Record<string, bigint | number>> = {}) {
    this.program = parseProgram(source); this.initial = createMachineState(initial); this.state = clone(this.initial);
  }
  get historyLength() { return this.history.length; }
  step() { if (this.state.halted) return this.state; this.history.push(clone(this.state)); this.state = executeInstruction(this.program, this.state); return this.state; }
  back() { const previous = this.history.pop(); if (!previous) return false; this.state = previous; return true; }
  reset() { this.history = []; this.state = clone(this.initial); }
  run(limit = 1000) { let count = 0; while (!this.state.halted && count < limit) { this.step(); count++; } if (!this.state.halted) throw new Error(`Program did not finish within ${limit} steps.`); return this.state; }
}
