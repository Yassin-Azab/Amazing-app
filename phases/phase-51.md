# Phase 51 of 56: Inside Windows (1/2)

Track: **Windows Internals**. Write the lessons below, following the lesson rules in AGENTS.md.

## Lessons
- 17.1 The Windows architecture map
- 17.2 ntdll and the native API
- 17.3 Kernel, executive and drivers
- 17.4 Objects and the object manager
- 17.5 Handles and handle tables
- 17.6 Processes and threads inside Windows
- 17.7 The PEB and TEB
- 17.8 Virtual memory: reserve and commit
- 17.9 Memory protection

## Facts to respect
- ntdll.dll is the user-mode doorway to the kernel (ntoskrnl.exe).
- VirtualAlloc can reserve address space without committing it; physical pages arrive on first access.
- Page size 4 KiB; allocation granularity 64 KiB.
- On x64 the GS register points to the current thread's TEB.
- Thread priorities run from 0 to 31.
- IRQL order: PASSIVE, APC, DISPATCH. At DISPATCH or above, code must not touch pageable memory.
- Common integrity levels: Low, Medium, High, System.
