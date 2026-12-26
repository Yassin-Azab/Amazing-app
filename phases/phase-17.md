# Phase 17 of 56: The CPU (2/3)

Track: **Computer Architecture**. Write the lessons below, following the lesson rules in AGENTS.md.

## Lessons
- 4.8 The CPU cycle (1/3): fetch
- 4.9 The CPU cycle (2/3): decode
- 4.10 The CPU cycle (3/3): execute and write back
- 4.11 The clock and GHz
- 4.12 Flags
- 4.13 Instruction sets: x86-64 and ARM64
- 4.14 CISC and RISC

## Facts to respect
- Page and cache sizes vary by CPU; 64-byte cache lines are common on x86-64.
- IEEE 754 float: 1 sign, 8 exponent, 23 fraction bits; double: 1, 11, 52.
- XMM registers are 128-bit, YMM 256, ZMM 512 (AVX-512).
- Out-of-order CPUs still retire instructions in program order.
