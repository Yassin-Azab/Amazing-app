import type { LessonContent } from './schema';

type Option = { id: string; label: string; correct: boolean; explanation: string };
const hook = (prompt: string, choices: Option[]) => ({ id: 'hook', kind: 'predict' as const, text: 'Hook.', prompt, choices, interactive: true });
const check = (id: string, prompt: string, choices: Option[]) => ({ id, kind: 'multipleChoice' as const, text: 'Check.', prompt, choices, interactive: true });
const show = (text: string, analogy: string, breakPoint: string) => ({ id: 'show', kind: 'explain' as const, text, analogy, breakPoint, interactive: false });
const teaser = (text: string) => ({ id: 'teaser', kind: 'explain' as const, text, interactive: false });
const step = (id: string, prompt: string, lines: { code: string; note: string }[]) => ({ id, kind: 'codeStep' as const, text: 'Try.', prompt, lines, interactive: true });

export const bitsLessonsPart2: LessonContent[] = [
  {
    id: '1.10', title: 'Overflow and wrap-around', world: 1, track: 'Foundations', durationSeconds: 75, reviewItems: ['fixed-width-overflow', 'unsigned-wrap-around'], cards: [
      hook('In unsigned 8-bit, what follows 255 + 1?', [{ id: 'zero', label: '0', correct: true, explanation: 'Correct: carry falls outside the byte.' }, { id: '256', label: '256', correct: false, explanation: '256 needs a ninth bit.' }]),
      show('Overflow: a result exceeds fixed width. Unsigned 8-bit addition returns to zero after 255.', 'Like an odometer rolling past its last digit.', 'CPUs track carries; saved results still have fixed width.'),
      step('wrap', 'Follow 8-bit unsigned addition.', [{ code: '11111111₂ = 255', note: 'All eight places are on.' }, { code: '+ 00000001₂ = 1', note: 'A carry exits the left edge.' }, { code: '00000000₂ stored', note: 'Only eight result bits fit.' }]),
      check('check-one', 'Why does 255 + 1 become 0 in 8 bits?', [{ id: 'width', label: 'Only 8 result bits fit', correct: true, explanation: 'Yes. The extra carry is outside the byte.' }, { id: 'math', label: 'Addition changes rules', correct: false, explanation: 'Addition stays ordinary; storage drops the carry.' }]),
      check('check-two', 'Store 250 + 10 in 8 unsigned bits.', [{ id: 'four', label: '4', correct: true, explanation: 'Correct: 260 − 256 leaves 4.' }, { id: '260', label: '260', correct: false, explanation: '260 needs more than eight bits.' }]),
      teaser('Next: bytes can also stand for familiar text.')
    ]
  },
  {
    id: '1.11', title: 'Text as numbers: ASCII', world: 1, track: 'Foundations', durationSeconds: 70, reviewItems: ['ascii-character-codes', 'ascii-range'], cards: [
      hook('What number does ASCII assign capital A?', [{ id: '65', label: '65', correct: true, explanation: 'Right: A is 65 (0x41).' }, { id: 'picture', label: 'A tiny picture', correct: false, explanation: 'ASCII assigns a number, not a picture.' }]),
      show('ASCII maps common characters to numbers 0–127.', 'Like room numbers pointing to characters.', 'ASCII covers only a small character set.'),
      step('ascii', 'Read these character codes.', [{ code: '0x41 = 65', note: 'Hex 41 is decimal 65.' }, { code: 'ASCII 65 → A', note: '65 maps to uppercase A.' }]),
      check('check-one', 'Which ASCII code is capital A?', [{ id: '65', label: '65 (0x41)', correct: true, explanation: 'Correct: uppercase A is 65.' }, { id: '97', label: '97 (0x61)', correct: false, explanation: '97 is lowercase a; A is 65.' }]),
      check('check-two', 'What does ASCII code 48 represent?', [{ id: 'zero', label: 'Character 0', correct: true, explanation: 'Yes. ASCII digit zero is 48.' }, { id: 'number', label: 'Text “48”', correct: false, explanation: 'Code 48 maps to one character: “0”.' }]),
      teaser('Next: learn how text can include far more than English letters.')
    ]
  },
  {
    id: '1.12', title: 'Unicode and UTF-8', world: 1, track: 'Foundations', durationSeconds: 85, reviewItems: ['unicode-code-points', 'utf8-byte-length'], cards: [
      hook('Can UTF-8 store a character that ASCII cannot?', [{ id: 'yes', label: 'Yes', correct: true, explanation: 'Yes. UTF-8 represents Unicode characters beyond ASCII too.' }, { id: 'no', label: 'No', correct: false, explanation: 'UTF-8 includes the ASCII range and can encode many more characters.' }]),
      show('Unicode assigns characters numbers called code points. UTF-8 encodes each using 1–4 bytes; ASCII stays one byte.', 'Like a catalog with compact number labels.', 'One visible symbol can contain multiple code points.'),
      step('utf8', 'Compare UTF-8 examples.', [{ code: 'A → 41', note: 'ASCII A uses one byte.' }, { code: 'é → C3 A9', note: 'This code point uses two bytes.' }, { code: '🙂 → F0 9F 99 82', note: 'This code point uses four bytes.' }]),
      check('check-one', 'How many UTF-8 bytes encode ASCII A?', [{ id: 'one', label: '1 byte', correct: true, explanation: 'Correct. ASCII stays one byte.' }, { id: 'two', label: '2 bytes', correct: false, explanation: 'UTF-8 keeps ASCII at one byte.' }]),
      check('check-two', 'What is a Unicode code point?', [{ id: 'number', label: 'A character’s assigned number', correct: true, explanation: 'Right. UTF-8 encodes that number.' }, { id: 'byte', label: 'Always one byte', correct: false, explanation: 'UTF-8 uses 1–4 bytes per code point.' }]),
      teaser('Next: use AND and OR to change selected bits.')
    ]
  },
  {
    id: '1.13', title: 'Bit operations (1/3): AND, OR and masks', world: 1, track: 'Foundations', durationSeconds: 80, reviewItems: ['bitwise-and-mask', 'bitwise-or-set'], cards: [
      hook('For one bit, what is 1 AND 0?', [{ id: 'zero', label: '0', correct: true, explanation: 'Correct: AND needs two 1s.' }, { id: 'one', label: '1', correct: false, explanation: 'That is OR; AND needs both.' }]),
      show('AND needs both bits on. OR needs either. A mask selects or sets chosen bits.', 'Like a stencil over matching squares.', 'A mask is data, not a physical filter.'),
      step('and-or', 'Read these 4-bit operations.', [{ code: '1010 AND 1100', note: 'Both bits must be 1.' }, { code: '1000', note: 'Only the first pair matches.' }, { code: '1010 OR 0101 = 1111', note: 'Either input can set a bit.' }]),
      check('check-one', 'What is 1101 AND 0101?', [{ id: '0101', label: '0101', correct: true, explanation: 'Yes. Keep positions on in both.' }, { id: '1101', label: '1101', correct: false, explanation: 'That copies one input without comparing.' }]),
      check('check-two', 'Which OR mask sets the lowest bit?', [{ id: '0001', label: '0001', correct: true, explanation: 'Correct. Its lowest bit is on.' }, { id: '1000', label: '1000', correct: false, explanation: 'That sets the highest bit instead.' }]),
      teaser('Next: XOR compares bits, and NOT flips them.')
    ]
  },
  {
    id: '1.14', title: 'Bit operations (2/3): XOR and NOT', world: 1, track: 'Foundations', durationSeconds: 75, reviewItems: ['bitwise-xor', 'bitwise-not-width'], cards: [
      hook('For one bit, what is 1 XOR 1?', [{ id: 'zero', label: '0', correct: true, explanation: 'Correct. Matching bits give zero.' }, { id: 'one', label: '1', correct: false, explanation: 'XOR gives one only when bits differ.' }]),
      show('XOR gives 1 when bits differ. NOT flips bits within a chosen width.', 'Like comparing rows, then swapping tiles.', 'NOT on 8 bits differs from NOT on 64.'),
      step('xor-not', 'Follow these 4-bit examples.', [{ code: '1010 XOR 1100', note: 'Mark the differing columns.' }, { code: '0110', note: 'Two middle pairs differ.' }, { code: 'NOT 0011 = 1100', note: 'Flip all four bits.' }]),
      check('check-one', 'What is 1011 XOR 0011?', [{ id: '1000', label: '1000', correct: true, explanation: 'Right. Only the first pair differs.' }, { id: '1011', label: '1011', correct: false, explanation: 'XOR compares both inputs.' }]),
      check('check-two', '8-bit NOT 00000101?', [{ id: '11111010', label: '11111010', correct: true, explanation: 'Correct. All eight positions flip.' }, { id: '1010', label: '1010', correct: false, explanation: 'The width is eight bits, not four.' }]),
      teaser('Next: shift bits left or right by a chosen number of places.')
    ]
  },
  {
    id: '1.15', title: 'Bit operations (3/3): shifts', world: 1, track: 'Foundations', durationSeconds: 75, reviewItems: ['bit-shift-left', 'logical-right-shift'], cards: [
      hook('8-bit 00000101 shifted left once?', [{ id: 'ten', label: '00001010', correct: true, explanation: 'Yes. Bits move left; zero enters right.' }, { id: 'six', label: '00000110', correct: false, explanation: 'That adds two; shifts move every bit.' }]),
      show('A fixed-width logical shift moves bits. Left fills right with zero; right fills left with zero.', 'Like sliding tiles into an empty slot.', 'Signed shifts can have other rules; this is an 8-bit logical model.'),
      step('shift', 'Try two 8-bit logical shifts.', [{ code: '00000101 << 1', note: 'Move each bit left.' }, { code: '00001010', note: 'Zero fills the right edge.' }, { code: '11000000 >> 1 = 01100000', note: 'Zero fills the left edge.' }]),
      check('check-one', 'Logical 00001100 shifted right once?', [{ id: '00000110', label: '00000110', correct: true, explanation: 'Correct. Zero fills the leftmost place.' }, { id: '00001110', label: '00001110', correct: false, explanation: 'Logical shift inserts zero, not one.' }]),
      check('check-two', 'An 8-bit left shift loses a bit at the edge. Then?', [{ id: 'lost', label: 'It is discarded', correct: true, explanation: 'Yes. Only eight result positions remain.' }, { id: 'wrap', label: 'It wraps around', correct: false, explanation: 'That describes a rotate, not a shift.' }]),
      teaser('Next: see why a multi-byte value has a byte order.')
    ]
  },
  {
    id: '1.16', title: 'Endianness (1/2): which byte goes first', world: 1, track: 'Foundations', durationSeconds: 80, reviewItems: ['endianness-byte-order', 'x86-arm-little-endian'], cards: [
      hook('For x86-64 0x12345678, lowest-address byte?', [{ id: '78', label: '78', correct: true, explanation: 'Correct. Least-significant byte comes first.' }, { id: '12', label: '12', correct: false, explanation: '12 is most significant, so it comes last.' }]),
      show('Endianness is multi-byte storage order. x86-64 and typical ARM64 are little-endian.', 'Like writing the units end first.', 'It orders bytes, not bits inside bytes.'),
      step('little', 'Read 0x12345678 in x86-64 memory.', [{ code: 'Value: 0x12 34 56 78', note: 'Written most-significant first.' }, { code: 'Low address → 78 56 34 12', note: 'Little-endian stores least-significant first.' }]),
      check('check-one', 'Typical x86-64 byte order?', [{ id: 'little', label: 'Little-endian', correct: true, explanation: 'Right. x86-64 is little-endian.' }, { id: 'big', label: 'Big-endian', correct: false, explanation: 'x86-64 stores the least-significant byte first.' }]),
      check('check-two', 'What does little-endian reverse?', [{ id: 'bytes', label: 'Multi-byte order', correct: true, explanation: 'Yes. Byte order changes.' }, { id: 'bits', label: 'Bits inside each byte', correct: false, explanation: 'Bit order inside bytes stays unchanged.' }]),
      teaser('Next: read a short memory dump as one value.')
    ]
  },
  {
    id: '1.17', title: 'Endianness (2/2): reading a memory dump', world: 1, track: 'Foundations', durationSeconds: 80, reviewItems: ['read-little-endian-dump', 'memory-dump-address-order'], cards: [
      hook('Addresses show 78 56 34 12. Little-endian value?', [{ id: 'value', label: '0x12345678', correct: true, explanation: 'Correct. Rewrite bytes most-significant first.' }, { id: 'reversed', label: '0x78563412', correct: false, explanation: 'That copies address order directly.' }]),
      show('A memory dump lists bytes by address. Little-endian puts the least-significant byte at the lowest address.', 'Like reading from the units end first.', 'Nearby bytes may belong to other data.'),
      step('dump', 'Reassemble these four bytes.', [{ code: 'Address +0: 78', note: 'Least-significant byte.' }, { code: '+1: 56 · +2: 34 · +3: 12', note: 'Higher addresses hold more significance.' }, { code: 'Value = 0x12345678', note: 'Write high byte to low.' }]),
      check('check-one', 'Little-endian 02 00 00 00 means?', [{ id: 'two', label: '0x00000002', correct: true, explanation: 'Yes. 02 is least significant.' }, { id: 'large', label: '0x02000000', correct: false, explanation: 'That reads first byte as most significant.' }]),
      check('check-two', 'Which byte is least significant in little-endian?', [{ id: 'first', label: 'Lowest-address byte', correct: true, explanation: 'Correct. Little-endian puts it first.' }, { id: 'last', label: 'Highest-address byte', correct: false, explanation: 'That byte is most significant.' }]),
      teaser('Next: the bits stay put while their meaning changes.')
    ]
  },
  {
    id: '1.18', title: 'Same bytes, different meanings', world: 1, track: 'Foundations', durationSeconds: 75, reviewItems: ['same-bits-signed-unsigned', 'bytes-need-interpretation'], cards: [
      hook('What does 8-bit 11111111 mean?', [{ id: 'depends', label: 'Depends on interpretation', correct: true, explanation: 'Right. Signed and unsigned readings differ.' }, { id: 'one', label: 'Always 255', correct: false, explanation: '255 is unsigned; signed reads −1.' }]),
      show('Bits are stored. A type tells how to read them: unsigned 255; signed 8-bit −1.', 'Like marks read with different legends.', 'Interpretation changes meaning, not bits.'),
      step('meaning', 'Compare readings of one byte.', [{ code: 'Bits: 11111111', note: 'Stored bits stay fixed.' }, { code: 'Unsigned: 255', note: 'All places count upward.' }, { code: 'Signed 8-bit: −1', note: 'Two’s complement reads negative one.' }]),
      check('check-one', 'Do bits change when read as signed?', [{ id: 'no', label: 'No, only interpretation', correct: true, explanation: 'Correct. Signedness does not alter bits.' }, { id: 'yes', label: 'The high bit flips', correct: false, explanation: 'No bits flip; the signed rule assigns meaning.' }]),
      check('check-two', 'Unsigned 8-bit 11111111?', [{ id: '255', label: '255', correct: true, explanation: 'Yes. Its place values total 255.' }, { id: 'minusone', label: '−1', correct: false, explanation: '−1 is the signed reading.' }]),
      teaser('You have the bit toolkit. The next world puts these values into memory.')
    ]
  }
];
