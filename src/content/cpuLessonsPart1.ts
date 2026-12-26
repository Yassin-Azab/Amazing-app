import type { LessonContent } from './schema';

type Option = { id: string; label: string; correct: boolean; explanation: string };
const hook = (prompt: string, choices: Option[]) => ({ id: 'hook', kind: 'predict' as const, text: 'Hook · Guess first.', prompt, choices, interactive: true });
const check = (id: string, prompt: string, choices: Option[]) => ({ id, kind: 'multipleChoice' as const, text: 'Check.', prompt, choices, interactive: true });
const show = (text: string, analogy: string, breakPoint: string, visual: 'cpu-work' | 'logic-gate' | 'alu' | 'register-pockets' | 'register-map' | 'subregisters' | 'rip') => ({ id: 'show', kind: 'explain' as const, text, analogy, breakPoint, visual, interactive: false });
const teaser = (text: string) => ({ id: 'teaser', kind: 'explain' as const, text, interactive: false });
const spot = (id: string, prompt: string, spots: { id: string; label: string }[], answer: string, explanation: string) => ({ id, kind: 'tapSpot' as const, text: 'Try · Tap your choice.', prompt, spots, answer, explanation, interactive: true });
const step = (id: string, prompt: string, lines: { code: string; note: string }[]) => ({ id, kind: 'codeStep' as const, text: 'Try · Step the CPU.', prompt, lines, interactive: true });

export const cpuLessonsPart1: LessonContent[] = [
  {
    id: '4.1', title: 'What a CPU actually does', world: 4, track: 'Computer Architecture', durationSeconds: 75, reviewItems: ['cpu-executes-instructions', 'instruction-changes-machine-state'], cards: [
      hook('What does a CPU directly execute?', [{ id: 'instructions', label: 'Instructions', correct: true, explanation: 'Right. Programs contain instructions for the CPU.' }, { id: 'whole-app', label: 'A whole app as one step', correct: false, explanation: 'An app contains many CPU instructions.' }]),
      show('A CPU executes instructions that read or change values in registers and memory.', 'Like following a precise recipe step by step.', 'A CPU is hardware; a recipe is only an analogy.', 'cpu-work'),
      step('cpu-run', 'Watch two x86-64 instructions.', [{ code: 'mov eax, 2', note: 'Put 2 in the EAX register.' }, { code: 'add eax, 3', note: 'Add 3; EAX now holds 5.' }, { code: 'next instruction', note: 'The CPU continues through the program.' }]),
      check('check-one', 'What can an instruction change?', [{ id: 'state', label: 'A register or memory value', correct: true, explanation: 'Yes. Instructions can update machine state.' }, { id: 'goal', label: 'The programmer’s goal', correct: false, explanation: 'The CPU follows instructions; it cannot infer goals.' }]),
      check('check-two', 'Is a CPU the same thing as an app?', [{ id: 'no', label: 'No, it is hardware', correct: true, explanation: 'Right. Apps are software; the CPU is hardware.' }, { id: 'yes', label: 'Yes, both are programs', correct: false, explanation: 'A CPU is a physical processor, not a program.' }]),
      teaser('Next: tiny logic gates make yes/no decisions from bits.')
    ]
  },
  {
    id: '4.2', title: 'Logic gates', world: 4, track: 'Computer Architecture', durationSeconds: 70, reviewItems: ['and-gate-needs-two-ones', 'logic-gate-maps-input-to-output'], cards: [
      hook('An AND gate gets inputs 1 and 0. Output?', [{ id: 'zero', label: '0', correct: true, explanation: 'Correct. AND outputs 1 only when both inputs are 1.' }, { id: 'one', label: '1', correct: false, explanation: 'One input is 0, so both are not 1.' }]),
      show('A logic gate maps bit inputs to a bit output. An AND gate needs both inputs on.', 'Like two switches in series controlling one lamp.', 'Real gates are electronic circuits, not mechanical switches.', 'logic-gate'),
      spot('and-table', 'Tap the input pair that makes AND output 1.', [{ id: 'one-zero', label: '1 AND 0' }, { id: 'one-one', label: '1 AND 1' }, { id: 'zero-zero', label: '0 AND 0' }], 'one-one', 'Yes. Both inputs must be 1 for AND to output 1.'),
      check('check-one', 'What is 0 AND 0?', [{ id: 'zero', label: '0', correct: true, explanation: 'Right. Both inputs are not 1.' }, { id: 'one', label: '1', correct: false, explanation: 'AND needs both inputs to be 1.' }]),
      check('check-two', 'What does a logic gate produce?', [{ id: 'bit', label: 'An output bit', correct: true, explanation: 'Correct. It maps input bits to output bits.' }, { id: 'address', label: 'A memory address', correct: false, explanation: 'A basic gate computes a bit output, not an address.' }]),
      teaser('Next: the ALU combines gates to calculate and compare values.')
    ]
  },
  {
    id: '4.3', title: 'The arithmetic logic unit', world: 4, track: 'Computer Architecture', durationSeconds: 80, reviewItems: ['alu-arithmetic-and-logic', 'alu-produces-result-and-flags'], cards: [
      hook('Which CPU part handles an add operation?', [{ id: 'alu', label: 'Arithmetic logic unit', correct: true, explanation: 'Yes. The ALU handles arithmetic and logic work.' }, { id: 'disk', label: 'Storage drive', correct: false, explanation: 'A drive keeps files; the ALU computes values.' }]),
      show('The arithmetic logic unit, or ALU, computes operations such as add, AND, and compare.', 'Like a workbench with tools for number jobs.', 'Modern CPUs may split or combine these jobs internally.', 'alu'),
      step('alu-add', 'Follow an x86-64 add.', [{ code: 'EAX = 2', note: 'First input is in EAX.' }, { code: 'add eax, 3', note: 'The ALU adds the second input.' }, { code: 'EAX = 5', note: 'The result is written back.' }]),
      check('check-one', 'Which is an ALU-style operation?', [{ id: 'compare', label: 'Compare two values', correct: true, explanation: 'Right. Compare is a logic operation.' }, { id: 'display', label: 'Draw a window', correct: false, explanation: 'Drawing is app or graphics work, not an ALU operation.' }]),
      check('check-two', 'What can an arithmetic result also update?', [{ id: 'flags', label: 'Status flags', correct: true, explanation: 'Correct. Operations can set flags such as zero or carry.' }, { id: 'file', label: 'A saved file automatically', correct: false, explanation: 'The ALU updates processor state, not files by itself.' }]),
      teaser('Next: see the small values a CPU keeps close in registers.')
    ]
  },
  {
    id: '4.4', title: 'Registers: the CPU’s pockets', world: 4, track: 'Computer Architecture', durationSeconds: 70, reviewItems: ['registers-hold-active-values', 'registers-are-named-cpu-state'], cards: [
      hook('Where can an instruction keep a value close to the CPU?', [{ id: 'register', label: 'A register', correct: true, explanation: 'Right. Registers hold values for instructions.' }, { id: 'folder', label: 'A folder on disk', correct: false, explanation: 'Folders store files; registers are CPU state.' }]),
      show('A register is a small, named storage location available to CPU instructions.', 'Like a pocket for a value in current use.', 'Registers are electronic state, not physical pockets.', 'register-pockets'),
      spot('register-place', 'Tap the CPU storage location.', [{ id: 'ram', label: 'RAM address' }, { id: 'reg', label: 'RAX register' }, { id: 'disk', label: 'File on disk' }], 'reg', 'Yes. RAX is a named CPU register.'),
      check('check-one', 'What can a register hold?', [{ id: 'value', label: 'A value used by instructions', correct: true, explanation: 'Correct. Registers hold active values for instructions.' }, { id: 'whole-file', label: 'A permanent folder of files', correct: false, explanation: 'Registers are temporary CPU state, not file storage.' }]),
      check('check-two', 'Are registers the same thing as RAM?', [{ id: 'no', label: 'No, they are CPU registers', correct: true, explanation: 'Right. Registers are named processor state; RAM is memory.' }, { id: 'yes', label: 'Yes, identical', correct: false, explanation: 'Both store values, but they are different parts of the machine.' }]),
      teaser('Next: learn the names of the x86-64 general-purpose registers.')
    ]
  },
  {
    id: '4.5', title: 'x86-64 registers (1/2): the names', world: 4, track: 'Computer Architecture', durationSeconds: 85, reviewItems: ['x64-sixteen-general-purpose-registers', 'rsp-is-stack-pointer'], cards: [
      hook('On x86-64, which name is the stack pointer register?', [{ id: 'rsp', label: 'RSP', correct: true, explanation: 'Correct. RSP is the stack pointer.' }, { id: 'rax', label: 'RAX', correct: false, explanation: 'RAX is a general-purpose register; RSP tracks the stack.' }]),
      show('x86-64 has 16 general-purpose registers: RAX–RDI, RBP, RSP, and R8–R15.', 'Like 16 labeled slots the instruction set can name.', 'Names are architectural; hardware implementation can differ.', 'register-map'),
      spot('reg-name', 'Tap the x86-64 stack pointer name.', [{ id: 'rbp', label: 'RBP' }, { id: 'rsp', label: 'RSP' }, { id: 'rip', label: 'RIP' }], 'rsp', 'RSP is the stack pointer. RIP tracks instruction flow.'),
      check('check-one', 'Which range names eight more x86-64 registers?', [{ id: 'r8-r15', label: 'R8 through R15', correct: true, explanation: 'Yes. R8–R15 extend the general-purpose register set.' }, { id: 'xmm', label: 'XMM0 through XMM7', correct: false, explanation: 'XMM names vector registers, not that general-purpose range.' }]),
      check('check-two', 'What does RSP track?', [{ id: 'stack', label: 'The stack position', correct: true, explanation: 'Right. RSP is the stack pointer.' }, { id: 'instruction', label: 'The next instruction', correct: false, explanation: 'RIP tracks instruction flow; RSP tracks the stack.' }]),
      teaser('Next: RAX, EAX, AX, and AL are overlapping names for part of one register.')
    ]
  },
  {
    id: '4.6', title: 'x86-64 registers (2/2): RAX, EAX, AX, AL', world: 4, track: 'Computer Architecture', durationSeconds: 85, reviewItems: ['rax-subregister-widths', 'eax-write-zeroes-upper-rax'], cards: [
        hook('Writing EAX does what to RAX’s upper bits?', [{ id: 'zero', label: 'They clear to zero', correct: true, explanation: 'Correct. EAX writes clear upper RAX bits.' }, { id: 'same', label: 'They stay unchanged', correct: false, explanation: 'Only EAX clears upper bits.' }]),
      show('RAX is 64 bits; EAX low 32, AX low 16, AL low 8. Writing EAX clears RAX’s upper half.', 'Like smaller windows onto one value.', 'Names select bits; they are not separate registers.', 'subregisters'),
      step('rax-view', 'Watch register writes.', [{ code: 'mov rax, -1', note: 'All 64 bits become 1.' }, { code: 'mov al, 0', note: 'Only low 8 bits change.' }, { code: 'mov eax, 1', note: 'Upper RAX bits clear.' }]),
      check('check-one', 'How wide is AX?', [{ id: '16', label: '16 bits', correct: true, explanation: 'Yes. AX is the low 16 bits of RAX.' }, { id: '32', label: '32 bits', correct: false, explanation: 'EAX is 32 bits; AX is 16.' }]),
      check('check-two', 'Does writing AL clear RAX’s upper bits?', [{ id: 'no', label: 'No, only AL changes', correct: true, explanation: 'Right. AL preserves the other bits.' }, { id: 'yes', label: 'Yes, like EAX', correct: false, explanation: 'EAX clears upper bits; AL changes only its byte.' }]),
      teaser('Next: RIP tells the x86-64 CPU where instruction flow is.')
    ]
  },
  {
    id: '4.7', title: 'The instruction pointer', world: 4, track: 'Computer Architecture', durationSeconds: 75, reviewItems: ['rip-tracks-next-instruction', 'control-flow-changes-rip'], cards: [
      hook('On x86-64, what helps the CPU know which instruction to fetch next?', [{ id: 'rip', label: 'RIP', correct: true, explanation: 'Right. RIP is the instruction pointer.' }, { id: 'rsp', label: 'RSP', correct: false, explanation: 'RSP tracks the stack; RIP tracks instruction flow.' }]),
      show('RIP is the x86-64 instruction pointer. It marks the next instruction address.', 'Like a bookmark for the next recipe line.', 'Branches and calls can change it; it is not always +1.', 'rip'),
      step('rip-step', 'Follow instruction flow.', [{ code: 'RIP → instruction A', note: 'Fetch at RIP.' }, { code: 'instruction A completes', note: 'Execution continues.' }, { code: 'RIP → next instruction', note: 'Select the next address.' }]),
      check('check-one', 'Which register tracks x86-64 instruction flow?', [{ id: 'rip', label: 'RIP', correct: true, explanation: 'Correct. RIP is the instruction pointer.' }, { id: 'rsp', label: 'RSP', correct: false, explanation: 'RSP points into the stack, not the instruction stream.' }]),
      check('check-two', 'Can a jump change which instruction is next?', [{ id: 'yes', label: 'Yes, it changes control flow', correct: true, explanation: 'Yes. A jump selects another address.' }, { id: 'no', label: 'No, RIP always adds one', correct: false, explanation: 'Instructions vary in length; jumps can change RIP.' }]),
      teaser('Next: gates build adders, and circuits can remember bits.')
    ]
  }
];
