import { useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { TeachingInterpreter, type MachineState } from './interpreter';

const SAMPLE = 'mov eax, 2\nmov ebx, 3\nadd eax, ebx';
const stages = [
  { name: 'FETCH', detail: 'Get the next instruction.' },
  { name: 'DECODE', detail: 'Work out what the instruction asks.' },
  { name: 'EXECUTE', detail: 'Do the operation or calculate its result.' },
  { name: 'WRITE BACK', detail: 'Store the result in a register.' }
];
const copyState = (state: MachineState): MachineState => ({ ...state, registers: { ...state.registers }, flags: { ...state.flags }, memory: { ...state.memory } });

export function CycleTrack() {
  const [engine, setEngine] = useState(() => new TeachingInterpreter(SAMPLE));
  const [machine, setMachine] = useState<MachineState>(engine.state);
  const [stage, setStage] = useState(0);
  const [cycles, setCycles] = useState(0);
  const engineRef = useRef(engine);
  const instruction = engine.program.instructions[machine.ip];
  const advance = () => {
    if (machine.halted) return;
    if (stage < 3) { setStage((value) => value + 1); setCycles((value) => value + 1); return; }
    const current = engineRef.current; current.step(); setMachine(copyState(current.state));
    setStage(0); setCycles((value) => value + 1);
  };
  const reset = () => { const next = new TeachingInterpreter(SAMPLE); engineRef.current = next; setEngine(next); setMachine(next.state); setStage(0); setCycles(0); };
  const currentStage = stages[stage];

  return <section className="cycle-track" aria-label="CycleTrack">
    <div className="machine-tool-heading"><div><span>CYCLETRACK</span><small>simplified instruction cycle</small></div><b>{machine.halted ? 'DONE' : `STAGE ${stage + 1} / 4`}</b></div>
    <p>Follow one instruction through four teaching stages.</p>
    <div className="cycle-path">{stages.map((item, index) => <div key={item.name} className={index === stage && !machine.halted ? 'active' : index < stage || machine.halted ? 'passed' : ''}><i>{String(index + 1).padStart(2, '0')}</i><b>{item.name}</b></div>)}</div>
    <div className="cycle-instruction"><span>INSTRUCTION {machine.ip + (machine.halted ? 0 : 1)}</span><code>{machine.halted ? 'Program finished' : instruction?.source}</code><strong>{machine.halted ? 'All sample steps are complete.' : currentStage.detail}</strong></div>
    <div className="cycle-result"><span>RAX AFTER LAST WRITE BACK</span><b>0x{machine.registers.rax.toString(16).toUpperCase()}</b><small>{machine.registers.rax.toString()} decimal</small></div>
    <div className="machine-tool-actions"><button onClick={reset}><RotateCcw size={15} /> Reset</button><button onClick={advance} disabled={machine.halted}>Next stage <span>→</span></button></div>
    <small className="interpreter-help">This is a learning diagram. Modern x86-64 CPUs overlap and rearrange work, so real execution is more complex.</small>
    <span className="cycle-count">STAGE TAPS · {cycles}</span>
  </section>;
}
