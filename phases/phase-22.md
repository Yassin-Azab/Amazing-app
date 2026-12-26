# Phase 22 of 56: Reading Assembly (2/2)

Track: **x86-64 Assembly**. Write the lessons below, following the lesson rules in AGENTS.md.

Then add this world's **boss battle**.

## Lessons
- 6.9 cmp and test
- 6.10 jmp
- 6.11 Conditional jumps (1/2): equal and not equal
- 6.12 Conditional jumps (2/2): signed and unsigned
- 6.13 Spot the if/else
- 6.14 Spot the loop
- 6.15 ARM64 postcard: ldr, str, add, b

## Facts to respect
- Intel syntax: destination first. AT&T: source first.
- 32-bit register writes zero the upper 32 bits; 8 and 16-bit writes do not.
- Address form: [base + index*scale + displacement], scale 1, 2, 4 or 8.
- shr fills with zeros; sar copies the sign bit.
- div divides RDX:RAX; quotient in RAX, remainder in RDX.
- lea computes an address without reading memory.
- jl/jg compare signed values; jb/ja unsigned.
- rep movsb copies RCX bytes from [RSI] to [RDI] (direction flag clear).
