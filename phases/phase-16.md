# Phase 16 of 56: The CPU (1/3)

Track: **Computer Architecture**. Write the lessons below, following the lesson rules in AGENTS.md.

## Lessons
- 4.1 What a CPU actually does
- 4.2 Logic gates
- 4.3 The arithmetic logic unit
- 4.4 Registers: the CPU's pockets
- 4.5 x86-64 registers (1/2): the names
- 4.6 x86-64 registers (2/2): RAX, EAX, AX, AL
- 4.7 The instruction pointer

## Facts to respect
- Page and cache sizes vary by CPU; 64-byte cache lines are common on x86-64.
- IEEE 754 float: 1 sign, 8 exponent, 23 fraction bits; double: 1, 11, 52.
- XMM registers are 128-bit, YMM 256, ZMM 512 (AVX-512).
- Out-of-order CPUs still retire instructions in program order.
