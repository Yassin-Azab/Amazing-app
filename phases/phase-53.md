# Phase 53 of 56: Kernel Security and Defences (1/2)

Track: **Kernel Security**. Write the lessons below, following the lesson rules in AGENTS.md and the Flag Challenges note for lesson 18.8.

## Lessons
- 18.1 Why the kernel matters most
- 18.2 Where outside input reaches the kernel
- 18.3 Bug class: out-of-bounds access
- 18.4 Bug class: use-after-free
- 18.5 Bug class: integer overflow
- 18.6 Bug class: race conditions
- 18.7 Case study: Dirty COW, a race condition that mattered
- 18.8 Flag Challenge: spot the bug class

## Facts to respect
- Concepts, real patched case studies and defences only. No exploit code, attack steps or working bypass techniques, however the lesson is framed.
- SMEP stops the kernel executing user pages; SMAP stops unintended kernel access to user data.
- Page table isolation was introduced in response to Meltdown.
- A shadow stack keeps a protected second copy of return addresses.
- For each bug class show: the mistake, the impact, the fix.
- Dirty COW (CVE-2016-5195, patched 2016): a race condition in how Linux handled copy-on-write for private read-only memory mappings. Describe only what kind of bug it was and what the fix changed, not how it was used.
- pwn.college is a free, browser-based platform built by Arizona State University. Challenges run in isolated, disposable containers and, for kernel topics, nested virtual machines, each with an intentionally vulnerable practice program and a flag file the solved challenge can read; difficulty runs from introductory to advanced. Describe this structure only, never a specific challenge's solution.
