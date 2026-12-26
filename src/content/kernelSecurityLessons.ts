import type { LessonContent } from './schema';

type Choice = { id: string; label: string; correct: boolean; explanation: string };
type Step = { code: string; note: string };
type Challenge = { difficulty: string; flag: string };
type Resource = { label: string; url: string; note: string };
type Spec = {
  id: string; title: string; hook: string; right: string; wrong: string; wrongWhy: string;
  show: string; analogy: string; limit: string; visual: string; tryPrompt: string; steps: Step[];
  q1: string; a1: string; d1: string; why1: string; q2: string; a2: string; d2: string; why2: string; teaser: string;
  challenge?: Challenge; resource?: Resource;
};

function makeLesson(spec: Spec): LessonContent {
  const options = (answer: string, distractor: string, explanation: string): Choice[] => [
    { id: 'right', label: answer, correct: true, explanation: 'That is right.' },
    { id: 'other', label: distractor, correct: false, explanation },
  ];
  return {
    id: spec.id,
    title: spec.title,
    world: 18,
    track: 'Kernel Security',
    durationSeconds: 90,
    reviewItems: [spec.id + '-core', spec.id + '-defense'],
    challenge: spec.challenge,
    resource: spec.resource,
    cards: [
      { id: 'hook', kind: 'predict', text: 'Hook · Guess', prompt: spec.hook, interactive: true, choices: options(spec.right, spec.wrong, spec.wrongWhy) },
      { id: 'show', kind: 'explain', text: spec.show, analogy: spec.analogy, breakPoint: spec.limit, visual: ('kernel-' + spec.visual) as `kernel-${string}`, interactive: false },
      { id: 'try', kind: 'codeStep', text: 'Try · Trace.', prompt: spec.tryPrompt, lines: spec.steps, interactive: true },
      { id: 'check-one', kind: 'multipleChoice', text: 'Check', prompt: spec.q1, interactive: true, choices: options(spec.a1, spec.d1, spec.why1) },
      { id: 'check-two', kind: 'multipleChoice', text: 'Check', prompt: spec.q2, interactive: true, choices: options(spec.a2, spec.d2, spec.why2) },
      { id: 'teaser', kind: 'explain', text: spec.teaser, interactive: false },
    ],
  };
}

const specs: Spec[] = [
  {
    id: '18.1', title: 'Why the kernel matters most',
    hook: 'Can one kernel bug affect many apps?', right: 'Yes, shared resources', wrong: 'No, just one app', wrongWhy: 'Kernel code can affect shared memory and devices.',
    show: 'Kernel code has broad authority over memory, devices, and processes.', analogy: 'Like a building’s master control room.', limit: 'That authority also makes kernel bugs affect more of the system.', visual: 'authority',
    tryPrompt: 'Follow the boundary between an app and the kernel.', steps: [{ code: 'app request', note: 'Untrusted input starts outside.' }, { code: 'kernel boundary', note: 'The OS checks the request.' }, { code: 'shared resource', note: 'Kernel code can affect the system.' }],
    q1: 'Why can a kernel bug have wide impact?', a1: 'The kernel manages shared resources', d1: 'Every app is kernel code', why1: 'Apps normally run with less authority than the kernel.',
    q2: 'What helps limit a mistake?', a2: 'Checks and privilege boundaries', d2: 'Giving every app kernel access', why2: 'Boundaries and validation can limit what faulty code affects.', teaser: 'Next: trace where outside input meets the kernel.'
  },
  {
    id: '18.2', title: 'Where outside input reaches the kernel',
    hook: 'Can device input reach kernel code?', right: 'Yes, through OS interfaces', wrong: 'No, devices bypass the OS', wrongWhy: 'System calls and device I/O carry requests into OS code.',
    show: 'On x86-64 Linux and Windows, system calls and device I/O carry requests into kernel code.', analogy: 'Like a service window for requests.', limit: 'Each OS has different interfaces and driver paths.', visual: 'input-boundary',
    tryPrompt: 'Sort a request’s path.', steps: [{ code: 'outside bytes', note: 'An app or device supplies data.' }, { code: 'OS interface', note: 'A system call or I/O path receives it.' }, { code: 'validate first', note: 'Kernel code checks before use.' }],
    q1: 'What should kernel code assume about outside data?', a1: 'It needs checking', d1: 'It is always well formed', why1: 'Input may be incomplete, oversized, or otherwise unexpected.',
    q2: 'Which path can carry a program request?', a2: 'A system call', d2: 'A CPU brand label', why2: 'System calls are controlled requests from programs to the OS.', teaser: 'Next: see what an unchecked index can damage.'
  },
  {
    id: '18.3', title: 'Bug class: out-of-bounds access',
    hook: 'What if code uses an index past an array’s end?', right: 'It accesses outside the array', wrong: 'It safely grows the array', wrongWhy: 'An index does not automatically enlarge the memory region.',
    show: 'Buffer: reserved memory for data. Mistake: index past it. Impact: nearby damage. Fix: check bounds first.', analogy: 'Like reaching past the last drawer.', limit: 'Real memory is bytes, not drawers.', visual: 'bounds',
    tryPrompt: 'Step through a safe array check.', steps: [{ code: 'read index', note: 'Treat the value as untrusted.' }, { code: 'compare with length', note: 'Reject an index outside the array.' }, { code: 'use element', note: 'Access only after the check.' }],
    q1: 'What is the mistake in this bug class?', a1: 'Using an index outside its buffer', d1: 'Checking an index before use', why1: 'Checking first is the defense; going outside is the bug.',
    q2: 'What is a direct defense?', a2: 'Validate bounds before access', d2: 'Assume the buffer is endless', why2: 'Every buffer has a finite valid range.', teaser: 'Next: memory can also outlive the object that owned it.'
  },
  {
    id: '18.4', title: 'Bug class: use-after-free',
    hook: 'Is released memory safe through an old reference?', right: 'No, it may be reused', wrong: 'Yes, contents stay reserved', wrongWhy: 'Released memory can be reused by another object.',
    show: 'Mistake: use memory after release. Impact: corrupted state or crash. Fix: track ownership and lifetime.', analogy: 'Like using a returned locker key.', limit: 'Clearing a pointer helps but does not fix every shared reference.', visual: 'lifetime',
    tryPrompt: 'Track the object’s lifetime.', steps: [{ code: 'allocate object', note: 'A reference points to live storage.' }, { code: 'release object', note: 'That storage is no longer owned.' }, { code: 'check lifetime', note: 'Do not use stale references.' }],
    q1: 'What makes a reference stale here?', a1: 'Its object was released', d1: 'The object is still owned', why1: 'A live, owned object has not yet been freed.',
    q2: 'What helps prevent this bug?', a2: 'Clear ownership and lifetime rules', d2: 'Reuse old references freely', why2: 'Rules make it clear which code may keep using an object.', teaser: 'Next: arithmetic can make a size unexpectedly small.'
  },
  {
    id: '18.5', title: 'Bug class: integer overflow',
    hook: 'Can fixed-size integer math wrap?', right: 'Yes, it can wrap', wrong: 'No, it grows forever', wrongWhy: 'Machine integers have fixed widths.',
    show: 'Mistake: size math overflows. Impact: allocate too little. Fix: use checked arithmetic before allocation and access.', analogy: 'Like an odometer rolling past its limit.', limit: 'Exact behavior depends on the integer type and language.', visual: 'overflow',
    tryPrompt: 'Follow a checked size calculation.', steps: [{ code: 'count × item size', note: 'Calculate required storage.' }, { code: 'check overflow', note: 'Detect an unrepresentable result.' }, { code: 'allocate if valid', note: 'Do not trust a wrapped size.' }],
    q1: 'How can overflow affect an allocation?', a1: 'It can make the size too small', d1: 'It always requests extra memory', why1: 'A wrapped result may be smaller than the real requirement.',
    q2: 'When should code check the result?', a2: 'Before using it as a size', d2: 'Only after writing into memory', why2: 'A check after access happens too late.', teaser: 'Next: two CPU flows can race over shared state.'
  },
  {
    id: '18.6', title: 'Bug class: race conditions',
    hook: 'Can shared state change during a check?', right: 'Yes, another flow may change it', wrong: 'No, checks freeze values', wrongWhy: 'Another thread or CPU may update it.',
    show: 'Race condition: shared state changes mid-check. Impact: inconsistent use. Fix: synchronize updates.', analogy: 'Like two people editing one checklist.', limit: 'Locks must protect the right shared state.', visual: 'race',
    tryPrompt: 'Compare an unsafe and protected update.', steps: [{ code: 'read shared state', note: 'Another flow may also be active.' }, { code: 'protect the update', note: 'Use a suitable synchronization rule.' }, { code: 'finish consistently', note: 'Readers see a valid state.' }],
    q1: 'What creates a race condition?', a1: 'Timing changes a shared result', d1: 'A CPU has two cores', why1: 'Multiple cores alone are fine; unsynchronized shared access is the issue.',
    q2: 'What can protect a shared update?', a2: 'A suitable lock or atomic operation', d2: 'A longer variable name', why2: 'Synchronization controls how concurrent code changes shared state.', teaser: 'Next: one Linux race became the Dirty COW case study.'
  },
  {
    id: '18.7', title: 'Case study: Dirty COW',
    hook: 'What kind of bug was Dirty COW (CVE-2016-5195)?', right: 'A copy-on-write race condition', wrong: 'A Windows driver signing issue', wrongWhy: 'Dirty COW was a Linux memory-management race, not a Windows driver policy.',
    show: 'Copy-on-write shares until change. Dirty COW (Linux CVE-2016-5195) was a race on private read-only mappings. Impact: weakened protection. Fix: stronger COW checks.', analogy: 'Like copying a shared form before edits.', limit: 'No reproduction details here.', visual: 'dirty-cow',
    tryPrompt: 'Separate the bug class from its fix.', steps: [{ code: 'private mapping', note: 'Copy-on-write protects the original.' }, { code: 'racing updates', note: 'The old path mishandled concurrency.' }, { code: 'patched synchronization', note: 'The fix preserved copy-on-write rules.' }],
    q1: 'Which bug class describes Dirty COW?', a1: 'Race condition', d1: 'Integer overflow', why1: 'The patched Linux issue involved concurrent copy-on-write handling.',
    q2: 'What did the fix address?', a2: 'Synchronization in the copy-on-write path', d2: 'Windows driver signatures', why2: 'CVE-2016-5195 affected Linux memory-management synchronization.', teaser: 'Next: your first safe flag challenge asks you to spot a bug class.'
  },
  {
    id: '18.8', title: 'Flag Challenge: spot the bug class',
    hook: 'Scenario: code uses an index without checking array length. What bug?', right: 'Out-of-bounds access', wrong: 'Use-after-free', wrongWhy: 'The index may exceed the array; freeing is a different mistake.',
    show: 'A bad index crosses a buffer boundary. The safe fix checks the index before access.', analogy: 'Like choosing a drawer number beyond the cabinet.', limit: 'This is a teaching puzzle, not a real driver task.', visual: 'flag-challenge',
    tryPrompt: 'Trace the defensive order.', steps: [{ code: 'receive index', note: 'Input can be unexpected.' }, { code: 'check array length', note: 'Reject outside positions.' }, { code: 'access valid item', note: 'Continue only when the check passes.' }],
    q1: 'What should the driver do before access?', a1: 'Check the index against the length', d1: 'Assume the index is valid', why1: 'The length defines which positions exist.',
    q2: 'What does the challenge reward?', a2: 'A saved learning flag', d2: 'Access to a real kernel', why2: 'Ring Zero challenges are quiz cards and do not run kernel code.', teaser: 'Next: see how NX and address randomization add protection.',
    challenge: { difficulty: 'Introductory', flag: 'flag{bounds_checked}' }
  },
  {
    id: '18.9', title: 'Defences: no-execute memory and KASLR',
    hook: 'Can data pages be non-executable?', right: 'Yes, NX can block execution', wrong: 'No, reads mean execution', wrongWhy: 'Read permission does not require execute permission.',
    show: 'No-execute (NX) blocks running data pages. Linux x86-64 KASLR randomizes kernel address layout at boot.', analogy: 'Like marked doors and shuffled room numbers.', limit: 'Randomness raises difficulty; it does not fix bugs.', visual: 'nx-kaslr',
    tryPrompt: 'Match each defence to its job.', steps: [{ code: 'NX permission', note: 'Blocks instruction fetch from a page.' }, { code: 'Linux KASLR', note: 'Randomizes kernel locations at boot.' }, { code: 'bug fix', note: 'Still needed for the root mistake.' }],
    q1: 'What does NX protect against?', a1: 'Executing code from marked data pages', d1: 'Every memory bug', why1: 'NX limits execution from selected pages but cannot prevent all bugs.',
    q2: 'What does KASLR change?', a2: 'Kernel memory locations', d2: 'The bug’s logic', why2: 'Address randomization changes layout, not the underlying code defect.', teaser: 'Next: two x86-64 protections guard the user/kernel boundary.'
  },
  {
    id: '18.10', title: 'Defences: SMEP and SMAP',
    hook: 'Do SMEP and SMAP have the same job?', right: 'No: execution versus data access', wrong: 'Yes, both encrypt pages', wrongWhy: 'They restrict supervisor access; neither encrypts memory.',
    show: 'On x86-64, SMEP blocks kernel execution from user pages; SMAP blocks unintended kernel data access to them.', analogy: 'Like separate read and run badges.', limit: 'The CPU feature and OS configuration must support and enable them.', visual: 'smep-smap',
    tryPrompt: 'Sort the two protections by job.', steps: [{ code: 'SMEP', note: 'Restricts supervisor instruction fetch.' }, { code: 'SMAP', note: 'Restricts unintended supervisor data access.' }, { code: 'OS enables support', note: 'Availability depends on hardware and setup.' }],
    q1: 'Which one blocks kernel execution from user pages?', a1: 'SMEP', d1: 'SMAP', why1: 'SMEP is the supervisor-mode execution prevention feature.',
    q2: 'Which one blocks unintended kernel data access to user pages?', a2: 'SMAP', d2: 'SMEP', why2: 'SMAP restricts supervisor-mode data access to user pages.', teaser: 'Next: Linux page table isolation followed the Meltdown response.'
  },
  {
    id: '18.11', title: 'Defence: page table isolation',
    hook: 'Did Linux add page table isolation after Meltdown?', right: 'Yes, it limits user-mode kernel mappings', wrong: 'No, it controls file permissions', wrongWhy: 'PTI changes page tables, not file permissions.',
    show: 'Linux x86-64 page table isolation (PTI) limits kernel mappings in user tables; it followed Meltdown.', analogy: 'Like hiding staff-only pages.', limit: 'It reduces exposure; it cannot erase every side channel.', visual: 'pti',
    tryPrompt: 'Compare the two address-space views.', steps: [{ code: 'user mode', note: 'Only a minimal kernel entry area is mapped.' }, { code: 'kernel entry', note: 'The OS changes the active page tables.' }, { code: 'kernel mode', note: 'Kernel mappings become available.' }],
    q1: 'What did PTI limit while user code runs?', a1: 'Kernel mappings in user page tables', d1: 'The app’s file list', why1: 'PTI isolates most kernel mappings from user-mode page tables.',
    q2: 'What event prompted this defence?', a2: 'Meltdown', d2: 'Dirty COW', why2: 'Linux introduced PTI as a countermeasure related to Meltdown.', teaser: 'Next: return addresses can get their own protected copy.'
  },
  {
    id: '18.12', title: 'Defences: shadow stacks and control-flow integrity',
    hook: 'What does a shadow stack keep?', right: 'A protected copy of return addresses', wrong: 'A backup copy of every variable', wrongWhy: 'Shadow stacks focus on return addresses, not all program data.',
    show: 'A shadow stack keeps protected return addresses. Control-flow integrity (CFI) checks branches against allowed targets.', analogy: 'Like a sealed return-ticket list and marked routes.', limit: 'These controls cover specific flow mistakes, not every bug.', visual: 'shadow-stack',
    tryPrompt: 'Match each defence to its check.', steps: [{ code: 'CALL stores return', note: 'Normal stack tracks where to return.' }, { code: 'shadow stack copy', note: 'Protected copy can be compared.' }, { code: 'valid branch target', note: 'Control-flow checks restrict destinations.' }],
    q1: 'What does a shadow stack protect?', a1: 'Return-address integrity', d1: 'Every local variable', why1: 'Its second protected copy is for return addresses.',
    q2: 'What can control-flow integrity check?', a2: 'Whether a branch target is allowed', d2: 'The user’s password', why2: 'CFI constrains control transfers to permitted destinations.', teaser: 'Next: Windows combines checks at driver load and runtime.'
  },
  {
    id: '18.13', title: 'Windows defences: signed drivers, PatchGuard and memory integrity',
    hook: 'Can a signed driver still have bugs?', right: 'Yes, signing is not proof', wrong: 'No, signatures prove it is safe', wrongWhy: 'A signature verifies identity and integrity, not bug-free behavior.',
    show: 'Windows x64 checks driver signatures; PatchGuard guards kernel state; memory integrity uses virtualization to check kernel code.', analogy: 'Like entry checks and a tamper guard.', limit: 'Coverage varies by Windows version and device.', visual: 'windows-defenses',
    tryPrompt: 'Place each Windows defence in the timeline.', steps: [{ code: 'driver signature', note: 'Checked before a kernel driver loads.' }, { code: 'PatchGuard', note: 'Protects critical kernel state.' }, { code: 'memory integrity', note: 'Uses virtualization-based code checks.' }],
    q1: 'What does a driver signature help verify?', a1: 'Publisher and file integrity', d1: 'That no bugs exist', why1: 'Signing does not prove every driver is safe or correct.',
    q2: 'What can memory integrity check?', a2: 'Kernel-mode code', d2: 'A file name only', why2: 'Memory integrity checks code that can run in kernel mode.', teaser: 'Next: testing tools help teams find mistakes before release.'
  },
  {
    id: '18.14', title: 'Finding and fixing: fuzzing, sanitizers and disclosure',
    hook: 'Can varied test inputs find unexpected crashes?', right: 'Yes, fuzzing explores inputs', wrong: 'No, tests use one fixed case', wrongWhy: 'Fuzzers vary inputs to exercise more program paths.',
    show: 'Fuzzing varies test inputs; sanitizers detect bugs in test builds. Researchers privately report findings so teams can patch.', analogy: 'Like trying many safe test cards.', limit: 'No single test proves that software has no bugs.', visual: 'testing',
    tryPrompt: 'Follow a responsible finding-to-fix path.', steps: [{ code: 'test safely', note: 'Use an authorized development environment.' }, { code: 'record evidence', note: 'Keep a small, non-sensitive report.' }, { code: 'report privately', note: 'Give maintainers time to fix it.' }],
    q1: 'What does a sanitizer do?', a1: 'Detects selected bugs during testing', d1: 'Guarantees code is perfect', why1: 'Sanitizers catch certain errors but cannot prove the absence of all bugs.',
    q2: 'How should an unpatched issue be reported?', a2: 'Privately to the responsible maintainer', d2: 'As a public how-to first', why2: 'Private reporting gives maintainers a chance to prepare a fix.', teaser: 'Next: see how isolated practice labs protect the real system.'
  },
  {
    id: '18.15', title: 'How researchers practice safely',
    hook: 'Should you test kernel bugs on your everyday computer?', right: 'No, use an isolated lab', wrong: 'Yes, test any computer', wrongWhy: 'Kernel tests can crash systems; use an authorized practice lab.',
    show: 'Containers or VMs isolate toy programs. GDB debugger inspects execution; Ghidra disassembler maps code. Levels go intro to advanced.', analogy: 'Like a separate practice room.', limit: 'Isolation lowers risk; it is not a guarantee.', visual: 'safe-lab',
    tryPrompt: 'Inspect a safe lab setup.', steps: [{ code: 'container / VM', note: 'Disposable isolated challenge environment.' }, { code: 'practice program', note: 'Intentionally vulnerable toy.' }, { code: 'flag file', note: 'Only the solved challenge can read it.' }],
    q1: 'Where should kernel practice happen?', a1: 'An isolated, disposable lab', d1: 'A shared everyday computer', why1: 'Isolation keeps practice separate from important systems.',
    q2: 'What does Ghidra help a learner inspect?', a2: 'A map of machine instructions', d2: 'A physical keyboard layout', why2: 'Ghidra is a reverse-engineering tool for examining programs.', teaser: 'Next: the final lesson points to a real learning platform.'
  },
  {
    id: '18.16', title: 'Where to go next: real hands-on kernel practice',
    hook: 'Where can you find guided browser-based security practice?', right: 'pwn.college', wrong: 'A stranger’s production server', wrongWhy: 'Practice belongs in an authorized learning environment, never on someone else’s system.',
    show: 'pwn.college is a free, browser-based learning platform built by Arizona State University.', analogy: 'Like a guided lab online.', limit: 'Its real challenges go beyond this app’s teaching quizzes.', visual: 'next-lab',
    tryPrompt: 'Read the safe practice setup.', steps: [{ code: 'isolated container', note: 'Disposable challenge environment.' }, { code: 'kernel topic', note: 'Some labs use a nested virtual machine.' }, { code: 'solve to earn flag', note: 'The challenge’s flag is part of that lab.' }],
    q1: 'Who built pwn.college?', a1: 'Arizona State University', d1: 'The Windows kernel team', why1: 'pwn.college is an educational platform built at Arizona State University.',
    q2: 'What may a kernel practice challenge use?', a2: 'An isolated nested VM', d2: 'Your everyday operating system', why2: 'Kernel labs need an isolated environment separate from the host.',
    teaser: 'You can now name common kernel bug classes and the defences that help.',
    resource: { label: 'Open pwn.college', url: 'https://pwn.college/', note: 'Free browser-based practice from Arizona State University.' }
  }
];

export const kernelSecurityLessonsPart1 = specs.slice(0, 8).map(makeLesson);
export const kernelSecurityLessonsPart2 = specs.slice(8).map(makeLesson);
