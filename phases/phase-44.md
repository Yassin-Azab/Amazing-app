# Phase 44 of 56: From Code to Program (2/2)

Track: **Linkers and Loaders**. Write the lessons below, following the lesson rules in AGENTS.md.

Then add this world's **boss battle**.

## Lessons
- 14.9 Executable formats: PE, ELF, Mach-O
- 14.10 Sections (1/2): code and constants
- 14.11 Sections (2/2): .data and .bss
- 14.12 The loader
- 14.13 What runs before main
- 14.14 What optimizers do to your code
- 14.15 Symbols, and what compiling throws away

## Facts to respect
- ELF starts with bytes 7F 45 4C 46; PE files start with MZ.
- Static libraries are archives of object files.
- PLT calls go through GOT entries. With lazy binding they resolve on first call; many distributions resolve everything at load time.
- On Windows the loader fills the import address table.
