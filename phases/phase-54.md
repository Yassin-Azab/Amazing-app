# Phase 54 of 56: Kernel Security and Defences (2/2)

Track: **Kernel Security**. Write the lessons below, following the lesson rules in AGENTS.md.

Then add this world's **boss battle**.

## Lessons
- 18.9 Defences: no-execute memory and KASLR
- 18.10 Defences: SMEP and SMAP
- 18.11 Defences: page table isolation
- 18.12 Defences: shadow stacks and control-flow integrity
- 18.13 Windows defences: signed drivers, PatchGuard, memory integrity
- 18.14 Finding and fixing: fuzzing, sanitizers and disclosure
- 18.15 How researchers practice safely: isolated labs and capture-the-flag
- 18.16 Where to go next: real hands-on kernel practice

## Facts to respect
- Concepts, real patched case studies and defences only. No exploit code, attack steps or working bypass techniques, however the lesson is framed.
- SMEP stops the kernel executing user pages; SMAP stops unintended kernel access to user data.
- Page table isolation was introduced in response to Meltdown.
- A shadow stack keeps a protected second copy of return addresses.
- For each bug class show: the mistake, the impact, the fix.
- Dirty COW (CVE-2016-5195, patched 2016): a race condition in how Linux handled copy-on-write for private read-only memory mappings. Describe only what kind of bug it was and what the fix changed, not how it was used.
- pwn.college is a free, browser-based platform built by Arizona State University. Challenges run in isolated, disposable containers and, for kernel topics, nested virtual machines, each with an intentionally vulnerable practice program and a flag file the solved challenge can read; difficulty runs from introductory to advanced. Describe this structure only, never a specific challenge's solution.
