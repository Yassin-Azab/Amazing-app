# Phase 52 of 56: Inside Windows (2/2)

Track: **Windows Internals**. Write the lessons below, following the lesson rules in AGENTS.md.

Then add this world's **boss battle**.

## Lessons
- 17.10 How DLLs are loaded
- 17.11 Thread priorities and quantum
- 17.12 Interrupt request levels
- 17.13 The I/O manager and IRPs
- 17.14 Registry hives, keys and values
- 17.15 The Service Control Manager
- 17.16 Access tokens and SIDs
- 17.17 ACLs, integrity levels and UAC
- 17.18 Exploring safely with Sysinternals

## Facts to respect
- ntdll.dll is the user-mode doorway to the kernel (ntoskrnl.exe).
- VirtualAlloc can reserve address space without committing it; physical pages arrive on first access.
- Page size 4 KiB; allocation granularity 64 KiB.
- On x64 the GS register points to the current thread's TEB.
- Thread priorities run from 0 to 31.
- IRQL order: PASSIVE, APC, DISPATCH. At DISPATCH or above, code must not touch pageable memory.
- Common integrity levels: Low, Medium, High, System.
