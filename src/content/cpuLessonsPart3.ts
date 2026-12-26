import type { LessonContent } from './schema';

type Option = { id: string; label: string; correct: boolean; explanation: string };
const hook = (prompt: string, choices: Option[]) => ({ id: 'hook', kind: 'predict' as const, text: 'Hook', prompt, choices, interactive: true });
const check = (id: string, prompt: string, choices: Option[]) => ({ id, kind: 'multipleChoice' as const, text: 'Check.', prompt, choices, interactive: true });
const show = (text: string, analogy: string, breakPoint: string, visual: 'cpu-pipeline' | 'cpu-predictor' | 'cpu-cores' | 'cpu-ladder' | 'cache-line' | 'cache-hit' | 'cache-levels') => ({ id: 'show', kind: 'explain' as const, text, analogy, breakPoint, visual, interactive: false });
const step = (id: string, prompt: string, lines: { code: string; note: string }[]) => ({ id, kind: 'codeStep' as const, text: 'Try', prompt, lines, interactive: true });
const teaser = (text: string) => ({ id: 'teaser', kind: 'explain' as const, text, interactive: false });

export const cpuLessonsPart3: LessonContent[] = [
  {
    id: '4.15', title: 'Pipelines', world: 4, track: 'Computer Architecture', durationSeconds: 80, reviewItems: ['pipeline-overlaps-instruction-stages', 'pipeline-does-not-remove-dependencies'], cards: [
      hook('Can one instruction fetch while another executes?', [{ id: 'yes', label: 'Yes, pipelines overlap stages', correct: true, explanation: 'Correct. Different instructions overlap.' }, { id: 'no', label: 'No, all stages stop', correct: false, explanation: 'A pipeline keeps different stages busy.' }]),
      show('A pipeline overlaps stages from different instructions, such as fetch and execute.', 'Like several parcels on different conveyor stations.', 'Dependencies and delays can stall work; this is not free parallel completion.', 'cpu-pipeline'),
      step('pipeline-step', 'Watch a simplified pipeline.', [{ code: 'A: fetch · B: —', note: 'A enters fetch.' }, { code: 'A: decode · B: fetch', note: 'B fetches while A decodes.' }, { code: 'A: execute · B: decode', note: 'Stages handle different instructions.' }]),
      check('check-one', 'What does pipelining overlap?', [{ id: 'stages', label: 'Stages of different instructions', correct: true, explanation: 'Right. Different instructions can occupy different stages.' }, { id: 'answers', label: 'The same answer twice', correct: false, explanation: 'Pipelining overlaps instruction work, not duplicate answers.' }]),
      check('check-two', 'Does pipelining remove every dependency delay?', [{ id: 'no', label: 'No, dependencies can still stall work', correct: true, explanation: 'Correct. Needed results may not be ready yet.' }, { id: 'yes', label: 'Yes, nothing can stall', correct: false, explanation: 'Dependencies and other delays can leave pipeline stages waiting.' }]),
      teaser('Next: branch prediction guesses which path may be needed.')
    ]
  },
  {
    id: '4.16', title: 'Branch prediction', world: 4, track: 'Computer Architecture', durationSeconds: 80, reviewItems: ['branch-predictor-guesses-path', 'wrong-guess-discards-speculative-work'], cards: [
      hook('What may a branch predictor do?', [{ id: 'guess', label: 'Guess the likely path', correct: true, explanation: 'Yes. It prepares likely work.' }, { id: 'know', label: 'Know the future', correct: false, explanation: 'Prediction is not certainty.' }]),
      show('A branch predictor guesses a likely path to start work early. A wrong guess wastes work.', 'Like preparing for a likely turn.', 'A guess can be wrong; the program result stays correct.', 'cpu-predictor'),
      step('predict-step', 'Follow a branch prediction.', [{ code: 'if ready → path A', note: 'The condition picks a path.' }, { code: 'predict A; start work', note: 'The CPU works ahead.' }, { code: 'wrong guess → recover', note: 'Discard wrong-path work; recover.' }]),
      check('check-one', 'What is the predictor trying to guess?', [{ id: 'path', label: 'The branch path likely to run', correct: true, explanation: 'Correct. It predicts likely control flow.' }, { id: 'answer', label: 'The user’s password', correct: false, explanation: 'Branch prediction concerns instruction flow, not passwords.' }]),
      check('check-two', 'What happens after a wrong prediction?', [{ id: 'recover', label: 'Wrong-path work is discarded; CPU recovers', correct: true, explanation: 'Right. The processor redirects to the correct path.' }, { id: 'keep', label: 'Wrong-path results replace the program', correct: false, explanation: 'Wrong-path work does not become the program’s intended result.' }]),
      teaser('Next: one CPU package can contain several processing cores.')
    ]
  },
  {
    id: '4.17', title: 'Cores and hardware threads', world: 4, track: 'Computer Architecture', durationSeconds: 80, reviewItems: ['core-can-run-instruction-stream', 'hardware-threads-share-core-resources'], cards: [
      hook('What does a four-core chip have?', [{ id: 'cores', label: 'Four processing cores', correct: true, explanation: 'Correct. Cores process instructions.' }, { id: 'speed', label: 'One core at 4 GHz', correct: false, explanation: 'Core count differs from clock speed.' }]),
      show('A core is a processing unit. Some cores expose multiple hardware threads that share core resources.', 'Like workstations with multiple task queues.', 'Hardware threads are not full separate cores and share resources.', 'cpu-cores'),
      step('core-map', 'Read this simplified map.', [{ code: 'Core 0 · T0, T1', note: 'Two threads share one core.' }, { code: 'Core 1 · T0', note: 'This is another core.' }, { code: '4 threads ≠ 4 cores', note: 'Thread and core counts differ.' }]),
      check('check-one', 'What is a hardware thread?', [{ id: 'stream', label: 'A logical instruction stream', correct: true, explanation: 'Yes. It uses resources in a core.' }, { id: 'chip', label: 'A separate chip', correct: false, explanation: 'It is a context within a processor.' }]),
      check('check-two', 'Do threads on one core have separate core resources?', [{ id: 'no', label: 'No, they share resources', correct: true, explanation: 'Right. They are not separate cores.' }, { id: 'yes', label: 'Yes, like two cores', correct: false, explanation: 'Threads share at least some core resources.' }]),
      teaser('Next: memory close to the core is usually quicker than faraway storage.')
    ]
  },
  {
    id: '4.18', title: 'The memory speed ladder', world: 4, track: 'Computer Architecture', durationSeconds: 80, reviewItems: ['registers-close-fast-small', 'storage-layers-trade-speed-and-capacity'], cards: [
      hook('What is closer to a CPU core: a register or SSD?', [{ id: 'register', label: 'A register', correct: true, explanation: 'Correct. Registers are processor state.' }, { id: 'ssd', label: 'An SSD', correct: false, explanation: 'An SSD is persistent storage.' }]),
      show('Registers and caches are close to CPU cores; RAM and SSD are farther away.', 'Like a note in hand or a storeroom.', 'Speed and capacity vary by system.', 'cpu-ladder'),
      step('memory-order', 'Order these layers, near to far.', [{ code: 'registers', note: 'Values used by instructions.' }, { code: 'caches → RAM', note: 'Caches are near; RAM is main memory.' }, { code: 'SSD', note: 'Persistent storage is farther away.' }]),
      check('check-one', 'Which layer is generally closest to instruction execution?', [{ id: 'register', label: 'CPU registers', correct: true, explanation: 'Right. Registers hold values directly used by instructions.' }, { id: 'ssd', label: 'SSD storage', correct: false, explanation: 'An SSD stores files persistently, not as the closest execution state.' }]),
      check('check-two', 'Are timings identical on every system?', [{ id: 'no', label: 'No, hardware varies', correct: true, explanation: 'Correct. CPU designs differ.' }, { id: 'yes', label: 'Yes, all timings match', correct: false, explanation: 'Latency depends on the hardware.' }]),
      teaser('Next: caches move data in chunks called cache lines.')
    ]
  },
  {
    id: '4.19', title: 'Cache (1/3): cache lines', world: 4, track: 'Computer Architecture', durationSeconds: 75, reviewItems: ['cache-moves-lines-not-single-bytes', 'cache-line-size-varies'], cards: [
      hook('Does a cache often fetch nearby memory as a chunk?', [{ id: 'chunk', label: 'Yes, a cache line', correct: true, explanation: 'Right. Caches transfer lines.' }, { id: 'one-byte', label: 'Always one byte', correct: false, explanation: 'A line groups nearby bytes.' }]),
      show('A cache line groups neighboring bytes. 64 bytes is common on x86-64, but sizes vary.', 'Like bringing a shelf section to your desk.', 'A line is a transfer unit, not a new memory type.', 'cache-line'),
      step('line-step', 'Inspect a common x86-64 line.', [{ code: 'line starts at A', note: 'It covers nearby addresses.' }, { code: 'A through A+63', note: 'This example is 64 bytes.' }, { code: 'read nearby byte', note: 'It may share the fetched line.' }]),
      check('check-one', 'What is a cache line?', [{ id: 'chunk', label: 'A chunk of neighboring bytes', correct: true, explanation: 'Correct. It is a cache transfer unit.' }, { id: 'register', label: 'A CPU register name', correct: false, explanation: 'Registers hold named CPU values; lines group memory bytes.' }]),
      check('check-two', 'Is 64 bytes guaranteed for every CPU cache line?', [{ id: 'no', label: 'No, sizes vary; 64 is common on x86-64', correct: true, explanation: 'Yes. It is common, not universal.' }, { id: 'yes', label: 'Yes, always', correct: false, explanation: 'Cache-line sizes vary by processor.' }]),
      teaser('Next: a cache hit means the needed data is already nearby.')
    ]
  },
  {
    id: '4.20', title: 'Cache (2/3): hits and misses', world: 4, track: 'Computer Architecture', durationSeconds: 75, reviewItems: ['cache-hit-data-present', 'cache-miss-fetches-from-next-level'], cards: [
      hook('Data is in the checked cache. Hit or miss?', [{ id: 'hit', label: 'Hit', correct: true, explanation: 'Correct. The cache found the data.' }, { id: 'miss', label: 'Miss', correct: false, explanation: 'A miss means this cache lacked it.' }]),
      show('A hit finds data in that cache. A miss checks another memory level.', 'Like finding a book on your desk or shelf.', 'Another cache may have a miss’s data before RAM.', 'cache-hit'),
      step('cache-access', 'Trace two reads.', [{ code: 'read X → miss', note: 'This cache lacks the line.' }, { code: 'check farther level', note: 'Another level may fill this cache.' }, { code: 'read X → hit', note: 'The line is now nearby.' }]),
      check('check-one', 'What does a cache hit mean?', [{ id: 'present', label: 'Data was found there', correct: true, explanation: 'Right. That cache has the requested data.' }, { id: 'absent', label: 'No cache has data', correct: false, explanation: 'A hit means data exists in the checked level.' }]),
      check('check-two', 'Must a miss go straight to RAM?', [{ id: 'no', label: 'No, another cache may have it', correct: true, explanation: 'Correct. The next level may be cache.' }, { id: 'yes', label: 'Yes, every time', correct: false, explanation: 'A hierarchy may check another cache first.' }]),
      teaser('Next: meet L1, L2, L3, and two kinds of locality.')
    ]
  },
  {
    id: '4.21', title: 'Cache (3/3): L1, L2, L3 and locality', world: 4, track: 'Computer Architecture', durationSeconds: 85, reviewItems: ['cache-levels-near-to-far-pattern', 'locality-reuses-nearby-data'], cards: [
      hook('A program reads one array element, then nearby ones. What can help?', [{ id: 'spatial', label: 'Spatial locality', correct: true, explanation: 'Yes. Nearby addresses are likely to be used.' }, { id: 'random', label: 'Random placement', correct: false, explanation: 'Nearby access is a locality pattern, not random placement.' }]),
      show('L1, L2, and L3 name cache levels. Often L1 is closest; sharing and size vary by CPU.', 'Like nearby shelves and a larger shared shelf.', 'Cache layouts vary; check processor details.', 'cache-levels'),
      step('locality-step', 'Spot two access patterns.', [{ code: 'read X twice', note: 'Temporal: reuse data over time.' }, { code: 'read X; read X+1', note: 'Spatial: access nearby addresses.' }, { code: 'keep useful lines nearby', note: 'Caches benefit from locality.' }]),
      check('check-one', 'What is temporal locality?', [{ id: 'again', label: 'Reusing recently accessed data', correct: true, explanation: 'Correct. Temporal locality is reuse over time.' }, { id: 'nearby', label: 'Reading only nearby addresses', correct: false, explanation: 'Nearby addresses describe spatial locality.' }]),
      check('check-two', 'Is L3 always shared by every core on every CPU?', [{ id: 'no', label: 'No, cache sharing varies', correct: true, explanation: 'Right. Cache organization differs across CPUs.' }, { id: 'yes', label: 'Yes, always', correct: false, explanation: 'Some designs differ in cache size and sharing.' }]),
      teaser('You have toured the CPU. The next world looks at deeper architecture.')
    ]
  }
];
