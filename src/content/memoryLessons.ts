import type { LessonContent } from './schema';
import { memoryLessonsPart2 } from './memoryLessonsPart2';

type Option = { id: string; label: string; correct: boolean; explanation: string };
const hook = (prompt: string, choices: Option[]) => ({ id: 'hook', kind: 'predict' as const, text: 'Hook Â· Guess first.', prompt, choices, interactive: true });
const check = (id: string, prompt: string, choices: Option[]) => ({ id, kind: 'multipleChoice' as const, text: 'Check.', prompt, choices, interactive: true });
const show = (text: string, analogy: string, breakPoint: string, visual: 'memory' | 'address' | 'pointer' | 'pointer-chain') => ({ id: 'show', kind: 'explain' as const, text, analogy, breakPoint, visual, interactive: false });
const teaser = (text: string) => ({ id: 'teaser', kind: 'explain' as const, text, interactive: false });
const spot = (id: string, prompt: string, spots: { id: string; label: string }[], answer: string, explanation: string) => ({ id, kind: 'tapSpot' as const, text: 'Try Â· Tap your choice.', prompt, spots, answer, explanation, interactive: true });
const memoryTool = { id: 'memory-tool', kind: 'tool' as const, tool: 'MemoryGrid' as const, text: 'Try Â· Explore the byte street.', prompt: 'Tap an address. Notice its byte and the pointer readout.', interactive: true };

const memoryLessonsPart1: LessonContent[] = [
  {
    id: '2.1', title: 'A street of numbered boxes', world: 2, track: 'Foundations', durationSeconds: 70, reviewItems: ['memory-byte-addressed', 'memory-address-identifies-location'], cards: [
      hook('How can the CPU pick one memory byte?', [{ id: 'address', label: 'Use its number', correct: true, explanation: 'Right. Each byte has an address.' }, { id: 'colour', label: 'Guess by colour', correct: false, explanation: 'Colour is decoration; addresses identify locations.' }]),
      show('Computer memory is a row of byte locations, each with its own address.', 'Like numbered street boxes, one number per place.', 'Memory is electronic and changes; it is not a physical street.', 'memory'),
      memoryTool,
      check('check-one', 'What does one address identify?', [{ id: 'place', label: 'A byte location', correct: true, explanation: 'Yes. The address names a place in memory.' }, { id: 'meaning', label: 'What the byte means', correct: false, explanation: 'An address locates a byte; its meaning depends on how code reads it.' }]),
      check('check-two', 'Can two nearby addresses name separate bytes?', [{ id: 'yes', label: 'Yes', correct: true, explanation: 'Correct. Consecutive addresses identify neighboring bytes.' }, { id: 'no', label: 'No, one shared place', correct: false, explanation: 'Each address can identify its own byte location.' }]),
      teaser('Next: separate an address from the value stored there.')
    ]
  },
  {
    id: '2.2', title: 'Addresses are just numbers', world: 2, track: 'Foundations', durationSeconds: 70, reviewItems: ['address-is-location-number', 'address-differs-from-value'], cards: [
      hook('At address 0x1000, memory holds 0x2A. Which is the location?', [{ id: '1000', label: '0x1000', correct: true, explanation: 'Right. 0x1000 names the location.' }, { id: '2a', label: '0x2A', correct: false, explanation: '0x2A is the byte value stored there.' }]),
      show('An address names a memory location. The byte there is a separate value.', 'Like a mailbox number and its letter.', 'It is used by hardware and software, not for mail.', 'address'),
      spot('locate', 'Tap the address, not the stored byte.', [{ id: 'address', label: 'Address · 0x1000' }, { id: 'byte', label: 'Stored byte · 2A' }], 'address', 'Correct. 0x1000 is the location number; 2A is the value.'),
      check('check-one', 'Address 0x1001 contains byte 7F. What is 7F?', [{ id: 'value', label: 'The stored value', correct: true, explanation: 'Yes. 7F is the byte held at that location.' }, { id: 'address', label: 'The address', correct: false, explanation: '0x1001 is the address; 7F is the stored byte.' }]),
      check('check-two', 'Can a byte value look like a number?', [{ id: 'yes', label: 'Yes, with a different role', correct: true, explanation: 'Exactly. One number names a place.' }, { id: 'no', label: 'No, only addresses are numbers', correct: false, explanation: 'Byte values are numbers stored at locations.' }]),
      teaser('Next: one value can occupy several byte locations.')
    ]
  },
  {
    id: '2.3', title: 'Values that span several bytes', world: 2, track: 'Foundations', durationSeconds: 80, reviewItems: ['multi-byte-values-use-adjacent-bytes', 'little-endian-low-byte-first'], cards: [
      hook('On x86-64, 32 bits need how many bytes?', [{ id: 'four', label: '4 bytes', correct: true, explanation: 'Right. Each byte holds 8 bits.' }, { id: 'one', label: '1 byte', correct: false, explanation: 'One byte holds 8 bits, not 32.' }]),
      show('A multi-byte value uses neighboring byte addresses. x86-64 stores the low byte first.', 'Like one four-page number written across adjacent slots.', 'Bytes have addresses; the CPU combines them using a defined order.', 'memory'),
      memoryTool,
      check('check-one', 'A 32-bit value covers how many bytes?', [{ id: 'four', label: '4', correct: true, explanation: 'Correct. Each byte holds eight bits.' }, { id: 'eight', label: '8', correct: false, explanation: 'Eight bytes hold 64 bits; 32 bits need four.' }]),
      check('check-two', 'On x86-64, where is the low byte?', [{ id: 'first', label: 'At the lowest address', correct: true, explanation: 'Yes. Little-endian puts it first.' }, { id: 'last', label: 'At the highest address', correct: false, explanation: 'That is the high byte location.' }]),
      teaser('Next: a pointer is a value that names another location.')
    ]
  },
  {
    id: '2.4', title: 'Pointers (1/4): a box holding an address', world: 2, track: 'Foundations', durationSeconds: 75, reviewItems: ['pointer-stores-address', 'pointer-is-not-pointed-value'], cards: [
      hook('A value stores 0x1002, a memory location. What is it?', [{ id: 'pointer', label: 'A pointer', correct: true, explanation: 'Right. A pointer stores an address.' }, { id: 'byte', label: 'The byte at 0x1002', correct: false, explanation: '0x1002 names a location, not its byte.' }]),
      show('A pointer is a value that stores a memory address.', 'Like a note with a locker number.', 'It is data, not a physical arrow.', 'pointer'),
      spot('pointer-spot', 'Which box holds an address?', [{ id: 'pointer', label: 'Pointer · 0x1002' }, { id: 'value', label: 'Byte value · 7F' }], 'pointer', 'Correct. The pointer box contains the location number 0x1002.'),
      check('check-one', 'What does this pointer store: 0x1002?', [{ id: 'address', label: 'An address', correct: true, explanation: 'Yes. It stores the address 0x1002.' }, { id: 'contents', label: 'The target byte', correct: false, explanation: 'It stores the address; the target byte is found there.' }]),
      check('check-two', 'Can a pointer itself live in memory?', [{ id: 'yes', label: 'Yes', correct: true, explanation: 'Right. A pointer is a value.' }, { id: 'no', label: 'No, it is a physical arrow', correct: false, explanation: 'The arrow is an analogy; pointers are data.' }]),
      teaser('Next: follow the stored address to find its target.')
    ]
  },
  {
    id: '2.5', title: 'Pointers (2/4): following it', world: 2, track: 'Foundations', durationSeconds: 75, reviewItems: ['dereference-follows-address', 'pointer-target-has-value'], cards: [
      hook('Pointer contains 0x1002. How do you read its target?', [{ id: 'address', label: 'Follow the stored address', correct: true, explanation: 'Correct. Follow 0x1002 to its byte.' }, { id: 'pointerbox', label: 'Only read the pointer box', correct: false, explanation: 'Follow its address to the target.' }]),
      show('Following a pointer means using its stored address to access the target location.', 'Like reading a locker number, then visiting that locker.', 'The CPU follows address data through memory operations, not a walking route.', 'pointer'),
      spot('follow', 'Pointer contains 0x1002. Tap the next place to read.', [{ id: 'pointer', label: 'Pointer box · 0x1002' }, { id: 'target', label: 'Target · address 0x1002' }], 'target', 'Yes. Following the pointer takes you to its target address.'),
      check('check-one', 'Pointer value is 0x1002. Where is its target?', [{ id: '1002', label: 'At address 0x1002', correct: true, explanation: 'Right. The stored address names the target location.' }, { id: 'pointer', label: 'Inside the pointer value', correct: false, explanation: 'The pointer holds an address; the target is at that address.' }]),
      check('check-two', 'Does following a pointer change its stored address?', [{ id: 'no', label: 'No, it reads through it', correct: true, explanation: 'Correct. It accesses the target.' }, { id: 'yes', label: 'Yes, it turns into the byte', correct: false, explanation: 'The pointer remains an address value.' }]),
      teaser('Next: one pointer can lead to another pointer.')
    ]
  },
  {
    id: '2.6', title: 'Pointers (3/4): pointer to a pointer', world: 2, track: 'Foundations', durationSeconds: 80, reviewItems: ['pointer-to-pointer-stores-pointer-address', 'follow-pointer-chain'], cards: [
      hook('At 0x1008 is another pointer. What can happen next?', [{ id: 'again', label: 'Follow that pointer', correct: true, explanation: 'Yes. It contains another address.' }, { id: 'stop', label: 'It must be a final byte', correct: false, explanation: 'A target can hold another pointer.' }]),
      show('A pointer can store the address of another pointer. Follow each address in order.', 'Like a note naming a box with another location note.', 'Each step is data, not a physical chain.', 'pointer-chain'),
      spot('chain', 'Which path reaches the final byte?', [{ id: 'chain', label: '0x1008 → 0x1002 → byte' }, { id: 'skip', label: '0x1008 → byte' }], 'chain', 'Correct. The first address leads to a second pointer, then its target.'),
      check('check-one', 'What is stored at 0x1008?', [{ id: 'pointer', label: 'Another pointer value', correct: true, explanation: 'Right. It contains address 0x1002.' }, { id: 'final', label: 'Always the final byte', correct: false, explanation: 'It holds an address to another location.' }]),
      check('check-two', 'How do you reach the final value?', [{ id: 'follow', label: 'Follow each address', correct: true, explanation: 'Yes. Each pointer gives the next location.' }, { id: 'guess', label: 'Guess the last address', correct: false, explanation: 'Read each stored address in turn.' }]),
      teaser('Next: meet null and dangling pointers, and why they need care.')
    ]
  }
];

export const memoryLessons: LessonContent[] = [...memoryLessonsPart1, ...memoryLessonsPart2];
