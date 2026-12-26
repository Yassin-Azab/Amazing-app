import { describe, expect, it } from 'vitest';
import { generateArrayOffset, generateBaseConversion, generateEndianness, generateRaxQuestion, generateStackStateQuestion, generateTwosComplement, type GeneratedQuestion } from './generators';
import { TeachingInterpreter } from '../tools/interpreter';

const fixed = () => 0.5;
const checkChoices = (question: GeneratedQuestion) => {
  expect(question.choices).toHaveLength(4);
  expect(question.choices.filter((choice) => choice.correct)).toHaveLength(1);
  expect(question.choices.every((choice) => choice.explanation.length > 0)).toBe(true);
  expect(question.choices.find((choice) => choice.correct)?.label).toBe(question.answer);
};

describe('fresh-number question generators', () => {
  it('calculates binary conversion from the displayed decimal value', () => {
    const q = generateBaseConversion(fixed);
    const decimal = Number(q.prompt.match(/decimal (\d+)/)?.[1]);
    expect(Number.parseInt(q.answer, 2)).toBe(decimal);
    checkChoices(q);
  });

  it('interprets high-bit bytes as signed 8-bit two’s complement', () => {
    const q = generateTwosComplement(fixed);
    const raw = Number.parseInt(q.prompt.match(/0x([\da-f]+)/i)?.[1] ?? '', 16);
    expect(Number(q.answer)).toBe(raw - 256);
    checkChoices(q);
  });

  it('reads little-endian bytes from increasing x86-64 addresses', () => {
    const q = generateEndianness(fixed);
    const bytes = q.prompt.match(/addresses: ([\da-f]{2} [\da-f]{2} [\da-f]{2} [\da-f]{2})/)?.[1].split(' ') ?? [];
    const value = bytes.reduce((sum, byte, index) => sum + Number.parseInt(byte, 16) * 256 ** index, 0);
    expect(q.answer).toBe(`0x${value.toString(16).padStart(8, '0').toUpperCase()}`);
    checkChoices(q);
  });

  it('computes an array element address as base plus index times element size', () => {
    const q = generateArrayOffset(fixed);
    const [, base, index, size] = q.prompt.match(/starts at (0x[\da-f]+).*element (\d+).*is (\d+) bytes/i) ?? [];
    expect(Number.parseInt(q.answer.slice(2), 16)).toBe(Number.parseInt(base!.slice(2), 16) + Number(index) * Number(size));
    checkChoices(q);
  });

  it('produces new values when the random source changes', () => {
    expect(generateBaseConversion(() => 0.1).answer).not.toBe(generateBaseConversion(() => 0.8).answer);
    expect(generateArrayOffset(() => 0.1).answer).not.toBe(generateArrayOffset(() => 0.8).answer);
  });

  it('computes RAX questions and every answer choice by executing Intel instructions', () => {
    const q = generateRaxQuestion(fixed);
    expect(q.kind).toBe('rax');
    expect(q.program).toBeTruthy();
    expect(q.answer).toBe(String(new TeachingInterpreter(q.program!).run().registers.rax));
    checkChoices(q);
    const programValues = [q.program!, q.program!.replace(/sub rax, (\d+)/, 'add rax, $1'), q.program!.replace(/add rax, (\d+)/, 'sub rax, $1'), q.program!.split('\n').slice(0, 2).join('\n')];
    for (const choice of q.choices) expect(programValues.some((program) => String(new TeachingInterpreter(program).run().registers.rax) === choice.label)).toBe(true);
  });

  it('calculates stack pointer and top-of-stack questions by executing push and pop', () => {
    const q = generateStackStateQuestion(fixed);
    expect(q.kind).toBe('stack');
    expect(q.program).toBeTruthy();
    const state = new TeachingInterpreter(q.program!).run();
    const computed = q.prompt.includes('what is RSP') ? `0x${state.registers.rsp.toString(16).toUpperCase()}` : String(state.memory[state.registers.rsp.toString()] ?? 0);
    expect(q.answer).toBe(computed);
    expect(new Set(q.choices.map((choice) => choice.label)).size).toBe(4);
    checkChoices(q);
  });
});
