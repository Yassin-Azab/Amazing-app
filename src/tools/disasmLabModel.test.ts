import { describe, expect, it } from 'vitest';
import { TeachingInterpreter, parseProgram } from './interpreter';
import { advanceUntilBreakpoint, disasmSamples, validateDisasmSample } from './disasmLabModel';

describe('DisasmLab teaching samples', () => {
  it('keeps each bundled program runnable and its source links valid', () => {
    for (const sample of disasmSamples) {
      const program = parseProgram(sample.assembly);
      expect(validateDisasmSample(sample, program)).toEqual([]);
      const state = new TeachingInterpreter(sample.assembly).run();
      expect(state.registers[sample.resultRegister]).toBe(sample.result);
    }
  });

  it('continues through a breakpoint without executing that next instruction', () => {
    const engine = new TeachingInterpreter('mov eax, 1\nadd eax, 2\nmov ebx, eax');
    const advanced = advanceUntilBreakpoint(engine, new Set([2]));
    expect(advanced).toBe(2);
    expect(engine.state.ip).toBe(2);
    expect(engine.state.registers.rax).toBe(3n);
    expect(engine.state.registers.rbx).toBe(0n);
    expect(advanceUntilBreakpoint(engine, new Set([2]))).toBe(1);
    expect(engine.state.registers.rbx).toBe(3n);
  });

  it('reports broken C-to-assembly links', () => {
    const sample = { ...disasmSamples[0]!, links: [{ sourceId: 'missing-line', instructionIndex: 99 }] };
    expect(validateDisasmSample(sample, parseProgram(sample.assembly))).toEqual(['Unknown source line: missing-line', 'Unknown instruction: 99']);
  });
});
