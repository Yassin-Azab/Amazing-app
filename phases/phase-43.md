# Phase 43 of 56: From Code to Program (1/2)

Track: **Linkers and Loaders**. Write the lessons below, following the lesson rules in AGENTS.md.

## Lessons
- 14.1 Source code and machine code
- 14.2 Compiled, interpreted, JIT
- 14.3 Building (1/3): preprocess and compile
- 14.4 Building (2/3): assemble into object files
- 14.5 Building (3/3): link
- 14.6 Static and dynamic linking
- 14.7 DLLs and shared libraries
- 14.8 Imports and exports

## Facts to respect
- ELF starts with bytes 7F 45 4C 46; PE files start with MZ.
- Static libraries are archives of object files.
- PLT calls go through GOT entries. With lazy binding they resolve on first call; many distributions resolve everything at load time.
- On Windows the loader fills the import address table.
