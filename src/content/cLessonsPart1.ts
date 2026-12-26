import type { LessonContent } from './schema';

type Option = { id: string; label: string; correct: boolean; explanation: string };
const hook = (prompt: string, choices: Option[]) => ({ id: 'hook', kind: 'predict' as const, text: 'Hook · Guess first.', prompt, choices, interactive: true });
const check = (id: string, prompt: string, choices: Option[]) => ({ id, kind: 'multipleChoice' as const, text: 'Check.', prompt, choices, interactive: true });
const show = (text: string, analogy: string, breakPoint: string, visual: 'c-source' | 'c-variable' | 'c-function' | 'c-flow' | 'c-pointer') => ({ id: 'show', kind: 'explain' as const, text, analogy, breakPoint, visual, interactive: false });
const teaser = (text: string) => ({ id: 'teaser', kind: 'explain' as const, text, interactive: false });
const step = (id: string, prompt: string, lines: { code: string; note: string }[]) => ({ id, kind: 'codeStep' as const, text: 'Try · Step through C.', prompt, lines, interactive: true });

export const cLessonsPart1: LessonContent[] = [
  {
    id: '3.1', title: 'Why C sits close to the machine', world: 3, track: 'C', durationSeconds: 70, reviewItems: ['c-compiled-to-machine-steps', 'c-explicit-memory-operations'], cards: [
      hook('Can C describe work close to memory and CPU steps?', [{ id: 'yes', label: 'Yes', correct: true, explanation: 'Right. C exposes types, addresses, and operations.' }, { id: 'no', label: 'No, only pictures', correct: false, explanation: 'C source describes computations and memory.' }]),
      show('C is often compiled into machine instructions. It exposes memory and data types.', 'Like a precise recipe with measured steps.', 'C source is translated; it is not machine code.', 'c-source'),
      step('compile', 'Follow a tiny C expression.', [{ code: 'int total = 2 + 3;', note: 'Declare total; compute a sum.' }, { code: 'compiler translates', note: 'Source becomes machine instructions.' }, { code: 'CPU runs instructions', note: 'The CPU executes those steps.' }]),
      check('check-one', 'What does a C compiler commonly produce?', [{ id: 'machine', label: 'Machine instructions', correct: true, explanation: 'Correct. A compiler translates C for the target machine.' }, { id: 'thoughts', label: 'A human-like plan', correct: false, explanation: 'A compiler produces program code, not intentions.' }]),
      check('check-two', 'Is C source itself the CPU instruction bytes?', [{ id: 'no', label: 'No, it is translated', correct: true, explanation: 'Right. A compiled build translates C first.' }, { id: 'yes', label: 'Yes, exactly', correct: false, explanation: 'Source must become target instructions.' }]),
      teaser('Next: variables give values names and types.')
    ]
  },
  {
    id: '3.2', title: 'Variables and types', world: 3, track: 'C', durationSeconds: 70, reviewItems: ['c-variable-named-value', 'c-type-guides-interpretation'], cards: [
      hook('In `int score = 7;`, which part names the variable?', [{ id: 'score', label: 'score', correct: true, explanation: 'Yes. score is the variable name.' }, { id: 'seven', label: '7', correct: false, explanation: '7 is the value assigned to the variable.' }]),
      show('A variable names a value. Its type tells C how to treat it.', 'Like a labeled jar with a contents rule.', 'Program storage is not a physical jar.', 'c-variable'),
      step('variable', 'Read this declaration.', [{ code: 'int score = 7;', note: 'int: type.' }, { code: 'int score = 7;', note: 'score: variable name.' }, { code: 'int score = 7;', note: '7: starting value.' }]),
      check('check-one', 'In `int count = 4;`, what is count?', [{ id: 'name', label: 'The variable name', correct: true, explanation: 'Correct. count names the variable.' }, { id: 'type', label: 'The type', correct: false, explanation: 'int is the type; count is the name.' }]),
      check('check-two', 'What does a type help C know?', [{ id: 'treat', label: 'How to treat a value', correct: true, explanation: 'Right. Type guides storage and operations.' }, { id: 'intent', label: 'Why the programmer wants it', correct: false, explanation: 'A type describes data, not the programmer’s goal.' }]),
      teaser('Next: some C type sizes depend on the operating system.')
    ]
  },
  {
    id: '3.3', title: 'Type sizes: why long differs between Windows and Linux', world: 3, track: 'C', durationSeconds: 85, reviewItems: ['windows-x64-long-four-bytes', 'linux-x64-long-eight-bytes'], cards: [
      hook('On 64-bit Windows, how large is C `long`?', [{ id: 'four', label: '4 bytes', correct: true, explanation: 'Correct. Windows x64 uses a 4-byte long.' }, { id: 'eight', label: '8 bytes', correct: false, explanation: '8-byte long is used by the common Linux x86-64 model.' }]),
      show('x86-64 Windows: long is 4 bytes. x86-64 Linux: 8. Both use 8-byte pointers.', 'Like rulers with different marks.', 'Platform rules matter, not CPU bitness alone.', 'c-variable'),
      step('sizes', 'Compare x86-64 sizes.', [{ code: 'Windows: sizeof(long) = 4', note: 'Windows x64.' }, { code: 'Linux: sizeof(long) = 8', note: 'Linux x86-64.' }, { code: 'Both: sizeof(void*) = 8', note: 'Pointers: 8 bytes.' }]),
      check('check-one', 'On x86-64 Linux, sizeof(long) is commonly?', [{ id: 'eight', label: '8 bytes', correct: true, explanation: 'Yes. Linux x86-64 commonly uses an 8-byte long.' }, { id: 'four', label: '4 bytes', correct: false, explanation: 'That is the common Windows x64 long size.' }]),
      check('check-two', 'Does a 64-bit CPU guarantee `long` is 8 bytes?', [{ id: 'no', label: 'No, OS data model matters', correct: true, explanation: 'Right. Windows x64 and Linux x86-64 differ here.' }, { id: 'yes', label: 'Yes, always', correct: false, explanation: 'Windows x64 has a 4-byte long despite 64-bit pointers.' }]),
      teaser('Next: functions package reusable steps.')
    ]
  },
  {
    id: '3.4', title: 'Functions', world: 3, track: 'C', durationSeconds: 75, reviewItems: ['c-function-reusable-work', 'c-function-parameters-return'], cards: [
      hook('In `int add(int a, int b)`, what are a and b?', [{ id: 'inputs', label: 'Parameters', correct: true, explanation: 'Yes. Parameters name values the function receives.' }, { id: 'outputs', label: 'Return values', correct: false, explanation: 'They are inputs; the function returns its result.' }]),
      show('A function names a block of work. Parameters bring inputs; return sends a result.', 'Like a machine with input slots and an output tray.', 'A function is instructions, not hardware.', 'c-function'),
      step('function', 'Step through this function call.', [{ code: 'int add(int a, int b)', note: 'Two integer inputs.' }, { code: 'return a + b;', note: 'Compute and return the sum.' }, { code: 'add(2, 3) → 5', note: 'Call; receive 5.' }]),
      check('check-one', 'What does `return` do here?', [{ id: 'result', label: 'Sends a result back', correct: true, explanation: 'Correct. return gives the function result to its caller.' }, { id: 'repeat', label: 'Repeats the function', correct: false, explanation: 'A loop repeats; return sends a result back.' }]),
      check('check-two', 'What is a parameter?', [{ id: 'input', label: 'A named function input', correct: true, explanation: 'Right. Parameters receive values for the function.' }, { id: 'screen', label: 'A screen message', correct: false, explanation: 'A parameter is an input name, not displayed output.' }]),
      teaser('Next: if chooses a path and loops repeat work.')
    ]
  },
  {
    id: '3.5', title: 'if, else and loops', world: 3, track: 'C', durationSeconds: 85, reviewItems: ['c-if-selects-branch', 'c-loop-repeats-while-condition'], cards: [
      hook('If an `if` condition is false, what can C do?', [{ id: 'else', label: 'Run the else branch', correct: true, explanation: 'Right. else is the other path.' }, { id: 'both', label: 'Run both branches', correct: false, explanation: 'if/else selects one branch.' }]),
      show('if/else selects a path. A loop repeats while its condition allows.', 'Like a fork and repeated track laps.', 'Tests are exact; code must stop looping.', 'c-flow'),
      step('flow', 'Follow this control flow.', [{ code: 'if (score > 0)', note: 'Check condition.' }, { code: 'puts("positive");', note: 'True: this branch.' }, { code: 'else puts("zero or less");', note: 'False: else branch.' }, { code: 'while (count < 3) count++;', note: 'Repeat until false.' }]),
      check('check-one', 'What does a loop do?', [{ id: 'repeat', label: 'Repeats work by a condition', correct: true, explanation: 'Correct. A loop can run again while its condition holds.' }, { id: 'choose', label: 'Chooses one branch once', correct: false, explanation: 'That describes if/else; loops repeat work.' }]),
      check('check-two', 'What stops `while (count < 3)`?', [{ id: 'false', label: 'The condition becomes false', correct: true, explanation: 'Yes. It stops when count is no longer below 3.' }, { id: 'brace', label: 'A closing brace alone', correct: false, explanation: 'The brace ends the body; the condition controls repetition.' }]),
      teaser('Next: use & to get an address and * to access its value.')
    ]
  },
  {
    id: '3.6', title: 'Pointers in C (1/2): & and *', world: 3, track: 'C', durationSeconds: 85, reviewItems: ['c-address-of-operator', 'c-dereference-pointer'], cards: [
      hook('In `ptr = &score;`, what does `&score` produce?', [{ id: 'address', label: 'score’s address', correct: true, explanation: 'Correct. & asks for the address of score.' }, { id: 'value', label: 'score’s value', correct: false, explanation: 'That is score; &score is its address.' }]),
      show('& gets a variable’s address. Unary * follows a pointer to access the value there.', 'Like writing a location, then opening that address.', 'In a declaration, * marks a pointer type; context matters.', 'c-pointer'),
      step('pointer', 'Trace these C pointer expressions.', [{ code: 'int score = 7;', note: 'score holds 7.' }, { code: 'int *ptr = &score;', note: '& gets address; ptr stores it.' }, { code: '*ptr = 8;', note: '* accesses that integer.' }]),
      check('check-one', 'What does `&score` mean in an expression?', [{ id: 'address', label: 'Address of score', correct: true, explanation: 'Yes. Unary & produces the variable address.' }, { id: 'multiply', label: 'Multiply score', correct: false, explanation: 'Here & is address-of, not multiplication.' }]),
      check('check-two', 'If ptr points to score, what does `*ptr` access?', [{ id: 'value', label: 'The value at its target', correct: true, explanation: 'Right. Unary * dereferences the pointer.' }, { id: 'address', label: 'The pointer’s own address', correct: false, explanation: 'Unary * follows ptr to its target value.' }]),
      teaser('Next: see how pointer steps depend on the pointed-to type.')
    ]
  }
];
