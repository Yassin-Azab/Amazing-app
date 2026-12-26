# Phase 09 of 56: Bits and Bytes (2/2)

Track: **Foundations**. Write the lessons below, following the lesson rules in AGENTS.md.

Then add this world's **boss battle**.

## Lessons
- 1.10 Overflow and wrap-around
- 1.11 Text as numbers: ASCII
- 1.12 Unicode and UTF-8
- 1.13 Bit operations (1/3): AND, OR and masks
- 1.14 Bit operations (2/3): XOR and NOT
- 1.15 Bit operations (3/3): shifts
- 1.16 Endianness (1/2): which byte goes first
- 1.17 Endianness (2/2): reading a memory dump
- 1.18 Same bytes, different meanings

## Facts to respect
- x86-64 and typical ARM64 systems are little-endian.
- Two's complement signed 8-bit range: -128 to 127.
- UTF-8 uses 1 to 4 bytes per code point; ASCII stays 1 byte.
- Writing EAX zeroes the upper half of RAX.
