# Phase 30 of 56: The Operating System (1/2)

Track: **Operating Systems**. Write the lessons below, following the lesson rules in AGENTS.md.

## Lessons
- 9.1 What an OS is for
- 9.2 User mode and kernel mode
- 9.3 Privilege levels
- 9.4 System calls (1/3): asking the kernel
- 9.5 System calls (2/3): there and back
- 9.6 System calls (3/3): Windows API, ntdll, Linux

## Facts to respect
- Page size is commonly 4 KiB on x86-64; Apple ARM64 devices use 16 KiB.
- Memory layout diagrams are simplified; say so.
- Windows syscall numbers change between versions.
- A mutex has an owner; a counting semaphore tracks a number of permits.
