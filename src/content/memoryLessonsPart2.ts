import type { LessonContent } from './schema';

type Option = { id: string; label: string; correct: boolean; explanation: string };
const hook = (prompt: string, choices: Option[]) => ({ id: 'hook', kind: 'predict' as const, text: 'Hook · Guess first.', prompt, choices, interactive: true });
const check = (id: string, prompt: string, choices: Option[]) => ({ id, kind: 'multipleChoice' as const, text: 'Check.', prompt, choices, interactive: true });
const show = (text: string, analogy: string, breakPoint: string, visual: 'pointer' | 'array' | 'string' | 'struct' | 'alignment') => ({ id: 'show', kind: 'explain' as const, text, analogy, breakPoint, visual, interactive: false });
const teaser = (text: string) => ({ id: 'teaser', kind: 'explain' as const, text, interactive: false });
const spot = (id: string, prompt: string, spots: { id: string; label: string }[], answer: string, explanation: string) => ({ id, kind: 'tapSpot' as const, text: 'Try · Tap your choice.', prompt, spots, answer, explanation, interactive: true });

export const memoryLessonsPart2: LessonContent[] = [
  {
    id: '2.7', title: 'Pointers (4/4): null and dangling', world: 2, track: 'Foundations', durationSeconds: 80, reviewItems: ['null-pointer-no-target', 'dangling-pointer-lifetime-ended'], cards: [
      hook('Which pointer value marks no target?', [{ id: 'null', label: 'Null', correct: true, explanation: 'Right. Null means no target.' }, { id: 'zero-byte', label: 'Any byte containing zero', correct: false, explanation: 'A zero byte is data; null is a pointer value.' }]),
      show('Null means a pointer has no target. Dangling means its former target no longer exists.', 'Like an empty address note or an expired locker claim.', 'Real programs must check pointer lifetime and validity.', 'pointer'),
      spot('pointer-state', 'Which pointer has no target?', [{ id: 'null', label: 'Null pointer' }, { id: 'dangling', label: 'Dangling pointer' }], 'null', 'Null means no target. Dangling points to an ended lifetime.'),
      check('check-one', 'What makes a pointer dangling?', [{ id: 'ended', label: 'Its target lifetime ended', correct: true, explanation: 'Correct. The old target is no longer valid to use.' }, { id: 'empty', label: 'It was set to null', correct: false, explanation: 'Null has no target; dangling refers to an expired target.' }]),
      check('check-two', 'In C, is reading through an invalid pointer safe?', [{ id: 'no', label: 'No', correct: true, explanation: 'Right. Invalid pointer access has undefined behavior in C.' }, { id: 'yes', label: 'Yes, it returns zero', correct: false, explanation: 'C does not promise zero; invalid access has undefined behavior.' }]),
      teaser('Next: calculate an array element address from its index.')
    ]
  },
  {
    id: '2.8', title: 'Arrays: base + index × size', world: 2, track: 'Foundations', durationSeconds: 85, reviewItems: ['array-contiguous-elements', 'array-element-address-formula'], cards: [
      hook('Base 0x1000, 4-byte elements. Address of index 2?', [{ id: '1008', label: '0x1008', correct: true, explanation: 'Yes. 0x1000 + 2 × 4 = 0x1008.' }, { id: '1002', label: '0x1002', correct: false, explanation: 'Multiply the index by the 4-byte size.' }]),
      show('Array elements sit next to each other. Address = base + index × size.', 'Like evenly spaced seats from the first seat.', 'Index starts at zero; C does not check bounds.', 'array'),
      spot('array-calc', 'Base 0x2000, 2-byte elements: index 3 address?', [{ id: '2006', label: '0x2006' }, { id: '2003', label: '0x2003' }], '2006', 'Three elements forward means 3 × 2 = 6 bytes from the base.'),
      check('check-one', 'Base 0x3000, 4-byte elements: index 1?', [{ id: '3004', label: '0x3004', correct: true, explanation: 'Right. Move forward one element, or four bytes.' }, { id: '3001', label: '0x3001', correct: false, explanation: 'Index 1 means one element; this element is four bytes wide.' }]),
      check('check-two', 'In C, what if an index is past the array?', [{ id: 'unsafe', label: 'No bounds check is guaranteed', correct: true, explanation: 'Correct. C does not automatically check bounds.' }, { id: 'next', label: 'It safely grows the array', correct: false, explanation: 'A C array does not grow automatically.' }]),
      teaser('Next: see how C strings mark their end.')
    ]
  },
  {
    id: '2.9', title: 'Strings and the zero terminator', world: 2, track: 'Foundations', durationSeconds: 75, reviewItems: ['c-string-zero-terminator', 'c-string-terminator-not-visible-character'], cards: [
      hook('What marks the end of “CAT” in a C string?', [{ id: 'zero', label: 'A zero byte', correct: true, explanation: 'Right. C strings end with zero.' }, { id: 'space', label: 'A space after T', correct: false, explanation: 'A space is data, not the terminator.' }]),
      show('A C string is bytes ending with a zero byte, called the null terminator.', 'Like a special stop sign after the letters.', 'The zero byte is stored; it is not a visible letter.', 'string'),
      spot('terminator', 'Tap the byte that ends this C string.', [{ id: 'letter', label: 'T · byte 2' }, { id: 'zero', label: '0 · byte 3' }], 'zero', 'Correct. The zero byte marks the end of this C string.'),
      check('check-one', 'Is the zero terminator a text character?', [{ id: 'no', label: 'No, it marks the end', correct: true, explanation: 'Yes. It marks the end, outside the text.' }, { id: 'yes', label: 'Yes, it prints as “0”', correct: false, explanation: 'It is not the digit character 0.' }]),
      check('check-two', 'What if a C string lacks its terminator?', [{ id: 'overread', label: 'Code may read beyond it', correct: true, explanation: 'Correct. String routines look for zero.' }, { id: 'auto', label: 'It is added automatically', correct: false, explanation: 'C does not add a missing terminator.' }]),
      teaser('Next: struct members have addresses measured as offsets.')
    ]
  },
  {
    id: '2.10', title: 'Structs and offsets', world: 2, track: 'Foundations', durationSeconds: 80, reviewItems: ['struct-groups-members', 'struct-member-offset-from-base'], cards: [
      hook('Struct base is 0x1000. Member offset is 4. Address?', [{ id: '1004', label: '0x1004', correct: true, explanation: 'Right. Add 4 to the base.' }, { id: '1000', label: '0x1000', correct: false, explanation: 'Offset 4 means four bytes after the base.' }]),
      show('A struct groups named members. A member offset counts bytes from the struct start.', 'Like labeled drawers measured from a cabinet edge.', 'Compilers may insert padding, so layouts depend on types and rules.', 'struct'),
      spot('offset', 'Base 0x4000, member offset 8: tap its address.', [{ id: '4008', label: '0x4008' }, { id: '4004', label: '0x4004' }], '4008', 'Yes. Member address is base plus its byte offset.'),
      check('check-one', 'What does a member offset measure?', [{ id: 'bytes', label: 'Bytes from the struct base', correct: true, explanation: 'Exactly. The offset is a byte distance.' }, { id: 'members', label: 'Number of earlier members', correct: false, explanation: 'Offsets count bytes, not how many members came first.' }]),
      check('check-two', 'Is every struct layout identical across compilers?', [{ id: 'no', label: 'No, padding and rules matter', correct: true, explanation: 'Correct. Compiler rules can affect layout.' }, { id: 'yes', label: 'Yes, members never move', correct: false, explanation: 'Order stays, but padding and sizes vary.' }]),
      teaser('Next: learn why compilers leave gaps between some members.')
    ]
  },
  {
    id: '2.11', title: 'Alignment and padding', world: 2, track: 'Foundations', durationSeconds: 80, reviewItems: ['alignment-suitable-address-boundary', 'struct-padding-unused-bytes'], cards: [
      hook('Why add padding bytes in a struct?', [{ id: 'align', label: 'Align a member', correct: true, explanation: 'Right, to place it on a suitable boundary.' }, { id: 'data', label: 'Store hidden data', correct: false, explanation: 'Padding is layout space, not a hidden field.' }]),
      show('Alignment places data at suitable address boundaries. Padding is the unused space added between members.', 'Like leaving shelf gaps so boxes line up.', 'Exact rules depend on the compiler, target, and member types.', 'alignment'),
      spot('padding-spot', 'In this diagram, tap the padding bytes.', [{ id: 'member', label: 'Member bytes' }, { id: 'padding', label: 'Unused gap' }], 'padding', 'Correct. Padding is space between members for layout alignment.'),
      check('check-one', 'Does padding hold a declared struct member?', [{ id: 'no', label: 'No, it is layout space', correct: true, explanation: 'Right. Padding is not a named member.' }, { id: 'yes', label: 'Yes, always', correct: false, explanation: 'Padding is extra layout space, not a declared field.' }]),
      check('check-two', 'Can struct padding size vary by target or compiler?', [{ id: 'yes', label: 'Yes', correct: true, explanation: 'Correct. Layout rules and member types affect padding.' }, { id: 'no', label: 'No, it is always zero', correct: false, explanation: 'Compilers may add padding to meet alignment requirements.' }]),
      teaser('Memory world complete. Next, C gives these layouts names and rules.')
    ]
  }
];
