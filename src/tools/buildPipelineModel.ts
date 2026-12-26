export type BuildStageId = 'source' | 'assembly' | 'object' | 'link' | 'executable';
export type BuildStage = { id: BuildStageId; label: string; detail: string; code: string; note: string };

export const buildStages: BuildStage[] = [
  { id: 'source', label: 'Source', detail: 'A person writes source code.', code: 'int answer(void) { return 7; }', note: 'Readable instructions and names.' },
  { id: 'assembly', label: 'Assembly', detail: 'A compiler can translate source to target instructions.', code: 'mov eax, 7\nret', note: 'Representative x86-64 Intel syntax; compilers may choose different code.' },
  { id: 'object', label: 'Object file', detail: 'An assembler encodes instructions and records symbols.', code: 'B8 07 00 00 00 C3\nanswer: defined', note: 'Object files may also contain unresolved references and relocation records.' },
  { id: 'link', label: 'Link', detail: 'A linker combines objects and resolves references.', code: 'answer.o + helper.o\nresolve symbols · patch relocations', note: 'Addresses depend on the teaching layout and link choices.' },
  { id: 'executable', label: 'Executable', detail: 'The linked output is ready for an operating system to load.', code: 'program\ncode + linked addresses', note: 'This model does not run the program.' },
];

export function nextBuildStage(stage: number, direction: -1 | 1): number {
  return Math.max(0, Math.min(buildStages.length - 1, stage + direction));
}
