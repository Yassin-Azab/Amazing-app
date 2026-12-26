# Phase 36 of 56: Files, Services and Design (1/2)

Track: **Operating Systems**. Write the lessons below, following the lesson rules in AGENTS.md.

## Lessons
- 12.1 Files are bytes; extensions are hints
- 12.2 Magic bytes: MZ, ELF, PNG, ZIP
- 12.3 File systems and paths
- 12.4 Handles and file descriptors
- 12.5 Environment variables
- 12.6 The Windows registry
- 12.7 Services and daemons

## Facts to respect
- Page size is commonly 4 KiB on x86-64; Apple ARM64 devices use 16 KiB.
- Memory layout diagrams are simplified; say so.
- Windows syscall numbers change between versions.
- A mutex has an owner; a counting semaphore tracks a number of permits.
