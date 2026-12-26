# Phase 18 of 56: The CPU (3/3)

Track: **Computer Architecture**. Write the lessons below, following the lesson rules in AGENTS.md.

Then add this world's **boss battle**.

## Lessons
- 4.15 Pipelines
- 4.16 Branch prediction
- 4.17 Cores and hardware threads
- 4.18 The memory speed ladder
- 4.19 Cache (1/3): cache lines
- 4.20 Cache (2/3): hits and misses
- 4.21 Cache (3/3): L1, L2, L3 and locality

## Facts to respect
- Page and cache sizes vary by CPU; 64-byte cache lines are common on x86-64.
- IEEE 754 float: 1 sign, 8 exponent, 23 fraction bits; double: 1, 11, 52.
- XMM registers are 128-bit, YMM 256, ZMM 512 (AVX-512).
- Out-of-order CPUs still retire instructions in program order.
