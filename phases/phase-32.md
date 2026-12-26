# Phase 32 of 56: Processes and Threads (1/2)

Track: **Operating Systems**. Write the lessons below, following the lesson rules in AGENTS.md.

## Lessons
- 10.1 Program and process
- 10.2 What a process owns
- 10.3 The address space map
- 10.4 Stack and heap
- 10.5 Asking for heap memory
- 10.6 Leaks and use-after-free
- 10.7 Threads: one process, many stacks
- 10.8 Process states

## Facts to respect
- Page size is commonly 4 KiB on x86-64; Apple ARM64 devices use 16 KiB.
- Memory layout diagrams are simplified; say so.
- Windows syscall numbers change between versions.
- A mutex has an owner; a counting semaphore tracks a number of permits.
