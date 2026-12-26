export type Choice = { id: string; label: string; correct: boolean; explanation: string };
export type BaseCard = { id: string; kind: string; text: string; interactive: boolean };
export type ExplainCard = BaseCard & { kind: 'explain'; analogy?: string; breakPoint?: string; visual?: 'reader' | 'team' | 'launch' | 'memory' | 'address' | 'pointer' | 'pointer-chain' | 'array' | 'string' | 'struct' | 'alignment' | 'c-source' | 'c-variable' | 'c-function' | 'c-flow' | 'c-pointer' | 'c-heap' | 'c-undefined' | 'cpu-work' | 'logic-gate' | 'alu' | 'register-pockets' | 'register-map' | 'subregisters' | 'rip' | 'cpu-cycle' | 'cpu-clock' | 'cpu-flags' | 'cpu-isa' | 'cpu-cisc-risc' | 'cpu-pipeline' | 'cpu-predictor' | 'cpu-cores' | 'cpu-ladder' | 'cache-line' | 'cache-hit' | 'cache-levels' | 'adder-circuit' | 'bit-memory' | 'von-neumann' | 'system-bus' | 'memory-mapped-io' | 'dma' | 'float-layout' | 'float-approx' | 'simd-lanes' | 'ooo-flow' | 'asm-bytes' | 'asm-anatomy' | 'asm-register-mov' | 'asm-memory-mov' | 'asm-arithmetic' | 'asm-div-shift' | 'asm-lea' | 'asm-zero' | 'asm-compare' | 'asm-jump' | 'asm-equal' | 'asm-signed-unsigned' | 'asm-if-else' | 'asm-loop' | 'arm64-postcard' | `asm-depth-${string}` | `stack-${string}` | `os-${string}` | `vm-${string}` | `design-${string}` | `linux-${string}` | `reverse-${string}` | `windows-${string}` | `kernel-${string}` | `finale-${string}` };
export type ChoiceCard = BaseCard & { kind: 'predict' | 'multipleChoice'; prompt: string; choices: Choice[] };
export type SwipeCard = BaseCard & { kind: 'swipe'; prompt: string; answer: boolean; trueExplanation: string; falseExplanation: string };
export type OrderCard = BaseCard & { kind: 'order'; prompt: string; items: { id: string; label: string; explanation: string }[]; answer: string[] };
export type MatchCard = BaseCard & { kind: 'match'; prompt: string; pairs: { id: string; left: string; right: string; explanation: string }[] };
export type TapSpotCard = BaseCard & { kind: 'tapSpot'; prompt: string; spots: { id: string; label: string }[]; answer: string; explanation: string };
export type TypeValueCard = BaseCard & { kind: 'typeValue'; prompt: string; answer: string; placeholder: string; explanation: string };
export type CodeStepCard = BaseCard & { kind: 'codeStep'; prompt: string; lines: { code: string; note: string }[] };
export type ToolCard = BaseCard & { kind: 'tool'; tool: 'BitBoard' | 'MemoryGrid'; prompt: string };
export type Card = ExplainCard | ChoiceCard | SwipeCard | OrderCard | MatchCard | TapSpotCard | TypeValueCard | CodeStepCard | ToolCard;
export type LessonContent = {
  id: string; title: string; world: number; track: string; durationSeconds: number; reviewItems: string[]; cards: Card[];
  challenge?: { difficulty: string; flag: string };
  resource?: { label: string; url: string; note: string };
};
