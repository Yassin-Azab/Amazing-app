import type { LessonContent } from './schema';

type Option = { id: string; label: string; correct: boolean; explanation: string };
const hook = (prompt: string, choices: Option[]) => ({ id: 'hook', kind: 'predict' as const, text: 'Hook', prompt, choices, interactive: true });
const check = (id: string, prompt: string, choices: Option[]) => ({ id, kind: 'multipleChoice' as const, text: 'Check.', prompt, choices, interactive: true });
const show = (text: string, analogy: string, breakPoint: string, visual: 'cpu-cycle' | 'cpu-clock' | 'cpu-flags' | 'cpu-isa' | 'cpu-cisc-risc') => ({ id: 'show', kind: 'explain' as const, text, analogy, breakPoint, visual, interactive: false });
const step = (id: string, prompt: string, lines: { code: string; note: string }[]) => ({ id, kind: 'codeStep' as const, text: 'Try', prompt, lines, interactive: true });
const teaser = (text: string) => ({ id: 'teaser', kind: 'explain' as const, text, interactive: false });

export const cpuLessonsPart2: LessonContent[] = [
  {
    id: '4.8', title: 'The CPU cycle (1/3): fetch', world: 4, track: 'Computer Architecture', durationSeconds: 70, reviewItems: ['cpu-fetch-reads-instruction', 'rip-selects-instruction-address'], cards: [
      hook('Before an instruction runs, what must the CPU get?', [{ id: 'instruction', label: 'The instruction bytes', correct: true, explanation: 'Right. The CPU fetches instruction bytes to work on.' }, { id: 'answer', label: 'The final answer', correct: false, explanation: 'It must fetch the instruction first; the result comes later.' }]),
      show('Fetch reads instruction bytes from the address tracked by RIP on x86-64.', 'Like opening the next step in a recipe.', 'Real instructions have different byte lengths and come from memory hierarchy.', 'cpu-cycle'),
      step('fetch-step', 'Follow a simplified x86-64 fetch.', [{ code: 'RIP = 0x401000', note: 'RIP identifies the next instruction address.' }, { code: 'read instruction bytes', note: 'The processor fetches bytes for decoding.' }, { code: 'bytes enter decode', note: 'These bytes are not yet executed.' }]),
      check('check-one', 'What does RIP help select on x86-64?', [{ id: 'address', label: 'The next instruction address', correct: true, explanation: 'Yes. RIP tracks the next instruction address.' }, { id: 'value', label: 'The instruction result', correct: false, explanation: 'RIP tracks location; execution produces results.' }]),
      check('check-two', 'Has the fetched instruction run yet?', [{ id: 'no', label: 'No, decode and execute come later', correct: true, explanation: 'Right. Fetch only gets the bytes.' }, { id: 'yes', label: 'Yes, fetch finishes it', correct: false, explanation: 'Fetch gets bytes; later stages do the work.' }]),
      teaser('Next: decode works out what those instruction bytes mean.')
    ]
  },
  {
    id: '4.9', title: 'The CPU cycle (2/3): decode', world: 4, track: 'Computer Architecture', durationSeconds: 70, reviewItems: ['decode-interprets-instruction', 'instruction-selects-operands-and-operation'], cards: [
      hook('The CPU has fetched bytes. What does decode do?', [{ id: 'interpret', label: 'Works out the requested operation', correct: true, explanation: 'Right. Decode interprets the instruction encoding.' }, { id: 'save', label: 'Saves the whole program', correct: false, explanation: 'Decode interprets one instruction; it does not save the program.' }]),
      show('Decode interprets instruction encoding to identify an operation and its operands.', 'Like reading a recipe step and identifying its tools.', 'Actual decoding is electronic logic, and instruction formats differ.', 'cpu-cycle'),
      step('decode-step', 'Decode this Intel-syntax instruction.', [{ code: 'add eax, 3', note: 'The operation is addition.' }, { code: 'destination: EAX', note: 'EAX is the destination and an input.' }, { code: 'source: 3', note: 'The immediate value 3 is the other input.' }]),
      check('check-one', 'In `add eax, 3`, what operation is requested?', [{ id: 'add', label: 'Addition', correct: true, explanation: 'Correct. The mnemonic add requests addition.' }, { id: 'jump', label: 'A jump', correct: false, explanation: 'A jump changes control flow; this instruction adds values.' }]),
      check('check-two', 'What does decode identify?', [{ id: 'operation-operands', label: 'Operation and operands', correct: true, explanation: 'Yes. Decode works out what to do and with which values.' }, { id: 'screen', label: 'Which screen to display', correct: false, explanation: 'That is an app-level task, not instruction decoding.' }]),
      teaser('Next: execution performs the operation and writes its result.')
    ]
  },
  {
    id: '4.10', title: 'The CPU cycle (3/3): execute and write back', world: 4, track: 'Computer Architecture', durationSeconds: 80, reviewItems: ['execute-performs-operation', 'writeback-updates-destination'], cards: [
      hook('After decoding `add eax, 3`, what comes next?', [{ id: 'compute', label: 'Compute, then store the result', correct: true, explanation: 'Yes. Execute computes; write back stores.' }, { id: 'restart', label: 'Fetch the whole program again', correct: false, explanation: 'No. The CPU advances instruction by instruction.' }]),
      show('Execute performs work; write back stores the result.', 'Like doing a sum and filling its answer box.', 'Modern CPUs can reorder work but retire in program order.', 'cpu-cycle'),
      step('execute-writeback', 'Step the add. EAX starts at 2.', [{ code: 'execute: 2 + 3', note: 'The result is 5.' }, { code: 'write back: EAX = 5', note: 'Store 5 in the destination.' }, { code: 'update flags', note: 'Some status flags may change.' }]),
      check('check-one', 'What does write back do here?', [{ id: 'store', label: 'Puts 5 in EAX', correct: true, explanation: 'Correct. EAX is the destination register.' }, { id: 'fetch', label: 'Reads the next instruction', correct: false, explanation: 'Fetching reads instruction bytes; write back stores a result.' }]),
      check('check-two', 'Do CPUs always work one instruction at a time?', [{ id: 'no', label: 'No, work can overlap or reorder', correct: true, explanation: 'Right. Modern CPUs do both.' }, { id: 'yes', label: 'Yes, every step is fixed', correct: false, explanation: 'Internal execution varies; this cycle is a model.' }]),
      teaser('Next: a clock ticks, but GHz does not mean instructions per second.')
    ]
  },
  {
    id: '4.11', title: 'The clock and GHz', world: 4, track: 'Computer Architecture', durationSeconds: 75, reviewItems: ['ghz-billion-cycles-per-second', 'clock-rate-not-instruction-rate'], cards: [
      hook('3 GHz means about how many cycles each second?', [{ id: 'three-billion', label: 'Three billion', correct: true, explanation: 'Yes. Giga means billion.' }, { id: 'three', label: 'Three', correct: false, explanation: 'GHz counts billions of cycles each second.' }]),
      show('GHz counts billions of cycles per second, not completed instructions.', 'Like a beat coordinating several jobs.', 'Work per cycle varies; heat and power can change clock speed.', 'cpu-clock'),
      step('clock-count', 'Read the clock rate.', [{ code: '1 GHz', note: 'About one billion cycles each second.' }, { code: '3 GHz', note: 'About three billion cycles each second.' }, { code: 'instructions?', note: 'Instruction throughput is not given by GHz alone.' }]),
      check('check-one', 'Does 3 GHz mean 3 billion instructions each second?', [{ id: 'no', label: 'No, GHz counts cycles', correct: true, explanation: 'Right. Cycles and instructions differ.' }, { id: 'yes', label: 'Yes, exactly', correct: false, explanation: 'GHz counts cycles, not instructions.' }]),
      check('check-two', 'What does “giga” mean in GHz?', [{ id: 'billion', label: 'Billion', correct: true, explanation: 'Correct. One gigahertz is one billion cycles per second.' }, { id: 'million', label: 'Million', correct: false, explanation: 'Mega means million; giga means billion.' }]),
      teaser('Next: flags are small status clues left by some operations.')
    ]
  },
  {
    id: '4.12', title: 'Flags', world: 4, track: 'Computer Architecture', durationSeconds: 80, reviewItems: ['zero-flag-result-is-zero', 'carry-and-overflow-differ'], cards: [
      hook('Which x86-64 flag reports a zero result?', [{ id: 'zf', label: 'ZF, the zero flag', correct: true, explanation: 'Yes. ZF reports zero.' }, { id: 'rip', label: 'RIP', correct: false, explanation: 'RIP tracks instruction flow.' }]),
      show('On x86-64, flags record facts about some results. ZF reports zero; CF reports unsigned carry.', 'Like small checkmarks beside a calculation.', 'Flags are bits in processor state; exact updates depend on instruction.', 'cpu-flags'),
      step('flag-step', 'Compare x86-64 flag meanings.', [{ code: 'result = 0', note: 'ZF reports a zero result.' }, { code: 'unsigned carry', note: 'CF reports carry.' }, { code: 'signed overflow', note: 'OF reports signed overflow.' }]),
      check('check-one', 'What does ZF indicate?', [{ id: 'zero', label: 'A zero result', correct: true, explanation: 'Correct. ZF is the zero flag.' }, { id: 'stack', label: 'Stack position', correct: false, explanation: 'RSP tracks stack position; ZF reports a result condition.' }]),
      check('check-two', 'Do carry and signed overflow mean the same thing?', [{ id: 'different', label: 'No, CF and OF differ', correct: true, explanation: 'CF is carry; OF is signed overflow.' }, { id: 'same', label: 'Yes, they are identical', correct: false, explanation: 'They describe different result conditions.' }]),
      teaser('Next: instruction sets give different CPU families their own machine language.')
    ]
  },
  {
    id: '4.13', title: 'Instruction sets: x86-64 and ARM64', world: 4, track: 'Computer Architecture', durationSeconds: 80, reviewItems: ['isa-defines-instructions', 'x86-and-arm-are-different-isas'], cards: [
      hook('Do x86-64 bytes mean the same thing on ARM64?', [{ id: 'no', label: 'No, these are different ISAs', correct: true, explanation: 'Right. Their machine encodings differ.' }, { id: 'yes', label: 'Yes, all CPUs share one encoding', correct: false, explanation: 'CPU families can use different instruction sets.' }]),
      show('An instruction set architecture (ISA) defines machine instructions software can use. x86-64 and ARM64 differ.', 'Like languages with different word rules.', 'An ISA is a contract; many CPU designs can implement it.', 'cpu-isa'),
      step('isa-step', 'Compare two architecture labels.', [{ code: 'x86-64', note: 'An ISA used by many desktop CPUs.' }, { code: 'ARM64', note: 'A different ISA, common in phones.' }, { code: 'same bytes?', note: 'Do not assume machine code is interchangeable.' }]),
      check('check-one', 'What does an ISA define?', [{ id: 'contract', label: 'Instructions visible to software', correct: true, explanation: 'Yes. It defines the software-visible instruction contract.' }, { id: 'chip-color', label: 'The chip package color', correct: false, explanation: 'Package appearance is unrelated to the instruction set.' }]),
      check('check-two', 'Can different CPU designs share one ISA?', [{ id: 'yes', label: 'Yes, designs can share it', correct: true, explanation: 'Correct. Many designs can implement one ISA.' }, { id: 'no', label: 'No, one ISA means one chip', correct: false, explanation: 'An ISA is separate from chip design.' }]),
      teaser('Next: CISC and RISC are broad design traditions, not speed rankings.')
    ]
  },
  {
    id: '4.14', title: 'CISC and RISC', world: 4, track: 'Computer Architecture', durationSeconds: 75, reviewItems: ['cisc-risc-design-traditions', 'isa-label-does-not-rank-speed'], cards: [
      hook('Does the label RISC automatically mean a CPU is faster?', [{ id: 'no', label: 'No, speed depends on the whole design', correct: true, explanation: 'Right. A label alone cannot tell performance.' }, { id: 'yes', label: 'Yes, always', correct: false, explanation: 'Performance depends on many design and workload factors.' }]),
      show('CISC and RISC describe broad instruction-set design traditions. Modern CPUs borrow ideas across the labels.', 'Like recipe styles that can share techniques.', 'The labels do not reveal a chip’s full internal design or speed.', 'cpu-cisc-risc'),
      step('design-traditions', 'Compare the broad labels.', [{ code: 'x86-64 · often CISC', note: 'A broad historical label.' }, { code: 'ARM64 · often RISC', note: 'Also a broad label.' }, { code: 'speed ranking?', note: 'Labels alone do not predict speed.' }]),
      check('check-one', 'What is safest to infer from CISC or RISC?', [{ id: 'tradition', label: 'A broad design tradition', correct: true, explanation: 'Correct. The terms summarize broad design approaches.' }, { id: 'benchmark', label: 'Which CPU wins every test', correct: false, explanation: 'Real performance depends on CPU, workload, and conditions.' }]),
      check('check-two', 'Can modern CPUs mix ideas from both?', [{ id: 'yes', label: 'Yes, design ideas overlap', correct: true, explanation: 'Right. Labels do not describe every detail.' }, { id: 'no', label: 'No, designs are isolated', correct: false, explanation: 'Designs can combine ideas.' }]),
      teaser('Next: see how pipelines overlap instruction work.')
    ]
  }
];
