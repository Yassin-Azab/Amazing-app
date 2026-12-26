# Phase 39 of 56: Inside Linux (1/3)

Track: **Linux Internals**. Write the lessons below, following the lesson rules in AGENTS.md.

## Lessons
- 13.1 Kernel, distribution and shell
- 13.2 Everything is a file
- 13.3 The directory tree
- 13.4 Inodes and links
- 13.5 Users and root
- 13.6 Permissions (1/2): read, write, execute
- 13.7 Permissions (2/2): setuid and why it needs care

## Facts to respect
- x86-64 syscall: number in RAX; args in RDI, RSI, RDX, R10, R8, R9; result in RAX; RCX and R11 are overwritten.
- write is 1, exit is 60 on x86-64.
- fork returns 0 in the child and the child's PID in the parent.
- execve replaces the program but keeps the PID.
- SIGKILL and SIGSTOP cannot be caught or ignored.
- EEVDF began replacing CFS in kernel 6.6.
- On a directory, the x permission means you may pass through it.
