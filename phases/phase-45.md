# Phase 45 of 56: Linkers and Loaders in Depth (1/2)

Track: **Linkers and Loaders**. Write the lessons below, following the lesson rules in AGENTS.md.

## Lessons
- 15.1 Symbols and symbol tables
- 15.2 Symbol resolution: strong and weak
- 15.3 Static libraries and link order
- 15.4 Relocations (1/2): blanks to fill in
- 15.5 Relocations (2/2): patching addresses
- 15.6 Position-independent code

## Facts to respect
- ELF starts with bytes 7F 45 4C 46; PE files start with MZ.
- Static libraries are archives of object files.
- PLT calls go through GOT entries. With lazy binding they resolve on first call; many distributions resolve everything at load time.
- On Windows the loader fills the import address table.
