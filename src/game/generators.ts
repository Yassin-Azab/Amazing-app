import type { Choice } from '../content/schema';
import { TeachingInterpreter } from '../tools/interpreter';

export type GeneratedQuestion = { kind: 'base' | 'twos' | 'endian' | 'array' | 'rax' | 'stack'; prompt: string; choices: Choice[]; answer: string; program?: string };
type Random = () => number;
const pick = (random: Random, length: number) => Math.floor(random() * length);

function choicesFor(answer: number, candidates: number[], format: (value: number) => string): Choice[] {
  const unique = [...new Set(candidates.filter((value) => value !== answer))].slice(0, 3);
  while (unique.length < 3) unique.push(answer + unique.length + 1);
  const values = [answer, ...unique].map(format);
  return values.map((label, index) => ({ id: `choice-${index}`, label, correct: index === 0, explanation: index === 0 ? `Correct: ${label} is the calculated result.` : `${label} does not match the place values or byte order in this question.` }));
}

export function generateBaseConversion(random: Random = Math.random): GeneratedQuestion {
  const value = 5 + pick(random, 60);
  const answer = value.toString(2);
  return { kind: 'base', prompt: `In binary, what is decimal ${value}?`, answer, choices: choicesFor(Number.parseInt(answer, 2), [value - 1, value + 1, value ^ 1], (n) => n.toString(2)) };
}

export function generateTwosComplement(random: Random = Math.random): GeneratedQuestion {
  const raw = 128 + pick(random, 128);
  const answer = raw - 256;
  const hex = `0x${raw.toString(16).padStart(2, '0').toUpperCase()}`;
  return { kind: 'twos', prompt: `As an 8-bit two’s-complement value, what does ${hex} mean?`, answer: String(answer), choices: choicesFor(answer, [raw, 128 - raw, answer + (answer < 0 ? 1 : -1)], String) };
}

export function generateEndianness(random: Random = Math.random): GeneratedQuestion {
  const value = (0x12000000 | (pick(random, 0x100) << 16) | (pick(random, 0x100) << 8) | pick(random, 0x100)) >>> 0;
  const bytes = [value & 255, (value >>> 8) & 255, (value >>> 16) & 255, (value >>> 24) & 255];
  const displayed = bytes.map((byte) => byte.toString(16).padStart(2, '0')).join(' ');
  const answer = `0x${value.toString(16).padStart(8, '0').toUpperCase()}`;
  const wrong = [value ^ 0xff000000, value ^ 0x000000ff, value ^ 0x0000ff00].map((n) => n >>> 0);
  return { kind: 'endian', prompt: `On little-endian x86-64, these bytes are at increasing addresses: ${displayed}. What 32-bit value do they hold?`, answer, choices: choicesFor(value, wrong, (n) => `0x${n.toString(16).padStart(8, '0').toUpperCase()}`) };
}

export function generateArrayOffset(random: Random = Math.random): GeneratedQuestion {
  const base = 0x1000 + pick(random, 32) * 0x10;
  const index = 1 + pick(random, 8);
  const size = [1, 2, 4, 8][pick(random, 4)]!;
  const answer = base + index * size;
  const format = (value: number) => `0x${value.toString(16).toUpperCase()}`;
  return { kind: 'array', prompt: `An array starts at ${format(base)}. Where is element ${index} if each element is ${size} byte${size === 1 ? '' : 's'}?`, answer: format(answer), choices: choicesFor(answer, [base + index, base + index * (size + 1), base + (index - 1) * size], format) };
}

export function generateRaxQuestion(random: Random = Math.random): GeneratedQuestion {
  const start = 20 + pick(random, 40);
  const added = 2 + pick(random, 9);
  const removed = 1 + pick(random, 8);
  const program = `mov rax, ${start}\nadd rax, ${added}\nsub rax, ${removed}`;
  const run = (source: string) => Number(new TeachingInterpreter(source).run().registers.rax);
  const answer = run(program);
  const alternatives = [
    { value: run(`mov rax, ${start}\nadd rax, ${added}`), explanation: 'That value skips the final subtraction.' },
    { value: run(`mov rax, ${start}\nsub rax, ${added}\nsub rax, ${removed}`), explanation: 'The add instruction increases RAX; it is not another subtraction.' },
    { value: run(`mov rax, ${start}\nadd rax, ${added}\nadd rax, ${removed}`), explanation: 'The last instruction subtracts from RAX.' }
  ];
  const choices: Choice[] = [{ id: 'rax-answer', label: String(answer), correct: true, explanation: `Correct. Running the instructions leaves RAX at ${answer}.` }, ...alternatives.map((item, index) => ({ id: `rax-other-${index}`, label: String(item.value), correct: false, explanation: item.explanation }))];
  return { kind: 'rax', program, answer: String(answer), prompt: `After mov rax, ${start} → add rax, ${added} → sub rax, ${removed}, what decimal value is in RAX?`, choices };
}

export function generateStackStateQuestion(random: Random = Math.random): GeneratedQuestion {
  const saved = 20 + pick(random, 70);
  const temporary = 5 + pick(random, 15);
  const askPointer = random() < 0.5;
  const program = `mov rax, ${saved}\npush rax\nmov rbx, ${temporary}\npush rbx\npop rcx`;
  const state = new TeachingInterpreter(program).run();
  const answer = askPointer ? `0x${state.registers.rsp.toString(16).toUpperCase()}` : String(state.memory[state.registers.rsp.toString()] ?? 0);
  const candidates = askPointer
    ? [state.registers.rsp + 8n, state.registers.rsp - 8n, state.registers.rsp + 16n].map((value) => `0x${value.toString(16).toUpperCase()}`)
    : [saved + 1, saved - 1, saved + 2].map(String);
  const wrongWhy = askPointer
    ? ['That counts one extra popped slot.', 'That counts one extra push.', 'The stack pointer moved down after one value remained.']
    : ['That is an off-by-one reading of the saved value.', 'That is an off-by-one reading of the saved value.', 'That value was popped; check the value still at [RSP].'];
  const choices: Choice[] = [{ id: 'stack-answer', label: answer, correct: true, explanation: `Correct. The interpreter leaves ${answer} ${askPointer ? 'in RSP' : 'at [RSP]'}.` }, ...candidates.map((label, index) => ({ id: `stack-other-${index}`, label, correct: false, explanation: wrongWhy[index]! }))];
  return { kind: 'stack', program, answer, prompt: askPointer
    ? `On x86-64, after push rax, push rbx, pop rcx, what is RSP? (Starts at 0x1000.)`
    : `On x86-64, after pushing ${saved}, then ${temporary}, then popping once, what value is at [RSP]?`, choices };
}

export function generateQuestion(kind: GeneratedQuestion['kind'], random: Random = Math.random): GeneratedQuestion {
  return ({ base: generateBaseConversion, twos: generateTwosComplement, endian: generateEndianness, array: generateArrayOffset, rax: generateRaxQuestion, stack: generateStackStateQuestion })[kind](random);
}
