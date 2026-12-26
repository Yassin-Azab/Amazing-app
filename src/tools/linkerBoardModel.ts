export type LinkObject = { id: string; filename: string; baseAddress: number };
export type SymbolDefinition = { id: string; name: string; objectId: string; offset: number };
export type SymbolReference = { id: string; name: string; objectId: string; placeOffset: number; definitionId: string | null };
export type LinkerBoardState = { objects: LinkObject[]; definitions: SymbolDefinition[]; references: SymbolReference[] };
export type PatchedReference = { fieldAddress: number; targetAddress: number; nextInstructionAddress: number; displacement: number; bytes: string[] };

export function createLinkerBoard(): LinkerBoardState {
  return {
    objects: [
      { id: 'main', filename: 'main.o', baseAddress: 0x401000 },
      { id: 'render', filename: 'render.o', baseAddress: 0x402000 },
      { id: 'format', filename: 'format.o', baseAddress: 0x403000 },
    ],
    definitions: [
      { id: 'render-def', name: 'render', objectId: 'render', offset: 0x20 },
      { id: 'format-def', name: 'format', objectId: 'format', offset: 0x40 },
    ],
    references: [
      { id: 'render-ref', name: 'render', objectId: 'main', placeOffset: 0x12, definitionId: null },
      { id: 'format-ref', name: 'format', objectId: 'main', placeOffset: 0x22, definitionId: null },
    ],
  };
}

export function linkSymbol(state: LinkerBoardState, referenceId: string, definitionId: string): LinkerBoardState {
  const reference = state.references.find((item) => item.id === referenceId);
  const definition = state.definitions.find((item) => item.id === definitionId);
  if (!reference) throw new Error(`Unknown reference: ${referenceId}`);
  if (!definition) throw new Error(`Unknown definition: ${definitionId}`);
  if (reference.name !== definition.name) throw new Error(`Symbol names do not match: ${reference.name} and ${definition.name}.`);
  if (reference.objectId === definition.objectId) throw new Error('This board links symbols between different object files.');
  return { ...state, references: state.references.map((item) => item.id === referenceId ? { ...item, definitionId } : item) };
}

export function unlinkSymbol(state: LinkerBoardState, referenceId: string): LinkerBoardState {
  if (!state.references.some((item) => item.id === referenceId)) throw new Error(`Unknown reference: ${referenceId}`);
  return { ...state, references: state.references.map((item) => item.id === referenceId ? { ...item, definitionId: null } : item) };
}

export function getPatchedReference(state: LinkerBoardState, referenceId: string): PatchedReference | null {
  const reference = state.references.find((item) => item.id === referenceId);
  if (!reference) throw new Error(`Unknown reference: ${referenceId}`);
  if (!reference.definitionId) return null;
  const definition = state.definitions.find((item) => item.id === reference.definitionId);
  const source = state.objects.find((item) => item.id === reference.objectId);
  const target = definition && state.objects.find((item) => item.id === definition.objectId);
  if (!definition || !source || !target) throw new Error('Link board is missing an object or symbol.');
  const fieldAddress = source.baseAddress + reference.placeOffset;
  const nextInstructionAddress = fieldAddress + 4;
  const targetAddress = target.baseAddress + definition.offset;
  const displacement = targetAddress - nextInstructionAddress;
  if (displacement < -0x80000000 || displacement > 0x7fffffff) throw new Error('Teaching rel32 value is out of range.');
  const unsigned = displacement >>> 0;
  const bytes = Array.from({ length: 4 }, (_, index) => ((unsigned >>> (index * 8)) & 0xff).toString(16).padStart(2, '0').toUpperCase());
  return { fieldAddress, targetAddress, nextInstructionAddress, displacement, bytes };
}

export function formatAddress(address: number): string {
  return `0x${address.toString(16).toUpperCase().padStart(6, '0')}`;
}
