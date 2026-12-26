# Phase 23 of 56: Assembly in Depth (1/2)

Track: **x86-64 Assembly**. Write the lessons below, following the lesson rules in AGENTS.md.

## Lessons
- 7.1 Operand sizes: byte, word, dword and qword ptr
- 7.2 Widening values: movzx and movsx
- 7.3 Addressing modes (1/2): base and displacement
- 7.4 Addressing modes (2/2): index times scale
- 7.5 RIP-relative addressing
- 7.6 Shifts: shl, shr and sar
- 7.7 imul and div

## Facts to respect
- Intel syntax: destination first. AT&T: source first.
- 32-bit register writes zero the upper 32 bits; 8 and 16-bit writes do not.
- Address form: [base + index*scale + displacement], scale 1, 2, 4 or 8.
- shr fills with zeros; sar copies the sign bit.
- div divides RDX:RAX; quotient in RAX, remainder in RDX.
- lea computes an address without reading memory.
- jl/jg compare signed values; jb/ja unsigned.
- rep movsb copies RCX bytes from [RSI] to [RDI] (direction flag clear).
