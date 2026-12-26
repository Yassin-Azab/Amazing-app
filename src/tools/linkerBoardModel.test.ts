import { describe, expect, it } from 'vitest';
import { createLinkerBoard, getPatchedReference, linkSymbol, unlinkSymbol } from './linkerBoardModel';

describe('LinkerBoard teaching model', () => {
  it('starts with unresolved references and patches the matching x86-64 rel32 field', () => {
    const state = createLinkerBoard();
    expect(getPatchedReference(state, 'render-ref')).toBeNull();
    const linked = linkSymbol(state, 'render-ref', 'render-def');
    expect(getPatchedReference(linked, 'render-ref')).toEqual({ fieldAddress: 0x401012, targetAddress: 0x402020, nextInstructionAddress: 0x401016, displacement: 0x100a, bytes: ['0A', '10', '00', '00'] });
  });

  it('keeps different symbol links independent and can unlink them', () => {
    const state = createLinkerBoard();
    const linked = linkSymbol(linkSymbol(state, 'render-ref', 'render-def'), 'format-ref', 'format-def');
    expect(getPatchedReference(linked, 'format-ref')?.displacement).toBe(0x201a);
    expect(getPatchedReference(unlinkSymbol(linked, 'render-ref'), 'render-ref')).toBeNull();
  });

  it('rejects a mismatched definition', () => {
    expect(() => linkSymbol(createLinkerBoard(), 'render-ref', 'format-def')).toThrow('Symbol names do not match');
  });
});
