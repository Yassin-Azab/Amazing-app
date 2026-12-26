import type { LessonContent } from './schema';

type Option = { id: string; label: string; correct: boolean; explanation: string };
const hook = (prompt: string, choices: Option[]) => ({ id: 'hook', kind: 'predict' as const, text: 'Hook', prompt, choices, interactive: true });
const check = (id: string, prompt: string, choices: Option[]) => ({ id, kind: 'multipleChoice' as const, text: 'Check', prompt, choices, interactive: true });
const show = (text: string, analogy: string, breakPoint: string, visual: 'asm-compare' | 'asm-jump' | 'asm-equal' | 'asm-signed-unsigned' | 'asm-if-else' | 'asm-loop' | 'arm64-postcard') => ({ id: 'show', kind: 'explain' as const, text, analogy, breakPoint, visual, interactive: false });
const step = (id: string, prompt: string, lines: { code: string; note: string }[]) => ({ id, kind: 'codeStep' as const, text: 'Try', prompt, lines, interactive: true });
const teaser = (text: string) => ({ id: 'teaser', kind: 'explain' as const, text, interactive: false });

export const assemblyLessonsPart2: LessonContent[] = [
  {
    id: '6.9', title: 'cmp and test', world: 6, track: 'x86-64 Assembly', durationSeconds: 80, reviewItems: ['cmp-sets-subtraction-flags', 'test-checks-bits-without-saving-result'], cards: [
      hook('Does `cmp eax, ebx` save a subtraction result?', [{ id: 'no', label: 'No, it sets flags', correct: true, explanation: 'Correct. CMP stores no result.' }, { id: 'yes', label: 'Yes, in EAX', correct: false, explanation: 'CMP leaves EAX unchanged.' }]),
      show('In x86-64, CMP sets flags as if subtracting. TEST checks ANDed bits; neither saves a result.', 'Like comparing totals without changing either.', 'Both set flags, not a result.', 'asm-compare'),
      step('cmp-test-step', 'Follow two x86-64 checks.', [{ code: 'cmp eax, ebx', note: 'Flags reflect EAX minus EBX.' }, { code: 'je equal', note: 'JE can branch when the zero flag is set.' }, { code: 'test eax, eax', note: 'Checks whether EAX has any set bits.' }]),
      check('check-one', 'What does `test eax,eax` commonly check?', [{ id: 'zero', label: 'Whether EAX is zero', correct: true, explanation: 'Yes. ZF is set when it is zero.' }, { id: 'memory', label: 'Whether memory changed', correct: false, explanation: 'TEST checks operand bits, not memory changes.' }]),
      check('check-two', 'What does `cmp` leave behind for a jump?', [{ id: 'flags', label: 'Status flags', correct: true, explanation: 'Right. A later conditional jump reads the flags.' }, { id: 'sum', label: 'A saved subtraction result', correct: false, explanation: 'CMP sets flags but does not save the subtraction result.' }]),
      teaser('Next: `jmp` changes control flow without checking a condition.')
    ]
  },
  {
    id: '6.10', title: 'jmp', world: 6, track: 'x86-64 Assembly', durationSeconds: 70, reviewItems: ['jmp-is-unconditional', 'jump-target-controls-next-instruction'], cards: [
      hook('Does x86-64 `jmp done` check flags before branching?', [{ id: 'no', label: 'No, it is unconditional', correct: true, explanation: 'Correct. JMP branches without checking a condition.' }, { id: 'yes', label: 'Yes, it checks ZF', correct: false, explanation: 'Conditional jumps check flags; plain JMP does not.' }]),
      show('In x86-64 Intel syntax, `jmp label` transfers control to that label every time it runs.', 'Like choosing a named page in a book.', 'A jump changes instruction flow, not the data stored in registers.', 'asm-jump'),
      step('jmp-step', 'Trace an unconditional jump.', [{ code: 'mov eax, 1', note: 'This instruction runs first.' }, { code: 'jmp done', note: 'Control moves straight to the target.' }, { code: 'done: ret', note: 'The skipped instruction is not run.' }]),
      check('check-one', 'What does plain `jmp` depend on?', [{ id: 'nothing', label: 'No condition; it always branches', correct: true, explanation: 'Right. Plain JMP is unconditional.' }, { id: 'zero', label: 'The zero flag', correct: false, explanation: 'JE checks ZF; plain JMP does not.' }]),
      check('check-two', 'What does a jump target name?', [{ id: 'location', label: 'Where instruction flow continues', correct: true, explanation: 'Yes. The target is the next code location.' }, { id: 'register', label: 'A value to add', correct: false, explanation: 'A jump redirects code flow rather than adding a value.' }]),
      teaser('Next: equal and not-equal jumps read the zero flag.')
    ]
  },
  {
    id: '6.11', title: 'Conditional jumps (1/2): equal and not equal', world: 6, track: 'x86-64 Assembly', durationSeconds: 75, reviewItems: ['je-branches-when-zero-flag-set', 'jne-branches-when-zero-flag-clear'], cards: [
      hook('After equal values are compared, what does `je` do?', [{ id: 'branch', label: 'Branches because ZF is set', correct: true, explanation: 'Correct. Equality sets ZF.' }, { id: 'fall', label: 'Falls through when ZF is set', correct: false, explanation: 'JE branches when ZF is set.' }]),
      show('After an x86-64 comparison, `je` branches when ZF=1; `jne` branches when ZF=0.', 'Like a fork marked equal and different.', 'JE reads flags from earlier work; it does not compare values itself.', 'asm-equal'),
      step('equal-step', 'Compare 7 and 7 in Intel syntax.', [{ code: 'cmp eax, ebx', note: 'Assume EAX=7 and EBX=7.' }, { code: 'ZF = 1', note: 'Equal values make the subtraction result zero.' }, { code: 'je same', note: 'The equal branch is taken.' }]),
      check('check-one', 'When does `je target` branch?', [{ id: 'zf-one', label: 'When ZF is 1', correct: true, explanation: 'Yes. JE branches on a set zero flag.' }, { id: 'zf-zero', label: 'When ZF is 0', correct: false, explanation: 'That is when JNE can branch.' }]),
      check('check-two', 'Do `je` and `jne` compare operands?', [{ id: 'no', label: 'No, they read flags', correct: true, explanation: 'Right. CMP can set those flags.' }, { id: 'yes', label: 'Yes, they subtract', correct: false, explanation: 'CMP compares; JE and JNE test flags.' }]),
      teaser('Next: signed and unsigned values need different jump conditions.')
    ]
  },
  {
    id: '6.12', title: 'Conditional jumps (2/2): signed and unsigned', world: 6, track: 'x86-64 Assembly', durationSeconds: 85, reviewItems: ['jl-jg-are-signed-conditions', 'jb-ja-are-unsigned-conditions'], cards: [
      hook('In x86-64, which jump means “below” for an unsigned comparison?', [{ id: 'jb', label: 'JB', correct: true, explanation: 'Correct. JB is the unsigned below condition.' }, { id: 'jl', label: 'JL', correct: false, explanation: 'JL means signed less; JB is unsigned below.' }]),
      show('After `cmp`, x86-64 JL/JG are signed; JB/JA are unsigned conditions.', 'Same bits, different number rules.', 'CMP sets flags; the jump chooses how to read them.', 'asm-signed-unsigned'),
      step('signed-unsigned', 'Same bits, two readings.', [{ code: 'EAX=0xffffffff; EBX=1', note: 'Signed −1; unsigned maximum.' }, { code: 'cmp eax, ebx', note: 'CMP sets flags.' }, { code: 'jl less / ja above', note: 'Signed −1<1; unsigned max>1.' }]),
      check('check-one', 'Which jump tests signed “less than”?', [{ id: 'jl', label: 'JL', correct: true, explanation: 'Yes. JL uses signed comparison conditions.' }, { id: 'jb', label: 'JB', correct: false, explanation: 'JB means unsigned below.' }]),
      check('check-two', 'Which pair is for unsigned below and above?', [{ id: 'jbja', label: 'JB and JA', correct: true, explanation: 'Right. JB/JA are unsigned conditions.' }, { id: 'jljg', label: 'JL and JG', correct: false, explanation: 'JL/JG are signed less and greater.' }]),
      teaser('Next: recognize an if/else shape in assembly.')
    ]
  },
  {
    id: '6.13', title: 'Spot the if/else', world: 6, track: 'x86-64 Assembly', durationSeconds: 80, reviewItems: ['conditional-branch-selects-if-path', 'jmp-skips-other-branch'], cards: [
      hook('What does `je zero` choose after `test eax,eax`?', [{ id: 'if-zero', label: 'Path for EAX equal to zero', correct: true, explanation: 'Correct. TEST sets ZF when EAX is zero.' }, { id: 'always-zero', label: 'The zero path every time', correct: false, explanation: 'JE branches only when ZF is set.' }]),
      show('An if/else tests, conditionally jumps, then uses JMP to skip the other branch.', 'Like two routes that rejoin.', 'Assembly has no built-in “else” instruction.', 'asm-if-else'),
      step('if-else-step', 'Trace the branch.', [{ code: 'test eax, eax', note: 'Check if EAX is zero.' }, { code: 'je zero', note: 'Zero jumps to else.' }, { code: 'mov ebx, 1; jmp done', note: 'Otherwise set one; skip else.' }, { code: 'zero: mov ebx, 0', note: 'Else sets zero.' }]),
      check('check-one', 'Why is `jmp done` used after the first branch?', [{ id: 'skip', label: 'To skip the else block', correct: true, explanation: 'Right. It prevents running both branches.' }, { id: 'compare', label: 'To compare EAX again', correct: false, explanation: 'The jump redirects flow; TEST already checked EAX.' }]),
      check('check-two', 'Which instruction chooses the zero path here?', [{ id: 'je', label: 'JE after TEST', correct: true, explanation: 'Yes. TEST sets ZF and JE reads it.' }, { id: 'mov', label: 'MOV EBX, 1', correct: false, explanation: 'MOV changes a value; JE makes the conditional branch.' }]),
      teaser('Next: a backward conditional jump can make a loop.')
    ]
  },
  {
    id: '6.14', title: 'Spot the loop', world: 6, track: 'x86-64 Assembly', durationSeconds: 80, reviewItems: ['loop-branch-returns-to-body', 'dec-and-jnz-countdown-pattern'], cards: [
      hook('What makes this code repeat its body?', [{ id: 'backward', label: 'A conditional jump back', correct: true, explanation: 'Correct. The backward branch repeats while true.' }, { id: 'mov', label: 'A MOV instruction', correct: false, explanation: 'MOV copies; the jump returns to the label.' }]),
      show('A loop updates a counter and jumps back while its condition holds.', 'Like laps while a counter is not zero.', 'Loops can use other conditions too.', 'asm-loop'),
      step('loop-step', 'Countdown loop: RCX=2.', [{ code: 'body', note: 'Run loop work.' }, { code: 'dec rcx', note: 'RCX=1; ZF clear.' }, { code: 'jnz body', note: 'Not zero: repeat.' }, { code: 'dec → 0; jnz falls through', note: 'At zero, stop.' }]),
      check('check-one', 'When does `jnz body` jump?', [{ id: 'nonzero', label: 'When the zero flag is clear', correct: true, explanation: 'Yes. JNZ branches when ZF=0.' }, { id: 'zero', label: 'When the zero flag is set', correct: false, explanation: 'That is the condition for JZ or JE.' }]),
      check('check-two', 'What makes this pattern stop repeating?', [{ id: 'zero', label: 'The counter reaches zero', correct: true, explanation: 'Right. DEC sets ZF at zero, so JNZ falls through.' }, { id: 'label', label: 'The label disappears', correct: false, explanation: 'The label stays; the branch condition stops being true.' }]),
      teaser('Next: compare four familiar instructions in an ARM64 postcard.')
    ]
  },
  {
    id: '6.15', title: 'ARM64 postcard: ldr, str, add, b', world: 6, track: 'x86-64 Assembly', durationSeconds: 80, reviewItems: ['arm64-ldr-loads-from-memory', 'arm64-str-stores-to-memory'], cards: [
      hook('In ARM64 assembly, which instruction loads a value from memory?', [{ id: 'ldr', label: 'LDR', correct: true, explanation: 'Correct. LDR loads from a memory address.' }, { id: 'str', label: 'STR', correct: false, explanation: 'STR stores a register value to memory.' }]),
      show('ARM64 has different instruction names: LDR loads, STR stores, ADD adds, and B branches.', 'Like a pocket card of another assembly language.', 'ARM64 and x86-64 machine-code bytes are not interchangeable.', 'arm64-postcard'),
      step('arm64-step', 'Read ARM64 examples.', [{ code: 'ldr x0, [x1]', note: 'Load memory at X1 into X0.' }, { code: 'str x0, [x1]', note: 'Store X0 at X1.' }, { code: 'add x0, x1, x2', note: 'X0 = X1 + X2.' }, { code: 'b done', note: 'Branch to `done`.' }]),
      check('check-one', 'What does ARM64 `str x0, [x1]` do?', [{ id: 'store', label: 'Stores X0 to memory at X1', correct: true, explanation: 'Yes. STR writes the register value to memory.' }, { id: 'load', label: 'Loads memory into X0', correct: false, explanation: 'That is LDR; STR stores.' }]),
      check('check-two', 'Are ARM64 and x86-64 machine code interchangeable?', [{ id: 'no', label: 'No, they are different ISAs', correct: true, explanation: 'Right. Their instruction encodings differ.' }, { id: 'yes', label: 'Yes, they use the same bytes', correct: false, explanation: 'Different ISAs define different machine-code encodings.' }]),
      teaser('The next world builds a hands-on stack machine from these instructions.')
    ]
  }
];
