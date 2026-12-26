# Phase 12 of 56: C, Just Enough to Read It (1/2)

Track: **C**. Write the lessons below, following the lesson rules in AGENTS.md.

## Lessons
- 3.1 Why C sits close to the machine
- 3.2 Variables and types
- 3.3 Type sizes: why long differs between Windows and Linux
- 3.4 Functions
- 3.5 if, else and loops
- 3.6 Pointers in C (1/2): & and *

## Facts to respect
- On x86-64: char 1, short 2, int 4, long long 8, pointers 8 bytes.
- long is 4 bytes on 64-bit Windows and 8 on 64-bit Linux.
- Signed integer overflow is undefined behaviour; unsigned arithmetic wraps.
- Pointer arithmetic moves in units of the pointed-to type.
