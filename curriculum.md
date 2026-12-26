# Curriculum

## World 0: Boot Camp [Foundations]
0.1 Your computer is a fast, very literal reader
0.2 The team: CPU, RAM, storage, OS
0.3 What happens when you tap an app (big picture)

## World 1: Bits and Bytes [Foundations]
1.1 Bits: two states
1.2 Binary counting (1/2): place value
1.3 Binary counting (2/2): convert both ways
1.4 Byte, word, dword, qword
1.5 Hex (1/3): why it exists
1.6 Hex (2/3): one digit is 4 bits
1.7 Hex (3/3): reading 0x values
1.8 Negative numbers (1/2): the sign problem
1.9 Negative numbers (2/2): two's complement
1.10 Overflow and wrap-around
1.11 Text as numbers: ASCII
1.12 Unicode and UTF-8
1.13 Bit operations (1/3): AND, OR and masks
1.14 Bit operations (2/3): XOR and NOT
1.15 Bit operations (3/3): shifts
1.16 Endianness (1/2): which byte goes first
1.17 Endianness (2/2): reading a memory dump
1.18 Same bytes, different meanings

## World 2: Memory [Foundations]
2.1 A street of numbered boxes
2.2 Addresses are just numbers
2.3 Values that span several bytes
2.4 Pointers (1/4): a box holding an address
2.5 Pointers (2/4): following it
2.6 Pointers (3/4): pointer to a pointer
2.7 Pointers (4/4): null and dangling
2.8 Arrays: base + index × size
2.9 Strings and the zero terminator
2.10 Structs and offsets
2.11 Alignment and padding

## World 3: C, Just Enough to Read It [C]
3.1 Why C sits close to the machine
3.2 Variables and types
3.3 Type sizes: why long differs between Windows and Linux
3.4 Functions
3.5 if, else and loops
3.6 Pointers in C (1/2): & and *
3.7 Pointers in C (2/2): pointer arithmetic
3.8 Arrays in C
3.9 Strings in C
3.10 Structs in C
3.11 malloc and free
3.12 Undefined behaviour

## World 4: The CPU [Computer Architecture]
4.1 What a CPU actually does
4.2 Logic gates
4.3 The arithmetic logic unit
4.4 Registers: the CPU's pockets
4.5 x86-64 registers (1/2): the names
4.6 x86-64 registers (2/2): RAX, EAX, AX, AL
4.7 The instruction pointer
4.8 The CPU cycle (1/3): fetch
4.9 The CPU cycle (2/3): decode
4.10 The CPU cycle (3/3): execute and write back
4.11 The clock and GHz
4.12 Flags
4.13 Instruction sets: x86-64 and ARM64
4.14 CISC and RISC
4.15 Pipelines
4.16 Branch prediction
4.17 Cores and hardware threads
4.18 The memory speed ladder
4.19 Cache (1/3): cache lines
4.20 Cache (2/3): hits and misses
4.21 Cache (3/3): L1, L2, L3 and locality

## World 5: Deeper Architecture [Computer Architecture]
5.1 Building an adder from gates
5.2 How a circuit remembers a bit
5.3 The von Neumann model
5.4 Buses: how the parts talk
5.5 Input and output: memory-mapped I/O
5.6 DMA: moving data without the CPU
5.7 Floating point (1/2): sign, exponent, fraction
5.8 Floating point (2/2): why 0.1 + 0.2 is not 0.3
5.9 SIMD: one instruction, many values
5.10 Out-of-order and speculative execution

## World 6: Reading Assembly [x86-64 Assembly]
6.1 Machine code and assembly
6.2 Anatomy of an instruction
6.3 mov (1/2): between registers
6.4 mov (2/2): memory and [brackets]
6.5 add, sub, inc, dec
6.6 Multiply, divide and shift shortcuts
6.7 lea
6.8 Common idioms: xor eax, eax
6.9 cmp and test
6.10 jmp
6.11 Conditional jumps (1/2): equal and not equal
6.12 Conditional jumps (2/2): signed and unsigned
6.13 Spot the if/else
6.14 Spot the loop
6.15 ARM64 postcard: ldr, str, add, b

## World 7: Assembly in Depth [x86-64 Assembly]
7.1 Operand sizes: byte, word, dword and qword ptr
7.2 Widening values: movzx and movsx
7.3 Addressing modes (1/2): base and displacement
7.4 Addressing modes (2/2): index times scale
7.5 RIP-relative addressing
7.6 Shifts: shl, shr and sar
7.7 imul and div
7.8 cmovcc and setcc
7.9 Loop shapes
7.10 Switch statements and jump tables
7.11 String instructions: rep movsb
7.12 Intel and AT&T syntax
7.13 Write a tiny function (1/2)
7.14 Write a tiny function (2/2)

## World 8: The Call Stack [x86-64 Assembly]
8.1 Why functions must remember where they were
8.2 Last in, first out
8.3 The stack pointer
8.4 Why the stack grows down
8.5 push
8.6 pop
8.7 call and ret (1/2): the return address
8.8 call and ret (2/2): the round trip
8.9 Stack frames (1/4): one call, one frame
8.10 Stack frames (2/4): local variables
8.11 Stack frames (3/4): the base pointer
8.12 Stack frames (4/4): prologue and epilogue
8.13 What a calling convention is
8.14 Windows x64 (1/2): RCX, RDX, R8, R9
8.15 Windows x64 (2/2): shadow space and alignment
8.16 System V arguments
8.17 ARM64 arguments and the link register
8.18 Return values
8.19 Caller-saved and callee-saved
8.20 Trace three nested calls
8.21 Recursion (1/2): many frames, same function
8.22 Recursion (2/2): unwinding
8.23 Stack overflow
8.24 Writing past the end of a local array, and why it is dangerous (concept only)
8.25 Reading a stack trace

## World 9: The Operating System [Operating Systems]
9.1 What an OS is for
9.2 User mode and kernel mode
9.3 Privilege levels
9.4 System calls (1/3): asking the kernel
9.5 System calls (2/3): there and back
9.6 System calls (3/3): Windows API, ntdll, Linux
9.7 Interrupts
9.8 Exceptions and faults
9.9 Device drivers
9.10 Booting (1/2): firmware
9.11 Booting (2/2): bootloader to desktop

## World 10: Processes and Threads [Operating Systems]
10.1 Program and process
10.2 What a process owns
10.3 The address space map
10.4 Stack and heap
10.5 Asking for heap memory
10.6 Leaks and use-after-free
10.7 Threads: one process, many stacks
10.8 Process states
10.9 Context switches
10.10 Scheduling (1/2): time slices
10.11 Scheduling (2/2): priorities
10.12 Race conditions
10.13 Locks
10.14 Deadlock
10.15 How processes talk

## World 11: Virtual Memory [Operating Systems]
11.1 The private memory illusion
11.2 Pages
11.3 Page tables (1/2): translation
11.4 Page tables (2/2): levels
11.5 The TLB
11.6 Page faults
11.7 Swapping
11.8 Read, write, execute permissions
11.9 No-execute memory (DEP/NX)
11.10 Address randomisation (ASLR)
11.11 Stack canaries
11.12 Sharing memory between processes

## World 12: Files, Services and Design [Operating Systems]
12.1 Files are bytes; extensions are hints
12.2 Magic bytes: MZ, ELF, PNG, ZIP
12.3 File systems and paths
12.4 Handles and file descriptors
12.5 Environment variables
12.6 The Windows registry
12.7 Services and daemons
12.8 Virtual machines and sandboxes
12.9 How malloc manages the heap
12.10 Fragmentation
12.11 Page replacement: what gets evicted
12.12 Semaphores
12.13 Journaling file systems
12.14 Monolithic kernels and microkernels

## World 13: Inside Linux [Linux Internals]
13.1 Kernel, distribution and shell
13.2 Everything is a file
13.3 The directory tree
13.4 Inodes and links
13.5 Users and root
13.6 Permissions (1/2): read, write, execute
13.7 Permissions (2/2): setuid and why it needs care
13.8 File descriptors 0, 1 and 2
13.9 Pipes and redirection
13.10 fork
13.11 exec and wait
13.12 Zombies and orphans
13.13 Signals
13.14 The syscall instruction on x86-64 Linux
13.15 mmap
13.16 Looking inside /proc
13.17 How Linux schedules: EEVDF
13.18 Namespaces and cgroups: how containers work
13.19 Kernel modules
13.20 Booting Linux: GRUB to systemd

## World 14: From Code to Program [Linkers and Loaders]
14.1 Source code and machine code
14.2 Compiled, interpreted, JIT
14.3 Building (1/3): preprocess and compile
14.4 Building (2/3): assemble into object files
14.5 Building (3/3): link
14.6 Static and dynamic linking
14.7 DLLs and shared libraries
14.8 Imports and exports
14.9 Executable formats: PE, ELF, Mach-O
14.10 Sections (1/2): code and constants
14.11 Sections (2/2): .data and .bss
14.12 The loader
14.13 What runs before main
14.14 What optimizers do to your code
14.15 Symbols, and what compiling throws away

## World 15: Linkers and Loaders in Depth [Linkers and Loaders]
15.1 Symbols and symbol tables
15.2 Symbol resolution: strong and weak
15.3 Static libraries and link order
15.4 Relocations (1/2): blanks to fill in
15.5 Relocations (2/2): patching addresses
15.6 Position-independent code
15.7 The GOT: a table of addresses
15.8 The PLT and lazy binding
15.9 The Windows import address table
15.10 Base relocations and load addresses
15.11 How the loader finds libraries
15.12 Constructors and startup order

## World 16: Reverse Engineering [Reverse Engineering]
16.1 What reverse engineering is, and the rules
16.2 Static and dynamic analysis
16.3 Meet the tools: Ghidra, x64dbg, GDB
16.4 Compile your own practice target
16.5 Reading a disassembly listing
16.6 Finding main
16.7 Where functions start and end
16.8 Strings and cross-references
16.9 Imports as clues
16.10 Recognising local variables and arguments
16.11 Recognising if/else and loops
16.12 Recognising switch statements
16.13 Recognising arrays and structs
16.14 Decompilers and their limits
16.15 Rename, comment, understand
16.16 Breakpoints
16.17 Stepping and watching values
16.18 Optimised and stripped programs
16.19 Case study (1/2): map a mystery program of your own
16.20 Case study (2/2): explain what it does

## World 17: Inside Windows [Windows Internals]
17.1 The Windows architecture map
17.2 ntdll and the native API
17.3 Kernel, executive and drivers
17.4 Objects and the object manager
17.5 Handles and handle tables
17.6 Processes and threads inside Windows
17.7 The PEB and TEB
17.8 Virtual memory: reserve and commit
17.9 Memory protection
17.10 How DLLs are loaded
17.11 Thread priorities and quantum
17.12 Interrupt request levels
17.13 The I/O manager and IRPs
17.14 Registry hives, keys and values
17.15 The Service Control Manager
17.16 Access tokens and SIDs
17.17 ACLs, integrity levels and UAC
17.18 Exploring safely with Sysinternals

## World 18: Kernel Security and Defences [Kernel Security]
18.1 Why the kernel matters most
18.2 Where outside input reaches the kernel
18.3 Bug class: out-of-bounds access
18.4 Bug class: use-after-free
18.5 Bug class: integer overflow
18.6 Bug class: race conditions
18.7 Case study: Dirty COW, a race condition that mattered
18.8 Flag Challenge: spot the bug class
18.9 Defences: no-execute memory and KASLR
18.10 Defences: SMEP and SMAP
18.11 Defences: page table isolation
18.12 Defences: shadow stacks and control-flow integrity
18.13 Windows defences: signed drivers, PatchGuard, memory integrity
18.14 Finding and fixing: fuzzing, sanitizers and disclosure
18.15 How researchers practice safely: isolated labs and capture-the-flag
18.16 Where to go next: real hands-on kernel practice

## World 19: Final Boss: Double-click to Exit [Finale]
19.1 (1/4) From disk to process
19.2 (2/4) First thread to main
19.3 (3/4) Stack, memory and system calls together
19.4 (4/4) Exit and cleanup
