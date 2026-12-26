# Phase 21 of 56: Reading Assembly (1/2)

Track: **x86-64 Assembly**. Write the lessons below, following the lesson rules in AGENTS.md.

## Lessons
- 6.1 Machine code and assembly
- 6.2 Anatomy of an instruction
- 6.3 mov (1/2): between registers
- 6.4 mov (2/2): memory and [brackets]
- 6.5 add, sub, inc, dec
- 6.6 Multiply, divide and shift shortcuts
- 6.7 lea
- 6.8 Common idioms: xor eax, eax

## Facts to respect
- Intel syntax: destination first. AT&T: source first.
- 32-bit register writes zero the upper 32 bits; 8 and 16-bit writes do not.
- Address form: [base + index*scale + displacement], scale 1, 2, 4 or 8.
- shr fills with zeros; sar copies the sign bit.
- div divides RDX:RAX; quotient in RAX, remainder in RDX.
- lea computes an address without reading memory.
- jl/jg compare signed values; jb/ja unsigned.
- rep movsb copies RCX bytes from [RSI] to [RDI] (direction flag clear).
