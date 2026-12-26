import type { LessonContent } from './schema';

type Choice = { id: string; label: string; correct: boolean; explanation: string };
type Step = { code: string; note: string };
type Spec = {
  id: string; title: string; hook: string; right: string; wrong: string; wrongWhy: string;
  show: string; analogy: string; limit: string; visual: string; tryPrompt: string; steps: Step[];
  q1: string; a1: string; d1: string; why1: string; q2: string; a2: string; d2: string; why2: string; teaser: string;
};

function makeLesson(spec: Spec): LessonContent {
  const options = (answer: string, distractor: string, explanation: string): Choice[] => [
    { id: 'right', label: answer, correct: true, explanation: 'That is right.' },
    { id: 'other', label: distractor, correct: false, explanation },
  ];
  return {
    id: spec.id,
    title: spec.title,
    world: 19,
    track: 'Finale',
    durationSeconds: 90,
    reviewItems: [spec.id + '-core', spec.id + '-flow'],
    cards: [
      { id: 'hook', kind: 'predict', text: 'Hook · Guess', prompt: spec.hook, interactive: true, choices: options(spec.right, spec.wrong, spec.wrongWhy) },
      { id: 'show', kind: 'explain', text: spec.show, analogy: spec.analogy, breakPoint: spec.limit, visual: ('finale-' + spec.visual) as `finale-${string}`, interactive: false },
      { id: 'try', kind: 'codeStep', text: 'Try · Trace.', prompt: spec.tryPrompt, lines: spec.steps, interactive: true },
      { id: 'check-one', kind: 'multipleChoice', text: 'Check', prompt: spec.q1, interactive: true, choices: options(spec.a1, spec.d1, spec.why1) },
      { id: 'check-two', kind: 'multipleChoice', text: 'Check', prompt: spec.q2, interactive: true, choices: options(spec.a2, spec.d2, spec.why2) },
      { id: 'teaser', kind: 'explain', text: spec.teaser, interactive: false },
    ],
  };
}

export const finaleLessons: LessonContent[] = [
  makeLesson({
    id: '19.1', title: 'From disk to process',
    hook: 'Is a program file already running?', right: 'No, OS starts a process', wrong: 'Yes, storing it runs', wrongWhy: 'A file remains data until the OS starts a process.',
    show: 'Common x86-64 systems use 4 KiB pages; Apple ARM64 devices use 16 KiB pages.', analogy: 'Like choosing grid sizes for a memory map.', limit: 'A real layout has more regions than this simple map.', visual: 'disk-process',
    tryPrompt: 'Follow file to process.', steps: [{ code: 'file', note: 'Stored bytes.' }, { code: 'OS maps memory', note: 'Prepares process space.' }, { code: 'process', note: 'Code and data can run.' }],
    q1: 'What changes a file into running work?', a1: 'The OS starts a process', d1: 'The file is copied to a folder', why1: 'A copy is still just a file until the OS starts it.',
    q2: 'Which page sizes match these examples?', a2: 'x86-64 4 KiB; Apple ARM64 16 KiB', d2: 'Both always use 64 KiB', why2: 'Common x86-64 pages are 4 KiB; Apple ARM64 devices use 16 KiB pages.',
    teaser: 'Next: a new thread begins before a C program reaches main.'
  }),
  makeLesson({
    id: '19.2', title: 'First thread to main',
    hook: 'Does C main run first?', right: 'No, startup runs first', wrong: 'Yes, CPU jumps to main', wrongWhy: 'The OS and runtime prepare the program first.',
    show: 'For C, Windows x64 and Linux x86-64 use startup code that prepares the process before calling main.', analogy: 'Like check-in before a meeting starts.', limit: 'Other languages and startup paths can differ.', visual: 'thread-main',
    tryPrompt: 'Put the common C startup path in order.', steps: [{ code: 'OS starts process', note: 'The initial thread gets an entry point.' }, { code: 'loader and runtime', note: 'Required program setup happens.' }, { code: 'main', note: 'The C program’s main function begins.' }],
    q1: 'What normally comes before C main?', a1: 'Loader and runtime startup', d1: 'The program’s final exit', why1: 'Startup prepares the program before main begins.',
    q2: 'Which systems are named in this example?', a2: 'Windows x64 and Linux x86-64', d2: 'Every CPU and OS', why2: 'The lesson labels a common path for those two systems.',
    teaser: 'Next: connect a thread stack, process memory, and a kernel request.'
  }),
  makeLesson({
    id: '19.3', title: 'Stack, memory and system calls together',
    hook: 'Does a syscall erase the thread stack?', right: 'No, it requests service', wrong: 'Yes, it clears memory', wrongWhy: 'A syscall asks the kernel for service; it does not erase a stack.',
    show: 'Each thread has a stack; a syscall asks the kernel. Mutexes have owners; counting semaphores track permits.', analogy: 'Like notebooks, a service window, and keys or tickets.', limit: 'This address layout is a simplified diagram.', visual: 'stack-memory-syscall',
    tryPrompt: 'Follow work between a thread and the kernel.', steps: [{ code: 'thread stack', note: 'Keeps this thread’s active call data.' }, { code: 'system call', note: 'Requests an OS service.' }, { code: 'kernel response', note: 'Returns a result to the process.' }],
    q1: 'How do mutex and semaphore differ?', a1: 'Mutex has owner; semaphore counts permits', d1: 'Both count permits', why1: 'Mutex has an owner; a counting semaphore counts permits.',
    q2: 'Can you assume a Windows syscall number stays fixed?', a2: 'No, numbers can change between versions', d2: 'Yes, it is universal', why2: 'Windows syscall numbers vary between versions.',
    teaser: 'Next: follow the exit signal and the operating system’s cleanup.'
  }),
  makeLesson({
    id: '19.4', title: 'Exit and cleanup',
    hook: 'Does an ended process keep all its mappings?', right: 'No, OS reclaims its resources', wrong: 'Yes, they stay forever', wrongWhy: 'The OS can release resources after a process ends.',
    show: 'Windows and Linux reclaim process resources; a parent can inspect its exit status.', analogy: 'Like closing a workshop and returning keys.', limit: 'Cleanup timing depends on the OS and open handles.', visual: 'exit-cleanup',
    tryPrompt: 'Trace a normal program exit.', steps: [{ code: 'main returns', note: 'The runtime begins normal shutdown.' }, { code: 'last thread ends', note: 'The process can finish.' }, { code: 'OS cleanup', note: 'Mappings and resources are released.' }],
    q1: 'What can a parent learn after a child exits?', a1: 'Its exit status', d1: 'Its future instructions', why1: 'An exit status reports how the finished process ended.',
    q2: 'What does the OS reclaim?', a2: 'Resources owned by the ended process', d2: 'Every other process’s memory', why2: 'Cleanup applies to the process that ended, not unrelated processes.',
    teaser: 'Final sequence complete: disk, startup, work, and cleanup.'
  })
];
