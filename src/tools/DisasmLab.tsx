import { useState } from 'react';
import { ArrowLeft, ArrowRight, Circle, Play, RotateCcw } from 'lucide-react';
import { TeachingInterpreter } from './interpreter';
import { advanceUntilBreakpoint, cloneMachineState, disasmSamples, type DisasmLink } from './disasmLabModel';

const hex = (value: bigint) => `0x${value.toString(16).toUpperCase()}`;

export function DisasmLab() {
  const [sampleId, setSampleId] = useState(disasmSamples[0]!.id);
  const [engine, setEngine] = useState(() => new TeachingInterpreter(disasmSamples[0]!.assembly));
  const [machine, setMachine] = useState(() => cloneMachineState(engine.state));
  const [links, setLinks] = useState<DisasmLink[]>(disasmSamples[0]!.links);
  const [labels, setLabels] = useState<Record<number, string>>(disasmSamples[0]!.labels);
  const [comments, setComments] = useState<Record<number, string>>(disasmSamples[0]!.comments);
  const [breakpoints, setBreakpoints] = useState<Set<number>>(() => new Set());
  const [selectedSourceId, setSelectedSourceId] = useState<string | null>(null);
  const [selectedInstruction, setSelectedInstruction] = useState(0);
  const [error, setError] = useState('');
  const sample = disasmSamples.find((item) => item.id === sampleId) ?? disasmSamples[0]!;
  const instructions = engine.program.instructions;
  const selectedSource = sample.cLines.find((line) => line.id === selectedSourceId);
  const selectedAsm = instructions[selectedInstruction];
  const isLinked = (sourceId: string, instructionIndex: number) => links.some((link) => link.sourceId === sourceId && link.instructionIndex === instructionIndex);
  const linkedIndexes = (sourceId: string) => links.filter((link) => link.sourceId === sourceId).map((link) => link.instructionIndex);
  const lineText = (sourceId: string) => {
    const indexes = linkedIndexes(sourceId);
    return indexes.length ? `ASM ${indexes.map((index) => String(index + 1).padStart(2, '0')).join(', ')}` : 'not linked';
  };

  const chooseSample = (id: string) => {
    const nextSample = disasmSamples.find((item) => item.id === id);
    if (!nextSample) return;
    const nextEngine = new TeachingInterpreter(nextSample.assembly);
    setSampleId(id); setEngine(nextEngine); setMachine(cloneMachineState(nextEngine.state));
    setLinks(nextSample.links); setLabels(nextSample.labels); setComments(nextSample.comments);
    setBreakpoints(new Set()); setSelectedInstruction(0); setSelectedSourceId(null); setError('');
  };
  const selectAssembly = (index: number) => {
    setSelectedInstruction(index);
    if (!selectedSourceId) return;
    setLinks((current) => isLinked(selectedSourceId, index)
      ? current.filter((link) => !(link.sourceId === selectedSourceId && link.instructionIndex === index))
      : [...current, { sourceId: selectedSourceId, instructionIndex: index }]);
    setSelectedSourceId(null);
  };
  const step = () => {
    const index = engine.state.ip;
    try { engine.step(); setMachine(cloneMachineState(engine.state)); setSelectedInstruction(index); setError(''); }
    catch (problem) { setError(problem instanceof Error ? problem.message : 'This teaching instruction could not run.'); }
  };
  const back = () => {
    if (!engine.back()) return;
    setMachine(cloneMachineState(engine.state)); setSelectedInstruction(engine.state.ip); setError('');
  };
  const continueRun = () => {
    try {
      advanceUntilBreakpoint(engine, breakpoints);
      setMachine(cloneMachineState(engine.state));
      if (!engine.state.halted) setSelectedInstruction(engine.state.ip);
      else if (instructions.length) setSelectedInstruction(instructions.length - 1);
      setError('');
    } catch (problem) { setError(problem instanceof Error ? problem.message : 'The teaching run stopped.'); }
  };
  const reset = () => {
    engine.reset(); setMachine(cloneMachineState(engine.state)); setSelectedInstruction(0); setError('');
  };
  const toggleBreakpoint = (index: number) => setBreakpoints((current) => {
    const next = new Set(current);
    if (next.has(index)) next.delete(index); else next.add(index);
    return next;
  });

  return <section className="disasm-lab" aria-label="DisasmLab simulated disassembly viewer">
    <header className="machine-tool-heading"><div><span>DISASMLAB · SIMULATED VIEWER</span><small>Match C lines to x86-64 Intel-syntax instructions.</small></div><b>TOY CODE</b></header>
    <p className="disasm-description">These tiny programs are built into the app. You can inspect and annotate them; DisasmLab never opens real files.</p>
    <div className="disasm-samples" role="group" aria-label="Choose a bundled program">
      {disasmSamples.map((item) => <button key={item.id} className={item.id === sampleId ? 'active' : ''} aria-pressed={item.id === sampleId} onClick={() => chooseSample(item.id)}>{item.title}</button>)}
    </div>
    <p className="disasm-sample-note">{sample.description}</p>
    <div className="disasm-workspace">
      <section className="disasm-pane" aria-label="C source lines">
        <h3>C SOURCE</h3>
        <div className="disasm-lines">{sample.cLines.map((line, index) => {
          const active = links.some((link) => link.sourceId === line.id && link.instructionIndex === machine.ip && !machine.halted);
          return <button key={line.id} className={`disasm-source-line ${selectedSourceId === line.id ? 'selected' : ''} ${active ? 'current' : ''}`} onClick={() => setSelectedSourceId((current) => current === line.id ? null : line.id)} aria-pressed={selectedSourceId === line.id}>
            <span>{String(index + 1).padStart(2, '0')}</span><code>{line.code}</code><small>{lineText(line.id)}</small>
          </button>;
        })}</div>
      </section>
      <section className="disasm-pane" aria-label="x86-64 Intel-syntax instructions">
        <h3>X86-64 · INTEL SYNTAX</h3>
        <div className="disasm-lines">{instructions.map((instruction, index) => <div key={`${index}-${instruction.source}`} className={`disasm-assembly-row ${selectedInstruction === index ? 'selected' : ''} ${machine.ip === index && !machine.halted ? 'current' : ''} ${breakpoints.has(index) ? 'has-breakpoint' : ''} ${links.some((link) => link.instructionIndex === index) ? 'linked' : ''}`}>
          <button className="disasm-assembly-line" onClick={() => selectAssembly(index)} aria-label={`Select instruction ${index + 1}: ${instruction.source}`} aria-pressed={selectedInstruction === index}>
            <span>{String(index + 1).padStart(2, '0')}</span><code>{instruction.source}</code>{labels[index] && <small>{labels[index]}</small>}
          </button>
          <button className="disasm-breakpoint" onClick={() => toggleBreakpoint(index)} aria-label={`${breakpoints.has(index) ? 'Remove' : 'Set'} breakpoint on instruction ${index + 1}`} aria-pressed={breakpoints.has(index)} title="Toggle breakpoint"><Circle size={15} fill={breakpoints.has(index) ? 'currentColor' : 'none'} /></button>
        </div>)}</div>
      </section>
    </div>
    <p className="disasm-link-help" role="status">{selectedSource ? `Source line selected: ${selectedSource.code} · tap an assembly line to link or unlink it.` : 'Tap a C line, then an assembly line, to add or remove a link.'}</p>
    <section className="disasm-annotation" aria-label="Selected instruction annotations">
      <span>ANNOTATION · INSTRUCTION {String(selectedInstruction + 1).padStart(2, '0')}</span>
      {selectedAsm ? <>
        <label htmlFor="disasm-label">Rename this analysis label</label>
        <input id="disasm-label" value={labels[selectedInstruction] ?? ''} placeholder="Add a label" onChange={(event) => setLabels((current) => ({ ...current, [selectedInstruction]: event.target.value }))} />
        <label htmlFor="disasm-comment">Comment</label>
        <textarea id="disasm-comment" value={comments[selectedInstruction] ?? ''} placeholder="Add your note about this instruction" rows={2} onChange={(event) => setComments((current) => ({ ...current, [selectedInstruction]: event.target.value }))} />
      </> : <p>Choose an assembly instruction to add notes.</p>}
    </section>
    <div className="disasm-controls">
      <button onClick={back} disabled={engine.historyLength === 0}><ArrowLeft size={15} /> Back</button>
      <button onClick={step} disabled={machine.halted}><ArrowRight size={15} /> Step</button>
      <button onClick={continueRun} disabled={machine.halted}><Play size={14} /> Continue</button>
      <button onClick={reset}><RotateCcw size={14} /> Reset</button>
    </div>
    {error && <p className="disasm-error" role="alert">{error}</p>}
    <div className="disasm-status" role="status">{machine.halted ? 'PROGRAM FINISHED' : `NEXT · INSTRUCTION ${String(machine.ip + 1).padStart(2, '0')}`}{breakpoints.size > 0 && ` · ${breakpoints.size} BREAKPOINT${breakpoints.size === 1 ? '' : 'S'}`}</div>
    <div className="disasm-registers"><span>INTERPRETER RESULT</span><code>{sample.resultRegister.toUpperCase()} = {hex(machine.registers[sample.resultRegister])}</code><small>Expected for this sample: {hex(sample.result)}</small></div>
    <small className="interpreter-help">This viewer uses the app’s deterministic x86-64 teaching interpreter. The instruction index is a model step, not a real memory address or disassembly.</small>
  </section>;
}
