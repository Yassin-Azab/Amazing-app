# Phase 19 of 56: Deeper Architecture (1/2)

Track: **Computer Architecture**. Write the lessons below, following the lesson rules in AGENTS.md.

## Lessons
- 5.1 Building an adder from gates
- 5.2 How a circuit remembers a bit
- 5.3 The von Neumann model
- 5.4 Buses: how the parts talk
- 5.5 Input and output: memory-mapped I/O

## Facts to respect
- Page and cache sizes vary by CPU; 64-byte cache lines are common on x86-64.
- IEEE 754 float: 1 sign, 8 exponent, 23 fraction bits; double: 1, 11, 52.
- XMM registers are 128-bit, YMM 256, ZMM 512 (AVX-512).
- Out-of-order CPUs still retire instructions in program order.
