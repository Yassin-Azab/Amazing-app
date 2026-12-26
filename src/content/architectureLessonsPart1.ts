import type { LessonContent } from './schema';

type Option = { id: string; label: string; correct: boolean; explanation: string };
const hook = (prompt: string, choices: Option[]) => ({ id: 'hook', kind: 'predict' as const, text: 'Hook', prompt, choices, interactive: true });
const check = (id: string, prompt: string, choices: Option[]) => ({ id, kind: 'multipleChoice' as const, text: 'Check', prompt, choices, interactive: true });
const show = (text: string, analogy: string, breakPoint: string, visual: 'adder-circuit' | 'bit-memory' | 'von-neumann' | 'system-bus' | 'memory-mapped-io') => ({ id: 'show', kind: 'explain' as const, text, analogy, breakPoint, visual, interactive: false });
const step = (id: string, prompt: string, lines: { code: string; note: string }[]) => ({ id, kind: 'codeStep' as const, text: 'Try', prompt, lines, interactive: true });
const teaser = (text: string) => ({ id: 'teaser', kind: 'explain' as const, text, interactive: false });

export const architectureLessonsPart1: LessonContent[] = [
  {
    id: '5.1', title: 'Building an adder from gates', world: 5, track: 'Computer Architecture', durationSeconds: 85, reviewItems: ['half-adder-sum-and-carry', 'full-adder-uses-carry-in'], cards: [
      hook('Adding two bits can produce which outputs?', [{ id: 'sum-carry', label: 'Sum and carry bits', correct: true, explanation: 'Correct. The answer can need both.' }, { id: 'one-bit', label: 'Only one bit', correct: false, explanation: '1 + 1 needs a carry too.' }]),
      show('A half adder outputs sum and carry. A full adder also accepts carry-in.', 'Like adding columns and carrying a one.', 'Carry is a signal bit, not a paper note.', 'adder-circuit'),
      step('adder-step', 'A=1, B=1, Cin=1.', [{ code: 'sum = A XOR B XOR Cin', note: 'Odd ones give sum 1.' }, { code: 'carry = majority(A,B,Cin)', note: 'Two or more ones give carry 1.' }, { code: 'sum 1, carry 1', note: 'Together: binary 11, decimal 3.' }]),
      check('check-one', 'For 1 + 1, what are sum and carry?', [{ id: 'both-one', label: 'Sum 0, carry 1', correct: true, explanation: 'Yes. Binary 10 has sum 0, carry 1.' }, { id: 'sum-one', label: 'Sum 1, carry 0', correct: false, explanation: 'Binary 10 needs a carry.' }]),
      check('check-two', 'What extra input does a full adder take?', [{ id: 'carry-in', label: 'Carry-in from the prior bit', correct: true, explanation: 'Right. Carry can pass between bit positions.' }, { id: 'clock', label: 'Clock speed', correct: false, explanation: 'It takes a carry bit, not clock speed.' }]),
      teaser('Next: feedback in a circuit can keep a bit after its input changes.')
    ]
  },
  {
    id: '5.2', title: 'How a circuit remembers a bit', world: 5, track: 'Computer Architecture', durationSeconds: 80, reviewItems: ['feedback-can-hold-circuit-state', 'flip-flop-stores-one-bit'], cards: [
      hook('What can help a circuit keep its earlier output?', [{ id: 'feedback', label: 'Feedback in the circuit', correct: true, explanation: 'Correct. Feedback can hold circuit state.' }, { id: 'more-input', label: 'Unrelated input wires', correct: false, explanation: 'Extra wires alone do not store state.' }]),
      show('A latch or flip-flop holds a bit. Feedback helps preserve its state.', 'Like a light switch staying put.', 'Electronic memory is not a mechanical switch.', 'bit-memory'),
      step('memory-bit-step', 'Watch a one-bit storage element.', [{ code: 'write 1', note: 'An input asks the circuit to store one.' }, { code: 'hold state', note: 'Feedback keeps the stored state.' }, { code: 'read output → 1', note: 'The circuit still reports the stored bit.' }]),
      check('check-one', 'What can a flip-flop store?', [{ id: 'one-bit', label: 'One bit of state', correct: true, explanation: 'Yes. A basic flip-flop stores one bit.' }, { id: 'whole-file', label: 'A whole file by itself', correct: false, explanation: 'One bit is far too little for a whole file.' }]),
      check('check-two', 'What helps the circuit keep its state?', [{ id: 'feedback', label: 'Feedback in the circuit', correct: true, explanation: 'Right. Feedback helps preserve the bit.' }, { id: 'recipe', label: 'The instruction pointer', correct: false, explanation: 'RIP tracks instruction flow; feedback is part of the storage circuit.' }]),
      teaser('Next: the von Neumann model sketches a computer’s main parts.')
    ]
  },
  {
    id: '5.3', title: 'The von Neumann model', world: 5, track: 'Computer Architecture', durationSeconds: 80, reviewItems: ['von-neumann-stores-code-and-data', 'model-is-a-simplified-computer-map'], cards: [
      hook('In the classic von Neumann model, where are instructions?', [{ id: 'memory', label: 'In memory with data', correct: true, explanation: 'Correct. They share the model’s memory.' }, { id: 'cpu-only', label: 'Only inside the CPU', correct: false, explanation: 'The model puts program instructions in memory.' }]),
      show('The von Neumann model has a processor, memory, and I/O. Instructions and data share memory.', 'Like plans and supplies on one shelf.', 'It is simplified; modern CPUs add caches and more.', 'von-neumann'),
      step('von-neumann-map', 'Trace an instruction path.', [{ code: 'memory holds instruction', note: 'Program bytes live in memory.' }, { code: 'CPU fetches and runs it', note: 'The processor handles the instruction.' }, { code: 'I/O connects outside', note: 'Input and output connect beyond the core.' }]),
      check('check-one', 'What shares memory in the classic model?', [{ id: 'both', label: 'Instructions and data', correct: true, explanation: 'Yes. Both use the model’s memory.' }, { id: 'screens', label: 'Only displays and keyboards', correct: false, explanation: 'Those are examples of I/O, not what shares program memory.' }]),
      check('check-two', 'Does this model show every modern CPU detail?', [{ id: 'no', label: 'No, it is simplified', correct: true, explanation: 'Right. Processors add many details.' }, { id: 'yes', label: 'Yes, every cache and circuit', correct: false, explanation: 'Cache organization is left out.' }]),
      teaser('Next: buses and interconnects carry information between components.')
    ]
  },
  {
    id: '5.4', title: 'Buses: how the parts talk', world: 5, track: 'Computer Architecture', durationSeconds: 80, reviewItems: ['address-identifies-transfer-location', 'data-carries-transferred-value'], cards: [
      hook('A processor wants a value from memory. What identifies where to look?', [{ id: 'address', label: 'An address', correct: true, explanation: 'Correct. An address identifies a location to access.' }, { id: 'volume', label: 'Speaker volume', correct: false, explanation: 'Volume is unrelated; the address identifies a memory location.' }]),
      show('A bus carries information between parts. Address, data, and control are roles in a simple model.', 'Like a route with destination and package.', 'Modern links are complex, not always separate wire bundles.', 'system-bus'),
      step('bus-step', 'Match each role in a simplified memory read.', [{ code: 'address → 0x1000', note: 'Names the location being requested.' }, { code: 'control → read', note: 'Indicates the kind of operation.' }, { code: 'data → returned value', note: 'Carries the value back.' }]),
      check('check-one', 'What does the address role identify?', [{ id: 'location', label: 'The location to access', correct: true, explanation: 'Yes. It points to the requested location.' }, { id: 'answer', label: 'The returned data itself', correct: false, explanation: 'Data carries the value; address identifies the location.' }]),
      check('check-two', 'In the simplified model, what does control communicate?', [{ id: 'operation', label: 'What kind of operation is requested', correct: true, explanation: 'Right. Control information can indicate read or write.' }, { id: 'color', label: 'The wire color', correct: false, explanation: 'Control describes operation meaning, not wire appearance.' }]),
      teaser('Next: some systems let device controls appear at addresses.')
    ]
  },
  {
    id: '5.5', title: 'Input and output: memory-mapped I/O', world: 5, track: 'Computer Architecture', durationSeconds: 85, reviewItems: ['mmio-addresses-can-reach-device-registers', 'device-access-may-have-side-effects'], cards: [
      hook('With memory-mapped I/O, what might a special address reach?', [{ id: 'device', label: 'A device register', correct: true, explanation: 'Correct. Some addresses refer to device registers.' }, { id: 'ordinary-ram', label: 'Always ordinary RAM', correct: false, explanation: 'A mapped range may belong to a device.' }]),
      show('Memory-mapped I/O accesses device registers through addresses. Reads or writes may control hardware.', 'Like a labeled control-panel counter.', 'Addresses can have side effects; OS and device rules matter.', 'memory-mapped-io'),
      step('mmio-step', 'Follow a device-register write.', [{ code: 'OS driver checks device', note: 'The OS manages access rules.' }, { code: 'write mapped address', note: 'A permitted write reaches a register.' }, { code: 'device responds', note: 'Hardware behavior may change.' }]),
      check('check-one', 'What can a mapped-register write do?', [{ id: 'control', label: 'Ask hardware to act', correct: true, explanation: 'Yes. Some registers accept control writes.' }, { id: 'save-file', label: 'Always save a file', correct: false, explanation: 'A device register is not file storage.' }]),
      check('check-two', 'Is every memory address ordinary RAM?', [{ id: 'no', label: 'No, some ranges map devices', correct: true, explanation: 'Right. Address maps vary by system.' }, { id: 'yes', label: 'Yes, all addresses are RAM', correct: false, explanation: 'Some ranges are assigned to hardware.' }]),
      teaser('Next: follow data through the memory hierarchy and its limits.')
    ]
  }
];
