import { useMemo, useState } from 'react';
import { ArrowRight, RotateCcw, StepBack } from 'lucide-react';
import { TeachingInterpreter, type MachineState } from './interpreter';

const SAMPLE = `push rbp
mov rbp, rsp
mov rax, 7
call add_one
pop rbp
add_one:
push rbx
mov rbx, rax
add rbx, 1
mov rax, rbx
pop rbx
ret`;
const INITIAL_RSP = 0x1000n;
const hex = (value: bigint) => `0x${value.toString(16).toUpperCase()}`;
const readQword = (state: MachineState, address: bigint) => Array.from({ length: 8 }, (_, index) => BigInt(state.memory[(address + BigInt(index)).toString()] ?? 0) << BigInt(index * 8)).reduce((value, byte) => value | byte, 0n);

export function StackMachine() {
  const engine = useMemo(() => new TeachingInterpreter(SAMPLE), []);
  const [machine, setMachine] = useState<MachineState>(engine.state);
  const current = engine.program.instructions[machine.ip];
  const slots = [];
  for (let address = machine.registers.rsp; address < INITIAL_RSP && slots.length < 8; address += 8n) {
    const depth = Number((INITIAL_RSP - address) / 8n);
    const kind = depth === 1 ? 'saved RBP' : depth === 2 ? 'return address' : depth === 3 ? 'saved RBX' : 'stack data';
    slots.push({ address, value: readQword(machine, address), kind });
  }
  const sync = () => setMachine({ ...engine.state, registers: { ...engine.state.registers }, flags: { ...engine.state.flags }, memory: { ...engine.state.memory } });
  const step = () => { engine.step(); sync(); };
  const back = () => { engine.back(); sync(); };
  const reset = () => { engine.reset(); sync(); };

  return <section className="stack-machine" aria-label="StackMachine">
    <div className="eyebrow"><span className="live-dot" /> STACKMACHINE · X86-64 TEACHING MODEL</div>
    <h2>Follow a call to its return.</h2>
    <p>Step through the code. Watch calls save a return address and returns restore it.</p>
    <div className="stack-machine-registers">
      <div><span>RSP · stack top</span><code>{hex(machine.registers.rsp)}</code></div>
      <div><span>RBP · frame marker</span><code>{hex(machine.registers.rbp)}</code></div>
      <div><span>RIP · next step</span><code>{current ? `#${machine.ip + 1}` : 'done'}</code></div>
    </div>
    <div className="stack-machine-workspace">
      <section className="stack-machine-code"><h3>CODE · INTEL SYNTAX</h3>{engine.program.instructions.map((instruction, index) => <div key={index} className={index === machine.ip ? 'active' : index < machine.ip ? 'passed' : ''}>{Object.entries(engine.program.labels).filter(([, target]) => target === index).map(([label]) => <small className="stack-machine-label" key={label}>{label}:</small>)}<i>{String(index + 1).padStart(2, '0')}</i><code>{instruction.source}</code></div>)}</section>
      <section className="stack-machine-stack"><h3>STACK · GROWS DOWN</h3>{slots.length ? slots.map((slot) => <div key={`${slot.address}:${machine.ip}`} className={`stack-machine-slot ${slot.kind === 'return address' ? 'return-slot' : slot.kind.startsWith('saved') ? 'saved-slot' : ''}`}><span>{hex(slot.address)} · {slot.kind}</span><code>{hex(slot.value)}</code></div>) : <div className="stack-machine-empty">Stack is empty. Step to save a value.</div>}<small>Higher addresses ↑</small></section>
    </div>
    <div className="machine-tool-actions"><button onClick={back} disabled={engine.historyLength === 0}><StepBack size={16} /> Back</button><button onClick={step} disabled={machine.halted}><ArrowRight size={16} /> Step</button><button onClick={reset}><RotateCcw size={15} /> Reset</button></div>
    <div className="lab-hint"><span>LOOK FOR</span>CALL pushes the next code position. RET reads it and moves RSP back up.</div>
  </section>;
}
