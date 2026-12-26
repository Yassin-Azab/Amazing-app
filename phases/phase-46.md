# Phase 46 of 56: Linkers and Loaders in Depth (2/2)

Track: **Linkers and Loaders**. Write the lessons below, following the lesson rules in AGENTS.md.

Then add this world's **boss battle**.

## Lessons
- 15.7 The GOT: a table of addresses
- 15.8 The PLT and lazy binding
- 15.9 The Windows import address table
- 15.10 Base relocations and load addresses
- 15.11 How the loader finds libraries
- 15.12 Constructors and startup order

## Facts to respect
- ELF starts with bytes 7F 45 4C 46; PE files start with MZ.
- Static libraries are archives of object files.
- PLT calls go through GOT entries. With lazy binding they resolve on first call; many distributions resolve everything at load time.
- On Windows the loader fills the import address table.
