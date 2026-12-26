import type { LessonContent } from './schema';

type Option = { id: string; label: string; correct: boolean; explanation: string };
const hook = (prompt: string, choices: Option[]) => ({ id: 'hook', kind: 'predict' as const, text: 'Hook', prompt, choices, interactive: true });
const check = (id: string, prompt: string, choices: Option[]) => ({ id, kind: 'multipleChoice' as const, text: 'Check', prompt, choices, interactive: true });
const show = (text: string, analogy: string, breakPoint: string, visual: 'dma' | 'float-layout' | 'float-approx' | 'simd-lanes' | 'ooo-flow') => ({ id: 'show', kind: 'explain' as const, text, analogy, breakPoint, visual, interactive: false });
const step = (id: string, prompt: string, lines: { code: string; note: string }[]) => ({ id, kind: 'codeStep' as const, text: 'Try', prompt, lines, interactive: true });
const teaser = (text: string) => ({ id: 'teaser', kind: 'explain' as const, text, interactive: false });

export const architectureLessonsPart2: LessonContent[] = [
  {
    id: '5.6', title: 'DMA: moving data without the CPU', world: 5, track: 'Computer Architecture', durationSeconds: 80, reviewItems: ['dma-device-transfers-memory-data', 'cpu-sets-up-dma-transfer'], cards: [
      hook('Who can transfer device data to memory with DMA?', [{ id: 'device', label: 'Device using DMA', correct: true, explanation: 'Yes. DMA lets it move data.' }, { id: 'cpu-only', label: 'CPU copies each byte', correct: false, explanation: 'DMA can handle the block.' }]),
      show('DMA lets a device transfer data to or from memory with less CPU copying.', 'Like arranging a delivery, not carrying each box.', 'CPU and OS still set up and manage transfers.', 'dma'),
      step('dma-step', 'Trace DMA.', [{ code: 'CPU/OS setup', note: 'Set device, memory, transfer.' }, { code: 'device transfers', note: 'Moves a block, not each CPU copy.' }, { code: 'completion signal', note: 'CPU handles the finished transfer.' }]),
      check('check-one', 'What does DMA reduce?', [{ id: 'copying', label: 'CPU copying of each byte', correct: true, explanation: 'Right. The device can move the block.' }, { id: 'setup', label: 'All CPU and OS involvement', correct: false, explanation: 'The CPU and OS still configure and manage DMA.' }]),
      check('check-two', 'Who usually sets up a DMA transfer?', [{ id: 'cpu-os', label: 'CPU and operating system', correct: true, explanation: 'Yes. They prepare the transfer and device.' }, { id: 'screen', label: 'The display pixels', correct: false, explanation: 'A display is not what configures the transfer.' }]),
      teaser('Next: floating point splits a number into sign, exponent, and fraction.')
    ]
  },
  {
    id: '5.7', title: 'Floating point (1/2): sign, exponent, fraction', world: 5, track: 'Computer Architecture', durationSeconds: 85, reviewItems: ['ieee-float-fields', 'ieee-double-fields'], cards: [
      hook('In IEEE 754, which field says whether a value is negative?', [{ id: 'sign', label: 'Sign bit', correct: true, explanation: 'Correct. The sign bit records positive or negative.' }, { id: 'fraction', label: 'Fraction field', correct: false, explanation: 'The fraction carries precision bits; sign has its own bit.' }]),
      show('IEEE 754 stores floating-point numbers in sign, exponent, and fraction fields.', 'Like a compact scientific-notation label.', 'The fields encode binary values, not decimal digits directly.', 'float-layout'),
      step('float-fields', 'Compare IEEE 754 field widths.', [{ code: 'binary32 · 32 bits', note: '1 sign, 8 exponent, 23 fraction.' }, { code: 'binary64 · 64 bits', note: '1 sign, 11 exponent, 52 fraction.' }, { code: 'sign · exponent · fraction', note: 'Together, they encode value.' }]),
      check('check-one', 'How many exponent bits are in IEEE 754 binary32?', [{ id: '8', label: '8 bits', correct: true, explanation: 'Yes. Binary32 has an 8-bit exponent.' }, { id: '11', label: '11 bits', correct: false, explanation: 'Eleven exponent bits belong to binary64.' }]),
      check('check-two', 'Which field stores a binary32 value’s sign?', [{ id: 'sign', label: 'Its one sign bit', correct: true, explanation: 'Right. Binary32 has one sign bit.' }, { id: 'exp', label: 'Its exponent field', correct: false, explanation: 'The exponent helps set scale; sign is separate.' }]),
      teaser('Next: binary fractions explain the famous 0.1 + 0.2 surprise.')
    ]
  },
  {
    id: '5.8', title: 'Floating point (2/2): why 0.1 + 0.2 is not 0.3', world: 5, track: 'Computer Architecture', durationSeconds: 85, reviewItems: ['binary-float-cannot-exactly-store-point-one', 'floating-point-rounding-is-expected'], cards: [
      hook('Why can floating-point 0.1 + 0.2 differ from 0.3?', [{ id: 'approx', label: 'Decimals round to binary values', correct: true, explanation: 'Correct. Their stored binary values are approximate.' }, { id: 'broken', label: 'The adder is broken', correct: false, explanation: 'Finite binary precision causes expected rounding.' }]),
      show('IEEE 754 binary64 cannot exactly store 0.1 or 0.2. It stores nearby values, then rounds their sum.', 'Like a ruler with finite marks.', 'This is predictable rounding, not random arithmetic.', 'float-approx'),
      step('float-sum', 'JavaScript binary64 example.', [{ code: '0.1', note: 'Rounded binary64 value.' }, { code: '0.2', note: 'Rounded binary64 value.' }, { code: 'sum', note: 'Displays 0.30000000000000004.' }]),
      check('check-one', 'Why can the stored sum miss exact decimal 0.3?', [{ id: 'rounding', label: 'Inputs are approximate binary values', correct: true, explanation: 'Yes. Finite binary64 rounds these decimal inputs.' }, { id: 'broken', label: 'The CPU randomly adds wrong', correct: false, explanation: 'The result follows defined floating-point rounding.' }]),
      check('check-two', 'Does this surprise mean ordinary addition is broken?', [{ id: 'no', label: 'No, it is expected rounding', correct: true, explanation: 'Right. Finite precision creates this predictable difference.' }, { id: 'yes', label: 'Yes, every sum is unreliable', correct: false, explanation: 'Floating-point results are useful; decimal fractions can round.' }]),
      teaser('Next: SIMD applies one operation across several values.')
    ]
  },
  {
    id: '5.9', title: 'SIMD: one instruction, many values', world: 5, track: 'Computer Architecture', durationSeconds: 80, reviewItems: ['simd-operates-on-value-lanes', 'x86-vector-register-widths'], cards: [
      hook('What can one SIMD instruction do?', [{ id: 'many', label: 'Same work across several values', correct: true, explanation: 'Correct. SIMD handles multiple lanes.' }, { id: 'one', label: 'Only one value', correct: false, explanation: 'SIMD can work across several values.' }]),
      show('SIMD applies one instruction across multiple data lanes. x86-64 vector register widths depend on supported extensions.', 'Like stamping several matching forms at once.', 'The lanes hold data; a CPU must support the extension used.', 'simd-lanes'),
      step('simd-widths', 'Compare x86-64 vector registers.', [{ code: 'XMM · 128 bits', note: 'Used by SSE and other vector instructions.' }, { code: 'YMM · 256 bits', note: 'Used by AVX instructions.' }, { code: 'ZMM · 512 bits', note: 'Used by AVX-512-capable CPUs.' }]),
      check('check-one', 'How wide is an x86-64 XMM register?', [{ id: '128', label: '128 bits', correct: true, explanation: 'Yes. XMM registers are 128 bits wide.' }, { id: '512', label: '512 bits', correct: false, explanation: '512-bit vector registers are ZMM.' }]),
      check('check-two', 'Does every x86-64 CPU support AVX-512 ZMM operations?', [{ id: 'no', label: 'No, support varies by CPU', correct: true, explanation: 'Right. AVX-512 is not universal.' }, { id: 'yes', label: 'Yes, all x86-64 CPUs do', correct: false, explanation: 'CPU models differ in supported vector extensions.' }]),
      teaser('Next: CPUs can rearrange internal work but preserve program order when retiring it.')
    ]
  },
  {
    id: '5.10', title: 'Out-of-order and speculative execution', world: 5, track: 'Computer Architecture', durationSeconds: 90, reviewItems: ['ooo-runs-ready-work-first', 'cpu-retires-in-program-order'], cards: [
      hook('B waits for data. What might a CPU do with ready C?', [{ id: 'run-c', label: 'Run C while B waits', correct: true, explanation: 'Correct. It can use ready work.' }, { id: 'stop', label: 'Stop the whole core', correct: false, explanation: 'Independent work may run.' }]),
      show('Out-of-order execution runs ready work early. Speculation starts likely work; results retire in program order.', 'Like doing a task while waiting for a part.', 'Wrong-path speculative results are discarded.', 'ooo-flow'),
      step('ooo-step', 'Follow an instruction queue.', [{ code: 'A needs data · B ready', note: 'A waits; B can run.' }, { code: 'B finishes first', note: 'Internal completion order can differ.' }, { code: 'retire A, then B', note: 'Results retire in program order.' }]),
      check('check-one', 'Why run an instruction out of order?', [{ id: 'ready', label: 'Ready while earlier work waits', correct: true, explanation: 'Yes. Independent work keeps the core busy.' }, { id: 'source', label: 'Ignore source order forever', correct: false, explanation: 'Execution reorders; retirement preserves order.' }]),
      check('check-two', 'In what order do modern CPUs retire instructions?', [{ id: 'program', label: 'Program order', correct: true, explanation: 'Correct. Retirement preserves the program’s order.' }, { id: 'finish', label: 'Whichever finished first', correct: false, explanation: 'Internal finish order can vary; retirement remains ordered.' }]),
      teaser('You have finished the architecture tour. Next: learn to read assembly.')
    ]
  }
];
