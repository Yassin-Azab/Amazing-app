import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { createLinkerBoard, formatAddress, getPatchedReference, linkSymbol, type LinkerBoardState } from './linkerBoardModel';

export function LinkerBoard() {
  const [board, setBoard] = useState(() => createLinkerBoard());
  const [selectedDefinitionId, setSelectedDefinitionId] = useState<string | null>(null);
  const [message, setMessage] = useState('Drag a symbol onto its matching call, or tap the symbol and then the call.');
  const reset = () => { setBoard(createLinkerBoard()); setSelectedDefinitionId(null); setMessage('Links cleared. Choose a definition and its matching reference.'); };
  const connect = (current: LinkerBoardState, referenceId: string, definitionId: string) => {
    try {
      const linked = linkSymbol(current, referenceId, definitionId);
      const patch = getPatchedReference(linked, referenceId)!;
      setBoard(linked);
      setMessage(`Resolved ${linked.references.find((item) => item.id === referenceId)?.name}: ${patch.bytes.join(' ')} is written at ${formatAddress(patch.fieldAddress)}.`);
    } catch (problem) { setMessage(problem instanceof Error ? problem.message : 'Could not link those symbols.'); }
  };
  const definitionName = (definitionId: string | null) => board.definitions.find((item) => item.id === definitionId)?.name ?? '';

  return <section className="linker-board-tool" aria-label="LinkerBoard teaching model">
    <header className="machine-tool-heading"><div><span>LINKERBOARD · TOY X86-64 LAYOUT</span><small>Match definitions to unresolved references.</small></div><b>{board.references.filter((reference) => reference.definitionId).length} / {board.references.length} LINKED</b></header>
    <p>Drag a symbol from its object file onto the matching call in <code>main.o</code>. On touch, tap the symbol, then the call.</p>
    <div className="linker-object-grid">
      {board.objects.map((object) => <article className={`linker-object linker-object-${object.id}`} key={object.id}>
        <header><strong>{object.filename}</strong><small>toy base {formatAddress(object.baseAddress)}</small></header>
        {object.id === 'main' ? <div className="linker-references">{board.references.map((reference) => {
          const definition = board.definitions.find((item) => item.id === reference.definitionId);
          const patch = getPatchedReference(board, reference.id);
          return <section className={`linker-reference ${patch ? 'linked' : ''}`} key={reference.id}>
            <button className="linker-drop-target" onClick={() => selectedDefinitionId ? connect(board, reference.id, selectedDefinitionId) : setMessage(`Choose the ${reference.name} definition, then tap this call.`)} onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); const definitionId = event.dataTransfer.getData('text/plain'); if (board.definitions.some((item) => item.id === definitionId)) connect(board, reference.id, definitionId); }} aria-label={`Link ${reference.name} call in main.o`}>
              <span>CALL {reference.name}</span><small>{definition ? `linked to ${definitionName(definition.id)}.o` : 'unresolved reference'}</small>
            </button>
            {patch ? <div className="linker-patch"><span>PATCHED REL32 FIELD · {formatAddress(patch.fieldAddress)}</span><code>{patch.bytes.join(' ')}</code><small>{formatAddress(patch.targetAddress)} − {formatAddress(patch.nextInstructionAddress)} = +0x{patch.displacement.toString(16).toUpperCase()}</small></div> : <small className="linker-pending">Field at {formatAddress(object.baseAddress + reference.placeOffset)} is waiting for its symbol.</small>}
          </section>;
        })}</div> : <div className="linker-definitions">{board.definitions.filter((definition) => definition.objectId === object.id).map((definition) => <button key={definition.id} className={`linker-definition ${selectedDefinitionId === definition.id ? 'selected' : ''}`} draggable onClick={() => { setSelectedDefinitionId(definition.id); setMessage(`Selected ${definition.name} from ${object.filename}. Tap its matching call.`); }} onDragStart={(event) => { event.dataTransfer.setData('text/plain', definition.id); event.dataTransfer.effectAllowed = 'link'; setSelectedDefinitionId(definition.id); }} aria-pressed={selectedDefinitionId === definition.id}><span>DEFINED SYMBOL</span><strong>{definition.name}</strong><small>offset +0x{definition.offset.toString(16).toUpperCase()}</small></button>)}</div>}
      </article>)}
    </div>
    <div className="linker-status" role="status">{message}</div>
    <button className="generator-next" onClick={reset}><RotateCcw size={15} /> Reset link board</button>
    <small className="interpreter-help">Toy x86-64 `call rel32` layout: the linker writes target address minus the next instruction address as four little-endian bytes. No object files are created or executed.</small>
  </section>;
}
