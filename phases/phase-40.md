# Phase 40 of 56: Inside Linux (2/3)

Track: **Linux Internals**. Write the lessons below, following the lesson rules in AGENTS.md.

## Lessons
- 13.8 File descriptors 0, 1 and 2
- 13.9 Pipes and redirection
- 13.10 fork
- 13.11 exec and wait
- 13.12 Zombies and orphans
- 13.13 Signals
- 13.14 The syscall instruction on x86-64 Linux

## Facts to respect
- x86-64 syscall: number in RAX; args in RDI, RSI, RDX, R10, R8, R9; result in RAX; RCX and R11 are overwritten.
- write is 1, exit is 60 on x86-64.
- fork returns 0 in the child and the child's PID in the parent.
- execve replaces the program but keeps the PID.
- SIGKILL and SIGSTOP cannot be caught or ignored.
- EEVDF began replacing CFS in kernel 6.6.
- On a directory, the x permission means you may pass through it.
