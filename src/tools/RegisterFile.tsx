import { useRef, useState } from 'react';
import { RotateCcw, StepBack } from 'lucide-react';
import { TeachingInterpreter, type MachineState } from './interpreter';

const SAMPLE = 'mov eax, 5\nmov ebx, 9\nadd eax, ebx\nsub ebx, 2';
const names = ['rax', 'rbx', 'rcx', 'rdx', 'rsi', 'rdi', 'rbp', 'rsp'];
const format = (value: bigint) => `0x${value.toString(16).toUpperCase().padStart(16, '0')}`;
const copyState = (state: MachineState): MachineState => ({ ...state, registers: { ...state.registers }, flags: { ...state.flags }, memory: { ...state.memory } });

export function RegisterFile() {
  const [engine, setEngine] = useState(() => new TeachingInterpreter(SAMPLE));
  const [machine, setMachine] = useState<MachineState>(engine.state);
  const [changed, setChanged] = useState<string[]>([]);
  const [last, setLast] = useState('Ready');
  const engineRef = useRef(engine);
  const step = () => {
    const current = engineRef.current;
    if (current.state.halted) return;
    const instruction = current.program.instructions[current.state.ip];
    const before = current.state.registers;
    current.step();
    const updated = current.state;
    setChanged(names.filter((name) => before[name] !== updated.registers[name]));
    setLast(instruction?.source ?? 'Finished'); setMachine(copyState(updated));
  };
  const back = () => {
    if (!engineRef.current.back()) return;
    const updated = engineRef.current.state; setMachine(copyState(updated)); setChanged([]); setLast('Stepped back');
  };
  const reset = () => {
    const next = new TeachingInterpreter(SAMPLE); engineRef.current = next; setEngine(next); setMachine(next.state); setChanged([]); setLast('Ready');
  };

  return <section className="register-tool" aria-label="RegisterFile">
    <div className="machine-tool-heading"><div><span>REGISTERFILE</span><small>x86-64 general-purpose registers</small></div><b>{machine.halted ? 'DONE' : 'READY'}</b></div>
    <p>Tap Step. Registers changed by that instruction light up.</p>
    <div className="register-tool-grid">{names.map((name) => <div key={name} className={changed.includes(name) ? 'changed' : ''}><span>{name.toUpperCase()}</span><code>{format(machine.registers[name])}</code></div>)}</div>
    <div className="register-last"><small>LAST INSTRUCTION</small><code>{last}</code></div>
    <div className="machine-tool-actions"><button onClick={back} disabled={engine.historyLength === 0}><StepBack size={16} /> Back</button><button onClick={step} disabled={machine.halted}>Step <span>→</span></button><button onClick={reset}><RotateCcw size={15} /> Reset</button></div>
  </section>;
}
