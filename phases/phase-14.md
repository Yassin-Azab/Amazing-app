# Phase 14 of 56: Tool: Teaching interpreter

A tiny deterministic interpreter for a teaching subset of x86-64: mov, movzx, movsx, add, sub, inc, dec, imul, and, or, xor, not, shl, shr, sar, lea, cmp, test, jmp, je, jne, jl, jle, jg, jge, jb, jbe, ja, jae, cmovcc, push, pop, call, ret. Memory operands: [base + index*scale + displacement]. Supports stepping forward and back. Unit-test every instruction and flag. Lesson results and quiz answers must be computed by it, never hand-typed.
