import type { LessonContent } from './schema';

type Option = { id: string; label: string; correct: boolean; explanation: string };
const hook = (prompt: string, choices: Option[]) => ({ id: 'hook', kind: 'predict' as const, text: 'Hook · Guess first.', prompt, choices, interactive: true });
const check = (id: string, prompt: string, choices: Option[]) => ({ id, kind: 'multipleChoice' as const, text: 'Check.', prompt, choices, interactive: true });
const show = (text: string, analogy: string, breakPoint: string, visual: 'c-pointer' | 'array' | 'string' | 'struct' | 'c-heap' | 'c-undefined') => ({ id: 'show', kind: 'explain' as const, text, analogy, breakPoint, visual, interactive: false });
const teaser = (text: string) => ({ id: 'teaser', kind: 'explain' as const, text, interactive: false });
const step = (id: string, prompt: string, lines: { code: string; note: string }[]) => ({ id, kind: 'codeStep' as const, text: 'Try · Step through C.', prompt, lines, interactive: true });

export const cLessonsPart2: LessonContent[] = [
  {
    id: '3.7', title: 'Pointers in C (2/2): pointer arithmetic', world: 3, track: 'C', durationSeconds: 80, reviewItems: ['c-pointer-steps-by-type-size', 'c-pointer-arithmetic-array-limits'], cards: [
      hook('On x86-64, int is 4 bytes. int* advances by 1: how far?', [{ id: 'four', label: '4 bytes', correct: true, explanation: 'Right. Steps use the pointed-to type size.' }, { id: 'one', label: '1 byte', correct: false, explanation: 'That fits char*. int* advances by sizeof(int).' }]),
      show('C pointer +1 moves by its type size. On x86-64, int* advances 4 bytes.', 'Like stepping between same-size boxes.', 'Stay in an array or one-past; never dereference one-past.', 'c-pointer'),
      step('ptr-math', 'Trace an int pointer.', [{ code: 'int values[3];', note: 'Three adjacent ints.' }, { code: 'int *p = values;', note: 'p starts at index 0.' }, { code: 'p + 1', note: 'Advances 4 bytes on x86-64.' }]),
      check('check-one', 'On x86-64, char* + 1 advances how far?', [{ id: 'one', label: '1 byte', correct: true, explanation: 'Yes. sizeof(char) is one byte.' }, { id: 'four', label: '4 bytes', correct: false, explanation: 'Four bytes is a common int size; char uses one.' }]),
      check('check-two', 'Can you dereference a one-past pointer?', [{ id: 'no', label: 'No', correct: true, explanation: 'Correct. It marks the end, not an element.' }, { id: 'yes', label: 'Yes, it is the next value', correct: false, explanation: 'One-past marks the boundary; no element is there.' }]),
      teaser('Next: C arrays store same-type elements in order.')
    ]
  },
  {
    id: '3.8', title: 'Arrays in C', world: 3, track: 'C', durationSeconds: 75, reviewItems: ['c-array-zero-based-index', 'c-array-no-bounds-check'], cards: [
      hook('In `int values[3]`, what is the first element index?', [{ id: 'zero', label: '0', correct: true, explanation: 'Right. C array indexes start at zero.' }, { id: 'one', label: '1', correct: false, explanation: 'C starts at index 0, so the last here is index 2.' }]),
      show('A C array holds same-type elements in order. Indexing starts at zero; C does not check bounds.', 'Like numbered lockers starting with locker zero.', 'Array storage is contiguous; invalid indexes are not repaired.', 'array'),
      step('array-index', 'Walk across these array elements.', [{ code: 'int values[3] = {4, 7, 9};', note: 'Three int elements.' }, { code: 'values[0] → 4', note: 'Index 0 is first.' }, { code: 'values[2] → 9', note: 'Index 2 is third and last.' }]),
      check('check-one', 'Which index names the third item?', [{ id: 'two', label: '2', correct: true, explanation: 'Yes. The indexes are 0, 1, and 2.' }, { id: 'three', label: '3', correct: false, explanation: 'Index 3 would be beyond this three-item array.' }]),
      check('check-two', 'Does C automatically check an array index?', [{ id: 'no', label: 'No', correct: true, explanation: 'Correct. C does not promise automatic bounds checks.' }, { id: 'yes', label: 'Yes, always', correct: false, explanation: 'The programmer must keep indexes within valid elements.' }]),
      teaser('Next: C strings are character arrays with an ending marker.')
    ]
  },
  {
    id: '3.9', title: 'Strings in C', world: 3, track: 'C', durationSeconds: 75, reviewItems: ['c-string-char-array', 'c-string-includes-terminator'], cards: [
      hook('What does C add to `char name[] = "CAT";`?', [{ id: 'four', label: 'A zero byte', correct: true, explanation: 'Right. It adds a zero terminator.' }, { id: 'three', label: 'Nothing', correct: false, explanation: 'A zero byte is added at the end.' }]),
      show('A C string is a char array ending in zero, its null terminator.', 'Like letters followed by a stop marker.', 'The marker is stored, not visible.', 'string'),
      step('c-string', 'Step through the array.', [{ code: 'char name[] = "CAT";', note: 'Creates a char array.' }, { code: 'C A T \\0', note: 'Zero follows the letters.' }, { code: 'sizeof name = 4', note: 'Four bytes including zero.' }]),
      check('check-one', 'How many array bytes hold `"CAT"`?', [{ id: 'four', label: '4', correct: true, explanation: 'Correct. Three letters plus the zero terminator.' }, { id: 'three', label: '3', correct: false, explanation: 'Remember the additional zero byte at the end.' }]),
      check('check-two', 'Is the zero terminator a printable letter?', [{ id: 'no', label: 'No, it marks the end', correct: true, explanation: 'Yes. It ends the string, not visible text.' }, { id: 'yes', label: 'Yes, it prints as 0', correct: false, explanation: 'It is not the printable digit character.' }]),
      teaser('Next: C structs group related named fields.')
    ]
  },
  {
    id: '3.10', title: 'Structs in C', world: 3, track: 'C', durationSeconds: 75, reviewItems: ['c-struct-groups-fields', 'c-struct-member-access-dot'], cards: [
      hook('In `person.age`, what does dot select?', [{ id: 'age', label: 'The age member', correct: true, explanation: 'Right. Dot selects a struct member.' }, { id: 'address', label: 'The person’s address', correct: false, explanation: 'Dot selects a field, not its address.' }]),
      show('A C struct groups named members, which can have different types. Use dot to access a member.', 'Like one record card with labeled fields.', 'A struct may contain padding between fields.', 'struct'),
      step('struct', 'Read this struct use.', [{ code: 'struct Person { int age; };', note: 'Define a named member.' }, { code: 'struct Person p = {20};', note: 'Create value p.' }, { code: 'p.age → 20', note: 'Dot reads age.' }]),
      check('check-one', 'How do you access `age` from struct value `p`?', [{ id: 'dot', label: 'p.age', correct: true, explanation: 'Correct. Dot accesses a member of a struct value.' }, { id: 'arrow', label: 'p->age', correct: false, explanation: 'Arrow is for a pointer to struct; p is a struct value.' }]),
      check('check-two', 'Can struct fields have different types?', [{ id: 'yes', label: 'Yes', correct: true, explanation: 'Right. A struct can group members with different types.' }, { id: 'no', label: 'No, all must match', correct: false, explanation: 'Unlike an array, struct members can use different types.' }]),
      teaser('Next: malloc requests dynamic storage; free releases it.')
    ]
  },
  {
    id: '3.11', title: 'malloc and free', world: 3, track: 'C', durationSeconds: 85, reviewItems: ['c-malloc-requests-storage', 'c-free-releases-allocation'], cards: [
      hook('When done with malloc storage, what should C code do?', [{ id: 'free', label: 'Call free', correct: true, explanation: 'Right. free releases the allocation.' }, { id: 'forget', label: 'Forget it forever', correct: false, explanation: 'Without free, storage stays allocated.' }]),
      show('malloc requests dynamic storage and returns a pointer. free releases a successful allocation.', 'Like borrowing a worktable, then returning it.', 'The pointer variable remains; free does not erase every copy.', 'c-heap'),
      step('heap', 'Follow an allocation’s lifetime.', [{ code: 'int *p = malloc(sizeof *p);', note: 'Request one int.' }, { code: 'if (p != NULL) *p = 7;', note: 'Check success; then use it.' }, { code: 'free(p);', note: 'Release storage when done.' }]),
      check('check-one', 'What can malloc return when allocation fails?', [{ id: 'null', label: 'NULL', correct: true, explanation: 'Correct. Check for NULL before using the result.' }, { id: 'seven', label: 'A zero-filled int', correct: false, explanation: 'malloc returns a pointer or NULL; it does not promise zeroed bytes.' }]),
      check('check-two', 'After free(p), can code use that allocation?', [{ id: 'no', label: 'No', correct: true, explanation: 'Right. The released storage is no longer valid.' }, { id: 'yes', label: 'Yes, until the program ends', correct: false, explanation: 'free ends its lifetime; later use is invalid.' }]),
      teaser('Next: C sometimes gives an operation no promised result.')
    ]
  },
  {
    id: '3.12', title: 'Undefined behaviour', world: 3, track: 'C', durationSeconds: 85, reviewItems: ['c-signed-overflow-undefined', 'c-unsigned-arithmetic-wraps'], cards: [
      hook('In C, signed int overflows. Is the result guaranteed to wrap?', [{ id: 'no', label: 'No', correct: true, explanation: 'Correct. Signed overflow is undefined behavior in C.' }, { id: 'yes', label: 'Yes, always', correct: false, explanation: 'C guarantees wrap for unsigned arithmetic, not signed overflow.' }]),
      show('Undefined behavior means C requires no result. Signed overflow is one example.', 'Like a recipe with no instruction for that step.', 'It is not defined as random; no guarantee exists.', 'c-undefined'),
      step('overflow', 'Compare integer arithmetic.', [{ code: 'unsigned: max + 1 → 0', note: 'Unsigned wraps by its width.' }, { code: 'signed: max + 1', note: 'No result is required.' }, { code: 'check the range first', note: 'Avoid exceeding the limit.' }]),
      check('check-one', 'Which integer arithmetic wraps by C’s rules?', [{ id: 'unsigned', label: 'Unsigned arithmetic', correct: true, explanation: 'Yes. Unsigned arithmetic is modulo its type range.' }, { id: 'signed', label: 'Signed overflow', correct: false, explanation: 'Signed overflow is undefined behavior, not guaranteed wrap.' }]),
      check('check-two', 'Does undefined behavior promise a random answer?', [{ id: 'no', label: 'No, there is no guarantee', correct: true, explanation: 'Right. C sets no required behavior.' }, { id: 'yes', label: 'Yes, random by definition', correct: false, explanation: 'It is not a random rule; no result is promised.' }]),
      teaser('C basics complete. Next, a tiny interpreter will let you step through instructions.')
    ]
  }
];
