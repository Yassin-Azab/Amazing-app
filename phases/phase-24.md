# Phase 24 of 56: Assembly in Depth (2/2)

Track: **x86-64 Assembly**. Write the lessons below, following the lesson rules in AGENTS.md.

Then add this world's **boss battle**.

## Lessons
- 7.8 cmovcc and setcc
- 7.9 Loop shapes
- 7.10 Switch statements and jump tables
- 7.11 String instructions: rep movsb
- 7.12 Intel and AT&T syntax
- 7.13 Write a tiny function (1/2)
- 7.14 Write a tiny function (2/2)

## Facts to respect
- Intel syntax: destination first. AT&T: source first.
- 32-bit register writes zero the upper 32 bits; 8 and 16-bit writes do not.
- Address form: [base + index*scale + displacement], scale 1, 2, 4 or 8.
- shr fills with zeros; sar copies the sign bit.
- div divides RDX:RAX; quotient in RAX, remainder in RDX.
- lea computes an address without reading memory.
- jl/jg compare signed values; jb/ja unsigned.
- rep movsb copies RCX bytes from [RSI] to [RDI] (direction flag clear).
