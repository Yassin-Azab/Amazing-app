import type { LessonContent } from './schema';
import { bitsLessonsPart2 } from './bitsLessonsPart2';

const pick = (id: string, text: string, prompt: string, choices: { id: string; label: string; correct: boolean; explanation: string }[]) => ({ id, kind: 'multipleChoice' as const, text, prompt, choices, interactive: true });
const hook = (prompt: string, choices: { id: string; label: string; correct: boolean; explanation: string }[]) => ({ ...pick('hook', 'Hook · Guess first.', prompt, choices), kind: 'predict' as const });
const show = (text: string, analogy: string, breakPoint: string, visual: 'reader' | 'team' | 'launch' = 'reader') => ({ id: 'show', kind: 'explain' as const, text, analogy, breakPoint, visual, interactive: false });
const teaser = (text: string) => ({ id: 'teaser', kind: 'explain' as const, text, interactive: false });
const tapBit = { id: 'try', kind: 'tool' as const, tool: 'BitBoard' as const, text: 'Try · Change the bits.', prompt: 'Tap bits and watch each number view.', interactive: true };

const bitsLessonsPart1: LessonContent[] = [
  {
    id: '1.1', title: 'Bits: two states', world: 1, track: 'Foundations', durationSeconds: 65, reviewItems: ['bit-two-states', 'bit-on-off'], cards: [
      hook('One bit: how many states?', [{ id: 'two', label: 'Two', correct: true, explanation: 'Correct: 0 or 1.' }, { id: 'ten', label: 'Ten', correct: false, explanation: 'Ten needs more than one bit.' }, { id: 'infinite', label: 'Many', correct: false, explanation: 'One bit has exactly two states.' }]),
      show('A bit is one tiny 0-or-1 place.', 'Like a light switch: off or on.', 'Real circuits use voltage ranges, not tiny switches.'),
      tapBit,
      pick('check-one', 'Check · One.', 'If a bit is off, what value?', [{ id: 'zero', label: '0', correct: true, explanation: 'Yes. Off is written as 0.' }, { id: 'one', label: '1', correct: false, explanation: '1 means on here; off is 0.' }]),
      pick('check-two', 'Check · Two.', 'Can one bit show three states?', [{ id: 'no', label: 'No, only two', correct: true, explanation: 'Correct. One bit has two possible states.' }, { id: 'yes', label: 'Yes, three', correct: false, explanation: 'A bit is binary: it has only two states.' }]),
      { id: 'try-toggle', kind: 'tapSpot', text: 'Try · Spot the bit.', prompt: 'Which value is a bit?', spots: [{ id: 'two', label: '1' }, { id: 'many', label: '101' }, { id: 'word', label: 'Hi' }], answer: 'two', explanation: 'A single bit is one 0 or one 1.', interactive: true },
      teaser('Next: give each bit place a different value.')
    ]
  },
  {
    id: '1.2', title: 'Binary counting (1/2): place value', world: 1, track: 'Foundations', durationSeconds: 75, reviewItems: ['binary-place-values', 'binary-place-sums'], cards: [
      hook('Does each 1 in 101 mean the same?', [{ id: 'no', label: 'No, place matters', correct: true, explanation: 'Correct: position sets value.' }, { id: 'yes', label: 'Yes', correct: false, explanation: 'Positions have different weights.' }]),
      show('Binary place values double: 1, 2, 4, 8, from right to left.', 'Like decimal places 1, 10, 100, each place grows.', 'Binary grows by two; decimal grows by ten.'),
      { id: 'board', kind: 'tool', tool: 'BitBoard', text: 'Try · Build a number.', prompt: 'Turn on the 4 and 1 places. Read the decimal.', interactive: true },
      pick('check-one', 'Check · One.', 'In 101, which place is the left 1?', [{ id: 'four', label: '4s place', correct: true, explanation: 'Yes. From right: 1s, 2s, then 4s.' }, { id: 'two', label: '2s place', correct: false, explanation: 'The middle digit is 2s; the left digit is 4s.' }]),
      pick('check-two', 'Check · Two.', 'What is binary 11 in decimal?', [{ id: 'three', label: '3', correct: true, explanation: 'Correct. The 2s and 1s places add to 3.' }, { id: 'two', label: '2', correct: false, explanation: 'That counts only the left 1; add the right 1 too.' }]),
      { id: 'order', kind: 'order', text: 'Try · Add lit places.', prompt: 'Order the place values from right to left.', items: [{ id: 'one', label: '1', explanation: 'The rightmost place is 1.' }, { id: 'two', label: '2', explanation: 'The next place doubles to 2.' }, { id: 'four', label: '4', explanation: 'The next place doubles again to 4.' }], answer: ['one', 'two', 'four'], interactive: true },
      teaser('Next: convert binary numbers both ways.')
    ]
  },
  {
    id: '1.3', title: 'Binary counting (2/2): convert both ways', world: 1, track: 'Foundations', durationSeconds: 80, reviewItems: ['binary-to-decimal', 'decimal-to-binary'], cards: [
      hook('Binary 1001: what do the lit places add to?', [{ id: 'nine', label: '9', correct: true, explanation: 'Yes. 8 plus 1 equals 9.' }, { id: 'two', label: '2', correct: false, explanation: 'Only the first and last places are on: 8 and 1.' }]),
      show('Add places with 1s. To encode a number, turn on places that add to it.', 'Like choosing coins whose values make a total.', 'Binary place values double, unlike ordinary coin sets.'),
      { id: 'type', kind: 'typeValue', text: 'Try · Convert to decimal.', prompt: 'Binary 1010 = ?', answer: '10', placeholder: 'Decimal value', explanation: '8 + 2 = 10.', interactive: true },
      pick('check-one', 'Check · One.', 'Decimal 6 in binary?', [{ id: '110', label: '110', correct: true, explanation: 'Right. 4 + 2 makes 6.' }, { id: '101', label: '101', correct: false, explanation: 'That is 4 + 1, which makes 5.' }]),
      pick('check-two', 'Check · Two.', 'Binary 111 in decimal?', [{ id: 'seven', label: '7', correct: true, explanation: 'Correct. 4 + 2 + 1 makes 7.' }, { id: 'six', label: '6', correct: false, explanation: 'Add the rightmost 1 as well as 4 + 2.' }]),
      { id: 'try', kind: 'tool', tool: 'BitBoard', text: 'Try · Make six.', prompt: 'Turn on the places that add to decimal 6.', interactive: true },
      teaser('Next: bits gather into named-sized groups.')
    ]
  },
  {
    id: '1.4', title: 'Byte, word, dword, qword', world: 1, track: 'Foundations', durationSeconds: 70, reviewItems: ['byte-eight-bits', 'x86-word-sizes'], cards: [
      hook('On x86-64, how many bits are in one byte?', [{ id: 'eight', label: '8', correct: true, explanation: 'Yes. A byte is eight bits.' }, { id: 'sixteen', label: '16', correct: false, explanation: '16 bits make two bytes, not one.' }]),
      show('Byte is 8 bits; word 16; dword 32; qword 64 on x86-64.', 'Like small, medium, large and extra-large boxes.', 'Names describe sizes; they are not physical boxes.'),
      { id: 'match', kind: 'match', text: 'Try · Match.', prompt: 'Match x86-64 names to sizes.', pairs: [{ id: 'byte', left: 'Byte', right: '8 bits', explanation: 'Byte: 8 bits.' }, { id: 'word', left: 'Word', right: '16 bits', explanation: 'Word: 16 bits.' }, { id: 'dword', left: 'Dword', right: '32 bits', explanation: 'Dword: 32 bits.' }, { id: 'qword', left: 'Qword', right: '64 bits', explanation: 'Qword: 64 bits.' }], interactive: true },
      pick('check-one', 'Check · One.', 'x86-64 qword size?', [{ id: 'sixtyfour', label: '64 bits', correct: true, explanation: 'Correct. Qword is 64 bits.' }, { id: 'thirtytwo', label: '32 bits', correct: false, explanation: '32 bits is a dword; qword is 64.' }]),
      pick('check-two', 'Check · Two.', 'How many bytes in a dword?', [{ id: 'four', label: '4 bytes', correct: true, explanation: 'Yes. 32 bits divided by 8 is 4.' }, { id: 'two', label: '2 bytes', correct: false, explanation: 'Two bytes is 16 bits, a word.' }]),
      { id: 'tap', kind: 'tapSpot', text: 'Try · Find the byte.', prompt: 'Tap the group with exactly 8 bits.', spots: [{ id: '4', label: '4 bits' }, { id: '8', label: '8 bits' }, { id: '64', label: '64 bits' }], answer: '8', explanation: 'Eight bits make one byte.', interactive: true },
      teaser('Next: see why hexadecimal is a shorter label.')
    ]
  },
  {
    id: '1.5', title: 'Hex (1/3): why it exists', world: 1, track: 'Foundations', durationSeconds: 65, reviewItems: ['hex-shorter-than-binary', 'hex-base-sixteen'], cards: [
      hook('Which is shorter to scan: 11111111 or FF?', [{ id: 'ff', label: 'FF', correct: true, explanation: 'Yes. Hex is compact.' }, { id: 'binary', label: '11111111', correct: false, explanation: 'Binary is longer; FF is its compact form.' }]),
      show('Hexadecimal, or hex, uses 16 symbols to write binary values compactly.', 'Like abbreviating a long street address.', 'Hex is still a number notation, not a different value.'),
      { id: 'tap', kind: 'tapSpot', text: 'Try · Spot compact hex.', prompt: 'Which label is hexadecimal?', spots: [{ id: 'binary', label: '1101' }, { id: 'hex', label: '0xD' }, { id: 'decimal', label: '13' }], answer: 'hex', explanation: '0xD is hex notation for decimal 13.', interactive: true },
      pick('check-one', 'Check · One.', 'Why use hex for byte values?', [{ id: 'short', label: 'It is shorter to read', correct: true, explanation: 'Right. Hex groups binary compactly.' }, { id: 'more', label: 'It stores more data', correct: false, explanation: 'Hex changes the written form, not the stored bits.' }]),
      pick('check-two', 'Check · Two.', 'Does FF change the byte itself?', [{ id: 'no', label: 'No, only its notation', correct: true, explanation: 'Correct. The underlying value stays the same.' }, { id: 'yes', label: 'Yes, it changes bits', correct: false, explanation: 'Writing hex does not alter the represented value.' }]),
      { id: 'type', kind: 'typeValue', text: 'Try · Name the notation.', prompt: 'Is 0x2A written in hex or decimal?', answer: 'hex', placeholder: 'Type hex or decimal', explanation: 'The 0x prefix marks hexadecimal notation.', interactive: true },
      teaser('Next: connect one hex digit to four bits.')
    ]
  },
  {
    id: '1.6', title: 'Hex (2/3): one digit is 4 bits', world: 1, track: 'Foundations', durationSeconds: 75, reviewItems: ['hex-nibble-four-bits', 'hex-digit-range'], cards: [
      hook('How many bits fit in one hex digit?', [{ id: 'four', label: '4', correct: true, explanation: 'Yes. One hex digit maps to four bits.' }, { id: 'eight', label: '8', correct: false, explanation: 'Eight bits are a byte, represented by two hex digits.' }]),
      show('One hex digit maps to four bits, a group often called a nibble.', 'Like one small tile covering four bit squares.', 'A nibble is a group of bits, not a separate memory device.'),
      { id: 'tool', kind: 'tool', tool: 'BitBoard', text: 'Try · Read one nibble.', prompt: 'Turn on the first four bits. Read the hex digit.', interactive: true },
      pick('check-one', 'Check · One.', 'Binary 1010 in hex?', [{ id: 'a', label: 'A', correct: true, explanation: 'Correct. Decimal ten is hex A.' }, { id: 'b', label: 'B', correct: false, explanation: 'B is binary 1011; 1010 is A.' }]),
      pick('check-two', 'Check · Two.', 'Largest single hex digit?', [{ id: 'f', label: 'F', correct: true, explanation: 'Yes. F represents decimal 15.' }, { id: 'g', label: 'G', correct: false, explanation: 'Hex digits stop at F; G is not a hex digit.' }]),
      { id: 'match', kind: 'match', text: 'Try · Pair nibbles.', prompt: 'Match each four-bit pattern.', pairs: [{ id: 'zero', left: '0000', right: '0', explanation: 'Zero is 0000.' }, { id: 'five', left: '0101', right: '5', explanation: '4 + 1 makes five.' }, { id: 'ten', left: '1010', right: 'A', explanation: 'Ten is hex A.' }, { id: 'fifteen', left: '1111', right: 'F', explanation: '1111 is fifteen.' }], interactive: true },
      teaser('Next: read full 0x values byte by byte.')
    ]
  },
  {
    id: '1.7', title: 'Hex (3/3): reading 0x values', world: 1, track: 'Foundations', durationSeconds: 70, reviewItems: ['hex-prefix', 'hex-byte-pairs'], cards: [
      hook('What does 0x at the start tell you?', [{ id: 'hex', label: 'It is hex', correct: true, explanation: 'Right. 0x marks hexadecimal.' }, { id: 'multiply', label: 'Multiply by zero', correct: false, explanation: 'It marks notation, not an instruction.' }]),
      show('0x marks hex. Read pairs like 0x3A as two digits: 3, then A.', 'Like a label telling you which ruler to use.', 'The prefix is written text; it is not part of the value.'),
      { id: 'type', kind: 'typeValue', text: 'Try · Convert a byte.', prompt: 'Hex 0x10 in decimal?', answer: '16', placeholder: 'Decimal value', explanation: 'One in the sixteens place is decimal 16.', interactive: true },
      pick('check-one', 'Check · One.', 'How many hex digits show one byte?', [{ id: 'two', label: '2', correct: true, explanation: 'Yes. Two nibbles make eight bits.' }, { id: 'one', label: '1', correct: false, explanation: 'One digit is four bits; a byte needs two.' }]),
      pick('check-two', 'Check · Two.', 'What value is 0x20?', [{ id: '32', label: '32', correct: true, explanation: 'Correct. 2 × 16 equals 32.' }, { id: '20', label: '20', correct: false, explanation: '20 is decimal; 0x20 means two sixteens.' }]),
      { id: 'tap', kind: 'tapSpot', text: 'Try · Read a hex byte.', prompt: 'Tap the byte equal to decimal 10.', spots: [{ id: '0a', label: '0x0A' }, { id: '10', label: '0x10' }, { id: 'a0', label: '0xA0' }], answer: '0a', explanation: '0x0A is one A nibble: decimal 10.', interactive: true },
      teaser('Next: why signed numbers need a convention.')
    ]
  },
  {
    id: '1.8', title: 'Negative numbers (1/2): the sign problem', world: 1, track: 'Foundations', durationSeconds: 70, reviewItems: ['unsigned-bit-patterns', 'signed-interpretation'], cards: [
      hook('Can the same 8 bits mean different values?', [{ id: 'yes', label: 'Yes, by interpretation', correct: true, explanation: 'Yes. Bits stay fixed; reading changes.' }, { id: 'no', label: 'No, one meaning', correct: false, explanation: 'Patterns can be signed or unsigned.' }]),
      show('Unsigned reads every bit as a non-negative value. Signed assigns some patterns to negatives.', 'Like a label changing how you read a box.', 'The bits do not change; only the agreed interpretation does.'),
      { id: 'tool', kind: 'tool', tool: 'BitBoard', text: 'Try · Compare the readouts.', prompt: 'Set the leftmost bit and compare unsigned with signed.', interactive: true },
      pick('check-one', 'Check · One.', 'Do signed and unsigned change the bits?', [{ id: 'no', label: 'No, only the reading', correct: true, explanation: 'Right. The pattern stays the same.' }, { id: 'yes', label: 'Yes, the bits flip', correct: false, explanation: 'Choosing signed does not flip any bits.' }]),
      pick('check-two', 'Check · Two.', '8-bit unsigned 11111111 is?', [{ id: '255', label: '255', correct: true, explanation: 'Correct. All eight places add to 255.' }, { id: '127', label: '127', correct: false, explanation: '127 is 01111111; the leftmost bit adds 128 unsigned.' }]),
      { id: 'tap', kind: 'tapSpot', text: 'Try · Choose the signed view.', prompt: 'Which BitBoard readout applies the signed convention?', spots: [{ id: 'decimal', label: 'Decimal' }, { id: 'signed', label: 'Signed · 8-bit' }, { id: 'ascii', label: 'ASCII' }], answer: 'signed', explanation: 'Signed · 8-bit applies the signed interpretation.', interactive: true },
      teaser('Next: use two’s complement to represent negatives.')
    ]
  },
  {
    id: '1.9', title: 'Negative numbers (2/2): two’s complement', world: 1, track: 'Foundations', durationSeconds: 85, reviewItems: ['twos-complement-range', 'twos-complement-negative'], cards: [
      hook('Signed 8-bit 11111111: negative?', [{ id: 'yes', label: 'Yes, −1', correct: true, explanation: 'Right. That pattern is negative one.' }, { id: 'no', label: 'No, 255', correct: false, explanation: '255 is unsigned; signed reads −1.' }]),
      show('Two’s complement is the common signed-number rule. Signed 8-bit values run −128 to 127.', 'Like a number line wrapped into a fixed-size loop.', 'The machine stores bits; the rule gives them signed meaning.'),
      { id: 'tool', kind: 'tool', tool: 'BitBoard', text: 'Try · Inspect signed 8-bit.', prompt: 'Set all bits on. Compare unsigned and signed values.', interactive: true },
      pick('check-one', 'Check · One.', 'Signed 8-bit maximum?', [{ id: '127', label: '127', correct: true, explanation: 'Yes. The range ends at 127.' }, { id: '128', label: '128', correct: false, explanation: '128 is outside signed 8-bit range; it wraps to −128.' }]),
      pick('check-two', 'Check · Two.', 'Signed 8-bit minimum?', [{ id: 'minus128', label: '−128', correct: true, explanation: 'Correct. The range starts at −128.' }, { id: 'minus127', label: '−127', correct: false, explanation: 'There is one extra negative value: −128.' }]),
      { id: 'type', kind: 'typeValue', text: 'Try · Read the signed value.', prompt: 'In signed 8-bit, 11111111 = ?', answer: '-1', placeholder: 'Signed decimal', explanation: 'All ones represents −1 in two’s complement.', interactive: true },
      teaser('Next: see what happens when a value outgrows its bits.')
    ]
  }
];

export const bitsLessons: LessonContent[] = [...bitsLessonsPart1, ...bitsLessonsPart2];
