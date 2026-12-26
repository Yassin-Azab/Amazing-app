import { describe, expect, it } from 'vitest';
import { TeachingInterpreter, parseProgram } from './interpreter';

const run = (source: string) => new TeachingInterpreter(source).run();
const rax = (source: string) => run(source).registers.rax;
const branch = (op: string) => run(`mov al, 1\ncmp al, 2\n${op} yes\nmov bl, 0\njmp done\nyes:\nmov bl, 1\ndone:`).registers.rbx;

describe('teaching interpreter: data movement and addressing', () => {
  it('parses labels, comments, and comma-separated operands', () => {
    const program = parseProgram('start: mov eax, 2 ; comment\nadd eax, 3');
    expect(program.labels.start).toBe(0);
    expect(program.instructions[0].operands).toEqual(['eax', '2']);
    expect(run('start: mov eax, 2 ; comment\nadd eax, 3').registers.rax).toBe(5n);
  });

  it('implements mov, movzx, and movsx, including x86-64 32-bit zero extension', () => {
    const state = run('mov rax, -1\nmov eax, 0x80000001\nmovzx ecx, al\nmov al, 0xff\nmovsx edx, al');
    expect(state.registers.rax).toBe(0x800000ffn);
    expect(state.registers.rcx).toBe(1n);
    expect(state.registers.rdx).toBe(0xffffffffn);
  });

  it('reads and writes byte, word, dword, and qword little-endian memory operands', () => {
    const state = run('mov rax, 0x200\nmov rdx, 0x12345678\nmov dword ptr [rax], edx\nmov bl, byte ptr [rax]\nmov cx, word ptr [rax]\nmov r8d, dword ptr [rax]\nmov qword ptr [rax + 8], rdx\nmov r9, qword ptr [rax + 8]');
    expect(state.registers.rbx & 0xffn).toBe(0x78n);
    expect(state.registers.rcx & 0xffffn).toBe(0x5678n);
    expect(state.registers.r8).toBe(0x12345678n);
    expect(state.registers.r9).toBe(0x12345678n);
  });

  it('computes base + index*scale + displacement for memory and lea', () => {
    const state = run('mov rax, 0x200\nmov rcx, 2\nmov edx, 99\nmov dword ptr [rax + rcx*4 - 8], edx\nlea r8, [rax + rcx*4 - 8]\nmov ebx, dword ptr [rax]');
    expect(state.registers.r8).toBe(0x200n);
    expect(state.registers.rbx).toBe(99n);
  });

  it('implements lea without reading memory', () => {
    const state = run('mov rbx, 0x100\nmov rcx, 3\nlea rax, [rbx + rcx*8 + 4]');
    expect(state.registers.rax).toBe(0x11cn);
    expect(Object.keys(state.memory)).toHaveLength(0);
  });
});

describe('teaching interpreter: arithmetic, logic, and flags', () => {
  it('implements add and sets CF, ZF, SF, and OF', () => {
    const carry = run('mov al, 0xff\nadd al, 1');
    expect(carry.registers.rax & 0xffn).toBe(0n);
    expect(carry.flags).toMatchObject({ CF: true, ZF: true, SF: false, OF: false });
    const signedOverflow = run('mov al, 0x7f\nadd al, 1');
    expect(signedOverflow.flags).toMatchObject({ CF: false, ZF: false, SF: true, OF: true });
  });

  it('implements sub and cmp with borrow, equality, sign, and overflow flags', () => {
    const borrow = run('mov al, 0\nsub al, 1');
    expect(borrow.registers.rax & 0xffn).toBe(0xffn);
    expect(borrow.flags).toMatchObject({ CF: true, ZF: false, SF: true, OF: false });
    const cmp = run('mov eax, 4\ncmp eax, 4');
    expect(cmp.flags.ZF).toBe(true);
    const signedOverflow = run('mov al, 0x80\ncmp al, 1');
    expect(signedOverflow.flags).toMatchObject({ CF: false, ZF: false, SF: false, OF: true });
  });

  it('implements inc and dec, with INC/DEC preserving CF', () => {
    const inc = run('mov al, 0x7f\nmov bl, 1\ncmp bl, 0\ninc al');
    expect(inc.registers.rax & 0xffn).toBe(0x80n);
    expect(inc.flags).toMatchObject({ CF: false, SF: true, OF: true });
    const dec = run('mov al, 0\ndec al');
    expect(dec.registers.rax & 0xffn).toBe(0xffn);
    const preservedCarry = run('mov al, 0\nsub al, 1\ninc al');
    expect(preservedCarry.flags.CF).toBe(true);
    expect(preservedCarry.flags.ZF).toBe(true);
  });

  it('implements signed two-operand and three-operand imul and overflow flags', () => {
    const product = run('mov eax, 7\nimul eax, 6');
    expect(product.registers.rax).toBe(42n);
    expect(product.flags.CF).toBe(false);
    const immediate = run('mov eax, 7\nimul eax, eax, 6');
    expect(immediate.registers.rax).toBe(42n);
    const overflow = run('mov al, 100\nimul al, 2');
    expect(overflow.flags.CF).toBe(true);
    expect(overflow.flags.OF).toBe(true);
    const oneOperand = run('mov al, -50\nmov bl, 4\nimul bl');
    expect(oneOperand.registers.rax & 0xffffn).toBe(0xff38n);
    expect(oneOperand.flags.CF).toBe(true);
    const wideOneOperand = run('mov eax, 0x40000000\nmov ebx, 4\nimul ebx');
    expect(wideOneOperand.registers.rax).toBe(0n);
    expect(wideOneOperand.registers.rdx).toBe(1n);
  });

  it('implements and, or, xor, and not with correct logical flags', () => {
    expect(rax('mov al, 0xf0\nand al, 0x0f')).toBe(0n);
    expect(rax('mov al, 0xf0\nor al, 0x0f')).toBe(0xffn);
    expect(rax('mov al, 0xf0\nxor al, 0xff')).toBe(0x0fn);
    const not = run('mov al, 0\nnot al');
    expect(not.registers.rax & 0xffn).toBe(0xffn);
    expect(not.flags.ZF).toBe(false);
    const logicFlags = run('mov al, 0\nand al, 0xff');
    expect(logicFlags.flags).toMatchObject({ CF: false, ZF: true, SF: false, OF: false });
  });

  it('implements shl, shr, and sar with carry and sign behavior', () => {
    const left = run('mov al, 0x80\nshl al, 1');
    expect(left.registers.rax & 0xffn).toBe(0n);
    expect(left.flags).toMatchObject({ CF: true, ZF: true, SF: false, OF: true });
    const logical = run('mov al, 0x80\nshr al, 1');
    expect(logical.registers.rax & 0xffn).toBe(0x40n);
    expect(logical.flags.CF).toBe(false);
    const arithmetic = run('mov al, 0x80\nsar al, 1');
    expect(arithmetic.registers.rax & 0xffn).toBe(0xc0n);
    expect(arithmetic.flags.SF).toBe(true);
    expect(run('mov al, 2\nmov cl, 1\nshl al, cl').registers.rax & 0xffn).toBe(4n);
    const zeroCount = new TeachingInterpreter('mov al, 1\ncmp al, 0\nshl al, 0').run();
    expect(zeroCount.registers.rax & 0xffn).toBe(1n);
    expect(zeroCount.flags).toMatchObject({ CF: false, ZF: false, SF: false, OF: false });
  });

  it('implements test without changing its operands', () => {
    const state = run('mov al, 0x80\ntest al, 0x80');
    expect(state.registers.rax & 0xffn).toBe(0x80n);
    expect(state.flags).toMatchObject({ CF: false, ZF: false, SF: true, OF: false });
  });

  it('updates parity and auxiliary carry flags for arithmetic and logic', () => {
    const add = run('mov al, 0x0f\nadd al, 1');
    expect(add.flags).toMatchObject({ PF: false, AF: true, ZF: false, SF: false });
    const evenParity = run('mov al, 1\nxor al, 1');
    expect(evenParity.flags).toMatchObject({ PF: true, ZF: true });
    const sub = run('mov al, 0x10\nsub al, 1');
    expect(sub.flags).toMatchObject({ PF: true, AF: true });
  });
});

describe('teaching interpreter: control flow and stack', () => {
  it('implements jmp and all requested conditional jumps', () => {
    expect(branch('jl')).toBe(1n); expect(branch('jle')).toBe(1n); expect(branch('jb')).toBe(1n); expect(branch('jbe')).toBe(1n);
    expect(branch('jg')).toBe(0n); expect(branch('jge')).toBe(0n); expect(branch('ja')).toBe(0n); expect(branch('jae')).toBe(0n);
    const equal = run('mov al, 4\ncmp al, 4\nje yes\nmov bl, 0\njmp end\nyes:\nmov bl, 1\nend:');
    expect(equal.registers.rbx).toBe(1n);
    const notEqual = run('mov al, 4\ncmp al, 3\njne yes\nmov bl, 0\njmp end\nyes:\nmov bl, 1\nend:');
    expect(notEqual.registers.rbx).toBe(1n);
    expect(run('mov al, 1\ninc al\njmp end\nmov bl, 9\nend:').registers.rbx).toBe(0n);
  });

  it('implements cmovcc condition families', () => {
    for (const op of ['cmovl', 'cmovle', 'cmovb', 'cmovbe']) expect(run(`mov al, 1\ncmp al, 2\nmov bl, 0\n${op} bl, 1`).registers.rbx).toBe(1n);
    for (const op of ['cmovg', 'cmovge', 'cmova', 'cmovae']) expect(run(`mov al, 1\ncmp al, 2\nmov bl, 0\n${op} bl, 1`).registers.rbx).toBe(0n);
    expect(run('mov al, 2\ncmp al, 2\nmov bl, 0\ncmove bl, 1').registers.rbx).toBe(1n);
    expect(run('mov al, 2\ncmp al, 1\nmov bl, 0\ncmovne bl, 1').registers.rbx).toBe(1n);
    for (const op of ['cmovnz', 'cmovnge', 'cmovng', 'cmovc', 'cmovnae', 'cmovna']) expect(run(`mov al, 1\ncmp al, 2\nmov bl, 0\n${op} bl, 1`).registers.rbx).toBe(1n);
    for (const op of ['cmovz', 'cmovnle', 'cmovnl', 'cmovnbe', 'cmovnb', 'cmovnc']) expect(run(`mov al, 1\ncmp al, 2\nmov bl, 0\n${op} bl, 1`).registers.rbx).toBe(0n);
    expect(run('mov al, 0x7f\nadd al, 1\nmov bl, 0\ncmovo bl, 1').registers.rbx).toBe(1n);
    expect(run('mov al, 1\nxor al, 1\nmov bl, 0\ncmovp bl, 1').registers.rbx).toBe(1n);
  });

  it('implements push and pop with an eight-byte x86-64 stack step', () => {
    const state = run('mov rax, 0x1234\npush rax\nmov rax, 0\npop rbx');
    expect(state.registers.rbx).toBe(0x1234n);
    expect(state.registers.rsp).toBe(0x1000n);
    expect(run('mov rax, 0x2000\npush rax\npop rsp').registers.rsp).toBe(0x2000n);
    const word = run('mov ax, 0x1234\npush ax\nmov ax, 0\npop bx');
    expect(word.registers.rbx & 0xffffn).toBe(0x1234n);
    expect(word.registers.rsp).toBe(0x1000n);
  });

  it('implements call and ret using the stack return address', () => {
    const state = run('call work\nmov rax, 9\njmp finish\nwork:\nmov rbx, 7\nret\nfinish:');
    expect(state.registers.rbx).toBe(7n);
    expect(state.registers.rax).toBe(9n);
    expect(state.registers.rsp).toBe(0x1000n);
  });

  it('steps forward and restores the exact prior state when stepping back', () => {
    const engine = new TeachingInterpreter('mov eax, 1\nadd eax, 2');
    engine.step(); engine.step();
    expect(engine.state.registers.rax).toBe(3n);
    expect(engine.back()).toBe(true);
    expect(engine.state.registers.rax).toBe(1n);
    expect(engine.back()).toBe(true);
    expect(engine.state.registers.rax).toBe(0n);
    expect(engine.back()).toBe(false);
    engine.reset();
    expect(engine.state.ip).toBe(0);
  });

  it('executes the teaching bench sample used to calculate its quiz answer', () => {
    const state = run('mov eax, 7\nmov ebx, 5\nadd eax, ebx\ncmp eax, 12\njne wrong\nmov ecx, 1\njmp done\nwrong:\nmov ecx, 0\ndone:\nmov edx, eax');
    expect(state.registers.rax).toBe(12n);
    expect(state.registers.rbx).toBe(5n);
    expect(state.registers.rcx).toBe(1n);
    expect(state.registers.rdx).toBe(12n);
  });
});
