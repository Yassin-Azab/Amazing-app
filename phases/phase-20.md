# Phase 20 of 56: Deeper Architecture (2/2)

Track: **Computer Architecture**. Write the lessons below, following the lesson rules in AGENTS.md.

Then add this world's **boss battle**.

## Lessons
- 5.6 DMA: moving data without the CPU
- 5.7 Floating point (1/2): sign, exponent, fraction
- 5.8 Floating point (2/2): why 0.1 + 0.2 is not 0.3
- 5.9 SIMD: one instruction, many values
- 5.10 Out-of-order and speculative execution

## Facts to respect
- Page and cache sizes vary by CPU; 64-byte cache lines are common on x86-64.
- IEEE 754 float: 1 sign, 8 exponent, 23 fraction bits; double: 1, 11, 52.
- XMM registers are 128-bit, YMM 256, ZMM 512 (AVX-512).
- Out-of-order CPUs still retire instructions in program order.
