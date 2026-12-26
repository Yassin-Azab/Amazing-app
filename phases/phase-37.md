# Phase 37 of 56: Files, Services and Design (2/2)

Track: **Operating Systems**. Write the lessons below, following the lesson rules in AGENTS.md.

Then add this world's **boss battle**.

## Lessons
- 12.8 Virtual machines and sandboxes
- 12.9 How malloc manages the heap
- 12.10 Fragmentation
- 12.11 Page replacement: what gets evicted
- 12.12 Semaphores
- 12.13 Journaling file systems
- 12.14 Monolithic kernels and microkernels

## Facts to respect
- Page size is commonly 4 KiB on x86-64; Apple ARM64 devices use 16 KiB.
- Memory layout diagrams are simplified; say so.
- Windows syscall numbers change between versions.
- A mutex has an owner; a counting semaphore tracks a number of permits.
