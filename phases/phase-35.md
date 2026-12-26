# Phase 35 of 56: Virtual Memory (2/2)

Track: **Operating Systems**. Write the lessons below, following the lesson rules in AGENTS.md.

Then add this world's **boss battle**.

## Lessons
- 11.7 Swapping
- 11.8 Read, write, execute permissions
- 11.9 No-execute memory (DEP/NX)
- 11.10 Address randomisation (ASLR)
- 11.11 Stack canaries
- 11.12 Sharing memory between processes

## Facts to respect
- Page size is commonly 4 KiB on x86-64; Apple ARM64 devices use 16 KiB.
- Memory layout diagrams are simplified; say so.
- Windows syscall numbers change between versions.
- A mutex has an owner; a counting semaphore tracks a number of permits.
