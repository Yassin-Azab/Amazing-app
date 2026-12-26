import type { LessonContent } from './schema';

type Option = { id: string; label: string; correct: boolean; explanation: string };
const hook = (prompt: string, choices: Option[]) => ({ id: 'hook', kind: 'predict' as const, text: 'Hook', prompt, choices, interactive: true });
const check = (id: string, prompt: string, choices: Option[]) => ({ id, kind: 'multipleChoice' as const, text: 'Check', prompt, choices, interactive: true });
const show = (text: string, analogy: string, breakPoint: string, visual: 'asm-bytes' | 'asm-anatomy' | 'asm-register-mov' | 'asm-memory-mov' | 'asm-arithmetic' | 'asm-div-shift' | 'asm-lea' | 'asm-zero') => ({ id: 'show', kind: 'explain' as const, text, analogy, breakPoint, visual, interactive: false });
const step = (id: string, prompt: string, lines: { code: string; note: string }[]) => ({ id, kind: 'codeStep' as const, text: 'Try', prompt, lines, interactive: true });
const teaser = (text: string) => ({ id: 'teaser', kind: 'explain' as const, text, interactive: false });

export const assemblyLessonsPart1: LessonContent[] = [
  {
    id: '6.1', title: 'Machine code and assembly', world: 6, track: 'x86-64 Assembly', durationSeconds: 75, reviewItems: ['assembly-names-machine-instructions', 'assembler-encodes-machine-code'], cards: [
      hook('What can a programmer read more easily: bytes or assembly names?', [{ id: 'assembly', label: 'Assembly names', correct: true, explanation: 'Right. Mnemonics give machine instructions readable names.' }, { id: 'bytes', label: 'Raw bytes', correct: false, explanation: 'Bytes are the machine encoding; names are easier for people to scan.' }]),
      show('Assembly gives readable names to machine instructions. An assembler encodes them as bytes for a CPU.', 'Like labels on a box of numbered parts.', 'The CPU executes machine code, not the human-friendly labels.', 'asm-bytes'),
      step('bytes-step', 'Follow one x86-64 Intel-syntax instruction.', [{ code: 'add eax, 1', note: 'A readable instruction spelling.' }, { code: 'assembler encodes it', note: 'The assembler chooses machine-code bytes.' }, { code: 'CPU executes bytes', note: 'The processor follows the encoded operation.' }]),
      check('check-one', 'What does an assembler produce?', [{ id: 'bytes', label: 'Machine-code bytes', correct: true, explanation: 'Correct. It encodes assembly instructions as bytes.' }, { id: 'screen', label: 'A picture of the CPU', correct: false, explanation: 'An assembler translates instructions; it does not draw hardware.' }]),
      check('check-two', 'What does the CPU execute?', [{ id: 'machine', label: 'Machine-code instructions', correct: true, explanation: 'Yes. The CPU runs encoded machine instructions.' }, { id: 'label', label: 'Comments and labels', correct: false, explanation: 'Names help people; encoded instructions are what the CPU runs.' }]),
      teaser('Next: split an instruction into its operation and operands.')
    ]
  },
  {
    id: '6.2', title: 'Anatomy of an instruction', world: 6, track: 'x86-64 Assembly', durationSeconds: 75, reviewItems: ['intel-syntax-destination-first', 'instruction-has-mnemonic-and-operands'], cards: [
      hook('In Intel syntax, which operand comes first in `add rax, rbx`?', [{ id: 'rax', label: 'Destination: RAX', correct: true, explanation: 'Correct. Intel syntax writes the destination first.' }, { id: 'rbx', label: 'Source: RBX', correct: false, explanation: 'RBX is the source here; Intel syntax puts destination first.' }]),
      show('An instruction has a mnemonic, or operation name, and operands. Intel syntax puts the destination first.', 'Like an action word followed by the things it uses.', 'AT&T syntax orders operands differently: source first.', 'asm-anatomy'),
      step('instruction-parts', 'Read the Intel-syntax parts.', [{ code: 'add rax, rbx', note: '`add` is the mnemonic.' }, { code: 'rax', note: 'First operand: destination, also an input.' }, { code: 'rbx', note: 'Second operand: source value.' }]),
      check('check-one', 'What is the mnemonic in `sub rax, 4`?', [{ id: 'sub', label: 'sub', correct: true, explanation: 'Yes. It names the subtract operation.' }, { id: 'rax', label: 'rax', correct: false, explanation: 'RAX is an operand; `sub` names the operation.' }]),
      check('check-two', 'In Intel syntax, what order do operands use?', [{ id: 'dest-first', label: 'Destination, then source', correct: true, explanation: 'Right. Intel syntax is destination first.' }, { id: 'source-first', label: 'Source, then destination', correct: false, explanation: 'That is the common AT&T order, not Intel syntax.' }]),
      teaser('Next: move values between x86-64 registers.')
    ]
  },
  {
    id: '6.3', title: 'mov (1/2): between registers', world: 6, track: 'x86-64 Assembly', durationSeconds: 75, reviewItems: ['mov-register-copies-value', 'mov-does-not-empty-source'], cards: [
      hook('After `mov rax, rbx`, what happens to RBX?', [{ id: 'stays', label: 'RBX keeps its value', correct: true, explanation: 'Correct. `mov` copies; it does not erase the source.' }, { id: 'empties', label: 'RBX becomes empty', correct: false, explanation: '`mov` copies; the source remains unchanged.' }]),
      show('In x86-64 Intel syntax, `mov destination, source` copies a value between registers.', 'Like copying a number from one labeled box to another.', 'The source register is not emptied like a physical box.', 'asm-register-mov'),
      step('register-mov', 'Step the register copy.', [{ code: 'RBX = 12', note: 'The source starts with 12.' }, { code: 'mov rax, rbx', note: 'Copy the source into the destination.' }, { code: 'RAX = 12; RBX = 12', note: 'Both registers now hold 12.' }]),
      check('check-one', 'Which register receives the value in `mov rax, rbx`?', [{ id: 'rax', label: 'RAX', correct: true, explanation: 'Yes. Intel syntax puts destination RAX first.' }, { id: 'rbx', label: 'RBX', correct: false, explanation: 'RBX supplies the value; RAX receives it.' }]),
      check('check-two', 'Does register-to-register `mov` clear its source?', [{ id: 'no', label: 'No, it stays unchanged', correct: true, explanation: 'Right. It copies without emptying RBX.' }, { id: 'yes', label: 'Yes, it transfers the value away', correct: false, explanation: 'That would be a move in everyday speech, not this instruction.' }]),
      teaser('Next: square brackets tell `mov` to access memory.')
    ]
  },
  {
    id: '6.4', title: 'mov (2/2): memory and [brackets]', world: 6, track: 'x86-64 Assembly', durationSeconds: 85, reviewItems: ['brackets-mean-memory-access', 'eax-load-zeroes-upper-rax'], cards: [
      hook('What does `[rbx]` mean in Intel syntax?', [{ id: 'memory', label: 'Memory at RBX’s address', correct: true, explanation: 'Correct. Brackets access memory there.' }, { id: 'register', label: 'The RBX register itself', correct: false, explanation: 'Without brackets, it names RBX.' }]),
      show('In x86-64 Intel syntax, brackets mean memory. `mov eax, [rbx]` reads four bytes.', 'Like opening a mailbox at an address.', 'Brackets cause a memory access.', 'asm-memory-mov'),
      step('memory-mov', 'Read, then write four bytes.', [{ code: 'mov eax, [rbx]', note: 'Read from RBX’s address.' }, { code: 'mov [rcx], eax', note: 'Write EAX to RCX’s address.' }, { code: 'upper RAX = 0', note: 'Writing EAX clears upper bits.' }]),
      check('check-one', 'Which instruction reads from memory?', [{ id: 'load', label: 'mov eax, [rbx]', correct: true, explanation: 'Yes. The brackets mark a memory read.' }, { id: 'copy', label: 'mov eax, ebx', correct: false, explanation: 'Without brackets, this copies between registers.' }]),
      check('check-two', 'What happens to upper RAX bits after writing EAX?', [{ id: 'zero', label: 'They become zero', correct: true, explanation: 'Correct. A 32-bit register write zeroes upper RAX bits.' }, { id: 'same', label: 'They stay unchanged', correct: false, explanation: 'That applies to 8- and 16-bit writes, not EAX writes.' }]),
      teaser('Next: add, subtract, and change a value by one.')
    ]
  },
  {
    id: '6.5', title: 'add, sub, inc, dec', world: 6, track: 'x86-64 Assembly', durationSeconds: 75, reviewItems: ['add-sub-destination-first', 'inc-dec-change-by-one'], cards: [
      hook('What does `dec rcx` do?', [{ id: 'minus-one', label: 'Subtracts one from RCX', correct: true, explanation: 'Correct. `dec` decreases its destination by one.' }, { id: 'minus-two', label: 'Subtracts two from RCX', correct: false, explanation: '`dec` means decrement by one, not two.' }]),
      show('In x86-64 Intel syntax, `add` and `sub` use a source; `inc` and `dec` change the destination by one.', 'Like adding, removing, or nudging a counter.', 'Instructions also affect status flags.', 'asm-arithmetic'),
      step('arithmetic-step', 'Follow the values.', [{ code: 'RAX = 8', note: 'Start with eight.' }, { code: 'add rax, 3', note: 'RAX becomes eleven.' }, { code: 'dec rax', note: 'RAX becomes ten.' }]),
      check('check-one', 'What is RAX after `mov rax, 5` then `sub rax, 2`?', [{ id: 'three', label: '3', correct: true, explanation: 'Yes. Subtracting two from five gives three.' }, { id: 'seven', label: '7', correct: false, explanation: 'That would add two; `sub` subtracts.' }]),
      check('check-two', 'What does `inc rax` change RAX by?', [{ id: 'one', label: 'Plus one', correct: true, explanation: 'Right. `inc` increments by one.' }, { id: 'eight', label: 'Plus eight', correct: false, explanation: 'Eight is not implied; `inc` adds one.' }]),
      teaser('Next: multiplication, division, and shifts have useful shortcuts.')
    ]
  },
  {
    id: '6.6', title: 'Multiply, divide and shift shortcuts', world: 6, track: 'x86-64 Assembly', durationSeconds: 90, reviewItems: ['x64-div-uses-rdx-rax', 'shr-zero-fill-sar-sign-fill'], cards: [
      hook('For x86-64 `div rcx`, where is the dividend?', [{ id: 'rdxrax', label: 'The combined RDX:RAX value', correct: true, explanation: 'Correct. Unsigned `div` uses RDX:RAX as its dividend.' }, { id: 'rcx', label: 'RCX alone', correct: false, explanation: 'RCX is the divisor; RDX:RAX is the dividend.' }]),
      show('On x86-64, unsigned `div` uses RDX:RAX; quotient goes to RAX, remainder to RDX.', 'Like sharing a pile and keeping leftovers.', 'Signed division uses `idiv`; shifts are not general division.', 'asm-div-shift'),
      step('divide-shift', 'Try x86-64 arithmetic.', [{ code: 'imul rax, rbx', note: 'Multiply; low result in RAX.' }, { code: 'RDX:RAX=17; RCX=5', note: 'Dividend 17; divisor 5.' }, { code: 'div rcx', note: 'RAX quotient 3; RDX remainder 2.' }]),
      step('shift-step', 'Compare x86-64 shifts.', [{ code: 'shr rax, 1', note: 'Shift right; fill high bit with zero.' }, { code: 'sar rax, 1', note: 'Shift right; copy the sign bit.' }, { code: 'shl rax, 1', note: 'Shift left; low result doubles if no overflow.' }]),
      check('check-one', 'After `div rcx`, where is the unsigned remainder?', [{ id: 'rdx', label: 'RDX', correct: true, explanation: 'Yes. Unsigned division leaves the remainder in RDX.' }, { id: 'rcx', label: 'RCX', correct: false, explanation: 'RCX is the divisor; RDX receives the remainder.' }]),
      check('check-two', 'Which right shift fills new high bits with zeros?', [{ id: 'shr', label: 'SHR', correct: true, explanation: 'Correct. Logical SHR fills with zeros.' }, { id: 'sar', label: 'SAR', correct: false, explanation: 'SAR copies the sign bit to preserve signed direction.' }]),
      teaser('Next: `lea` calculates an address without reading memory.')
    ]
  },
  {
    id: '6.7', title: 'lea', world: 6, track: 'x86-64 Assembly', durationSeconds: 80, reviewItems: ['lea-computes-effective-address', 'x64-address-scale-options'], cards: [
      hook('Does `lea rax, [rbx+8]` read memory?', [{ id: 'no', label: 'No, it calculates the address', correct: true, explanation: 'Correct. LEA computes without loading memory.' }, { id: 'yes', label: 'Yes, it loads memory', correct: false, explanation: 'LEA does not read the address.' }]),
      show('On x86-64, `lea` calculates `[base + index*scale + displacement]` without reading memory.', 'Like calculating a mailbox number without opening it.', 'The destination gets the address calculation, not data stored there.', 'asm-lea'),
      step('lea-step', 'Calculate `lea rax,[rbx+rcx*4+8]`.', [{ code: 'RBX=100; RCX=3', note: 'Base 100; index 3.' }, { code: '3*4=12', note: 'Scale 4 is valid.' }, { code: 'RAX=100+12+8=120', note: 'LEA stores the calculated value.' }]),
      check('check-one', 'What does `lea rax, [rbx+8]` put in RAX?', [{ id: 'address', label: 'RBX plus 8', correct: true, explanation: 'Yes. It calculates the effective address.' }, { id: 'contents', label: 'Memory contents at RBX+8', correct: false, explanation: 'That needs a memory-reading instruction such as `mov`.' }]),
      check('check-two', 'Which scale is valid in an x86-64 address form?', [{ id: 'four', label: '4', correct: true, explanation: 'Correct. Valid scales are 1, 2, 4, and 8.' }, { id: 'three', label: '3', correct: false, explanation: 'Scale 3 is not allowed; use 1, 2, 4, or 8.' }]),
      teaser('Next: see why `xor eax, eax` is a common way to clear RAX.')
    ]
  },
  {
    id: '6.8', title: 'Common idioms: xor eax, eax', world: 6, track: 'x86-64 Assembly', durationSeconds: 75, reviewItems: ['xor-same-register-clears-value', 'xor-eax-zeroes-upper-rax'], cards: [
      hook('After `xor eax, eax`, what is RAX?', [{ id: 'zero', label: 'Zero', correct: true, explanation: 'Correct. XOR gives zero; EAX clears upper RAX.' }, { id: 'old', label: 'Its old value', correct: false, explanation: 'XOR with itself gives zero.' }]),
      show('`xor eax,eax` clears RAX: XOR gives zero; EAX writes clear upper bits.', 'Compare a value with itself to get zero.', 'XOR changes flags; MOV does not.', 'asm-zero'),
      step('xor-clear', 'Step the clearing idiom.', [{ code: 'RAX = old value', note: 'It may start with any bits.' }, { code: 'xor eax, eax', note: 'Each bit XOR itself is zero.' }, { code: 'RAX = 0', note: 'EAX writes also clear upper bits.' }]),
      check('check-one', 'Why does `xor eax,eax` clear RAX?', [{ id: 'zero-upper', label: 'XOR gives zero; EAX clears upper bits', correct: true, explanation: 'Yes. Both rules make RAX zero.' }, { id: 'low-only', label: 'It clears only one byte', correct: false, explanation: 'EAX is 32 bits and clears upper RAX too.' }]),
      check('check-two', 'Does `xor eax, eax` leave flags untouched?', [{ id: 'no', label: 'No, XOR updates flags', correct: true, explanation: 'Right. XOR changes status flags.' }, { id: 'yes', label: 'Yes, exactly like MOV', correct: false, explanation: 'MOV leaves flags alone; XOR updates them.' }]),
      teaser('Next: read branches and conditions in assembly.')
    ]
  }
];
