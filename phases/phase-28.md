# Phase 28 of 56: The Call Stack (3/3)

Track: **x86-64 Assembly**. Write the lessons below, following the lesson rules in AGENTS.md.

Then add this world's **boss battle**.

## Lessons
- 8.18 Return values
- 8.19 Caller-saved and callee-saved
- 8.20 Trace three nested calls
- 8.21 Recursion (1/2): many frames, same function
- 8.22 Recursion (2/2): unwinding
- 8.23 Stack overflow
- 8.24 Writing past the end of a local array, and why it is dangerous (concept only)
- 8.25 Reading a stack trace

## Facts to respect
Primary architecture is x86-64 in Intel syntax (destination first). ARM64 appears as comparison. Always label which architecture and OS a fact applies to.

- x86-64 and typical ARM64 systems are little-endian. Their stacks grow toward lower addresses.
- `call` pushes the address of the next instruction and jumps; `ret` pops it into RIP.
- ARM64 `bl` puts the return address in X30 (link register), not on the stack; non-leaf functions save it to the stack.
- Windows x64: integer args in RCX, RDX, R8, R9, then stack; caller reserves 32 bytes of shadow space; stack 16-byte aligned at a call; return in RAX.
- System V x86-64 (Linux, Intel macOS): RDI, RSI, RDX, RCX, R8, R9; return in RAX.
- ARM64 standard convention: args in X0 to X7; return in X0.
- Callee-saved general registers, Windows x64: RBX, RBP, RDI, RSI, RSP, R12 to R15. System V: RBX, RBP, RSP, R12 to R15.
- Writing EAX zeroes the upper half of RAX. Writing AX or AL does not.
- RBP as frame pointer is optional; optimized code often omits it.
- Signed comparisons use jl/jg; unsigned use jb/ja.
- `lea` computes an address without reading memory.
- Page size is commonly 4 KiB on x86-64; Apple's ARM64 devices use 16 KiB.
- Windows syscall numbers change between versions; programs normally go through the Windows API and ntdll.
- Memory layout diagrams are simplified; say so. Real layouts vary.

If unsure about a fact, leave it out and list it in `PROGRESS.md` for me to check.
