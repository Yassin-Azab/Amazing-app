# Phase 41 of 56: Inside Linux (3/3)

Track: **Linux Internals**. Write the lessons below, following the lesson rules in AGENTS.md.

Then add this world's **boss battle**.

## Lessons
- 13.15 mmap
- 13.16 Looking inside /proc
- 13.17 How Linux schedules: EEVDF
- 13.18 Namespaces and cgroups: how containers work
- 13.19 Kernel modules
- 13.20 Booting Linux: GRUB to systemd

## Facts to respect
- x86-64 syscall: number in RAX; args in RDI, RSI, RDX, R10, R8, R9; result in RAX; RCX and R11 are overwritten.
- write is 1, exit is 60 on x86-64.
- fork returns 0 in the child and the child's PID in the parent.
- execve replaces the program but keeps the PID.
- SIGKILL and SIGSTOP cannot be caught or ignored.
- EEVDF began replacing CFS in kernel 6.6.
- On a directory, the x permission means you may pass through it.
