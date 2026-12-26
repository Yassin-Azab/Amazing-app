# Phase 26 of 56: The Call Stack (1/3)

Track: **x86-64 Assembly**. Write the lessons below, following the lesson rules in AGENTS.md.

## Lessons
- 8.1 Why functions must remember where they were
- 8.2 Last in, first out
- 8.3 The stack pointer
- 8.4 Why the stack grows down
- 8.5 push
- 8.6 pop
- 8.7 call and ret (1/2): the return address
- 8.8 call and ret (2/2): the round trip
- 8.9 Stack frames (1/4): one call, one frame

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
